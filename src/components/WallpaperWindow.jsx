import React, { useEffect, useState } from "react";

import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";
import Settings from "../assets/icons/Desktop/Settings.png";

import { useRecoilState } from "recoil";
import { wallpaperFullscreenAtom } from "../atoms/watom";
import { wallpaperAtom, wallpaperWindowAtom } from "../atoms/wallpaperatom";
import { wallpaperMinimizeAtom } from "../atoms/minimizeatom";
import { WALLPAPERS } from "../data/wallpapers";

const WINDOW_WIDTH = 520;
const WINDOW_HEIGHT = 420;
const HEADER_HEIGHT = 32;
const ACTION_HEIGHT = 44;
const FOOTER_HEIGHT = 28;

const win98BtnClass =
  "font-vt text-xs px-3 py-0.5 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-b-white active:border-r-white";

const centerPosition = () => ({
  x: Math.max(16, (window.innerWidth - WINDOW_WIDTH) / 2),
  y: Math.max(16, (window.innerHeight - WINDOW_HEIGHT - 48) / 2),
});

const WallpaperWindow = () => {
  const [, setWallpaperWindow] = useRecoilState(wallpaperWindowAtom);
  const [selectedWallpaper, setSelectedWallpaper] = useRecoilState(wallpaperAtom);
  const [isFullScreen, setIsFullScreen] = useRecoilState(wallpaperFullscreenAtom);
  const [isMinimized, setIsMinimized] = useRecoilState(wallpaperMinimizeAtom);
  const [previewWallpaper, setPreviewWallpaper] = useState(selectedWallpaper);
  const [position, setPosition] = useState(centerPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const contentHeight =
    WINDOW_HEIGHT - HEADER_HEIGHT - ACTION_HEIGHT - FOOTER_HEIGHT - 8;

  useEffect(() => {
    setPreviewWallpaper(selectedWallpaper);
  }, [selectedWallpaper]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isFullScreen) {
        setIsFullScreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreen, setIsFullScreen]);

  const handleMouseDown = (e) => {
    if (e.target.closest(".window-menu")) return;
    setIsDragging(true);
    setOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClose = () => {
    setWallpaperWindow(false);
    setIsMinimized(false);
  };

  const handleApply = () => {
    setSelectedWallpaper(previewWallpaper);
    handleClose();
  };

  return (
    <div
      className={`${
        isMinimized ? "hidden" : "flex"
      } absolute z-[9993] text-black cursor-default ${
        isFullScreen ? "inset-0 w-full h-full" : ""
      } flex-col bg-[#bbc3c4] p-1`}
      id="wallpaper-window"
      style={
        isFullScreen
          ? undefined
          : {
              width: `${WINDOW_WIDTH}px`,
              height: `${WINDOW_HEIGHT}px`,
              left: `${position.x}px`,
              top: `${position.y}px`,
            }
      }
    >
      <div
        className="window-heading shrink-0 bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex flex-row justify-center items-center px-2">
          <img src={Settings} alt="" className="w-[24px] h-[24px]" />
          <h4 className="text-white font-bold px-2 py-1 text-sm">Display Properties</h4>
        </div>
        <div className="window-menu flex flex-row gap-1 px-1">
          <img
            src={Minimize}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={() => setIsMinimized(true)}
          />
          <img
            src={Maximize}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={() => setIsFullScreen(!isFullScreen)}
          />
          <img
            src={Cross}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={handleClose}
          />
        </div>
      </div>

      <div
        className="wallpaper-content flex-1 min-h-0 flex flex-col bg-[#c0c0c0] overflow-hidden"
        style={isFullScreen ? undefined : { height: `${contentHeight + ACTION_HEIGHT}px` }}
      >
        <div className="flex-1 min-h-0 overflow-auto p-3">
          <p className="font-vt text-xs mb-3">Select a background wallpaper:</p>
          <div className="wallpaper-grid">
            {WALLPAPERS.map((wallpaper) => {
              const isSelected = previewWallpaper === wallpaper.id;

              return (
                <button
                  key={wallpaper.id}
                  type="button"
                  className={`wallpaper-option ${isSelected ? "wallpaper-option-selected" : ""}`}
                  onClick={() => setPreviewWallpaper(wallpaper.id)}
                >
                  {wallpaper.image ? (
                    <div
                      className="wallpaper-preview wallpaper-preview-image"
                      style={{ backgroundImage: `url(${wallpaper.image})` }}
                    />
                  ) : (
                    <div className={`wallpaper-preview ${wallpaper.previewClass}`} />
                  )}
                  <span className="wallpaper-option-label font-vt text-[10px]">
                    {wallpaper.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="wallpaper-actions shrink-0 flex justify-end gap-2 px-3 py-2 bg-[#c0c0c0] border-t border-[#808080]">
          <button type="button" className={win98BtnClass} onClick={handleApply}>
            OK
          </button>
          <button type="button" className={win98BtnClass} onClick={handleClose}>
            Cancel
          </button>
        </div>
      </div>

      <footer
        id="window-footer"
        className="shrink-0 bg-[#bbc3c4] flex flex-row w-full justify-center items-center"
      >
        <div></div>
        <div></div>
      </footer>
    </div>
  );
};

export default WallpaperWindow;
