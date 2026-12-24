import React from "react";
import { useState } from "react";

import notepad from "../assets/icons/Desktop/notepad.png";

// icons
import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

// components
import PortfolioAbout from "../components/Portfolio/PortfolioAbout";
import PortfolioContact from "../components/Portfolio/PortfolioContact";
import PortfolioProjects from "../components/Portfolio/PortfolioProjects";
import PortfolioHome from "../components/Portfolio/PortfolioHome";
import PortfolioExperience from "../components/Portfolio/PortfolioExperience";

// projects
import Nibbble from "../components/Portfolio/Projects/Nibbble";
import Cheatcode from "../components/Portfolio/Projects/Cheatcode";
import Aisaas from "../components/Portfolio/Projects/Aisaas";
import Dwiggy from "../components/Portfolio/Projects/Dwiggy";
import AiCodeReview from "../components/Portfolio/Projects/AiCodeReview";
import YoutubeMusicRedesign from "../components/Portfolio/Projects/YoutubeMusicRedesign";
import Signal from "../components/Portfolio/Projects/Signal";

// react icons
import { FaRegCopyright } from "react-icons/fa";

// react router dom
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";

// recoil
import { useRecoilState } from "recoil";
import { portfolioAtom } from "../atoms/portfolioatom";
import { programAtom } from "../atoms/programatom";
import { windowAtomFullscreen } from "../atoms/watom";
import { pwMinimizeAtom } from "../atoms/minimizeatom";
import Language_model from "../components/Portfolio/Projects/Language_model";

// an old machine painting the new page: blank under the title bar, then uncovered in jerky bands
const Repaint = () => <div key={useLocation().pathname} className="page-repaint" aria-hidden="true" />;

const PortfolioPage = () => {
  const [showcaseActive, setShowcaseActive] = useRecoilState(portfolioAtom);

  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  // window full screen
  const [isFullScreen, setIsFullScreen] = useRecoilState(windowAtomFullscreen);
  const handleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  // minimize
  const [isPortfolioMinimized, setIsPortfolioMinimized] =
    useRecoilState(pwMinimizeAtom);
  const handlePortfolioMinimize = () => {
    setIsPortfolioMinimized(true);
  };

  return (
    <BrowserRouter>
      <div
        className={`${
          isFullScreen ? "w-full h-full" : "w-full h-full lg:w-5/6 lg:h-5/6"
        } absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white ${
          isPortfolioMinimized ? "hidden" : "flex"
        } flex-col overflow-hidden`}
        id="showcase-window"
      >
        <div className="window-heading bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center px-2 py-1 w-full">
          <div className="flex flex-row justify-center items-center gap-x-2">
            <img src={notepad} alt="" className="w-[18px] h-[18px]" />
            <h4 className="text-white text-xs font-serif">
              Barnamoy Roy - Showcase 2024
            </h4>
          </div>

          <div className="window-menu flex flex-row gap-1 px-1">
            <img
              src={Minimize}
              alt=""
              className="w-[18px] h-[18px]"
              onClick={handlePortfolioMinimize}
            />
            <img
              src={Maximize}
              alt=""
              className="w-[18px] h-[18px]"
              onClick={() => {
                handleFullScreen();
              }}
            />
            <img
              src={Cross}
              alt=""
              className="w-[18px] h-[18px]"
              onClick={() => {
                setShowcaseActive(false);
                removeButton("Showcase '24");
              }}
            />
          </div>
        </div>

        <Repaint />
        <div className="flex-1 min-h-0 w-full flex flex-col lg:grid lg:grid-cols-4 overflow-hidden">
          {/* Navigation for mobile */}
          <div className="lg:hidden w-full px-4 py-6">
            <div className="flex flex-row items-start justify-between mb-4">
              <div>
                <h1
                  id="name-text"
                  className="text-2xl font-goblin font-bold leading-tight text-center"
                >
                  Barnamoy Roy
                </h1>
                <h4 className="text-sm font-goblin font-bold mt-2">
                  Showcase '24
                </h4>
              </div>
              <ul>
                <li>
                  <Link to="/" className="text-lg font-vt font-bold text-[#0000EE] underline">
                    Home
                  </Link>
                </li>
              </ul>
            </div>
            <nav>
              <ul className="flex flex-wrap justify-center gap-4">
                {["About", "Projects", "Experience", "Contact"].map(
                  (item) => (
                    <li key={item}>
                      <Link
                        to={`/${item.toLowerCase()}`}
                        className="text-lg font-vt font-bold text-[#0000EE] underline"
                      >
                        {item}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
          </div>

          {/* Navigation for desktop */}
          <div className="hidden lg:block lg:col-span-1 px-8 py-8">
            <div className="flex flex-col justify-start items-start mb-8">
              <h1
                id="name-text"
                className="text-[32px] font-goblin font-bold leading-9"
              >
                Barnamoy
                <br />
                Roy
              </h1>
              <h4 className="text-[16px] font-goblin font-bold mt-2">
                Showcase '24
              </h4>
            </div>
            <nav>
              <ul className="flex flex-col justify-start items-start gap-y-6">
                {["Home", "About", "Projects", "Experience", "Contact"].map(
                  (item) => (
                    <li
                      key={item}
                      className="text-center text-[28px] font-vt font-bold text-[#0000EE] underline"
                    >
                      <Link to={`/${item.toLowerCase()}`}>{item}</Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
          </div>

          {/* Content area */}
          <div className="flex-grow lg:col-span-3 px-4 lg:pl-8 py-2 lg:py-8 overflow-y-auto">
            <Routes>
              <Route path="/" element={<PortfolioHome />} />
              <Route path="/about" element={<PortfolioAbout />} />
              <Route path="/projects" element={<PortfolioProjects />} />
              <Route path="/experience" element={<PortfolioExperience />} />
              <Route path="/contact" element={<PortfolioContact />} />
              <Route path="/projects/dwiggy" element={<Dwiggy />} />
              <Route path="/projects/ai-code-review" element={<AiCodeReview />} />
              <Route path="/projects/sign_language_model" element={<Language_model />} />
              <Route path="/projects/youtube-music-redesign" element={<YoutubeMusicRedesign />} />
              <Route path="/projects/signal" element={<Signal />} />
              <Route path="*" element={<PortfolioHome />} />
            </Routes>
          </div>
        </div>
        <div className="shrink-0 w-full py-[2px] px-0 bg-[#BFBFBF] h-fit flex items-center justify-between shadow-[0px_-2px_0px_rgba(255,255,255)]">
          <div className="flex flex-row justify-start items-center px-4 gap-x-2">
            <FaRegCopyright size={12} />
            <h4 className="text-xs font-vt font-md">
              Copyright Barnamoy Roy 2024
            </h4>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default PortfolioPage;
