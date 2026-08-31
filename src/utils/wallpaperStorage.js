import { WALLPAPERS } from "../data/wallpapers";

export const WALLPAPER_STORAGE_KEY = "portfolio98-wallpaper";

export const getStoredWallpaperId = () => {
  try {
    const stored = localStorage.getItem(WALLPAPER_STORAGE_KEY);
    if (stored && WALLPAPERS.some((wallpaper) => wallpaper.id === stored)) {
      return stored;
    }
  } catch {
    // localStorage may be unavailable in private browsing or SSR
  }
  return null;
};

export const persistWallpaperId = (id) => {
  try {
    localStorage.setItem(WALLPAPER_STORAGE_KEY, id);
  } catch {
    // ignore write failures
  }
};
