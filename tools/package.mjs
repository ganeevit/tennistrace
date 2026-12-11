import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hostedFiles } from './site.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFile(path.join(root, file), 'utf8');
const mediaTypes = { '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const embedded = new Map();
const noticeStyle = `
.project-notice-language[lang], .journal-export-language[lang] { display: none; }
.project-notice-language[lang="en"] { display: block; }
.journal-export-language[lang="en"] { display: inline; }
html[lang|="ru"] .project-notice-language[lang="en"], html[lang|="es"] .project-notice-language[lang="en"],
html[lang|="ru"] .journal-export-language[lang="en"], html[lang|="es"] .journal-export-language[lang="en"] { display: none; }
html[lang|="ru"] .project-notice-language[lang="ru"], html[lang|="es"] .project-notice-language[lang="es"] { display: block; }
html[lang|="ru"] .journal-export-language[lang="ru"], html[lang|="es"] .journal-export-language[lang="es"] { display: inline; }
`;

function substitute(html, marker, replacement) {
  const at = html.indexOf(marker);
  if (at < 0 || html.indexOf(marker, at + marker.length) !== -1) {
    throw new Error(`web/index.html must contain one ${marker}`);
  }
  return html.slice(0, at) + replacement + html.slice(at + marker.length);
}

function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderNotices(raw) {
  let notices;
  try { notices = JSON.parse(raw); }
  catch (error) { throw new Error(`notices.json contains invalid JSON: ${error.message}`); }
  return ['en', 'ru', 'es'].map(lang => {
    const lines = notices?.[lang];
    if (!Array.isArray(lines) || lines.length < 4 || !lines.every(line => typeof line === 'string' && line.trim().length > 0)) {
      throw new Error(`notices.json must include a heading, project details, an owner statement and feedback text for ${lang}`);
    }
    const heading = `project-notice-${lang}`;
    const points = lines.slice(1, -2).map(line => `<li>${escapeText(line)}</li>`).join('\n');
    return `<section class="project-notice-language" lang="${lang}" aria-labelledby="${heading}">\n<h3 id="${heading}">${escapeText(lines[0])}</h3>\n<p>${escapeText(lines.at(-2))}</p>\n<ol>${points}</ol>\n<p>${escapeText(lines.at(-1))}</p>\n</section>`;
  }).join('\n');
}

function inlineScript(source, type) {
  // In script data HTML recognizes the end tag even inside a JavaScript string.
  const safe = source.replace(/<\/script/gi, match => '<\\/' + match.slice(2));
  return `<script${type ? ' type="module"' : ''}>\n${safe}\n</script>`;
}

function localPath(value, extension) {
  const file = value.startsWith('./') ? value.slice(2) : value;
  if (!file.endsWith(extension) || !file.split('/').every(part => /^[\w.-]+$/.test(part) && part !== '.' && part !== '..')) {
    throw new Error(`web/index.html contains an unsupported asset reference ${value}`);
  }
  return file;
}

async function embedAsset(url, relativeTo) {
  if (/^(?:data:|#)/i.test(url)) return url;
  if (/^[a-z][a-z0-9+.-]*:|^[/\\]|[?\\]/i.test(url)) throw new Error(`Unsupported external asset ${url} in web/${relativeTo}`);
  const [source, fragment] = url.split('#', 2);
  const name = path.posix.normalize(path.posix.join(path.posix.dirname(relativeTo), source));
  if (name.startsWith('../') || !name.split('/').every(part => /^[\w.-]+$/.test(part))) throw new Error(`Invalid asset ${url} in web/${relativeTo}`);
  const mime = mediaTypes[path.posix.extname(name).toLowerCase()];
  if (!mime) throw new Error(`Unsupported asset type web/${name}`);
  if (!embedded.has(name)) embedded.set(name, readFile(path.join(root, 'web', name)).then(bytes => `data:${mime};base64,${bytes.toString('base64')}`));
  const data = await embedded.get(name);
  return fragment ? data + '#' + fragment : data;
}

async function replaceMatches(source, expression, transform) {
  const pieces = [];
  let end = 0;
  for (const match of source.matchAll(expression)) {
    pieces.push(source.slice(end, match.index), await transform(match));
    end = match.index + match[0].length;
  }
  pieces.push(source.slice(end));
  return pieces.join('');
}

function embedCss(source, file) {
  return replaceMatches(source, /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi, async match => {
    const url = match[1] ?? match[2] ?? match[3];
    return /^(?:data:|#)/i.test(url) ? match[0] : `url("${await embedAsset(url, file)}")`;
  });
}

function embedHtml(source) {
  return replaceMatches(source, /<(?:img|image|use|link)\b[^<>]*>/gi, async match => {
    const tag = match[0];
    const link = /^<link/i.test(tag);
    if (link && !/\brel\s*=\s*["'](?:icon|apple-touch-icon)["']/i.test(tag)) return tag;
    return replaceMatches(tag, /(\s(?:src|href|xlink:href)\s*=\s*)(["'])(.*?)\2/gi, async ref => {
      const url = await embedAsset(ref[3], 'index.html');
      return ref[1] + ref[2] + url + ref[2];
    });
  });
}

function attributes(text) {
  const attrs = new Map();
  for (const match of text.matchAll(/\s+([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/g)) {
    attrs.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attrs;
}

async function bundle(template) {
  const shared = new Map();
  const reflected = [];
  // The document is the ordered asset manifest. Additional local scripts and styles
  // use the same tags as the main entry points; browser examples may opt out of Android.
  const tags = /<script\b([^<>]*)>\s*<\/script\s*>|<link\b([^<>]*)>/gi;
  for (const match of template.matchAll(tags)) {
    const script = match[1] !== undefined;
    const attrs = attributes(match[1] ?? match[2]);
    if (script && !attrs.has('src')) continue;
    if (!script && attrs.get('rel')?.toLowerCase() !== 'stylesheet') {
      if (attrs.has('href') && !attrs.get('href').startsWith('data:')) {
        throw new Error(`web/index.html contains an unbundled link ${attrs.get('href')}`);
      }
      continue;
    }
    const ref = attrs.get(script ? 'src' : 'href');
    if (!ref) throw new Error('web/index.html contains an empty asset reference');
    const file = localPath(ref, script ? '.js' : '.css');
    const browserOnly = attrs.has('data-browser-only');
    if (!browserOnly) shared.set(file, (shared.get(file) || 0) + 1);
    let source = await read('web/' + file);
    let replacement;
    if (script) {
      replacement = inlineScript(source, attrs.get('type') === 'module');
    } else {
      if (/<\/style/i.test(source) || /@import\s/i.test(source)) throw new Error(`Unsupported style import or end tag in web/${file}`);
      source = await embedCss(source, file);
      if (file === 'styles.css') source += noticeStyle;
      replacement = `<style>\n${source}\n</style>`;
    }
    reflected.push({ at: match.index, length: match[0].length, replacement, browserOnly });
  }
  for (const entry of ['styles.css', 'reader.js', 'app.js']) {
    if (shared.get(entry) !== 1) throw new Error(`web/index.html must reference web/${entry} exactly once`);
  }
  function assemble(android) {
    const output = [];
    let position = 0;
    for (const tag of reflected) {
      output.push(template.slice(position, tag.at));
      if (!android || !tag.browserOnly) output.push(tag.replacement);
      position = tag.at + tag.length;
    }
    output.push(template.slice(position));
    return output.join('');
  }
  return { standalone: assemble(false), android: assemble(true) };
}

function addDownload(html, link) {
  const marker = '<!--STANDALONE_EXPORT-->';
  return html.includes(marker) ? substitute(html, marker, link) : html;
}

async function writeAtomic(file, data) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = path.join(path.dirname(file), '.' + randomUUID() + '.tmp');
  try {
    await writeFile(temp, data);
    await rename(temp, file);
  } finally {
    await rm(temp, { force: true });
  }
}

async function build() {
  const [template, rawNotices] = await Promise.all([read('web/index.html'), read('notices.json')]);
  // Only a public respondent URL belongs in the shared HTML and APK.
  const form = template.match(/<meta name="feedback-form" content="([^"]*)">/)?.[1];
  if (!/^https:\/\/tally\.so\/r\/[a-zA-Z0-9_-]+$/.test(form)) {
    throw new Error('Expected a public Tally response link without parameters');
  }
  const version = template.match(/<meta name="application-version" content="(\d+\.\d+\.\d+)">/);
  if (!version) throw new Error('Missing Tennis Trace application version');
  const filename = `TennisTrace-${version[1]}.html`;
  const headerHook = '<!--TENNISTRACE HOST HEAD-->';
  const footerHook = '<!--TENNISTRACE HOST FOOT-->';
  const favicon = await embedAsset('assets/app/icon-192.png', 'index.html');
  const iconTag = /<link\b[^>]*\brel=["']icon["']/i.test(template) ? '' : `<link rel="icon" type="image/png" href="${favicon}">\n`;
  let branded = substitute(template, '</head>', iconTag + headerHook + '\n</head>');
  branded = substitute(branded, '</body>', footerHook + '\n</body>');
  const { standalone, android } = await bundle(await embedHtml(branded));
  const frame = (html, head = '', foot = '') => substitute(substitute(html, headerHook, head), footerHook, foot);
  const notices = renderNotices(rawNotices);
  const noticeMarker = '<!--PROJECT_NOTICE-->';
  const page = frame(addDownload(substitute(standalone, noticeMarker, notices), ''));
  const nativePage = frame(addDownload(substitute(android, noticeMarker, notices), ''));
  const link = `<a href="./${filename}" download="${filename}"><span class="journal-export-language" lang="en">Download standalone HTML</span><span class="journal-export-language" lang="ru">Скачать автономную HTML-версию</span><span class="journal-export-language" lang="es">Descargar el archivo HTML autónomo</span></a>`;
  const hasDownloadPlace = standalone.includes('<!--STANDALONE_EXPORT-->');
  let installable = substitute(standalone, noticeMarker, hasDownloadPlace ? notices : notices + '\n' + link);
  installable = addDownload(installable, link);
  const links = '<link rel="manifest" href="./manifest.webmanifest">\n<link rel="apple-touch-icon" href="./icon-192.png">';
  const install = `if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function (error) { console.warn('Offline installation', error); }); });`;
  installable = frame(installable, links, inlineScript(install, false));

  const out = path.join(root, 'out');
  const files = await hostedFiles(installable, page, filename);
  const writes = [writeAtomic(path.join(out, filename), page), writeAtomic(path.join(out, 'android-assets', 'journal.html'), nativePage)];
  for (const [name, content] of files) writes.push(writeAtomic(path.join(out, 'site', name), content));
  const validators = Array.from(files, ([name, data]) => name + '\t' + createHash('sha256').update(data).digest('hex')).join('\n');
  writes.push(writeAtomic(path.join(out, 'site.headers'), validators + '\n'));
  await Promise.all(writes);
  console.log(`Built out/${filename}, out/android-assets/journal.html and out/site/`);
}

try { await build(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
