import React from "react";

import ResumeLink from "../ResumeLink";
import systemDiagram from "../../../assets/projectimgs/system_diagram.svg";
import swaggerDocs from "../../../assets/projectimgs/swagger_docs.png";

const Dwiggy = () => {
    return (
        <div className="overflow-auto w-full h-full lg:pr-8">
            <h1 className="text-[48px] font-goblin font-extrabold">Dwiggy</h1>
            <h4 className="text-md font-bold font-vt">
                <span className="font-goblin">
                    A System for Fast Food Delivery
                </span>
            </h4>
            <p className="text-slate-800 font-md font-vt text-md mt-8">
                Building a food delivery app is harder than it looks! It’s not just about taking orders; it’s about making sure the food gets to you while it’s still hot. I built the "brain" for an app like this to help everyone work together smoothly.
            </p>
            <ResumeLink />
            <div className="mt-10">
                <h1 className="font-vt font-extrabold text-[36px]">How it Works</h1>
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    I made sure the system can find the nearest delivery person in less than a second. It uses the delivery person's location to match them with a restaurant that's close by.
                </p>
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    To stop the system from getting overwhelmed when thousands of people order at once, I built a smart way to save data in batches. This made the whole system 90% more efficient!
                </p>
                <img src={systemDiagram} alt="" className="mt-10" />
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    I also focused on making sure payments are super safe and that the system never accidentally gives the same order to two different riders. It also stores all the food and restaurant pictures in the cloud so they load quickly.
                </p>
                <p className="text-slate-800 font-md font-vt text-md mt-8">
                    The whole project is set up to automatically test and update itself whenever I make a change. This means it stays healthy and ready to use at all times.
                </p>
                <img src={swaggerDocs} alt="" className="mt-10" />
                <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
                <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
                    <li className="text-[#0000EE] underline font-vt font-bold text-lg">
                        <a href="https://github.com/Barnamoyy/dwiggy">[GitHub]-Project Repository</a>
                    </li>
                </ul>
                <p className="text-slate-800 font-md font-vt text-md my-8">
                    This was a big project that taught me a lot about building apps that can handle many users at the same time. I’m really proud of how fast and reliable it turned out!
                </p>
            </div>
        </div>
    );
};

export default Dwiggy;
