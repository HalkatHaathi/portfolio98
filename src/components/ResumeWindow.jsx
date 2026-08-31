import React, { useEffect, useState } from "react";

import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

import { useRecoilState } from "recoil";
import { fileAtom, resumeFullscreenAtom } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { fileMinimizeAtom } from "../atoms/minimizeatom";

const RESUME_URL = "/resume.pdf";

const WINDOW_WIDTH = 800;
const WINDOW_HEIGHT = 560;
const HEADER_HEIGHT = 32;
const TOOLBAR_HEIGHT = 36;
const FOOTER_HEIGHT = 28;
const BASE_FRAME_HEIGHT = 720;

const centerPosition = () => ({
  x: Math.max(16, (window.innerWidth - WINDOW_WIDTH) / 2),
  y: Math.max(16, (window.innerHeight - WINDOW_HEIGHT - 48) / 2),
});

const win98BtnClass =
  "font-vt text-xs px-2 py-0.5 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-b-white active:border-r-white";

const ResumeWindow = ({ icon, heading }) => {
  const [, setResumeWindow] = useRecoilState(fileAtom);
  const [isFullScreen, setIsFullScreen] = useRecoilState(resumeFullscreenAtom);
  const [isMinimized, setIsMinimized] = useRecoilState(fileMinimizeAtom);
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);

  const [position, setPosition] = useState(centerPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const contentHeight =
    WINDOW_HEIGHT - HEADER_HEIGHT - TOOLBAR_HEIGHT - FOOTER_HEIGHT - 8;

  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  const zoomIn = () => setZoom((value) => Math.min(2, Number((value + 0.1).toFixed(2))));
  const zoomOut = () => setZoom((value) => Math.max(0.5, Number((value - 0.1).toFixed(2))));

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
      } absolute z-[9994] text-black cursor-default ${
        isFullScreen ? "inset-0 w-full h-full" : ""
      } flex-col bg-[#bbc3c4] p-1`}
      id="resume-window"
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
              setResumeWindow(false);
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <div className="ie-toolbar shrink-0 flex flex-row items-center justify-between gap-2 px-2 py-1 bg-[#bbc3c4]">
        <span className="font-vt text-xs whitespace-nowrap">Barnamoy&apos;s Resume</span>
        <div className="flex items-center gap-1">
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            className={win98BtnClass}
          >
            Open
          </a>
          <button type="button" className={win98BtnClass} onClick={zoomOut} title="Zoom out">
            −
          </button>
          <span className="font-vt text-xs min-w-[40px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" className={win98BtnClass} onClick={zoomIn} title="Zoom in">
            +
          </button>
        </div>
      </div>

      <div
        className="ie-content flex-1 min-h-0 bg-[#808080] overflow-auto"
        style={
          isFullScreen
            ? undefined
            : { width: "100%", height: `${contentHeight}px` }
        }
      >
        <div
          className="resume-zoom-wrap"
          style={{
            width: `${100 / zoom}%`,
            height: `${BASE_FRAME_HEIGHT / zoom}px`,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
          }}
        >
          <iframe
            src={`${RESUME_URL}#toolbar=0&navpanes=0`}
            title="Barnamoy Roy Resume"
            className="resume-frame w-full h-full border-0 bg-white"
          />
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

export default ResumeWindow;
