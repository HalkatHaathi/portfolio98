import "./App.css";
import "./components/component.css";

// react
import { useState, useCallback, useEffect, useContext } from "react";

// components
import Taskbar from "./components/Taskbar";
import Window from "./components/Window";
import RecycleWindow from "./components/RecycleWindow";
import PortfolioPage from "./components/PortfolioPage";
import Terminal from "./components/Terminal";
import DesktopContextMenu from "./components/DesktopContextMenu";
import DesktopWallpaperBackground from "./components/DesktopWallpaperBackground";
import WallpaperWindow from "./components/WallpaperWindow";
import ShutdownSequence from "./components/ShutdownSequence";
import PictureViewer from "./components/PictureViewer";
import SpinningCat from "./components/Cat";
import Alert from "./components/Alert";
import ChatWindow from "./components/ChatWindow";
import DosGameWindow from "./components/DosGameWindow";
import PaintWindow from "./components/PaintWindow";
import InternetExplorerWindow from "./components/InternetExplorerWindow";
import MusicPlayerWindow from "./components/MusicPlayerWindow";
import ResumeWindow from "./components/ResumeWindow";

// icons
import Mycomputer from "./assets/icons/Desktop/Mycomputer.png";
import Full from "./assets/icons/Desktop/Full.png";
import ResumeIcon from "./assets/icons/Desktop/resume.png";
import Showcase from "./assets/icons/Desktop/showcase.png";
import Clippy from "./assets/icons/Desktop/clippy.png";
import Cat from "./assets/icons/Desktop/cat.png";
import Warning from "./assets/icons/Desktop/warning.png";
import DoomIcon from "./assets/icons/Desktop/doom.ico";
import SolitaireIcon from "./assets/icons/Desktop/solitaire.png";
import PaintIcon from "./assets/icons/Desktop/paint.png";
import InternetExplorerIcon from "./assets/icons/Desktop/InternetExplorer.png";
import MusicIcon from "./assets/icons/Desktop/music.png";

// recoil
import { useRecoilState } from "recoil";
import { windowAtom, recycleAtom, terminalAtom, fileAtom, doomAtom, solitaireAtom, paintAtom, internetExplorerAtom, musicAtom, doomFullscreenAtom, solitaireFullscreenAtom } from "./atoms/watom";
import { chatboxAtom } from "./atoms/chatboxatom";
import { programAtom } from "./atoms/programatom";
import { portfolioAtom } from "./atoms/portfolioatom";
import { catVideoAtom } from "./atoms/catatom";
import { alertAtom } from "./atoms/alertatom";
import { wallpaperAtom, wallpaperWindowAtom } from "./atoms/wallpaperatom";
import { doomMinimizeAtom, pwMinimizeAtom, solitaireMinimizeAtom, paintMinimizeAtom, ieMinimizeAtom, musicMinimizeAtom, fileMinimizeAtom, wallpaperMinimizeAtom } from "./atoms/minimizeatom";

// audio
import Click from "./assets/audio/click.mp3";

