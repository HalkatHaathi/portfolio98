import React from "react";

import ResumeLink from "../ResumeLink";
import aicode1 from "../../../assets/projectimgs/ai-code-review1.png";

const AiCodeReview = () => {
    return (
        <div className="overflow-auto w-full h-full lg:pr-8">
            <h1 className="text-[48px] font-goblin font-extrabold">AI Code Review</h1>
            <h4 className="text-md font-bold font-vt">
                <span className="font-goblin">
                    GenAI + LLM application for reviewing pull requests
                </span>
            </h4>
            <p className="text-slate-800 font-md font-vt text-md mt-8">
                Waiting on a teammate to review your pull request is one of the most common bottlenecks on any
                engineering team, so I built a tool that reviews your code the moment you open a PR. It runs on
                Gemini 2.5 Flash and a RAG pipeline with a vector database, and it catches security issues, bugs,
                and style problems before a human ever has to look.
            </p>
            <ResumeLink />
            <div className="mt-10">
                <h1 className="font-vt font-extrabold text-[36px]">The AI Brain</h1>
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    The system runs five checks at once, security, bugs, performance, style, and maintainability,
                    instead of running them one after another. That parallel approach cut end to end review time
                    by 5x, so the tool can cover more ground per pull request without making developers wait
                    any longer for feedback.
                </p>
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    AI tools have a habit of overwhelming you with findings, so I built a prioritization framework
                    that combines confidence scoring with weighted ranking to surface what actually matters. That
                    alone cut duplicate and low value comments by 40%, without losing any of the depth or quality
                    of the review.
                </p>
                <img src={aicode1} alt="" className="mt-10" />
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    I also spent a lot of time tuning the retrieval layer that feeds context to the model,
                    including top 10 similarity matching and file type weighting, so the system pulls the most
                    relevant code before it writes a review. That work got relevance up to 87%, which matters a
                    lot when you are optimizing for both accuracy and latency on complex codebases.
                </p>
                <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
                <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
                    <li className="text-[#0000EE] underline font-vt font-bold text-lg">
                        <a href="https://github.com/Barnamoyy/ai-code-review">[GitHub]-Project Repository</a>
                    </li>
                </ul>
                <p className="text-slate-800 font-md font-vt text-md my-8">
                    Building this pushed me to think as much about how people actually want to receive AI
                    generated feedback as about how accurate the model could be. It is a tool I genuinely reach
                    for in my own workflow.
                </p>
            </div>
        </div>
    );
};

export default AiCodeReview;
