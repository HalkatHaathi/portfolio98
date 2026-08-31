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

// drive icons
import drive from "../assets/icons/Window/drive.png";
import drive2 from "../assets/icons/Window/drive2.png";
import drive3 from "../assets/icons/Window/drive3.png";
import floppy from "../assets/icons/Window/floppy.png";
import folder from "../assets/icons/Desktop/Folder.png";
import pictureIcon from "../assets/icons/Desktop/Picture.png";

// recoil
import { useRecoilState } from "recoil";
import { windowAtom, windowAtomFullscreen } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { cwMinimizeAtom } from "../atoms/minimizeatom";
import { pictureViewerAtom } from "../atoms/pictureatom";

const randomPos = (min, max) => {
  return Math.random() * (max - min) + min;
};

const Window = ({ icon, heading }) => {
  // picture atom states
  const [pictureViewerData, setPictureViewerData] =
    useRecoilState(pictureViewerAtom); // add this line at top of component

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

  const [picWindow, setPicWindow] = useRecoilState(windowAtom);

  // dropdown states
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // folder view/ paths
  const [currentView, setCurrentView] = useState("root"); // root means drives view

  // Function to handle clicking drives or folders
  const handleOpen = (location) => {
    setCurrentView(location);
  };

  // handleWindows
  const handleWindow = () => {
    setPicWindow(false);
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

  // minimize
  const [isMinimized, setIsMinimized] = useRecoilState(cwMinimizeAtom);
  const handleMinimize = () => {
    setIsMinimized(true);
  };

  // folder view in drop down logic
  const getCurrentFolderInfo = () => {
    switch (currentView) {
      case "root":
        return { pathName: "My Computer", pathIcon: icon };
      case "C":
        return { pathName: "C Drive", pathIcon: drive };
      case "D":
        return { pathName: "D Drive", pathIcon: drive2 };
      case "E":
        return { pathName: "E Drive", pathIcon: drive3 };
      case "Floppy":
        return { pathName: "Floppy Disk", pathIcon: floppy };
      case "StudyMaterial":
        return { pathName: "Study Material", pathIcon: folder };
      case "Pictures":
        return { pathName: "Pictures", pathIcon: folder };
      default:
        return { pathName: currentView, pathIcon: folder };
    }
  };
  // folder path icons and names
  const { pathIcon, pathName } = getCurrentFolderInfo();

  // picture path
  const pictures = [
    { path: "/pictures/neverGonnaUp.jpg", name: "meme" },
    { path: "/pictures/harold.jpg", name: "harold" },
    { path: "/pictures/sniffyCat.jpg", name: "sniffy" },
    { path: "/pictures/bombardinoCrocodilo.jpg", name: "goat" },
  ];

  // Contents to display based on currentView
  const renderContents = () => {
    if (currentView === "root") {
      // Show drives and floppy
      return (
        <>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("C")}
          >
            <img src={drive} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">[C:]</p>
          </div>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("D")}
          >
            <img src={drive2} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">[D:]</p>
          </div>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("E")}
          >
            <img src={drive3} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">[E:]</p>
          </div>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("Floppy")}
          >
            <img src={floppy} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">Floppy</p>
          </div>
        </>
      );
    }

    if (currentView === "C") {
      // Show Study material folder
      return (
        <div
          className="flex flex-col justify-start items-center cursor-pointer"
          onClick={() => handleOpen("StudyMaterial")}
        >
          <img src={folder} alt="" className="w-[36px] h-[36px]" />
          <p className="text-black text-center font-vt text-sm">
            Study material
          </p>
        </div>
      );
    }

    if (currentView === "D") {
      // Empty contents for D drive
      return (
        <p className="col-span-5 text-center text-black font-vt text-sm">
          This folder is empty.
        </p>
      );
    }

    if (currentView === "E") {
      // Show Pictures folder
      return (
        <div
          className="flex flex-col justify-start items-center cursor-pointer"
          onClick={() => handleOpen("Pictures")}
        >
          <img src={folder} alt="" className="w-[36px] h-[36px]" />
          <p className="text-black text-center font-vt text-sm">Pictures</p>
        </div>
      );
    }

    if (currentView === "Pictures") {
      return (
        <div className="flex flex-row flex-wrap justify-start items-start w-full h-full gap-4">
          {pictures.map((picture, index) => (
            <div
              key={index}
              className="flex flex-col items-center cursor-pointer"
              onClick={() =>
                setPictureViewerData({
                  open: true,
                  path: picture.path, // if images are local in public, just use picture.path
                  name: picture.name,
                  icon: pictureIcon,
                })
              }
            >
              <img
                src={pictureIcon}
                alt={`Picture ${index}`}
                className="w-[48px] h-[48px]"
              />
              <p className="text-black text-sm font-vt">{picture.name}</p>
            </div>
          ))}
        </div>
      );
    }

    // Default fallback
    return null;
  };

  return (
    <div
      className={`${
        isMinimized ? "hidden" : "flex"
      } absolute app-window text-white cursor-pointer ${
        isFullScreen ? "w-full h-full" : "w-[400px] h-[400px]"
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
          <img src={icon} alt="" className="w-[24px] h-[24px]" />
          <h4 className="text-white font-bold px-2 py-1 text-sm">{heading}</h4>
        </div>
        <div className="window-menu flex flex-row gap-1 px-1">
          <img
            src={Minimize}
            alt=""
            className="w-[20px] h-[20px]"
            onClick={handleMinimize}
          />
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
          <button className="text-black font-vt underline tracking-[-0.1em] font-medium">
            File
          </button>
          <button className="text-black font-vt underline font-medium">
            Edit
          </button>
          <button className="text-black font-vt underline font-medium">
            View
          </button>
          <button className="text-black font-vt underline font-medium">
            Help
          </button>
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
              <p className="text-black text-sm mt-1 font-vt">Back</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img
                src={forward}
                alt=""
                className="w-[20px] h-[20px] grayscale"
              />
              <p className="text-black text-sm mt-1 font-vt">Forward</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={up} alt="" className="w-[20px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1 font-vt">Up</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={cut} alt="" className="w-[20px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1 font-vt">Cut</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img src={copy} alt="" className="w-[20px] h-[20px] grayscale" />
              <p className="text-black text-sm mt-1 font-vt">Copy</p>
            </div>
          </button>
          <button>
            <div className="flex flex-col justify-center items-center">
              <img
                src={deleteIcon}
                alt=""
                className="w-[20px] h-[20px] grayscale"
              />
              <p className="text-black text-sm mt-1 font-vt">Delete</p>
            </div>
          </button>
        </menu>
      </div>

      <div
        className="address flex flex-col mt-1 px-2 py-2 relative h-fit w-full"
        id="address"
      >
        <div className="dropdown flex flex-row justify-between items-center w-full text-black py-1 cursor-pointer font-[Pixelated MS Sans Serif] gap-2">
          <span className="text-sm font-vt ml-1">Address</span>
          <div className="flex flex-row w-full items-center gap-1">
            <div
              className="bg-[#e1e6e7] flex flex-row justify-start items-center w-full py-[4px] px-[4px] gap-x-2"
              id="fakeselect"
            >
              <img src={pathIcon} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">{pathName}</span>
            </div>

            <div
              className="grid place-items-center relative w-[18px] h-[20px] -right-[1px] bg-[#c5c4c4] border-[2px] border-black border-t-[#f6f4f4] border-l-[#f6f4f4]"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 16 16"
                  className="w-[10px] h-[10px] text-black"
                  fill="currentColor"
                >
                  <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"></path>
                </svg>
              </span>
            </div>
          </div>
        </div>

        {dropdownOpen && (
          <div className="absolute left-0 top-full mt-1 w-full bg-white border border-gray-400 z-50 text-black font-[Pixelated MS Sans Serif]">
            {/* Make these clickable and update currentView */}
            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 cursor-pointer"
              onClick={() => {
                setCurrentView("root");
                setDropdownOpen(false);
              }}
            >
              <img src={icon} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">My Computer</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-6 cursor-pointer"
              onClick={() => {
                setCurrentView("C");
                setDropdownOpen(false);
              }}
            >
              <img src={drive} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Local Disk (C:)</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-12 cursor-pointer"
              onClick={() => {
                setCurrentView("StudyMaterial");
                setDropdownOpen(false);
              }}
            >
              <img src={folder} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Study material</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-6 cursor-pointer"
              onClick={() => {
                setCurrentView("D");
                setDropdownOpen(false);
              }}
            >
              <img src={drive2} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Local Disk (D:)</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-6 cursor-pointer"
              onClick={() => {
                setCurrentView("E");
                setDropdownOpen(false);
              }}
            >
              <img src={drive3} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Local Disk (E:)</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-12 cursor-pointer"
              onClick={() => {
                setCurrentView("Pictures");
                setDropdownOpen(false);
              }}
            >
              <img src={folder} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Pictures</span>
            </div>
          </div>
        )}
      </div>

      <div
        className={`drive bg-slate-100 px-2 py-4 flex flex-row justify-start items-start gap-6 ${
          isFullScreen ? "h-full" : "h-[200px]"
        }`}
        id="drive-window"
      >
        {/* Render contents based on currentView */}
        {renderContents()}
      </div>

      <footer
        id="window-footer"
        className={`bg-[#bbc3c4] flex flex-row w-full justify-center items-center ${
          isFullScreen ? "fixed bottom-0" : ""
        }`}
      >
        <div></div>
        <div></div>
      </footer>
    </div>
  );
};

export default Window;
