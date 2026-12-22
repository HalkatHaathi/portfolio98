// A distant-sounding Indian radio. A few stations that are known to work lead the dial; the rest come from the open
// radio-browser.info directory, so dead ones get replaced without a code change. Only https streams that allow cross-origin
// use can be muffled; any other fails to load and the dial moves on.
const FAVOURITES = [
  { name: "Hindi Gold Radio", url: "https://azuracast.vibesounds.in:8010/radio.mp3" },
  { name: "BIG 92.7 FM", url: "https://stream.zeno.fm/dbstwo3dvhhtv" },
  { name: "Hungama Bollywood Dil Se", url: "https://stream.zeno.fm/143d7gty24zuv" },
  { name: "Bollywood 90s", url: "https://www.desizoneradio.com/relay3" },
  { name: "Bollywood 2010s", url: "https://drive.uber.radio/uber/bollywood2010s/icecast.audio" },
];
const DIRECTORY = "https://de1.api.radio-browser.info/json/stations/search?countrycode=IN&language=hindi&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=30";
const NOT_MUSIC = /news|bhakti|bhajan|devotional|sermon|quran|gospel/i;

export const usableStations = (list) =>
  list
    // the resolved address of some stations carries a token that expires, so prefer the listed one
    .map((s) => ({ name: s.name.trim().slice(0, 80), url: s.url?.startsWith("https://") ? s.url : s.url_resolved, skip: s.hls || NOT_MUSIC.test(`${s.name} ${s.tags}`) }))
    .filter((s) => !s.skip && s.url?.startsWith("https://") && !FAVOURITES.some((f) => f.url === s.url))
    .map(({ name, url }) => ({ name, url }));

export function createRadio(wire, onStation) {
  const el = new Audio();
  el.crossOrigin = "anonymous";
  el.preload = "none";
  let stations = FAVOURITES;
  let at = 0;
  let failed = 0; // dead stations in a row
  let wanted = false;
  let wired = false;
  fetch(DIRECTORY)
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => { stations = [...FAVOURITES, ...usableStations(list)]; })
    .catch(() => {}); // directory down: the favourites alone

  const tune = () => {
    el.src = stations[at].url;
    el.play().catch(() => {});
    onStation(stations[at].name);
  };
  el.addEventListener("error", () => {
    if (!wanted) return;
    failed += 1;
    at = (at + 1) % stations.length;
    if (failed < stations.length) tune();
    else {
      failed = 0;
      wanted = false;
      onStation(null);
    }
  });

  el.addEventListener("playing", () => { failed = 0; });

  return {
    next() {
      if (!wanted) return;
      at = (at + 1) % stations.length;
      tune();
    },
    get on() {
      return wanted;
    },
    // call from a click or key press: browsers only start audio from one
    play() {
      if (!wired) {
        wire(el);
        wired = true;
      }
      wanted = true;
      tune();
    },
    stop() {
      wanted = false;
      el.pause();
      el.removeAttribute("src");
      el.load();
      onStation(null);
    },
  };
}
