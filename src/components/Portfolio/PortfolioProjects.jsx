import React from "react";

// gifs
import projectGif from "../../assets/project.gif";
import project2Gif from "../../assets/project2.gif";
import project3Gif from "../../assets/project3.gif";

import { useNavigate } from "react-router-dom";

const PortfolioProjects = () => {
  const navigate = useNavigate();

  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Projects</h1>
      <h4 className="text-md font-bold font-vt">
        & Passion
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        You can read through my whole story, or skip straight to the work. Either way is fine
        by me. Here is a look at the projects I am most proud of right now.
      </p>
      <hr className="border-[1px] border-black mt-4" />
      <h1 className="my-4 text-slate-800 font-goblin text-[36px] font-bold">
        Selected Work
      </h1>
      <div className="flex flex-col justify-center items-center gap-y-8">
        <div
          className="project-card flex flex-row justify-start items-center w-full py-4 px-4 lg:px-8 gap-x-10 cursor-pointer"
          onClick={() => {
            navigate("/projects/ai-code-review");
          }}
        >
          <img src={project2Gif} alt="" className="w-[48px]" />
          <div className="flex flex-col justify-start items-start">
            <h1 className="text-slate-800 font-goblin text-[24px] lg:text-[36px] font-bold">
              AI Code Review
            </h1>
            <h4 className="text-sm lg:text-lg font-bold font-vt">
              GenAI pull request review with Gemini and RAG.
            </h4>
          </div>
        </div>
        <div
          className="project-card flex flex-row justify-start items-center w-full py-4 px-4 lg:px-8 gap-x-10 cursor-pointer"
          onClick={() => {
            navigate("/projects/youtube-music-redesign");
          }}
        >
          <img src={project3Gif} alt="" className="w-[48px]" />
          <div className="flex flex-col justify-start items-start">
            <h1 className="text-slate-800 font-goblin text-[24px] lg:text-[36px] font-bold">
              Youtube Music
            </h1>
            <h4 className="text-sm lg:text-lg font-bold font-vt">
              Product case study on fixing music discovery.
            </h4>
          </div>
        </div>
        <div
          className="project-card flex flex-row justify-start items-center w-full py-4 px-4 lg:px-8 gap-x-10 cursor-pointer"
          onClick={() => {
            navigate("/projects/signal");
          }}
        >
          <img src={projectGif} alt="" className="w-[48px]" />
          <div className="flex flex-col justify-start items-start">
            <h1 className="text-slate-800 font-goblin text-[24px] lg:text-[36px] font-bold">
              Signal
            </h1>
            <h4 className="text-sm lg:text-lg font-bold font-vt">
              Voice-of-customer synthesis from reviews, tickets, and surveys.
            </h4>
          </div>
        </div>
        <div
          className="project-card flex flex-row justify-start items-center w-full py-4 px-4 lg:px-8 gap-x-10 cursor-pointer"
          onClick={() => {
            navigate("/projects/dwiggy");
          }}
        >
          <img src={projectGif} alt="" className="w-[48px]" />
          <div className="flex flex-col justify-start items-start">
            <h1 className="text-slate-800 font-goblin text-[24px] lg:text-[36px] font-bold">
              Dwiggy
            </h1>
            <h4 className="text-sm lg:text-lg font-bold font-vt">
              Real-time food delivery backend with Spring Boot.
            </h4>
          </div>
        </div>
      </div>
      <br />
      <p className="text-slate-800 font-md font-vt text-md">
        More work, including a sign language prediction model, is on my{" "}
        <span className="text-[#0000EE] underline">
          <a href="https://github.com/Barnamoyy" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </span>
        .
      </p>
      <p className="mt-4 text-slate-800 font-md font-vt text-md mb-8">
        Let's talk, you can reach me at my email{" "}
        <span className="text-[#0000EE] underline">
          <a href="mailto:roybarnamoy13@gmail.com">roybarnamoy13@gmail.com</a>
        </span>
      </p>
    </div>
  );
};

export default PortfolioProjects;
