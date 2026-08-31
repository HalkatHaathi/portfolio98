import React from "react";

// react
import { useState } from "react";

// icons
import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

// menubar
import back from "../assets/icons/Menubar/back.png";
import forward from "../assets/icons/Menubar/forward.png";
import up from "../assets/icons/Menubar/up.png";
import cut from "../assets/icons/Menubar/cut.png";
import copy from "../assets/icons/Menubar/copy.png";
import deleteIcon from "../assets/icons/Menubar/delete.png";
import emptybin from "/src/assets/icons/Desktop/emptybin.png";
import folder from "../assets/icons/Desktop/Folder.png";

// recoil
import { useRecoilState } from "recoil";
import { recycleAtom, windowAtomFullscreen } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { rwMinimizeAtom } from "../atoms/minimizeatom";

const randomPos = (min, max) => {
  return Math.random() * (max - min) + min;
};

const RecycleWindow = ({ icon, heading }) => {
  // minimize
  const [isBinMinimized, setIsBinMinimized] = useRecoilState(rwMinimizeAtom);
  const handleBinMinimize = () => {
    setIsBinMinimized(true);
  };

  // window full screen
  const [isFullScreen, setIsFullScreen] = useRecoilState(windowAtomFullscreen);
  const handleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const [position, setPosition] = useState({
    x: randomPos(0, window.innerWidth - 400),
    y: randomPos(0, window.innerHeight - 400),
  });
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  //btns
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  const [binWindow, setBinWindow] = useRecoilState(recycleAtom);

  // handleWindows
  const handleWindow = () => {
    setBinWindow(false);
  };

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
        isFullScreen ? "w-full h-full" : "w-[400px] h-[400px]"
      } ${isBinMinimized ? "hidden" : "flex"} flex-col bg-[#bbc3c4] p-1`}
      id="window"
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
          <img src={icon} alt="" className="w-[24px] h-[24px]" />
          <h4 className="text-white font-bold px-2 py-1 text-sm">{heading}</h4>
        </div>
        <div className="window-menu flex flex-row gap-1 px-1">
          <img
            src={Minimize}
            alt=""
            className="w-[20px] h-[20px]"
            onClick={handleBinMinimize}
          />
          <img
            src={Maximize}
            alt=""
            className="w-[20px] h-[20px]"
            onClick={handleFullScreen}
          />
          <img
            src={Cross}
            alt=""
            className="w-[20px] h-[20px]"
            onClick={() => {
              handleWindow();
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <div
        className="window-menubar mt-1 px-2 py-2 relative h-fit"
        id="window-menubar"
      >
        <div className="flex flex-row gap-x-4 mx-2">
          <button className="text-black">File</button>
          <button className="text-black">Edit</button>
          <button className="text-black">View</button>
          <button className="text-black">Help</button>
        </div>
      </div>

      <div
        className="window-menubar mt-1 px-2 py-2 relative h-fit"
        id="window-extended-menubar"
      >
        <menu className="grid grid-cols-6 w-full">
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={back} alt="" className="w-[24px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1">Back</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img
                src={forward}
                alt=""
                className="w-[20px] h-[20px] grayscale"
              />
              <p className="text-black text-sm mt-1">Forward</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={up} alt="" className="w-[20px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1">Up</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={cut} alt="" className="w-[20px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1">Cut</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={copy} alt="" className="w-[20px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1">Copy</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img
                src={deleteIcon}
                alt=""
                className="w-[20px] h-[20px] grayscale"
              />
              <p className="text-black text-sm mt-1">Delete</p>
            </div>
          </button>
        </menu>
      </div>

      <div
        className="address flex flex-row justify-start items-center mt-1 px-2 py-2 relative h-fit w-ful gap-2"
        id="address"
      >
        <p className="text-black text-sm ml-1 font-vt">Address</p>

        <div
          className="bg-[#e1e6e7] flex flex-row justify-start items-center w-full py-[4px] px-[4px] gap-x-2"
          id="fakeselect"
        >
          <img src={icon} alt="" className="w-[20px] h-[20px]" />
          <p className="text-black text-sm font-vt">{heading}</p>
        </div>
      </div>

      <div
        className={`drive w-full bg-slate-100 px-2 py-4 ${
          isFullScreen ? "h-full" : "h-[200px]"
        }`}
        id="drive-window"
      >
        <div className="flex flex-col justify-center items-center w-full h-full gap-y-2">
          <div className="flex flex-wrap gap-2 items-start justify-start w-full h-full">
            <div className="space-y-2 flex flex-col justify-center items-center">
              <img src={folder} alt="" />
              <h4 className="text-black font-vt text-sm w-1/2 text-center">
                Study Hub
              </h4>
            </div>
            <div className="space-y-2 flex flex-col justify-center items-center">
              <img src={folder} alt="" />
              <h4 className="text-black font-vt text-sm w-1/2 text-center">
                imp videos
              </h4>
            </div>
          </div>
        </div>
      </div>

      <footer
        id="window-footer"
        className={`z-[10] bg-[#bbc3c4] flex flex-row w-full justify-center items-center ${
          isFullScreen ? "fixed bottom-0" : ""
        }`}
      >
        <div className="w-1/2">
          <h4 className="font-vt text-black font-normal text-sm ml-2">3 Object(s)</h4>
        </div>
        <div className="w-1/2">
          <h4 className="font-vt text-black font-normal text-sm ml-2">2,412 KB</h4>
        </div>
      </footer>
    </div>
  );
};

export default RecycleWindow;
