import React, { useState, useEffect } from "react";

// recoil
import { useRecoilState } from "recoil";
import { windowAtomFullscreen } from "../atoms/watom";
import { terminalAtom } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { terminalMinimizeAtom } from "../atoms/minimizeatom";

// icons
import Shell from "../assets/icons/Desktop/showcase.png";
import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";


const randomPos = (min, max) => {
  return Math.random() * (max - min) + min;
};

const Terminal = () => {
  // handle window
  const [terminalWindow, setTerminalWindow] = useRecoilState(terminalAtom);
  const handleWindow = () => {
    setTerminalWindow(false);
  };

  // remove program
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  // window full screen
  const [isFullScreen, setIsFullScreen] = useRecoilState(windowAtomFullscreen);
  const handleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  // window minimize 
  const [isTerminalMinimize, setIsTerminalMinimize] = useRecoilState(terminalMinimizeAtom);
  const handleTerminalMinimize = () => {
    setIsTerminalMinimize(true);
  }

  // terminal state
  const [terminalValue, setTerminalValue] = useState("");
  const [submit, setSubmit] = useState(false);
  const handleSubmit = () => {
    setSubmit(true);
  };
  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      handleSubmit(event);
    }
  };

  // timeouts
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    document.getElementById("prompt").focus();
  });

  useEffect(() => {
    // Set a timeout to hide the messages after 5 seconds
    const timeoutId = setTimeout(() => {
      switch (terminalValue) {
        case "cd /about":
          window.location.href = "/about";
          break;
        case "cd /projects":
          window.location.href = "/projects";
          break;
        case "cd /contact":
          window.location.href = "/contact";
          break;
        case "cd /":
          window.location.href = "/";
          break;
        case "cd /experience": 
          window.location.href = "/experience";
          break;
        default:
          setShowMessage(true);
          document.getElementById("prompt").blur();
      }
    }, 2000); // Delay in milliseconds (5000 milliseconds = 5 seconds)

    // Clean up the timeout to avoid memory leaks
    return () => clearTimeout(timeoutId);
  }, [handleKeyPress]);

  //   dragging
  const [position, setPosition] = useState({
    x: randomPos(0, window.innerWidth / 2),
    y: randomPos(0, window.innerHeight / 2),
  });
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

  return (
    <div
      className={`absolute app-window text-white cursor-default ${
        isFullScreen ? "w-full h-full" : "w-1/2 h-1/2"
      } flex flex-col bg-black p-1 ${isTerminalMinimize ? "hidden" : "block"}`}
      id="terminal-window"
      style={{
        left: isFullScreen ? `0` : `${position.x}px`,
        top: isFullScreen ? `0` : `${position.y}px`,
      }}
    >
      <div
        className="window-heading bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <div className="flex flex-row justify-center items-center px-2">
          <img src={Shell} alt="" className="w-[20px] h-[20px]" />
          <h4 className="text-white font-bold px-2 py-1 text-xs">
            Windows Shell 1998
          </h4>
        </div>
        <div className="window-menu flex flex-row gap-1 px-1">
          <img src={Minimize} alt="" className="w-[16px] h-[16px]" 
            onClick={handleTerminalMinimize}
          />
          <img
            src={Maximize}
            alt=""
            className="w-[16px] h-[16px] cursor-pointer"
            onClick={handleFullScreen}
          />
          <img
            src={Cross}
            alt=""
            className="w-[16px] h-[16px] cursor-pointer"
            onClick={() => {
              handleWindow();
              removeButton("Windows Shell 1998");
            }}
          />
        </div>
      </div>
      <div className="terminal-content px-2 py-1">
        <h1 className="font-vt font-bold text-white text-sm">
          Microsoft Windows [Version 4.10.13504]
        </h1>
        <h1 className="font-vt font-bold text-white text-sm">
          1998 Microsoft Corporation. All rights reserved.
        </h1>
        <br />
        <h1 className="font-vt font-bold text-white text-sm">
          <ul>
            <li className="font-vt font-bold text-white text-sm">cd / - Home</li>
            <li className="font-vt font-bold text-white text-sm">cd /about - about</li>
            <li className="font-vt font-bold text-white text-sm">cd /projects - projects</li>
            <li className="font-vt font-bold text-white text-sm">cd /experience - experience</li>
            <li className="font-vt font-bold text-white text-sm">cd /contact - contact</li>
          </ul>
        </h1>
        <br />
        <div className="flex flex-row justify-start items-start gap-x-2">
          <label
            htmlFor="prompt"
            className="font-vt font-bold text-white text-sm"
          >
            ~/
          </label>
          <input
            type="text"
            id="prompt"
            className="bg-black focus:outline-none font-vt font-bold text-white text-sm w-full"
            onKeyPress={handleKeyPress}
            onChange={(e) => {
              setTerminalValue(e.target.value);
            }}
          />
          <button type="submit"></button>
        </div>
        {submit && showMessage ? (
          <div>
            <h1 className="font-vt font-bold text-white text-sm">
              <span>'{terminalValue}'</span> is not recognized as an internal or
              external command, <br />
              operable program or batch file.
            </h1>
            <br />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Terminal;
