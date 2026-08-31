export const YTM_ORIGIN = "https://music.youtube.com";

export const YTM_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export const getYtmClientVersion = () => {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `1.${stamp}.01.00`;
};

export const getYtmProxyHeaders = (clientVersion = getYtmClientVersion()) => ({
  Origin: YTM_ORIGIN,
  Referer: `${YTM_ORIGIN}/`,
  "User-Agent": YTM_USER_AGENT,
  "x-youtube-client-name": "67",
  "x-youtube-client-version": clientVersion,
});
