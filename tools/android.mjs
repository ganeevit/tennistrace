import { spawnSync } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readdir, readFile, rename, rm, utimes } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'out');
const binary = name => process.platform === 'win32' ? name + '.exe' : name;
const javaTool = name => process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', binary(name)) : binary(name);

function run(program, args, { cwd = root, capture = false } = {}) {
  const result = spawnSync(program, args, {
    cwd, encoding: 'utf8', env: { ...process.env, TZ: 'UTC' },
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : ['ignore', 'inherit', 'inherit']
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = capture && result.stderr ? `\n${result.stderr.trim()}` : '';
    throw new Error(`${path.basename(program)} failed (${result.signal || result.status})${detail}`);
  }
  return result.stdout;
}

function addDex(archive, names, directory) {
  const args = ['u0Mf', archive, ...names];
  try { run(javaTool('jar'), args, { cwd:directory }); return; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const modules = run(javaTool('java'), ['--list-modules'], { capture:true });
  if (/^jdk\.jartool(?:@|\s|$)/m.test(modules)) {
    run(javaTool('java'), ['-m', 'jdk.jartool/sun.tools.jar.Main', ...args], { cwd:directory });
  } else {
    run(binary('zip'), ['-q', '-0', '-X', archive, ...names], { cwd:directory });
  }
}

async function collect(directory, suffix) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const location = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collect(location, suffix));
    else if (entry.isFile() && entry.name.endsWith(suffix)) files.push(location);
  }
  return files.sort();
}

function requiredPath(name) {
  if (!process.env[name]) throw new Error(`Set ${name} to the path of the existing signing file`);
  return path.resolve(process.env[name]);
}

async function buildAndroid() {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (!sdk) throw new Error('Set ANDROID_HOME to the installed Android SDK directory');
  const key = requiredPath('TENNIS_SIGNING_KEY');
  const passwordFile = requiredPath('TENNIS_SIGNING_PASSWORD_FILE');
  const platform = path.resolve(sdk, 'platforms', 'android-35', 'android.jar');
  const buildTools = path.resolve(sdk, 'build-tools', '35.0.0');
  const aapt = path.join(buildTools, binary('aapt2'));
  const align = path.join(buildTools, binary('zipalign'));
  const d8 = path.join(buildTools, 'lib', 'd8.jar');
  const signer = path.join(buildTools, 'lib', 'apksigner.jar');
  const android = path.join(root, 'android');
  const manifest = path.join(android, 'AndroidManifest.xml');
  await Promise.all([platform, aapt, align, d8, signer, key, passwordFile, manifest].map(file => access(file)));

  run(process.execPath, [path.join(root, 'tools', 'package.mjs')]);
  const manifestXml = await readFile(manifest, 'utf8');
  const version = manifestXml.match(/android:versionName="(\d+\.\d+\.\d+)"/)?.[1];
  const versionCode = manifestXml.match(/android:versionCode="(\d+)"/)?.[1];
  const appPage = await readFile(path.join(out, 'android-assets', 'journal.html'), 'utf8');
  if (!version || !versionCode || !appPage.includes(`<meta name="application-version" content="${version}">`))
    throw new Error('The Android manifest and journal page must declare the same release');
  const stage = await mkdtemp(path.join(out, '.android-'));
  try {
    const assets = path.join(stage, 'assets');
    const generated = path.join(stage, 'generated');
    const classes = path.join(stage, 'classes');
    const dex = path.join(stage, 'dex');
    await Promise.all([assets, generated, classes, dex].map(directory => mkdir(directory)));
    await Promise.all([
      copyFile(path.join(out, 'android-assets', 'journal.html'), path.join(assets, 'journal.html')),
      copyFile(path.join(root, 'storage', 'schema.sql'), path.join(assets, 'schema.sql'))
    ]);
    const resources = path.join(stage, 'resources.zip');
    const unsigned = path.join(stage, 'unsigned.apk');
    const aligned = path.join(stage, 'aligned.apk');
    const signed = path.join(stage, 'signed.apk');
    run(aapt, ['compile', '--dir', path.join(android, 'res'), '-o', resources]);
    run(aapt, ['link', '-o', unsigned, '-I', platform, '--manifest', manifest, '--java', generated,
      '--min-sdk-version', '26', '--target-sdk-version', '35', '-A', assets, resources]);
    const sources = [...await collect(path.join(android, 'src'), '.java'), ...await collect(generated, '.java')];
    run(javaTool('javac'), ['-encoding', 'UTF-8', '-g:none', '--release', '8', '-classpath', platform, '-d', classes, ...sources]);
    run(javaTool('java'), ['-cp', d8, 'com.android.tools.r8.D8', '--release', '--min-api', '26',
      '--lib', platform, '--output', dex, ...await collect(classes, '.class')]);

    const dexNames = (await readdir(dex)).filter(name => /^classes(?:[2-9]|[1-9]\d+)?\.dex$/.test(name)).sort();
    if (!dexNames.includes('classes.dex')) throw new Error('D8 did not produce classes.dex');
    // Use the JDK ZIP tool to add the dex entries, then align the resulting APK.
    const stamp = new Date('2000-01-01T00:00:00Z');
    await Promise.all(dexNames.map(name => utimes(path.join(dex, name), stamp, stamp)));
    addDex(unsigned, dexNames, dex);
    run(align, ['-f', '4', unsigned, aligned]);

    const alias = process.env.TENNIS_SIGNING_ALIAS;
    const keyPasswordFile = process.env.TENNIS_KEY_PASSWORD_FILE;
    const keyPassword = keyPasswordFile ? ['--key-pass', `file:${path.resolve(keyPasswordFile)}`] : [];
    run(javaTool('java'), ['-jar', signer, 'sign', '--ks', key, '--ks-pass', `file:${passwordFile}`,
      ...keyPassword, ...(alias ? ['--ks-key-alias', alias] : []), '--min-sdk-version', '26',
      '--v4-signing-enabled', 'false', '--out', signed, aligned]);
    run(javaTool('java'), ['-jar', signer, 'verify', '--verbose', signed]);
    run(align, ['-c', '4', signed]);
    const metadata = run(aapt, ['dump', 'badging', signed], { capture: true });
    if (!metadata.startsWith(`package: name='app.racketjournal.local' versionCode='${versionCode}' versionName='${version}'`) ||
        !/^(?:minSdkVersion|sdkVersion):'26'\s*$/m.test(metadata) || !/^targetSdkVersion:'35'\s*$/m.test(metadata)) {
      throw new Error('The signed APK does not contain the expected package, SDK and version metadata');
    }
    await rename(signed, path.join(out, `TennisTrace-${version}.apk`));
    console.log(`Built and verified out/TennisTrace-${version}.apk`);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

try {
  await buildAndroid();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
