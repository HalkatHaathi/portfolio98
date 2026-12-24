// The Game Boy's library and player. The emulator itself is EmulatorJS 4.2.3 (GPL-3.0, see LICENSE) running mGBA.
const $ = (id) => document.getElementById(id);
const fail = (what) => (e) => { $("error").textContent = `${what}: ${e?.message || e}`; };

const open = new Promise((resolve, reject) => {
  const req = indexedDB.open("portfolio-gameboy", 1);
  req.onupgradeneeded = () => { req.result.createObjectStore("games"); req.result.createObjectStore("states"); };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const run = async (store, mode, fn) => {
  const db = await open;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
};

// proper names by the cartridge's game code; anything else goes by its file name
const TITLES = { BZME: "The Legend of Zelda: The Minish Cap", AX4P: "Super Mario Advance 4", BPEE: "Pokémon Emerald" };

// the row of covers, looping like a console's home screen: {title, art, open(), remove?()}
let shelf = [];
let picked = 0;

function choose(i) {
  const n = shelf.length;
  if (!n) return;
  picked = ((i % n) + n) % n;
  const focused = $("list").contains(document.activeElement);
  shelf.forEach((g, j) => {
    // how many places right of the middle, going whichever way round is shorter
    const off = ((j - picked + n + Math.floor((n - 1) / 2)) % n) - Math.floor((n - 1) / 2);
    g.card.style.setProperty("--off", off);
    g.card.classList.toggle("picked", off === 0);
    g.card.style.visibility = Math.abs(off) > 1 ? "hidden" : "visible";
    g.card.tabIndex = off === 0 ? 0 : -1;
  });
  if (focused) shelf[picked].card.focus();
  $("remove").hidden = !shelf[picked].remove;
}
const play = () => Promise.resolve(shelf[picked]?.open()).catch(fail("Could not open the game"));

// games that ship with the site: public/games/games.json
async function bundled() {
  const res = await fetch("/games/games.json");
  if (!res.ok) throw new Error(res.status);
  return (await res.json()).map(({ file, art, title }) => ({
    title,
    art: art && `/games/${encodeURIComponent(art)}`,
    async open() {
      const rom = await fetch(`/games/${encodeURIComponent(file)}`);
      if (!rom.ok) throw new Error(`${file}: ${rom.status}`);
      start(new File([await rom.blob()], file));
    },
  }));
}

// the visitor's own, kept in their browser
async function added() {
  const names = await run("games", "readonly", (s) => s.getAllKeys());
  return Promise.all(names.map(async (name) => {
    const file = await run("games", "readonly", (s) => s.get(name));
    // the picture is the game's own screen from last time
    const shot = await run("states", "readonly", (s) => s.get(`thumb:${name}`));
    const title = TITLES[await file.slice(0xac, 0xb0).text()] ?? name.replace(/\.[^.]+$/, "");
    return {
      title,
      art: shot && URL.createObjectURL(shot),
      open: () => start(file),
      remove() {
        if (!confirm(`Remove ${title} from this list? Its saves are kept.`)) return;
        run("games", "readwrite", (s) => s.delete(name)).then(() => run("states", "readwrite", (s) => s.delete(`thumb:${name}`))).then(library).catch(fail("Could not remove it"));
      },
    };
  }));
}

async function library() {
  // either list failing must not hide the other
  const [ours, theirs] = await Promise.all([
    bundled().catch((e) => (fail("Could not load the site's games")(e), [])),
    added().catch((e) => (fail("Saving is not available in this browser")(e), [])),
  ]);
  shelf = [...ours, ...theirs];
  $("list").replaceChildren(...shelf.map((g, i) => {
    const card = Object.assign(document.createElement("button"), { className: "card" });
    const cover = document.createElement(g.art ? "img" : "span");
    cover.className = "cover";
    if (g.art) Object.assign(cover, { src: g.art, alt: "" });
    else cover.textContent = "no picture yet";
    card.append(cover, Object.assign(document.createElement("span"), { className: "name", textContent: g.title }));
    card.onclick = () => (i === picked ? play() : choose(i));
    g.card = card;
    return card;
  }));
  $("shelf").hidden = !shelf.length;
  choose(picked);
}

$("prev").onclick = () => choose(picked - 1);
$("next").onclick = () => choose(picked + 1);
$("remove").onclick = () => shelf[picked]?.remove?.();

$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  // keep it for next time; if the browser has no room, still play it now
  await run("games", "readwrite", (s) => s.put(file, file.name)).catch(fail("Could not remember this game"));
  start(file);
};

function start(file) {
  $("library").style.display = "none";
  $("player").style.display = "flex";
  const name = file.name.replace(/\.[^.]+$/, "");
  // no update check: nothing here should call home
  window.EmulatorJS.prototype.checkForUpdates = () => {};
  const emu = new window.EmulatorJS("#game", {
    gameUrl: file,
    gameName: name,
    system: "gba",
    dataPath: "/emu/data/",
    color: "#5b6b47",
    defaultOptions: { "save-state-location": "browser", "save-save-interval": "30" },
  });
  window.EJS_emulator = emu;
  emu.on("start", () => {
    game = file.name;
    // write the in-game save to the browser often, so closing the Game Boy loses nothing
    const flush = () => {
      emu.gameManager.saveSaveFiles();
      emu.gameManager.FS.syncfs(false, () => {});
    };
    setInterval(flush, 5000);
    addEventListener("pagehide", flush);
    const snap = async () => {
      const png = await emu.gameManager.screenshot();
      // a blank frame compresses to almost nothing: keep the last real picture instead
      if (png.length > 1500) await run("states", "readwrite", (s) => s.put(new Blob([png], { type: "image/png" }), `thumb:${file.name}`));
    };
    setInterval(snap, 10000); // a frame caught mid-fade is replaced by the next one
  });
}

// the room listens for Escape, but key presses in this frame never reach it
addEventListener("keydown", (e) => {
  if (!game && $("library").style.display !== "none" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) choose(picked + (e.key === "ArrowLeft" ? -1 : 1));
  if (e.key === "Escape" && window.parent !== window) window.parent.dispatchEvent(new window.parent.KeyboardEvent("keydown", { key: "Escape" }));
});

// what the buttons around the screen call
let game = null; // name of the game once it is running
window.gameboy = {
  press(button, down) {
    if (game) window.EJS_emulator.gameManager.simulateInput(0, button, down ? 1 : 0);
    else if (down && $("library").style.display !== "none") {
      // on the menu the Game Boy's own buttons pick and play (libretro: left 6, right 7, A 8, start 3)
      if (button === 6 || button === 7) choose(picked + (button === 6 ? -1 : 1));
      else if (button === 8 || button === 3) play();
    }
  },
  // three save states per game, kept across visits
  async state(n, saving) {
    if (!game) return null;
    const { gameManager } = window.EJS_emulator;
    const key = `${game}#${n}`;
    try {
      if (saving) {
        await run("states", "readwrite", (s) => s.put(gameManager.getState(), key));
        return `saved to slot ${n}`;
      }
      const state = await run("states", "readonly", (s) => s.get(key));
      if (!state) return `slot ${n} is empty`;
      gameManager.loadState(state);
      return `loaded slot ${n}`;
    } catch (e) {
      return `could not ${saving ? "save" : "load"}: ${e?.message || e}`;
    }
  },
  games: () => location.reload(),
};

library();
