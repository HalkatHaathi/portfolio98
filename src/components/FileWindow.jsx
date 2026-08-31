import React from "react";

// react
import { useState } from "react";

// icons
import Minimize from "/src/assets/icons/Window/Minimize.png";
import Maximize from "/src/assets/icons/Window/Maximize.png";
import Cross from "/src/assets/icons/Window/Cross.png";

// menubar
import back from "/src/assets/icons/Menubar/back.png";
import forward from "/src/assets/icons/Menubar/forward.png";
import up from "/src/assets/icons/Menubar/up.png";
import cut from "/src/assets/icons/Menubar/cut.png";
import copy from "/src/assets/icons/Menubar/copy.png";
import deleteIcon from "/src/assets/icons/Menubar/delete.png";

import drive from "/src/assets/icons/Window/drive.png";

// skill icons
import html from "/src/assets/skillicons/html.png";
import css from "/src/assets/skillicons/css.png";
import js from "/src/assets/skillicons/js.png";
import react from "/src/assets/skillicons/react.png";
import node from "/src/assets/skillicons/nodejs.png";
import express from "/src/assets/skillicons/expjs.png";
import mongo from "/src/assets/skillicons/mongodb.png";
import mysql from "/src/assets/skillicons/mysql.png";
import python from "/src/assets/skillicons/python.png";
import cpp from "/src/assets/skillicons/cpp.png";
import java from "/src/assets/skillicons/java.png";
import git from "/src/assets/skillicons/git.png";
import docker from "/src/assets/skillicons/docker.png";
import jenkins from "/src/assets/skillicons/jenkins.png";
import prisma from "/src/assets/skillicons/prisma.png";
import firebase from "/src/assets/skillicons/firebase.png";
import tailwind from "/src/assets/skillicons/tailwind.png";
import c from "/src/assets/skillicons/c.png";
import ts from "/src/assets/skillicons/ts.png";
import azure from "/src/assets/skillicons/azure.png";
import bash from "/src/assets/skillicons/bash.png";
import linux from "/src/assets/skillicons/linux.png";
import jquery from "/src/assets/skillicons/jquery.png";
import nextjs from "/src/assets/skillicons/nextjs.svg";
import restapi from "/src/assets/skillicons/restapi.svg";
import django from "/src/assets/skillicons/django.png";

// recoil
import { useRecoilState } from "recoil";
import { fileAtom, windowAtomFullscreen } from "/src/atoms/watom";
import { programAtom } from "/src/atoms/programatom";
import { fileMinimizeAtom } from "/src/atoms/minimizeatom";
import folder from "/src/assets/icons/Desktop/Folder.png";

const randomPos = (min, max) => {
  return Math.random() * (max - min) + min;
};

const skillicons = [
  {
    icon: c,
    text: "C",
    category: "Technical",
  },
  {
    icon: cpp,
    text: "C++",
    category: "Technical",
  },
  {
    icon: java,
    text: "Java",
    category: "Technical",
  },
  {
    icon: python,
    text: "Python",
    category: "Technical",
  },
  {
    icon: js,
    text: "JavaScript",
    category: "Technical",
  },
  {
    icon: ts,
    text: "TypeScript",
    category: "Technical",
  },
  {
    icon: jquery,
    text: "jQuery",
    category: "Tool & Libraries",
  },
  {
    icon: html,
    text: "HTML",
    category: "Technical",
  },
  {
    icon: css,
    text: "CSS",
    category: "Technical",
  },
  {
    icon: react,
    text: "React",
    category: "Tool & Libraries",
  },
  {
    icon: nextjs,
    text: "Next.js",
    category: "Tool & Libraries",
  },

  {
    icon: node,
    text: "Node.js",
    category: "Tool & Libraries",
  },
  {
    icon: django,
    text: "Django",
    category: "Tool & Libraries",
  },

  {
    icon: express,
    text: "Express.js",
    category: "Tool & Libraries",
  },

  {
    icon: mongo,
    text: "MongoDB",
    category: "Tool & Libraries",
  },
  {
    icon: tailwind,
    text: "Tailwind CSS",
    category: "Tool & Libraries",
  },

  {
    icon: mysql,
    text: "MySQL",
    category: "Tool & Libraries",
  },
  {
    icon: prisma,
    text: "Prisma",
    category: "Tool & Libraries",
  },
  {
    icon: restapi,
    text: "REST APIs",
    category: "Tool & Libraries",
  },
  {
    icon: git,
    text: "Git",
    category: "Tool & Libraries",
  },

  {
    icon: docker,
    text: "Docker",
    category: "Tool & Libraries",
  },

  {
    icon: jenkins,
    text: "Jenkins",
    category: "Tool & Libraries",
  },
  {
    icon: firebase,
    text: "Firebase",
    category: "Tool & Libraries",
  },
  {
    icon: azure,
    text: "Azure",
    category: "Tool & Libraries",
  },

  {
    icon: bash,
    text: "Bash",
    category: "Technical",
  },

  {
    icon: linux,
    text: "Linux",
    category: "Technical",
  },
];

