import React, { useState } from "react";

// icons
import Minimize from "@/assets/icons/Window/Minimize.png";
import Maximize from "@/assets/icons/Window/Maximize.png";
import Cross from "@/assets/icons/Window/Cross.png";
import ClippyIcon from "@/assets/icons/Desktop/clippy-single.png";
import Computer from "@/assets/icons/Desktop/Mycomputer.png";

// recoil
import { useRecoilState } from "recoil";
import { chatboxAtom } from "@/atoms/chatboxatom";
import { programAtom } from "@/atoms/programatom";

import { chatMinimizeAtom } from "@/atoms/minimizeatom";
import { windowAtomFullscreen } from "@/atoms/watom";

import { GoogleGenerativeAI } from '@google/generative-ai';

const randomPos = (min, max) => {
  return Math.random() * (max - min) + min;
};

const ChatWindow = ({ icon, heading }) => {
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

  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  // minimize
  const [isClippyMinimize, setIsClippyMinimize] =
    useRecoilState(chatMinimizeAtom);
  const handleMinimize = () => {
    setIsClippyMinimize(true);
  };

  // Chat state
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm Windows 95's AI assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [chatboxWindow, setChatboxWindow] = useRecoilState(chatboxAtom);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    // Add user message
    setMessages((prev) => [...prev, { role: "user", content: input }]);
    // Clear input
    setInput("");

    try {
      const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const chat = model.startChat();
      const result = await chat.sendMessage(input);
      const response = await result.response;
      const text = response.text();
      setMessages((prev) => [...prev, { role: "assistant", content: text }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`${
        isClippyMinimize ? "hidden" : "flex"
      } absolute app-window text-black cursor-default ${
        isFullScreen ? "w-full h-full" : "w-[500px] h-[600px]"
      } flex-col bg-[#bbc3c4] p-1`}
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
            className="w-[20px] h-[20px] cursor-pointer"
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
              setChatboxWindow(false);
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <div
        className="address flex flex-col mt-1 px-2 py-2 relative h-fit w-full"
        id="address"
      >
        <div className="dropdown flex flex-row justify-between items-center w-full text-black py-1 cursor-pointer font-[Pixelated MS Sans Serif] gap-2">
          <span className="text-sm font-vt font-semibold ml-1">Address</span>
          <div
            className="bg-[#e1e6e7] flex flex-row justify-start items-center w-full py-[4px] px-[4px] gap-x-2"
            id="fakeselect"
          >
            <span className="text-sm font-vt">Some random address</span>
          </div>
        </div>
      </div>

      <div
        className={`chat-area p-4 mt-1 flex-grow overflow-y-auto bg-[#e1e6e7] ${
          isFullScreen ? "h-full" : "h-[400px]"
        }`}
        id="fakeselect"
      >
        {messages.map((message, index) => (
          <div key={index} className="mb-4 py-2 w-full bg-white" id="fakeselect">
            <div className="flex items-start w-full">
              {message.role === "assistant" && (
                <div className="font-bold mr-2 font-vt flex flex-row text-sm justify-start">
                  <img src={ClippyIcon} className="w-6 h-6" /> Clippy
                </div>
              )}
              {message.role === "user" && ( 
                <div className="font-bold pr-2 font-vt flex flex-row text-sm gap-2 justify-end  w-full">
                  <img src={Computer} className="w-5 h-5" /> You
                </div>
              )}
            </div>
            <div className={`ml-6 font-vt text-sm tracking-[-0.01em] leading-5 ${message.role === "user" ? "text-end pr-2" : "text-start"}`}>{message.content}</div>
          </div>
        ))}
        {loading && (
          <div className="mb-2 bg-gray-100 py-2 px-1 border border-black">
            <div className="flex items-start">
              <div className="font-bold mr-2 font-vt flex flex-row text-sm">
                <img src={ClippyIcon} className="w-6 h-6" /> Clippy
              </div>
            </div>
            <div className="ml-6 font-vt text-sm tracking-[-0.01em] leading-5">Loading...</div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-1">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your question here..."
            className="flex-grow p-2 border-2 border-gray-400 bg-white text-sm font-vt focus:ring-0 focus:ring-offset-0 focus:outline-none"
            id="fakeselect"
          />
          <button
            type="submit"
            className="px-3 bg-[#bbc3c4] border-2 border-t-white border-l-white border-r-gray-800 border-b-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-r-white active:border-b-white font-vt text-sm"
          >
            Send
          </button>
        </div>
        <div className="text-xs font-vt mt-2 text-center text-gray-600">
          AI may make mistakes. Please use with discretion.
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
