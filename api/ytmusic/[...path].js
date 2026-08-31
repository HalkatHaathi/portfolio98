import {
  YTM_ORIGIN,
  getYtmClientVersion,
  getYtmProxyHeaders,
} from "../../lib/ytmusicProxyHeaders.js";

export default async function handler(req, res) {
  const pathParts = req.query.path;
  const endpoint = Array.isArray(pathParts) ? pathParts.join("/") : pathParts || "";
  const queryIndex = req.url.indexOf("?");
  const queryString = queryIndex >= 0 ? req.url.slice(queryIndex) : "";
  const targetUrl = `${YTM_ORIGIN}/youtubei/v1/${endpoint}${queryString}`;

  const clientVersion = getYtmClientVersion();
  const headers = {
    ...getYtmProxyHeaders(clientVersion),
    "Content-Type": "application/json",
  };

  const upstream = await fetch(targetUrl, {
    method: req.method,
    headers,
    body: req.method === "GET" || req.method === "HEAD" ? undefined : JSON.stringify(req.body),
  });

  const body = await upstream.text();
  res.status(upstream.status).setHeader("Content-Type", "application/json").send(body);
}