function App() {
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
  const [mcWindow, setMcWindow] = useRecoilState(windowAtom);
  const [binWindow, setBinWindow] = useRecoilState(recycleAtom);
  const [fileWindow, setFileWindow] = useRecoilState(fileAtom);
  const [terminalWindow, setTerminalWindow] = useRecoilState(terminalAtom);
  const [chatboxWindow, setChatboxWindow] = useRecoilState(chatboxAtom);
  const [doomWindow, setDoomWindow] = useRecoilState(doomAtom);
  const [solitaireWindow, setSolitaireWindow] = useRecoilState(solitaireAtom);
  const [paintWindow, setPaintWindow] = useRecoilState(paintAtom);
  const [ieWindow, setIeWindow] = useRecoilState(internetExplorerAtom);
  const [musicWindow, setMusicWindow] = useRecoilState(musicAtom);
  const [, setDoomMinimized] = useRecoilState(doomMinimizeAtom);
  const [, setSolitaireMinimized] = useRecoilState(solitaireMinimizeAtom);
  const [, setPaintMinimized] = useRecoilState(paintMinimizeAtom);
  const [, setIeMinimized] = useRecoilState(ieMinimizeAtom);
  const [, setMusicMinimized] = useRecoilState(musicMinimizeAtom);
  const [, setFileMinimized] = useRecoilState(fileMinimizeAtom);
  const [, setPortfolioMinimized] = useRecoilState(pwMinimizeAtom);
  const [showcaseActive, setShowcaseActive] = useRecoilState(portfolioAtom);
  const [runCatVideo, setRunCatVideo] = useRecoilState(catVideoAtom);
  const [alertState, setAlertState] = useRecoilState(alertAtom);
  const [wallpaperId] = useRecoilState(wallpaperAtom);
  const [wallpaperWindow, setWallpaperWindow] = useRecoilState(wallpaperWindowAtom);
  const [, setWallpaperMinimized] = useRecoilState(wallpaperMinimizeAtom);

  const [shutdown, setShutdown] = useState(false);
  const [numShutdowns, setNumShutdowns] = useState(1);
  const [contextMenu, setContextMenu] = useState(null);

  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  const startShutdown = useCallback(() => {
    setTimeout(() => {
      setShutdown(true);
      setNumShutdowns(numShutdowns + 1);
    }, 600);
  }, [numShutdowns]);

  // handleWindows
  const handleWindow = () => {
    setMcWindow(true);
  };

  const handleBinWindow = () => {
    setBinWindow(true);
  };

  const handleFileWindow = () => {
    setPortfolioMinimized(true);
    setFileMinimized(false);
    setFileWindow(true);
  };

  const handleChatWindow = () => {
    setChatboxWindow(true);
  };

  const handleDoomWindow = () => {
    setPortfolioMinimized(true);
    setDoomMinimized(false);
    setDoomWindow(true);
  };

  const handleSolitaireWindow = () => {
    setPortfolioMinimized(true);
    setSolitaireMinimized(false);
    setSolitaireWindow(true);
  };

  const handlePaintWindow = () => {
    setPortfolioMinimized(true);
    setPaintMinimized(false);
    setPaintWindow(true);
  };

  const handleInternetExplorerWindow = () => {
    setPortfolioMinimized(true);
    setIeMinimized(false);
    setIeWindow(true);
  };

  const handleMusicWindow = () => {
    setPortfolioMinimized(true);
    setMusicMinimized(false);
    setMusicWindow(true);
  };

  const handleCatWindow = () => {
    setAlertState({
      show: true,
      message: "This video contains flashing images. Do you want to continue?",
      action: () => setRunCatVideo(true),
      closeAction: () => removeButton("Cat"),
      icon: Warning,
    });
  };

  const handleAlert = () => {
    setAlertState({
      show: true,
      message: "This is a test alert!",
      action: () => {},
      closeAction: () => {},
      icon: Warning,
    });
  };

  console.log(activeBtns);

  const [startMenuActive, setStartMenuActive] = useState(false);
  const handleStartMenu = () => {
    setStartMenuActive(!startMenuActive);
  };

  const handleDesktopContextMenu = (e) => {
    if (e.target.closest(".desktop-icon")) return;
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleWallpaperWindow = () => {
    setWallpaperMinimized(false);
    setWallpaperWindow(true);
  };

  useEffect(() => {
    if (!contextMenu) return undefined;

    const closeMenu = () => setContextMenu(null);
    window.addEventListener("click", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    return () => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [contextMenu]);

  // audio — play on mousedown so double-clicks produce two distinct clicks (Win98-style)
  useEffect(() => {
    const playClickSound = () => {
      const clickSound = new Audio(Click);
      clickSound.volume = 0.07;
      clickSound.play().catch(() => {});
    };

    const handleMouseDown = (e) => {
      if (e.button !== 0) return;
      playClickSound();
    };

    document.addEventListener("mousedown", handleMouseDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  return (
    <>
      <Alert heading="Cat" />
      <div className="fixed inset-0 hidden lg:flex flex-col overflow-hidden">
        {!shutdown ? (
          <>
            <DesktopWallpaperBackground
              wallpaperId={wallpaperId}
              className="flex-1 min-h-0 relative overflow-hidden"
              id="main"
              onContextMenu={handleDesktopContextMenu}
            >
            {contextMenu ? (
              <DesktopContextMenu
                x={contextMenu.x}
                y={contextMenu.y}
                onRefresh={() => window.location.reload()}
                onChangeWallpaper={handleWallpaperWindow}
                onClose={() => setContextMenu(null)}
              />
            ) : null}
            <div className="desktop-icons absolute inset-0">
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 1);
                  if (existingBtn) {
                    handleWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 1, text: "My Computer", icon: Mycomputer },
                    ]);
                    handleWindow();
                  }
                }}
              >
                <img src={Mycomputer} alt="" />
                <h1 className="text-white font-vt">My Computer</h1>
              </div>

              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 2);
                  if (!existingBtn) {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 2, text: "Recycle Bin", icon: Full },
                    ]);
                  }
                  handleBinWindow();
                }}
              >
                <img src={Full} alt="" />
                <h1 className="text-white font-vt">Recycle Bin</h1>
              </div>

              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  setShowcaseActive(true);
                  const existingBtn = activeBtns.find((btn) => btn.id === 3);
                  if (existingBtn) {
                    return;
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 3, text: "Showcase '24", icon: Showcase },
                    ]);
                  }
                }}
              >
                <img src={Showcase} alt="" />
                <h1 className="text-white font-vt">
                  Showcase '24
                </h1>
              </div>

              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 4);
                  if (existingBtn) {
                    handleFileWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 4, text: "Resume", icon: ResumeIcon },
                    ]);
                    handleFileWindow();
                  }
                }}
              >
                <img src={ResumeIcon} alt="" />
                <h1 className="text-white font-vt">Resume</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 5);
                  if (existingBtn) {
                    return;
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 5, text: "Clippy", icon: Clippy },
                    ]);
                    handleChatWindow();
                  }
                }}
              >
                <img src={Clippy} alt="" />
                <h1 className="text-white font-vt">Clippy.exe</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 6);
                  if (existingBtn) {
                    handleCatWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 6, text: "Cat", icon: Cat },
                    ]);
                    handleCatWindow();
                  }
                }}
              >
                <img src={Cat} alt="" />
                <h1 className="text-white font-vt">Cat.exe</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 9);
                  if (existingBtn) {
                    handlePaintWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 9, text: "Paint", icon: PaintIcon },
                    ]);
                    handlePaintWindow();
                  }
                }}
              >
                <img src={PaintIcon} alt="" />
                <h1 className="text-white font-vt">Paint</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 7);
                  if (existingBtn) {
                    handleDoomWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 7, text: "Doom", icon: DoomIcon },
                    ]);
                    handleDoomWindow();
                  }
                }}
              >
                <img src={DoomIcon} alt="" />
                <h1 className="text-white font-vt">Doom</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 8);
                  if (existingBtn) {
                    handleSolitaireWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 8, text: "Solitaire", icon: SolitaireIcon },
                    ]);
                    handleSolitaireWindow();
                  }
                }}
              >
                <img src={SolitaireIcon} alt="" />
                <h1 className="text-white font-vt">Solitaire</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 10);
                  if (existingBtn) {
                    handleInternetExplorerWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 10, text: "Internet Explorer", icon: InternetExplorerIcon },
                    ]);
                    handleInternetExplorerWindow();
                  }
                }}
              >
                <img src={InternetExplorerIcon} alt="" />
                <h1 className="text-white font-vt">Internet Explorer</h1>
              </div>
              <div
                className="desktop-icon flex flex-col justify-center items-center text-center"
                onDoubleClick={() => {
                  const existingBtn = activeBtns.find((btn) => btn.id === 11);
                  if (existingBtn) {
                    handleMusicWindow();
                  } else {
                    setActiveBtns([
                      ...activeBtns,
                      { id: 11, text: "Music", icon: MusicIcon },
                    ]);
                    handleMusicWindow();
                  }
                }}
              >
                <img src={MusicIcon} alt="" />
                <h1 className="text-white font-vt">Music</h1>
              </div>
            </div>
            {mcWindow ? (
              <Window icon={Mycomputer} heading={"My Computer"} />
            ) : (
              <></>
            )}
            {binWindow ? (
              <RecycleWindow icon={Full} heading={"Recycle Bin"} />
            ) : (
              <></>
            )}
            {chatboxWindow ? (
              <ChatWindow icon={Clippy} heading={"Clippy"} />
            ) : (
              <></>
            )}
            {fileWindow ? (
              <ResumeWindow icon={ResumeIcon} heading="Resume" />
            ) : (
              <></>
            )}
            {terminalWindow ? <Terminal /> : <></>}
            {runCatVideo && <SpinningCat />}

            {showcaseActive ? <PortfolioPage /> : <></>}
            {doomWindow ? (
              <DosGameWindow
                icon={DoomIcon}
                heading="Doom"
                bundleUrl="/games/doom.jsdos"
                windowId="doom-window"
                windowAtom={doomAtom}
                fullscreenAtom={doomFullscreenAtom}
                minimizeAtom={doomMinimizeAtom}
                loadingLabel="Loading DOOM..."
                errorLabel="Failed to load DOOM. Please refresh and try again."
                zIndex={9999}
              />
            ) : null}
            {solitaireWindow ? (
              <DosGameWindow
                icon={SolitaireIcon}
                heading="Solitaire"
                bundleUrl="/games/solitaire.jsdos"
                windowId="solitaire-window"
                windowAtom={solitaireAtom}
                fullscreenAtom={solitaireFullscreenAtom}
                minimizeAtom={solitaireMinimizeAtom}
                width={680}
                height={520}
                loadingLabel="Loading Solitaire..."
                errorLabel="Failed to load Solitaire. Please refresh and try again."
                zIndex={9998}
              />
            ) : null}
            {paintWindow ? (
              <PaintWindow icon={PaintIcon} heading="Paint" />
            ) : null}
            {ieWindow ? (
              <InternetExplorerWindow
                icon={InternetExplorerIcon}
                heading="Internet Explorer"
              />
            ) : null}
            {musicWindow ? (
              <MusicPlayerWindow icon={MusicIcon} heading="Music" />
            ) : null}
            {wallpaperWindow ? <WallpaperWindow /> : null}
            </DesktopWallpaperBackground>
            <Taskbar
              activeBtns={activeBtns}
              handleMenuActive={handleStartMenu}
              startMenuActive={startMenuActive}
              startShutdown={startShutdown}
            />
          </>
        ) : (
          <ShutdownSequence
            setShutdown={setShutdown}
            numShutdowns={numShutdowns}
          />
        )}
      </div>
      <div className="fixed inset-0 flex lg:hidden flex-col overflow-hidden">
        <DesktopWallpaperBackground
          wallpaperId={wallpaperId}
          className="flex-1 min-h-0 relative overflow-hidden"
        >
          <PortfolioPage />
        </DesktopWallpaperBackground>
        <Taskbar activeBtns={[]} handleMenuActive={handleStartMenu} startMenuActive={startMenuActive} startShutdown={startShutdown} />
      </div>
      <PictureViewer />
      <Alert />
    </>
  );
}

export default App;
