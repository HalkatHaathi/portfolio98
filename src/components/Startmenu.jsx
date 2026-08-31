import React, { useState } from "react";

// icons
import Doom from "../assets/icons/Desktop/doom.png";
import Mycomp from "../assets/icons/Desktop/Mycomputer.png";
import Logoff from "../assets/icons/Desktop/Logoff.png";
import Update from "../assets/icons/Desktop/Update.png";
import Document from "../assets/icons/Desktop/Folder.png";
import Help from "../assets/icons/Desktop/Help.png";
import Settings from "../assets/icons/Desktop/Settings.png";
import Run from "../assets/icons/Desktop/Run.png";
import ControlPanel from "../assets/icons/Desktop/ControlPanel.png";
import Controllers from "../assets/icons/Desktop/Controllers.png";
import FolderSearch from "../assets/icons/Desktop/FolderSearch.png";
import SystemSettings from "../assets/icons/Desktop/SystemSettings.png";
import InternetExplorer from "../assets/icons/Desktop/InternetExplorer.png";
import { IoMdArrowDropright } from "react-icons/io";

const Startmenu = ({ active, startShutdown }) => {
  const [selectedItem, setSelectedItem] = useState(null);

  const handleItemClick = (item) => {
    setSelectedItem(item === selectedItem ? null : item);
  };

  const handleItemHover = (item) => {
    setSelectedItem(item);
  };

  const renderSidebox = (item) => {
    if (selectedItem === item) {
      switch (item) {
        case "update":
          return (
            <div className="startmenu-sidebox w-[200px] bg-[#bbc3c4] text-slate-900" id="sidebox">
              {/* Content for Windows Update sidebox */}
            </div>
          );
        case "documents":
          return (
            <div className="startmenu-sidebox px-3 w-[200px] bg-[#bbc3c4] text-slate-900" id="sidebox">
              {/* Content for Documents sidebox */}
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img src={Document} alt="" className="w-[20px] h-[20px]" />
                  <h1 className="font-vt font-semibold text-xs">
                    Study Folder
                  </h1>
                </div>
                <IoMdArrowDropright />
              </div>
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img src={Document} alt="" className="w-[20px] h-[20px]" />
                  <h1 className="font-vt font-semibold text-xs">Art</h1>
                </div>
                <IoMdArrowDropright />
              </div>
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img src={Document} alt="" className="w-[20px] h-[20px]" />
                  <h1 className="font-vt font-semibold text-xs">Homework</h1>
                </div>
                <IoMdArrowDropright />
              </div>
            </div>
          );
        case "settings":
          return (
            <div className="startmenu-sidebox w-[200px] bg-[#bbc3c4] text-slate-900" id="sidebox">
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <h1 className="font-vt font-semibold text-xs">
                    Ctrl+Alt+Del
                  </h1>
                </div>
              </div>
              <div className="divider border-t-[1px] border-t-[#808088] border-b-[1px] border-b-white w-full"></div>

              <div className="flex flex-row justify-between items-center gap-x-2  pt-2 pb-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img
                    src={ControlPanel}
                    alt=""
                    className="w-[20px] h-[20px]"
                  />
                  <h1 className="font-vt font-semibold text-xs">
                    Control Panel
                  </h1>
                </div>
              </div>
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-[#808088]">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img
                    src={SystemSettings}
                    alt=""
                    className="w-[20px] h-[20px]"
                  />
                  <h1 className="font-vt font-semibold text-xs">
                    System Settings
                  </h1>
                </div>
              </div>
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-[#808088]">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img
                    src={FolderSearch}
                    alt=""
                    className="w-[20px] h-[20px]"
                  />
                  <h1 className="font-vt font-semibold text-xs">
                    Folder search
                  </h1>
                </div>
              </div>
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img src={Controllers} alt="" className="w-[20px] h-[20px]" />
                  <h1 className="font-vt font-semibold text-xs">Controllers</h1>
                </div>
              </div>
            </div>
          );
          case "help":
          return (
            <div className="startmenu-sidebox w-[200px] bg-[#bbc3c4] text-slate-900" id="sidebox">
              {/* Content for Windows Update sidebox */}
              <div className="flex flex-row justify-between items-center gap-x-2 py-1 px-3 w-full  text-slate-700">
                <div className="flex flex-row justify-center items-center gap-x-2">
                  <img src={InternetExplorer} alt="" className="w-[20px] h-[20px]" />
                  <h1 className="font-vt font-semibold text-xs">Support Me?</h1>
                </div>
              </div>
            </div>
          );
        // Add more cases for other menu items as needed
        default:
          return null;
      }
    }
    return null;
  };

  return (
    <>
      {active ? (
        <div className="flex bg-[#bbc3c4] absolute w-[300px] z-[60]" id="startmenu">
          <div className="startmenu-brand" aria-hidden="true">
            <div className="startmenu-brand-label">
              <span className="startmenu-brand-windows">Windows</span>
              <span className="startmenu-brand-ninety-eight">98</span>
            </div>
          </div>
          <div className="startmenu-items w-full flex flex-col justify-start items-start">
            <div
              className="startmenu-item flex flex-row justify-between items-center gap-x-2 py-2 px-3 hover:bg-[#0000a2] text-slate-700 hover:text-white"
              onClick={() => handleItemClick("update")}
              onMouseEnter={() => handleItemHover("update")}
            >
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Update} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">
                  Windows Update
                </h1>
              </div>
              <IoMdArrowDropright />
              {renderSidebox("update")}
            </div>
            <div className="divider border-t-[1px] border-t-[#808088] border-b-[1px] border-b-white w-full"></div>
            <div
              className="startmenu-item flex flex-row justify-between items-center gap-x-2 py-2 px-3 text-slate-700 hover:bg-[#0000a2] hover:text-white"
              onClick={() => handleItemClick("documents")}
              onMouseEnter={() => handleItemHover("documents")}
            >
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Document} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">Documents</h1>
              </div>
              <IoMdArrowDropright />
              {renderSidebox("documents")}
            </div>
            <div
              className="startmenu-item flex flex-row justify-between items-center gap-x-2 py-2 px-3 text-slate-700 hover:bg-[#0000a2] hover:text-white"
              onClick={() => handleItemClick("settings")}
              onMouseEnter={() => handleItemHover("settings")}
            >
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Settings} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">Settings</h1>
              </div>
              <IoMdArrowDropright />
              {renderSidebox("settings")}
            </div>
            <div className="flex flex-row justify-between items-center gap-x-2 py-2 px-3 w-full  text-slate-700 hover:bg-[#0000a2] hover:text-white">
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Run} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">Run</h1>
              </div>
              <IoMdArrowDropright />
            </div>
            <div
              className="startmenu-item flex flex-row justify-between items-center gap-x-2 py-2 px-3 text-slate-700 hover:bg-[#0000a2] hover:text-white"
              onClick={() => handleItemClick("help")}
              onMouseEnter={() => handleItemHover("help")}
            >
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Help} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">Help</h1>
              </div>
              <IoMdArrowDropright />
              {renderSidebox("help")}
            </div>
            <div className="divider border-t-[1px] border-t-[#808088] border-b-[1px] border-b-white w-full"></div>
            <div className="flex flex-row justify-between items-center gap-x-2 py-2 px-3 w-full  text-[#808088]">
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Logoff} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">Log Off</h1>
              </div>
              <IoMdArrowDropright />
            </div>
            <div className="flex flex-row justify-between items-center gap-x-2 py-2 px-3 w-full  text-slate-700 hover:bg-[#0000a2] hover:text-white"
                onClick={startShutdown}
            >
              <div className="flex flex-row justify-center items-center gap-x-2">
                <img src={Mycomp} alt="" className="w-[24px] h-[24px]" />
                <h1 className="font-vt font-semibold text-sm">Shut down</h1>  
              </div>
              <IoMdArrowDropright />
            </div>
            {/* <hr className="border-[1px] border-[#808088] my-[4px] w-full px-2"/> */}
          </div>
        </div>
      ) : (
        <></>
      )}
    </>
  );
};

export default Startmenu;
