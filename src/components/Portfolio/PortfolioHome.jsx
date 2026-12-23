import React from 'react'
import { Link } from 'react-router-dom';

import notepad from "../../assets/icons/Desktop/notepad.png";

// icons
import Minimize from "../../assets/icons/Window/Minimize.png";
import Maximize from "../../assets/icons/Window/Maximize.png";
import Cross from "../../assets/icons/Window/Cross.png";

// recoil
import { useRecoilState } from "recoil";
import {portfolioAtom} from "../../atoms/portfolioatom";
import { programAtom } from "../../atoms/programatom";
import { windowAtomFullscreen } from "../../atoms/watom";
import { pwMinimizeAtom } from "../../atoms/minimizeatom";

const PortfolioHome = () => {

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
  const [isPortfolioMinimized, setIsPortfolioMinimized] = useRecoilState(pwMinimizeAtom);
  const handlePortfolioMinimize = () => {
    setIsPortfolioMinimized(true);
  }

  return (
    <div className={`absolute top-0 left-0 w-full h-full bg-white z-10 ${isPortfolioMinimized ? "hidden" : "flex"} flex-col justify-center items-center`} id='portfolio-home'>
        <div className="window-heading bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center px-2 py-1 fixed top-0 left-0 w-full">
          <div className="flex flex-row justify-center items-center gap-x-2">
            <img src={notepad} alt="" className="w-[18px] h-[18px]" />
            <h4 className="text-white text-xs font-serif">Barnamoy Roy - Showcase 2024</h4>
          </div>

          <div className="window-menu flex flex-row gap-1 px-1">
            <img src={Minimize} alt="" className="w-[18px] h-[18px]" 
              onClick={handlePortfolioMinimize}
            />
            <img src={Maximize} alt="" className="w-[18px] h-[18px]" 
              onClick={() => {
                handleFullScreen()
              }}
            />
            <img src={Cross} alt="" className="w-[18px] h-[18px]" 
                onClick={() => {
                    setShowcaseActive(false)
                    removeButton("Showcase '24")
                }}
            />
          </div>
        </div>
        <h1 className='font-goblin text-[36px] lg:text-[64px] text-black text-center font-extrabold'>Barnamoy Roy</h1>
        <h4 className='font-vt text-[16px] px-2 lg:px-0 lg:text-[20px] font-bold text-center'>Student, MSc Physics + Electrical & Communication Engineering</h4>
        <div>
            <ul className='grid grid-cols-1 place-items-center gap-y-6 lg:flex flex-row justify-center items-center gap-x-20 mt-[64px] flex-wrap'>
                <li className='font-vt font-bold text-2xl text-[#0000EE] underline'><Link to="/about">About</Link></li>
                <li className='font-vt font-bold text-2xl text-[#0000EE] underline'><Link to="/experience">Experience</Link></li>
                <li className='font-vt font-bold text-2xl text-[#0000EE] underline'><Link to="/projects">Projects</Link></li>
                <li className='font-vt font-bold text-2xl text-[#0000EE] underline'><Link to="/contact">Contact</Link></li>
            </ul>
        </div>
    </div>
  )
}

export default PortfolioHome