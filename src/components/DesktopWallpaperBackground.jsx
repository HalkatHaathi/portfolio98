import React from "react";

import { getWallpaperById } from "../data/wallpapers";

const DesktopWallpaperBackground = ({
  wallpaperId,
  className = "",
  children,
  ...props
}) => {
  const activeWallpaper = getWallpaperById(wallpaperId);

  return (
    <div
      className={`desktop-area desktop-wallpaper ${
        activeWallpaper.image
          ? "desktop-wallpaper-has-image"
          : `desktop-wallpaper-${activeWallpaper.id}`
      } ${className}`.trim()}
      {...props}
    >
      {activeWallpaper.image ? (
        <>
          <div
            className="desktop-wallpaper-photo"
            style={{ backgroundImage: `url(${activeWallpaper.image})` }}
            aria-hidden="true"
          />
          <div className="desktop-wallpaper-scanlines" aria-hidden="true" />
        </>
      ) : null}
      {children}
    </div>
  );
};

export default DesktopWallpaperBackground;
