use std::env;
use std::io::{self, ErrorKind, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::str;
use std::thread;
use std::time::{Duration, Instant};

struct Response {
    status: &'static str,
    mime: &'static str,
    body: &'static [u8],
    etag: Option<&'static str>,
    location: Option<String>,
}

fn text(status: &'static str) -> Response {
    Response { status, mime: "text/plain; charset=utf-8", body: status.as_bytes(), etag: None, location: None }
}

const STANDALONE_ROUTE: &str = concat!("/TennisTrace-", env!("CARGO_PKG_VERSION"), ".html");
const VALIDATORS: &str = include_str!("../../out/site.headers");

fn versioned_download(path: &str) -> bool {
    let Some(version) = path.strip_prefix("/TennisTrace-").and_then(|s| s.strip_suffix(".html")) else { return false; };
    let mut parts = version.split('.');
    for _ in 0..3 {
        if !parts.next().is_some_and(|p| !p.is_empty() && p.bytes().all(|c| c.is_ascii_digit())) { return false; }
    }
    parts.next().is_none()
}

fn resource(target: &str) -> Response {
    let (path, query) = target.split_once('?').unwrap_or((target, ""));
    if path == "/racket-journal.html" || (path != STANDALONE_ROUTE && versioned_download(path)) {
        let href = if query.is_empty() { STANDALONE_ROUTE.to_owned() } else { format!("{STANDALONE_ROUTE}?{query}") };
        return Response { location: Some(href), ..text("302 Found") };
    }
    let (mime, body): (&str, &[u8]) = match path {
        "/" | "/index.html" => ("text/html; charset=utf-8", include_bytes!("../../out/site/index.html")),
        STANDALONE_ROUTE => ("text/html; charset=utf-8", include_bytes!(concat!("../../out/site/TennisTrace-", env!("CARGO_PKG_VERSION"), ".html"))),
        "/api/example" => ("application/json; charset=utf-8", include_bytes!("../../out/site/api/example")),
        "/manifest.webmanifest" | "/manifest.json" => ("application/manifest+json", include_bytes!("../../out/site/manifest.webmanifest")),
        "/journal.webmanifest" => ("application/manifest+json", include_bytes!("../../out/site/journal.webmanifest")),
        "/journal.en.webmanifest" => ("application/manifest+json", include_bytes!("../../out/site/journal.en.webmanifest")),
        "/journal.es.webmanifest" => ("application/manifest+json", include_bytes!("../../out/site/journal.es.webmanifest")),
        "/sw.js" | "/service-worker.js" => ("application/javascript; charset=utf-8", include_bytes!("../../out/site/sw.js")),
        "/icon-192.png" => ("image/png", include_bytes!("../../out/site/icon-192.png")),
        "/icon-512.png" => ("image/png", include_bytes!("../../out/site/icon-512.png")),
        _ => return text("404 Not Found"),
    };
    let filename = if path == "/" { "index.html" } else { &path[1..] };
    let etag = VALIDATORS.lines().filter_map(|line| line.split_once('\t')).find(|(file, _)| *file == filename).map(|(_, digest)| digest);
    Response { status: "200 OK", mime, body, etag, location: None }
}

fn matches_validator(value: &str, digest: &str) -> bool {
    value.split(',').map(str::trim).any(|tag| {
        let tag = tag.strip_prefix("W/").unwrap_or(tag);
        tag == "*" || tag.strip_prefix('"').and_then(|s| s.strip_suffix('"')) == Some(digest)
    })
}

fn send(stream: &mut TcpStream, response: Response, head: bool) -> io::Result<()> {
    write!(stream, "HTTP/1.1 {}\r\nX-Content-Type-Options: nosniff\r\nCache-Control: no-cache\r\nConnection: close\r\n", response.status)?;
    if let Some(tag) = response.etag { write!(stream, "ETag: \"{tag}\"\r\n")?; }
    if let Some(url) = response.location { write!(stream, "Location: {url}\r\n")?; }
    if response.status == "405 Method Not Allowed" { write!(stream, "Allow: GET, HEAD\r\n")?; }
    if response.status == "304 Not Modified" { return stream.write_all(b"\r\n"); }
    write!(stream, "Content-Type: {}\r\nContent-Length: {}\r\n\r\n", response.mime, response.body.len())?;
    if !head { stream.write_all(response.body)?; }
    Ok(())
}

fn handle(mut stream: TcpStream) -> io::Result<()> {
    stream.set_write_timeout(Some(Duration::from_secs(8)))?;
    let deadline = Instant::now() + Duration::from_secs(5);
    let mut buffer = [0u8; 16_384];
    let mut filled = 0;
    loop {
        let remaining = deadline.saturating_duration_since(Instant::now());
        if remaining.is_zero() { return Ok(()); }
        stream.set_read_timeout(Some(remaining))?;
        let count = stream.read(&mut buffer[filled..])?;
        if count == 0 { return Ok(()); }
        let begin = filled.saturating_sub(3);
        filled += count;
        if buffer[begin..filled].windows(4).any(|window| window == b"\r\n\r\n") { break; }
        if filled == buffer.len() {
            let head = buffer.starts_with(b"HEAD ");
            return send(&mut stream, text("431 Request Header Fields Too Large"), head);
        }
    }

    let end = buffer[..filled].windows(4).position(|w| w == b"\r\n\r\n").unwrap_or(filled);
    let headers = match str::from_utf8(&buffer[..end]) {
        Ok(value) => value,
        Err(_) => return send(&mut stream, text("400 Bad Request"), false),
    };
    let mut lines = headers.split("\r\n");
    let mut fields = lines.next().unwrap_or("").split_ascii_whitespace();
    let method = fields.next().unwrap_or("");
    let target = fields.next().unwrap_or("");
    let version = fields.next().unwrap_or("");
    let head = method == "HEAD";
    let response = if !target.starts_with('/') || !target.bytes().all(|b| (0x21..=0x7e).contains(&b)) || fields.next().is_some() || !matches!(version, "HTTP/1.0" | "HTTP/1.1") {
        text("400 Bad Request")
    } else if method != "GET" && !head {
        text("405 Method Not Allowed")
    } else {
        let mut reply = resource(target);
        if let Some(digest) = reply.etag {
            if lines.filter_map(|line| line.split_once(':')).any(|(name, value)| {
                name.eq_ignore_ascii_case("if-none-match") && matches_validator(value, digest)
            }) { reply.status = "304 Not Modified"; }
        }
        reply
    };
    send(&mut stream, response, head)
}

fn serve(listener: TcpListener) -> io::Result<()> {
    loop {
        match listener.accept() {
            Ok((stream, _)) => {
                // A disconnected tab or a browser preconnection should only end its own request.
                let _ = handle(stream);
            }
            Err(error) if error.kind() == ErrorKind::Interrupted => continue,
            Err(error) => return Err(error),
        }
    }
}

fn main() -> io::Result<()> {
    let address = match env::var("TENNIS_BIND") {
        Ok(address) => address,
        Err(_) => {
            let port = env::var("JOURNAL_PORT").unwrap_or_else(|_| "8795".to_owned())
                .parse::<u16>().map_err(|_| io::Error::new(ErrorKind::InvalidInput, "Invalid JOURNAL_PORT"))?;
            format!("127.0.0.1:{port}")
        }
    };
    let listener = TcpListener::bind(address)?;
    eprintln!("Tennis Trace is listening on http://{}", listener.local_addr()?);
    for _ in 1..4 {
        let worker = listener.try_clone()?;
        thread::Builder::new().spawn(move || {
            if let Err(error) = serve(worker) { eprintln!("Listener stopped: {error}"); }
        })?;
    }
    serve(listener)
}
