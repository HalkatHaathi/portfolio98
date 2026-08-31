import { atom } from "recoil";

import {
  getStoredWallpaperId,
  persistWallpaperId,
} from "../utils/wallpaperStorage";

const wallpaperPersistenceEffect = ({ setSelf, onSet }) => {
  const stored = getStoredWallpaperId();
  if (stored) {
    setSelf(stored);
  }

  onSet((newValue) => {
    persistWallpaperId(newValue);
  });
};

export const wallpaperAtom = atom({
  key: "wallpaperAtom",
  default: getStoredWallpaperId() || "teal",
  effects: [wallpaperPersistenceEffect],
});

export const wallpaperWindowAtom = atom({
  key: "wallpaperWindowAtom",
  default: false,
});
