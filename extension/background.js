import { pick } from "./pick.js";

const DEFAULTS = { share: false, site: "https://portfolio98-gilt.vercel.app", key: "" };
const settings = () => chrome.storage.local.get(DEFAULTS);
const followed = async () => (await chrome.storage.session.get({ s: {} })).s;

async function post(body) {
  const { site, key } = await settings();
  let status;
  try {
    const r = await fetch(new URL("/api/nowplaying", site), { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    status = r.ok ? (body.id ? `Sharing (${body.playing ? "playing" : "paused"})` : "Nothing playing") : `The site said no: ${(await r.json().catch(() => ({}))).error || r.status}`;
  } catch {
    status = "Could not reach the site";
  }
  await chrome.storage.session.set({ status });
}

// one at a time, so two tabs reporting together cannot overwrite each other
let queue = Promise.resolve();
const next = (job) => (queue = queue.then(job).catch(console.error));

async function report(msg, tab) {
  if (!(await settings()).share) return;
  const [s, out] = pick(await followed(), msg, tab, Date.now());
  await chrome.storage.session.set({ s });
  if (out) await post(out);
}

async function forget(tab) {
  const s = await followed();
  if (tab !== undefined && s.tab !== tab) return;
  await chrome.storage.session.set({ s: {} });
  if (s.last || tab === undefined) await post({ id: null });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.tab && !sender.tab.incognito) next(() => report(msg, sender.tab.id));
});
chrome.tabs.onRemoved.addListener((tab) => next(() => forget(tab)));
// switching sharing off clears the hologram at once
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.share?.newValue === false) next(() => forget());
});
