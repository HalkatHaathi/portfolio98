let loadingPromise = null;

const loadYouTubeIframeApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById("youtube-iframe-api");
    if (existing) {
      const wait = setInterval(() => {
        if (window.YT?.Player) {
          clearInterval(wait);
          resolve(window.YT);
        }
      }, 100);
      setTimeout(() => {
        clearInterval(wait);
        if (window.YT?.Player) resolve(window.YT);
        else reject(new Error("YouTube IFrame API failed to initialize"));
      }, 10000);
      return;
    }

    window.onYouTubeIframeAPIReady = () => resolve(window.YT);

    const script = document.createElement("script");
    script.id = "youtube-iframe-api";
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error("Failed to load YouTube IFrame API"));
    document.body.appendChild(script);
  });

  return loadingPromise;
};

export default loadYouTubeIframeApi;
