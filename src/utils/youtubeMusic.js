export const DEFAULT_TRACKS = [
  {
    id: "fJ9rUzIMcZQ",
    title: "Bohemian Rhapsody",
    channel: "Queen",
    thumbnail: "https://img.youtube.com/vi/fJ9rUzIMcZQ/hqdefault.jpg",
  },
  {
    id: "kXYiU_JCYtU",
    title: "Numb",
    channel: "Linkin Park",
    thumbnail: "https://img.youtube.com/vi/kXYiU_JCYtU/hqdefault.jpg",
  },
  {
    id: "RgKAFK5djSk",
    title: "See You Again",
    channel: "Wiz Khalifa",
    thumbnail: "https://img.youtube.com/vi/RgKAFK5djSk/hqdefault.jpg",
  },
  {
    id: "hT_nvWreIhg",
    title: "Counting Stars",
    channel: "OneRepublic",
    thumbnail: "https://img.youtube.com/vi/hT_nvWreIhg/hqdefault.jpg",
  },
  {
    id: "OPf0YbXqDm0",
    title: "Uptown Funk",
    channel: "Mark Ronson",
    thumbnail: "https://img.youtube.com/vi/OPf0YbXqDm0/hqdefault.jpg",
  },
];

const YTM_CLIENT_KEY = "AIzaSyC9XL3ZjWddXya6X74dJoCTL-WEYFDNX30";
const YTM_SONGS_FILTER = "EgWKAQIIAWoMEA4QChADEAQQCRAF";

const getClientVersion = () => {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `1.${stamp}.01.00`;
};

const normalizeTrack = ({ id, title, channel, thumbnail }) => ({
  id,
  title: title.trim(),
  channel: channel.trim(),
  thumbnail: thumbnail || `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
});

const getTextRuns = (node) =>
  (node?.runs || []).map((run) => run.text || "").join("").trim();

const pickThumbnail = (thumbnails = []) => {
  if (!thumbnails.length) return "";
  return thumbnails[thumbnails.length - 1]?.url || thumbnails[0]?.url || "";
};

const parseSongRenderer = (renderer) => {
  if (!renderer) return null;

  const videoId =
    renderer?.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer
      ?.playNavigationEndpoint?.watchEndpoint?.videoId ||
    renderer?.playButton?.buttonRenderer?.navigationEndpoint?.watchEndpoint?.videoId;

  const title = getTextRuns(
    renderer?.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text
  );

  const artistText = getTextRuns(
    renderer?.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text
  );

  const artist =
    artistText
      .split("•")[0]
      ?.replace(/\s*-\s*Single$/i, "")
      .replace(/\s*-\s*Album$/i, "")
      .trim() || "Unknown artist";

  const thumbnail = pickThumbnail(
    renderer?.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || []
  );

  if (!videoId || !title) return null;

  return normalizeTrack({
    id: videoId,
    title,
    channel: artist,
    thumbnail,
  });
};

const parseTopSongResult = (cardRenderer) => {
  if (!cardRenderer) return null;

  const videoId =
    cardRenderer?.onTap?.watchEndpoint?.videoId ||
    cardRenderer?.title?.runs?.[0]?.navigationEndpoint?.watchEndpoint?.videoId;

  const title = getTextRuns(cardRenderer?.title) || getTextRuns(cardRenderer?.headline);

  const artistText = getTextRuns(cardRenderer?.subtitle);
  const artist = artistText.split("•")[0]?.trim() || "Unknown artist";

  const thumbnail = pickThumbnail(cardRenderer?.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails || []);

  if (!videoId || !title) return null;

  return normalizeTrack({
    id: videoId,
    title,
    channel: artist,
    thumbnail,
  });
};

const extractSongResults = (data) => {
  const tracks = [];
  const seen = new Set();

  const addTrack = (track) => {
    if (!track || seen.has(track.id)) return;
    seen.add(track.id);
    tracks.push(track);
  };

  const sections =
    data?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content
      ?.sectionListRenderer?.contents ||
    data?.contents?.sectionListRenderer?.contents ||
    [];

  for (const section of sections) {
    if (section.musicCardShelfRenderer) {
      addTrack(parseTopSongResult(section.musicCardShelfRenderer));

      const shelfItems = section.musicCardShelfRenderer?.contents || [];
      for (const item of shelfItems) {
        addTrack(parseSongRenderer(item.musicResponsiveListItemRenderer));
      }
    }

    const shelfItems = section.musicShelfRenderer?.contents || [];
    for (const item of shelfItems) {
      addTrack(parseSongRenderer(item.musicResponsiveListItemRenderer));
    }
  }

  return tracks;
};

const searchYouTubeMusicCatalog = async (query) => {
  const url = `/api/ytmusic/search?alt=json&key=${YTM_CLIENT_KEY}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      context: {
        client: {
          clientName: "WEB_REMIX",
          clientVersion: getClientVersion(),
          hl: "en",
          gl: "US",
        },
      },
      query,
      params: YTM_SONGS_FILTER,
    }),
  });

  const raw = await response.text();
  let data = {};

  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error(
      response.status === 404
        ? "YouTube Music search failed: API route not found on this deployment."
        : "YouTube Music search failed: Unexpected server response."
    );
  }

  if (!response.ok) {
    const reason =
      data?.error?.message ||
      (response.status === 404
        ? "Search API is unavailable on this deployment."
        : `Request failed (${response.status}).`);
    throw new Error(`YouTube Music search failed: ${reason}`);
  }

  return extractSongResults(data);
};

export const searchYouTubeMusic = async (query) => {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const results = await searchYouTubeMusicCatalog(trimmed);

  if (!results.length) {
    throw new Error("No songs found. Try a different search term.");
  }

  return results.slice(0, 15);
};

export const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};
