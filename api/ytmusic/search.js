const YTM_ORIGIN = "https://music.youtube.com";

const YTM_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const getYtmClientVersion = () => {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `1.${stamp}.01.00`;
};

const getYtmProxyHeaders = (clientVersion = getYtmClientVersion()) => ({
  Origin: YTM_ORIGIN,
  Referer: `${YTM_ORIGIN}/`,
  "User-Agent": YTM_USER_AGENT,
  "x-youtube-client-name": "67",
  "x-youtube-client-version": clientVersion,
});

const buildQueryString = (query = {}) => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value == null) continue;

    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
      continue;
    }

    params.set(key, value);
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
};

const readRequestBody = (req) => {
  if (req.method === "GET" || req.method === "HEAD") return undefined;
  if (typeof req.body === "string") return req.body;
  if (req.body && typeof req.body === "object") return JSON.stringify(req.body);
  return undefined;
};

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed." } });
  }

  try {
    const queryString = buildQueryString(req.query);
    const targetUrl = `${YTM_ORIGIN}/youtubei/v1/search${queryString}`;
    const clientVersion = getYtmClientVersion();
    const requestBody = readRequestBody(req);

    if (!requestBody) {
      return res.status(400).json({ error: { message: "Missing search request body." } });
    }

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        ...getYtmProxyHeaders(clientVersion),
        "Content-Type": "application/json",
      },
      body: requestBody,
    });

    const body = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", "application/json").send(body);
  } catch (error) {
    res.status(502).json({
      error: {
        message: error?.message || "YouTube Music proxy failed.",
      },
    });
  }
}
