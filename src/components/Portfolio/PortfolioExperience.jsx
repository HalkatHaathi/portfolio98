import React from "react";

import ResumeLink from "./ResumeLink";

const PortfolioExperience = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Experiences</h1>
      <h4 className="text-md font-bold font-vt">Not 5+ years!</h4>
      <ResumeLink />
      <div>
        <div className="mt-4 flex flex-row justify-between items-center w-full">
          <div>
            <h1 className="text-[28px] lg:text-[48px] font-goblin font-extrabold">McKinsey & Company</h1>
            <h4 className="text-md lg:text-xl font-extrabold font-vt">GenAI & Insights Intern</h4>
          </div>
          <div className="text-right">
            <h4 className="text-[#0000EE] underline text-md lg:text-lg font-vt font-bold">
              <a href="https://www.mckinsey.com" target="_blank" rel="noreferrer">www.mckinsey.com</a>
            </h4>
            <h4 className="text-xs lg:text-lg font-vt font-bold">
              July 2026 - Present
            </h4>
          </div>
        </div>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          My time at McKinsey has been a crash course in building product for a huge organization. I got to
          lead an initiative called Skill Quest that brought together scattered skill data from across the
          firm into one clear, trustworthy view, and it has been rewarding to see something I designed
          actually change how teams track capability.
        </p>
        <hr className="border-[1px] border-black mt-4" />
        <ul className="ml-8 mt-4 flex flex-col gap-y-4 list-disc">
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I pulled together five separate data sources into a single view covering three categories and
              eight skills, giving the whole firm one place to see GenAI capability. I tested three different
              design directions with real users and stakeholders before picking the one that stuck, and we
              shipped it firmwide in six weeks.
            </p>
          </li>
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I also designed the team lead side of Skill Quest, a dashboard that ranks teams and flags where
              each person has a skill gap, complete with an approval flow for real client work. Alongside it, I
              built a separate staffing tracker in Excel that shows how utilized each colleague is at a
              glance.
            </p>
          </li>
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              On the research side, I built an AI tool that takes a material name and turns it into a ranked,
              evidence backed list of opportunities for senior colleagues to pursue with clients, narrowing
              over 100 leads down to 8 solid recommendations across two live runs. I also reviewed eight
              satellite data methods and put together a three step plan for a client engagement focused on
              measuring prosperity in India.
            </p>
          </li>
        </ul>
      </div>

      <div>
        <div className="mt-20 flex flex-row justify-between items-center w-full">
          <div>
            <h1 className="text-[28px] lg:text-[48px] font-goblin font-extrabold">Mypatta</h1>
            <h4 className="text-md lg:text-xl font-extrabold font-vt">Software Dev Intern, Web Platform Lead</h4>
          </div>
          <div className="text-right">
            <h4 className="text-[#0000EE] underline text-md lg:text-lg font-vt font-bold">
              <a href="https://mypatta.com">www.mypatta.com</a>
            </h4>
            <h4 className="text-xs lg:text-lg font-vt font-bold">
              May 2025 - September 2025
            </h4>
          </div>
        </div>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Mypatta was where I got to lead something end to end for the first time. My job was to take their
          mobile only app and build it out into a full web platform, and it turned out to be one of the most
          rewarding stretches of my career so far.
        </p>
        <hr className="border-[1px] border-black mt-4" />
        <ul className="ml-8 mt-4 flex flex-col gap-y-4 list-disc">
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I scoped and shipped more than 10 core user flows for the new web platform and rebuilt the
              document acquisition logic from the app so it worked the same way on web. Once the drop off data
              showed checkout and discovery were causing more than 70% of our lost conversions, I made sure
              those two flows were the first things we got right.
            </p>
          </li>
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I built a reusable library of over 50 UI components that support multiple languages, which made
              it much faster to launch in new markets and ended up supporting a 25% lift in revenue.
            </p>
          </li>
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I also led the job portal feature from job posting all the way to application, adding fallback
              states for the failure points that actually happen in the real world, like payment errors and
              dropped network calls. On top of that, I automated our internal data refreshes so the
              platform's listings always stayed current.
            </p>
          </li>
        </ul>
      </div>

      <div className="mb-8">
        <div className="mt-20 flex flex-row justify-between items-center w-full">
          <div>
            <h1 className="text-[28px] lg:text-[48px] font-goblin font-extrabold">NCPOR, Goa</h1>
            <h4 className="text-md lg:text-xl font-extrabold font-vt">Data Analytics Intern</h4>
          </div>
          <div className="text-right">
            <h4 className="text-[#0000EE] underline text-md lg:text-lg font-vt font-bold">
              <a href="https://www.ncpor.res.in">www.ncpor.res.in</a>
            </h4>
            <h4 className="text-xs lg:text-lg font-vt font-bold">
              May 2024 - July 2024
            </h4>
          </div>
        </div>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          In Goa, I spent my summer elbow deep in climate data, tracking down patterns in Antarctic sea ice
          across decades of records. It felt a lot like detective work, except the clues were spreadsheets.
        </p>
        <hr className="border-[1px] border-black mt-4" />
        <ul className="ml-8 mt-4 flex flex-col gap-y-4 list-disc">
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I pulled together years of climate data from several disconnected sources into one clean,
              validated dataset, catching and removing anomalies before they could quietly skew the results.
              That dataset became the foundation every analysis after it was built on.
            </p>
          </li>
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I narrowed a long list of possible drivers of sea ice variability down to the handful that
              actually had a measurable effect, separating real trends from noise. I cross checked every
              finding against previously published studies before trusting it across monthly, yearly, and
              decade long timeframes.
            </p>
          </li>
          <li>
            <p className="text-slate-800 font-md font-vt text-md">
              I turned that multi dimensional climate data into simple, correlation based visuals that
              non-technical stakeholders could actually act on, without needing a statistics background to
              understand what mattered.
            </p>
          </li>
        </ul>
      </div>
      <p className="mt-4 text-slate-800 font-md font-vt text-md mb-8">
        Let's talk, you can reach me at my email{" "}
        <span className="text-[#0000EE] underline">
          <a href="mailto:roybarnamoy13@gmail.com">roybarnamoy13@gmail.com</a>
        </span>
      </p>
    </div>
  );
};

export default PortfolioExperience;
