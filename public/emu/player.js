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

async function library() {
  const names = await run("games", "readonly", (s) => s.getAllKeys());
  $("list").replaceChildren(...names.map((name) => {
    const li = document.createElement("li");
    const play = Object.assign(document.createElement("button"), { textContent: `▶ ${name}` });
    play.onclick = () => run("games", "readonly", (s) => s.get(name)).then(start).catch(fail("Could not open the game"));
    const remove = Object.assign(document.createElement("button"), { textContent: "remove" });
    remove.setAttribute("aria-label", `Remove ${name}`);
    remove.onclick = () => {
      if (confirm(`Remove ${name} from this list? Its saves are kept.`)) run("games", "readwrite", (s) => s.delete(name)).then(library).catch(fail("Could not remove it"));
    };
    li.append(play, remove);
    return li;
  }));
}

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
  });
}

// the room listens for Escape, but key presses in this frame never reach it
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && window.parent !== window) window.parent.dispatchEvent(new window.parent.KeyboardEvent("keydown", { key: "Escape" }));
});

// what the buttons around the screen call
let game = null; // name of the game once it is running
window.gameboy = {
  press(button, down) {
    if (game) window.EJS_emulator.gameManager.simulateInput(0, button, down ? 1 : 0);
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

library().catch(fail("Saving is not available in this browser"));
