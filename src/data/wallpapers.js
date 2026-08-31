const PATTERN_WALLPAPERS = [
  {
    id: "teal",
    name: "Classic Teal",
    type: "pattern",
    previewClass: "wallpaper-preview-teal",
  },
  {
    id: "gray",
    name: "Windows Gray",
    type: "pattern",
    previewClass: "wallpaper-preview-gray",
  },
  {
    id: "blue",
    name: "Ocean Blue",
    type: "pattern",
    previewClass: "wallpaper-preview-blue",
  },
  {
    id: "purple",
    name: "Plum",
    type: "pattern",
    previewClass: "wallpaper-preview-purple",
  },
];

const wallpaperImages = import.meta.glob(
  "../assets/desktop_wallpapers/*.{jpg,jpeg,png,webp,gif}",
  { eager: true, import: "default" }
);

const IMAGE_WALLPAPERS = Object.entries(wallpaperImages)
  .map(([path, url]) => {
    const filename = path.split("/").pop() ?? "";
    const name = filename.replace(/\.[^.]+$/, "");
    const id = name.toLowerCase().replace(/_/g, "-");

    return {
      id,
      name,
      type: "image",
      image: url,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const WALLPAPERS = [...PATTERN_WALLPAPERS, ...IMAGE_WALLPAPERS];

export const getWallpaperById = (id) =>
  WALLPAPERS.find((wallpaper) => wallpaper.id === id) || WALLPAPERS[0];
