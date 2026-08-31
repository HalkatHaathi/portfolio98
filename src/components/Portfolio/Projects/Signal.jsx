import React from "react";

import Minimize from "../../../assets/icons/Window/Minimize.png";
import Maximize from "../../../assets/icons/Window/Maximize.png";
import Cross from "../../../assets/icons/Window/Cross.png";

import ResumeLink from "../ResumeLink";

const Signal = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Signal</h1>
      <h4 className="text-md font-bold font-vt">
        <span className="font-goblin">
          Voice-of-customer synthesis for scattered product feedback
        </span>
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        Product feedback ends up everywhere: app reviews, support tickets, surveys, Slack
        threads, sales notes. Someone still has to read it all, tag it, and figure out what
        actually matters. Signal is an agentic pipeline I built to do that synthesis work
        and hand PMs a prioritized starting point they can act on.
      </p>
      <ResumeLink />

      <section className="signal-demo-section mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">Interactive demo</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-4 mb-4">
          Explore the pipeline map below. Click each stage to see what it does, pause the
          flow animation, and try the theme scoring calculator.
        </p>
        <div className="signal-demo-window">
          <div className="window-heading shrink-0 bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center">
            <div className="flex flex-row justify-center items-center px-2">
              <h4 className="text-white font-bold px-2 py-1 text-sm font-vt">
                Signal — Pipeline Demo
              </h4>
            </div>
            <div className="window-menu flex flex-row gap-1 px-1 pointer-events-none">
              <img src={Minimize} alt="" className="w-[20px] h-[20px]" />
              <img src={Maximize} alt="" className="w-[20px] h-[20px]" />
              <img src={Cross} alt="" className="w-[20px] h-[20px]" />
            </div>
          </div>

          <div className="signal-demo-toolbar">
            <span className="font-vt text-xs text-black">
              Click stages to inspect · Pause flow · Try the scoring calculator
            </span>
          </div>

          <div className="signal-demo-content">
            <div className="signal-demo-frame-wrap">
              <iframe
                src="/signal/index.html"
                title="Signal pipeline demo"
                className="signal-demo-frame"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">How it works</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Signal runs in four stages instead of one big prompt. It ingests raw feedback from
          multiple sources through MCP connectors, extracts each item into a consistent
          schema (sentiment, severity, feature area, user type), clusters related items
          into themes, and scores those themes by frequency, severity, and source
          authority. The top themes get draft mini-PRDs, and the pipeline pauses for human
          review before anything is finalized.
        </p>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Every theme and PRD links back to real citations from the raw data, so nothing
          gets invented out of thin air. Clustering also adapts as volume grows, switching
          from agglomerative grouping on small runs to HDBSCAN at scale. The output is an
          Excel workbook plus approved PRD markdown files, ready for other teams to pick up.
        </p>
        <h1 className="font-vt font-extrabold text-[36px] mt-10">Stack</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          LangGraph for orchestration, Ollama for local LLM calls, sentence-transformers for
          embeddings, and MCP servers for each feedback source. It runs fully local with no
          API keys, and there is a mock LLM mode so you can see the full pipeline end to end
          before installing a model.
        </p>
        <p className="text-slate-800 font-md font-vt text-md my-8">
          This project sits at the intersection of product thinking and agent design: narrow
          schema boundaries at each step, human approval before artifacts ship, and scoring
          rules a PM can actually tune.
        </p>
      </div>
    </div>
  );
};

export default Signal;
