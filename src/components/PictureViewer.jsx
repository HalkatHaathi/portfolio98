import React, { useState } from "react";

// icons
import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

// recoil
import { useRecoilState } from "recoil";
import { pictureViewerAtom } from "../atoms/pictureatom";
import { windowAtom, windowAtomFullscreen } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";

const randomPos = (min, max) => {
  return Math.random() * (max - min) + min;
};

const PictureViewer = () => {
  const [pictureData, setPictureData] = useRecoilState(pictureViewerAtom);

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

  const [mcWindow, setMcWindow] = useRecoilState(windowAtom);

  const handleClose = () => {
    setPictureData({ ...pictureData, open: false });
  };

  // Function to handle clicking drives or folders
  const handleOpen = (location) => {
    setCurrentView(location);
  };

  // handleWindows
  const handleWindow = () => {
    setMcWindow(false);
  };

  const handleMouseDown = (e) => {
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

  console.log(pictureData.path);
  if (!pictureData.open) return null;

  return (
    <div
      className={`${
        "flex"
      } absolute text-white cursor-pointer ${
        isFullScreen ? "w-full h-full" : "w-[500px] h-fit"
      } flex-col bg-[#bbc3c4] p-1`}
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
          <img src={pictureData.icon} alt="" className="w-[24px] h-[24px]" />
          <h4 className="text-white font-bold px-2 py-1 text-sm">
            {pictureData.name}
          </h4>
        </div>
        <div className="window-menu flex flex-row gap-1 px-1">
          <img
            src={Maximize}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={handleFullScreen}
          />
          <img
            src={Cross}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={() => {
              handleClose();
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <div className="w-full h-full flex justify-center items-center p-4">
        <img
          src={pictureData.path}
          alt={pictureData.name}
          className="max-w-full max-h-full border border-gray-500"
        />
      </div>
    </div>
  );
};

export default PictureViewer;
