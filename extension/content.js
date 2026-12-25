// Reads the player on youtube.com and music.youtube.com once a second.
function read() {
  const shorts = location.pathname.startsWith("/shorts/");
  const player = document.querySelector(shorts ? "#shorts-player" : "#movie_player"); // not the hover previews
  const video = player?.querySelector("video");
  if (!video || !video.currentSrc || video.ended) return { id: null };
  if (player.classList.contains("ad-showing")) return null; // say nothing during ads
  // the title link names the video even while browsing other pages with the music still playing
  const link = player.querySelector("a.ytp-title-link")?.href;
  const id = (link && new URL(link).searchParams.get("v")) || (shorts ? location.pathname.split("/")[2] : new URLSearchParams(location.search).get("v"));
  return id ? { id, t: video.currentTime, playing: !video.paused } : { id: null };
}

const timer = setInterval(() => {
  const state = read();
  if (!state) return;
  try {
    chrome.runtime.sendMessage(state).catch(() => {});
  } catch {
    clearInterval(timer); // the extension was reloaded; this copy is orphaned
  }
}, 1000);
