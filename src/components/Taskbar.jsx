import React from "react";
import { useState, useEffect } from "react";

// desktop icons
import CLI from "../assets/icons/Desktop/CLI.png";
import Mycomputer from "../assets/icons/Desktop/Mycomputer.png";
import InternetExplorer from "../assets/icons/Desktop/InternetExplorer.png";
import Network from "../assets/icons/Desktop/Network.png";
import Start from "../assets/icons/Desktop/Start.png";
import Startmenu from "./Startmenu";

// recoil
import { useRecoilState } from "recoil";
import { terminalAtom, windowAtom, internetExplorerAtom, musicAtom } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { cwMinimizeAtom, rwMinimizeAtom, pwMinimizeAtom, fileMinimizeAtom, terminalMinimizeAtom, chatMinimizeAtom, doomMinimizeAtom, solitaireMinimizeAtom, paintMinimizeAtom, ieMinimizeAtom, musicMinimizeAtom } from "../atoms/minimizeatom";

const Taskbar = ({ activeBtns, handleMenuActive, startMenuActive, startShutdown }) => {

  // minimize my computer
  const [isMinimized, setIsMinimized] = useRecoilState(cwMinimizeAtom);
  const handleMinimize = () => {
    setIsMinimized(false);
  };

  // minimize bin 
  const [isBinMinimized, setIsBinMinimized] = useRecoilState(rwMinimizeAtom);
  const handleBinMinimize = () => {
    setIsBinMinimized(false);
  };

  // minimize showcase
  const [isPortfolioMinimized, setIsPortfolioMinimized] = useRecoilState(pwMinimizeAtom);
  const handlePortfolioMinimize = () => {
    setIsPortfolioMinimized(false);
  }

  const [isFileMinimized, setIsFileMinimized] = useRecoilState(fileMinimizeAtom);
  const handleFileMinimize = () => {
    setIsFileMinimized(false); 
  }

  const [isTerminalMinimize, setIsTerminalMinimize] = useRecoilState(terminalMinimizeAtom);
  const handleTerminalMinimize = () => {
    setIsTerminalMinimize(false);
  }

  const [isClippyMinimize, setIsClippyMinimize] = useRecoilState(chatMinimizeAtom);
  const handleClippyMinimize = () => {
    setIsClippyMinimize(false); 
  }

  // minimize doom
  const [isDoomMinimized, setIsDoomMinimized] = useRecoilState(doomMinimizeAtom);
  const handleDoomMinimize = () => {
    setIsDoomMinimized(false);
  }

  const [isSolitaireMinimized, setIsSolitaireMinimized] = useRecoilState(solitaireMinimizeAtom);
  const handleSolitaireMinimize = () => {
    setIsSolitaireMinimized(false);
  }

  const [isPaintMinimized, setIsPaintMinimized] = useRecoilState(paintMinimizeAtom);
  const handlePaintMinimize = () => {
    setIsPaintMinimized(false);
  }

  const [isIeMinimized, setIsIeMinimized] = useRecoilState(ieMinimizeAtom);
  const handleIeMinimize = () => {
    setIsIeMinimized(false);
  }

  const [isMusicMinimized, setIsMusicMinimized] = useRecoilState(musicMinimizeAtom);
  const handleMusicMinimize = () => {
    setIsMusicMinimized(false);
  }

  const [, setIeWindow] = useRecoilState(internetExplorerAtom);
  const handleInternetExplorerWindow = () => {
    setIsIeMinimized(false);
    setIeWindow(true);
  };

  const [, setMusicWindow] = useRecoilState(musicAtom);
  const handleMusicWindow = () => {
    setIsMusicMinimized(false);
    setMusicWindow(true);
  };

  // handle windows
  const [terminalWindow, setTerminalWindow] = useRecoilState(terminalAtom);

  // active programs and active btns are the same thing just using diff name because of the conflict
  const [activePrograms, setActivePrograms] = useRecoilState(programAtom);

  const handleTerminalWindow = () => {
    setTerminalWindow(true);
  };

  // my computer window 
  const [mcWindow, setMcWindow] = useRecoilState(windowAtom);
  const handleWindow = () => {
    setMcWindow(true);
  };

  // taskbar programs

  const [pressed, setPressed] = useState(false);

  const handlePressed = () => {
    setPressed(!pressed);
  };

  // clock
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000); // Update every second

    return () => clearInterval(interval); // Cleanup interval on unmount
  }, []);

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");

  return (
    <div className="taskbar-shell relative shrink-0 z-50 w-full">
      <Startmenu active={startMenuActive} startShutdown={startShutdown} />
      <div
        className="w-full px-0 bg-[#BFBFBF] flex items-center justify-between shadow-[0px_-2px_0px_rgba(255,255,255)]"
        id="main-taskbar"
      >
      <div className="flex flex-row justify-center items-center overflow-x-hidden h-full">
        <button
          onClick={handleMenuActive}
          className={"mx-4 px-4 bg-[#BFBFBF] font-bold flex flex-row items-center gap-2 h-full"}
          id="start_btn"
        >
          <img src={Start} className="w-6 h-6"/>
          start
        </button>
        <hr id="start-divider" />
        <div className="desktop-programs flex flex-row justify-center items-center gap-x-4 ml-2 ">
          <img
            src={InternetExplorer}
            alt=""
            className="cursor-pointer"
            onClick={() => {
              const existingBtn = activePrograms.find(
                (btn) => btn.text === "Internet Explorer"
              );
              if (existingBtn) {
                handleInternetExplorerWindow();
              } else {
                setActivePrograms([
                  ...activeBtns,
                  { id: 10, text: "Internet Explorer", icon: InternetExplorer },
                ]);
                handleInternetExplorerWindow();
              }
            }}
          />
          <img src={Network} alt="" />
          <img
            src={CLI}
            alt=""
            onClick={() => {
              const existingBtn = activePrograms.find((btn) => btn.id === 2);
              if (existingBtn) {
                handleTerminalWindow();
              } else {
                setActivePrograms([
                  ...activeBtns,
                  { id: 6, text: "Windows Shell 1998", icon: CLI },
                ]);
              }
              handleTerminalWindow();
            }}
          />
          <img src={Mycomputer} alt="" 
            onClick={() => {
              const existingBtn = activePrograms.find((btn) => btn.id === 2);
              if (existingBtn) {
                handleWindow();
              } else {
                setActivePrograms([
                  ...activeBtns,
                  { id: 1, text: "My Computer", icon: Mycomputer },
                ]);
              }
              handleWindow();
            }}
          />
        </div>

        <div className="taskbar-programs flex flex-row justify-start items-center gap-x-4 ml-4 overflow-hidden flex-nowrap">
          {activeBtns.map((btn) => {
            return (
              <div
                className="flex flex-row gap-2 justify-center items-center"
                id="taskbar_program"
                onClick={() => {
                  if(btn.text === "My Computer") {
                    handleMinimize()
                  }
                  if(btn.text === "Recycle Bin"){
                    handleBinMinimize()
                  }
                  if(btn.text === "Showcase '24"){
                    handlePortfolioMinimize()
                  }
                  if(btn.text === "Resume"){
                    handleFileMinimize()
                  }
                  if(btn.text === "Windows Shell 1998"){
                    handleTerminalMinimize()
                  }
                  if(btn.text === "Clippy") {
                    handleClippyMinimize()
                  }
                  if(btn.text === "Doom") {
                    handleDoomMinimize()
                  }
                  if(btn.text === "Solitaire") {
                    handleSolitaireMinimize()
                  }
                  if(btn.text === "Paint") {
                    handlePaintMinimize()
                  }
                  if(btn.text === "Internet Explorer") {
                    handleIeMinimize()
                  }
                  if(btn.text === "Music") {
                    handleMusicMinimize()
                  }
                }}
              >
                <img src={btn.icon} alt="" className="w-[32px] h-[32px]" />
                {/* <h4 className="text-sm font-bold" id="taskbar-program-txt">
                  {btn.text}
                </h4> */}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mx-4 bg-[#BFBFBF] h-full flex items-center" id="taskbar_time">
        <h4 className="text-sm">
          {hours}:{minutes}
        </h4>
      </div>
    </div>
    </div>
  );
};

export default Taskbar;
