const $ = (id) => document.getElementById(id);
chrome.storage.local.get({ share: false, site: "https://portfolio98-gilt.vercel.app", key: "" }).then((c) => {
  $("share").checked = c.share;
  $("site").value = c.site;
  $("key").value = c.key;
});
$("share").onchange = () => chrome.storage.local.set({ share: $("share").checked });
for (const id of ["site", "key"]) $(id).onchange = () => chrome.storage.local.set({ [id]: $(id).value.trim() });
const show = (s) => ($("status").textContent = s || "");
chrome.storage.session.get("status").then((c) => show(c.status));
chrome.storage.onChanged.addListener((changes, area) => area === "session" && changes.status && show(changes.status.newValue));
