import React, { useEffect, useState } from "react";

import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

import { useRecoilState } from "recoil";
import { paintAtom, paintFullscreenAtom } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { paintMinimizeAtom } from "../atoms/minimizeatom";

const WINDOW_WIDTH = 720;
const WINDOW_HEIGHT = 520;
const HEADER_HEIGHT = 32;
const FOOTER_HEIGHT = 28;

const centerPosition = () => ({
  x: Math.max(16, (window.innerWidth - WINDOW_WIDTH) / 2),
  y: Math.max(16, (window.innerHeight - WINDOW_HEIGHT - 48) / 2),
});

const PaintWindow = ({ icon, heading }) => {
  const [, setPaintWindow] = useRecoilState(paintAtom);
  const [isFullScreen, setIsFullScreen] = useRecoilState(paintFullscreenAtom);
  const [isMinimized, setIsMinimized] = useRecoilState(paintMinimizeAtom);
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);

  const [position, setPosition] = useState(centerPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const contentHeight = WINDOW_HEIGHT - HEADER_HEIGHT - FOOTER_HEIGHT - 8;

  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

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

  return (
    <div
      className={`${
        isMinimized ? "hidden" : "flex"
      } absolute z-[9997] text-black cursor-default ${
        isFullScreen ? "inset-0 w-full h-full" : ""
      } flex-col bg-[#bbc3c4] p-1`}
      id="paint-window"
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
          <img src={icon} alt="" className="w-[24px] h-[24px]" />
          <h4 className="text-white font-bold px-2 py-1 text-sm">{heading}</h4>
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
            onClick={() => {
              setPaintWindow(false);
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <div
        className="paint-content flex-1 min-h-0 bg-white overflow-hidden"
        style={
          isFullScreen
            ? undefined
            : { width: "100%", height: `${contentHeight}px` }
        }
      >
        <iframe
          src="https://jspaint.app"
          title="Paint"
          className="w-full h-full border-0 bg-white"
          allow="clipboard-read; clipboard-write"
        />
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

export default PaintWindow;
