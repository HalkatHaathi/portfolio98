import { createHash, timingSafeEqual } from "node:crypto";
import { createClient } from "redis";
import { live } from "../src/utils/nowPlaying.js";

const KEY = "nowplaying";
let memory = null; // local dev only

let client; // kept between calls while the function stays warm

async function redis(...command) {
  const url = process.env.REDIS_URL;
  if (!url) {
    if (process.env.VERCEL) throw new Error("No database: set REDIS_URL on the Vercel project");
    if (command[0] === "SET") memory = command[2];
    return memory;
  }
  if (!client?.isOpen) {
    client = createClient({ url, socket: { connectTimeout: 5000, reconnectStrategy: false } }); // a dropped link is remade by the next request
    client.on("error", () => {}); // the command that fails reports it
    await client.connect();
  }
  return client.sendCommand(command.map(String));
}

const hash = (s) => createHash("sha256").update(s).digest();
const allowed = (header = "") => Boolean(process.env.HOLO_KEY) && timingSafeEqual(hash(header), hash(`Bearer ${process.env.HOLO_KEY}`));

// the only fields that are ever stored, or null to clear
export function clean(body, now) {
  if (body?.id === null) return null;
  const { id, t, playing } = body ?? {};
  if (typeof id !== "string" || !/^[\w-]{11}$/.test(id) || !Number.isFinite(t) || t < 0 || t > 1e6 || typeof playing !== "boolean") return undefined;
  return { id, t, playing, at: now };
}

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const state = live(JSON.parse((await redis("GET", KEY)) || "null"), Date.now());
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3"); // visitors share one database read
      return res.status(200).json({ state });
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    if (!allowed(req.headers.authorization)) return res.status(401).json({ error: "Wrong key" });
    const state = clean(req.body, Date.now());
    if (state === undefined) return res.status(400).json({ error: "Bad request" });
    await redis("SET", KEY, JSON.stringify(state), "EX", 360);
    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(502).json({ error: error.message });
  }
}
