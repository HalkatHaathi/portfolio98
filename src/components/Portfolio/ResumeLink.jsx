import React from "react";
import downloadGif from "../../assets/7rFB.gif";

const ResumeLink = () => {
    return (
        <>
            <hr className="border-[1px] border-black mt-4" />
            <div className="flex flex-row justify-start items-center gap-x-10 my-4">
                <img src={downloadGif} alt="" className="w-[40px] h-auto" />
                <div>
                    <h1 className="text-[20px] lg:text-[28px] text-slate-800 font-vt font-bold">
                        Looking for my Resume?
                    </h1>
                    <a
                        href="/resume.pdf"
                        target="_blank"
                        className="text-[#0000EE] underline font-vt"
                    >
                        Click here to download it!
                    </a>
                </div>
            </div>
            <hr className="border-[1px] border-black mt-4" />
        </>
    );
};

export default ResumeLink;
