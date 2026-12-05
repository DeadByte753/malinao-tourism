// Minimal static server for local preview: node .claude/dev-server.js
const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT) || 8080;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath.endsWith("/")) urlPath += "index.html";
    const file = path.join(root, urlPath);
    if (!file.startsWith(root)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end("Not found");
      }
      const type = types[path.extname(file)] || "application/octet-stream";
      // Compress text the way a real host does, so local audits match production.
      const gzip = /^(text|application\/json)/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
      res.writeHead(200, {
        "Content-Type": type,
        "Cache-Control": "no-cache",
        ...(gzip ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" } : {})
      });
      res.end(gzip ? zlib.gzipSync(data) : data);
    });
  })
  .listen(port, () => console.log(`Serving ${root} at http://localhost:${port}`));
