import React, { useEffect, useRef, useState } from "react";

import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

import { useRecoilState } from "recoil";
import { programAtom } from "../atoms/programatom";
import loadJsDosV8 from "../utils/loadJsDosV8";

const HEADER_HEIGHT = 32;
const FOOTER_HEIGHT = 28;

const DosGameWindow = ({
  icon,
  heading,
  bundleUrl,
  windowId,
  windowAtom,
  fullscreenAtom,
  minimizeAtom,
  width = 720,
  height = 560,
  loadingLabel = "Loading game...",
  errorLabel = "Failed to load game. Please refresh and try again.",
  zIndex = 9999,
}) => {
  const [, setWindowOpen] = useRecoilState(windowAtom);
  const [isFullScreen, setIsFullScreen] = useRecoilState(fullscreenAtom);
  const [isMinimized, setIsMinimized] = useRecoilState(minimizeAtom);
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);

  const gameHeight = height - HEADER_HEIGHT - FOOTER_HEIGHT - 8;

  const centerPosition = () => ({
    x: Math.max(16, (window.innerWidth - width) / 2),
    y: Math.max(16, (window.innerHeight - height - 48) / 2),
  });

  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  const [position, setPosition] = useState(centerPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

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

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isFullScreen) {
        setIsFullScreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreen, setIsFullScreen]);

  const dosContainerRef = useRef(null);
  const dosInstanceRef = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;

    const timeoutId = setTimeout(() => {
      if (!cancelled) {
        setStatus((prev) => (prev === "loading" ? "error" : prev));
      }
    }, 45000);

    const startEmulator = async () => {
      try {
        await loadJsDosV8();
        if (cancelled || !dosContainerRef.current || !window.Dos) return;

        const container = dosContainerRef.current;
        container.innerHTML = "";
        await new Promise((r) => setTimeout(r, 50));

        const instance = window.Dos(container, {
          url: bundleUrl,
          autoStart: true,
          theme: "dark",
          renderBackend: "webgl",
          renderAspect: "Fit",
          imageRendering: "pixelated",
          mouseCapture: true,
          workerThread: true,
          kiosk: true,
          onEvent: (event) => {
            if (cancelled) return;
            if (event === "ci-ready" || event === "emu-ready") {
              setStatus("ready");
              clearTimeout(timeoutId);
            }
          },
          onerror: () => {
            if (!cancelled) {
              clearTimeout(timeoutId);
              setStatus("error");
            }
          },
        });

        dosInstanceRef.current = instance;
        container.focus?.();
      } catch {
        if (!cancelled) {
          clearTimeout(timeoutId);
          setStatus("error");
        }
      }
    };

    startEmulator();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      if (dosInstanceRef.current) {
        dosInstanceRef.current.stop?.().catch(() => {});
        dosInstanceRef.current = null;
      }
    };
  }, [bundleUrl]);

  return (
    <div
      className={`${
        isMinimized ? "hidden" : "flex"
      } absolute text-black cursor-default ${
        isFullScreen ? "inset-0 w-full h-full" : ""
      } flex-col bg-[#bbc3c4] p-1 dos-game-window`}
      id={windowId}
      style={{
        zIndex,
        ...(isFullScreen
          ? {}
          : {
              width: `${width}px`,
              height: `${height}px`,
              left: `${position.x}px`,
              top: `${position.y}px`,
            }),
      }}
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
              setWindowOpen(false);
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <div
        className="dos-game-area relative flex-1 min-h-0 bg-black overflow-hidden"
        style={
          isFullScreen
            ? undefined
            : { width: "100%", height: `${gameHeight}px` }
        }
        tabIndex={0}
        onMouseDown={(e) => {
          e.currentTarget.focus();
          dosInstanceRef.current?.setMouseCapture?.(true);
        }}
      >
        {status === "loading" && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black pointer-events-none">
            <p className="text-white font-vt text-sm animate-pulse">{loadingLabel}</p>
          </div>
        )}
        {status === "error" && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black px-4">
            <p className="text-red-500 font-vt text-sm text-center">{errorLabel}</p>
          </div>
        )}
        <div ref={dosContainerRef} className="dos-game-root w-full h-full" />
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

export default DosGameWindow;
