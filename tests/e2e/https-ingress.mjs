// Ingress HTTPS khusus pengujian: meniru proxy produksi (TLS + header IP tepercaya) di depan `next start`.
import { readFileSync } from "node:fs";
import http from "node:http";
import https from "node:https";

const { RTI_INGRESS_SHARED_SECRET: key, E2E_CERT, E2E_KEY } = process.env;
if (!key || !E2E_CERT || !E2E_KEY) throw new Error("RTI_INGRESS_SHARED_SECRET, E2E_CERT, dan E2E_KEY wajib diisi.");

https.createServer({ cert: readFileSync(E2E_CERT), key: readFileSync(E2E_KEY) }, (request, response) => {
  const upstream = http.request({
    host: "127.0.0.1",
    port: 3000,
    method: request.method,
    path: request.url,
    headers: { ...request.headers, "x-rti-client-ip": "192.0.2.44", "x-rti-ingress-key": key, "x-forwarded-proto": "https" },
  }, (result) => {
    response.writeHead(result.statusCode ?? 502, result.headers);
    result.pipe(response);
  });
  upstream.on("error", () => { if (!response.headersSent) response.writeHead(502); response.end(); });
  request.pipe(upstream);
}).listen(3443, "127.0.0.1");
