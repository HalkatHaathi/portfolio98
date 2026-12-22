import assert from "node:assert";
import { usableStations } from "./radio.js";

const s = (name, url, tags = "bollywood", hls = 0) => ({ name, url_resolved: url, tags, hls });
assert.deepStrictEqual(
  usableStations([s(" Good ", "https://a"), s("Plain", "http://b"), s("Talk", "https://c", "news"), s("Seg", "https://e", "hindi", 1), { ...s("Token", "https://t?zt=1"), url: "https://t" }]),
  [{ name: "Good", url: "https://a" }, { name: "Token", url: "https://t" }],
);
console.log("radio ok");
