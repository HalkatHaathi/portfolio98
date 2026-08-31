import React from "react";

import ResumeLink from "../ResumeLink";
import ytmusic1 from "../../../assets/projectimgs/ytmusic1.png";
import ytmusic2 from "../../../assets/projectimgs/ytmusic2.png";
import ytmusic3 from "../../../assets/projectimgs/ytmusic3.png";
import ytmusic4 from "../../../assets/projectimgs/ytmusic4.png";

const YoutubeMusicRedesign = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Youtube Music</h1>
      <h4 className="text-md font-bold font-vt">
        <span className="font-goblin">
          A product case study on fixing how people find new music
        </span>
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        YouTube Music has three separate tabs meant to help you discover new music: Home, Explore, and Samples.
        In practice, none of them were doing their job well. I ran a small research study to figure out why, then
        designed a fix.
      </p>
      <ResumeLink />
      <img src={ytmusic1} alt="YouTube Music discovery tabs overview" className="mt-10 w-full" />
      <div className="mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">The Research</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          I surveyed 14 users and read through app store reviews, and found that 30% of the negative reviews
          specifically called out discovery as the problem. That was a strong enough signal to dig deeper into
          what was actually going wrong across the three tabs.
        </p>
        <img src={ytmusic2} alt="User research findings on discovery pain points" className="mt-10 w-full" />
        <h1 className="font-vt font-extrabold text-[36px] mt-10">Prioritizing the Fix</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          From the research, I pulled out four root cause pain points and ran them through RICE to figure out
          what to tackle first. One issue scored lower on paper, but it turned out to be a shared dependency
          sitting underneath two of the higher scoring problems, so I moved it to the front of the line. From
          there, I designed a three part solution that unified the recommendation signals the app already had,
          instead of asking users to hop between three tabs that never talked to each other.
        </p>
        <img src={ytmusic3} alt="RICE prioritization and proposed solution" className="mt-10 w-full" />
        <h1 className="font-vt font-extrabold text-[36px] mt-10">Rolling It Out</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Rather than shipping to everyone at once, I laid out a phased rollout, starting at 5%, then 25%, then a
          full launch, with a clear metric to track at every stage. I also set an explicit kill criterion up
          front, so if the data ever pointed to a false positive, the plan was to stop and re-examine the
          approach rather than keep iterating just because we had already started.
        </p>
        <img src={ytmusic4} alt="Phased rollout plan and success metrics" className="mt-10 w-full" />
        <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
        <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a
              href="https://canva.link/i7uoqnoj1nbtmvg"
              target="_blank"
              rel="noreferrer"
            >
              [Canva]-Project Deck
            </a>
          </li>
        </ul>
        <p className="text-slate-800 font-md font-vt text-md my-8">
          This one was a good reminder that not every problem needs a big technical build. Sometimes the highest
          leverage move is talking to real users, doing the unglamorous prioritization work, and being
          disciplined about how you roll something out.
        </p>
      </div>
    </div>
  );
};

export default YoutubeMusicRedesign;