const FileWindow = ({ icon, heading }) => {
  const [currentView, setCurrentView] = useState("root");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleOpen = (location) => {
    setCurrentView(location);
    setDropdownOpen(false);
  };

  const [isFileMinimized, setisFileMinimized] =
    useRecoilState(fileMinimizeAtom);
  const handleBinMinimize = () => {
    setisFileMinimized(true);
  };

  // window full screen
  const [isFullScreen, setIsFullScreen] = useRecoilState(windowAtomFullscreen);
  const handleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const [position, setPosition] = useState({
    x: randomPos(0, window.innerWidth - 600),
    y: randomPos(0, window.innerHeight - 400),
  });
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  //btns
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  const [fileWindow, setFileWindow] = useRecoilState(fileAtom);

  // handleWindows
  const handleWindow = () => {
    setFileWindow(false);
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

  const getCurrentFolderInfo = () => {
    switch (currentView) {
      case "root":
        return { pathName: "Skills", pathIcon: icon };
      case "Technical":
        return { pathName: "Technical", pathIcon: folder };
      case "Tool & Libraries":
        return { pathName: "Tool & Libraries", pathIcon: folder };
      case "Software":
        return { pathName: "Software", pathIcon: folder };
      default:
        return { pathName: currentView, pathIcon: folder };
    }
  };

  const { pathIcon, pathName } = getCurrentFolderInfo();

  const renderContents = () => {
    if (currentView === "root") {
      return (
        <>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("Technical")}
          >
            <img src={folder} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">Technical</p>
          </div>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("Tool & Libraries")}
          >
            <img src={folder} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">Tool & Libraries</p>
          </div>
          <div
            className="flex flex-col justify-start items-center cursor-pointer"
            onClick={() => handleOpen("Software")}
          >
            <img src={folder} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">Software</p>
          </div>
        </>
      );
    } else {
      return skillicons
        .filter((skill) => skill.category === currentView)
        .map((skill) => (
          <div className="flex flex-col justify-start items-center cursor-pointer">
            <img src={skill.icon} alt="" className="w-[36px] h-[36px]" />
            <p className="text-black text-center font-vt text-sm">{skill.text}</p>
          </div>
        ));
    }
  };

  return (
    <div
      className={`absolute text-white cursor-pointer ${
        isFullScreen ? "w-full h-full" : "w-[400px] h-fit"
      } ${isFileMinimized ? "hidden" : "flex"} flex-col bg-[#bbc3c4] p-1`}
      id="window"
      style={{
        left: isFullScreen ? `0` : `${position.x}px`,
        top: isFullScreen ? `0` : `${position.y}px`,
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div className="window-heading bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center">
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
          <button onClick={() => handleOpen("root")}>
            <div className="flex flex-col justify-center items-center">
              <img src={back} alt="" className="w-[24px] h-[20px]" />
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
            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 cursor-pointer"
              onClick={() => handleOpen("root")}
            >
              <img src={icon} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Skills</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-6 cursor-pointer"
              onClick={() => handleOpen("Technical")}
            >
              <img src={folder} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Technical</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-6 cursor-pointer"
              onClick={() => handleOpen("Tool & Libraries")}
            >
              <img src={folder} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Tool & Libraries</span>
            </div>

            <div
              className="flex items-center gap-2 px-2 py-1 hover:bg-gray-200 pl-6 cursor-pointer"
              onClick={() => handleOpen("Software")}
            >
              <img src={folder} alt="" className="w-[20px] h-[20px]" />
              <span className="text-sm font-vt">Software</span>
            </div>
          </div>
        )}
      </div>
      <div
        className={`drive bg-slate-100 px-2 py-4 grid grid-cols-5 gap-2 place-content-start ${
          isFullScreen ? "h-full" : "h-full"
        }`}
        id="drive-window"
      >
        {renderContents()}
      </div>
      <footer
        id="window-footer"
        className={`bg-[#bbc3c4] flex flex-row w-full justify-center items-center ${
          isFullScreen ? "fixed bottom-0" : ""
        }`}
      >
        <div className="w-1/2">
          <h4 className="font-vt text-black font-normal text-sm ml-2">3 Object(s)</h4>
        </div>
        <div className="w-1/2">
          <h4 className="font-vt text-black font-normal text-sm ml-2">69,420 KB</h4>
        </div>
      </footer>
    </div>
  );
};

export default FileWindow;
