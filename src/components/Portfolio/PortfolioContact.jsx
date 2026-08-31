import React from "react";

// icons
import { FaGithub } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa6";
import { FaTwitter } from "react-icons/fa";

import ResumeLink from "./ResumeLink";


const PortfolioContact = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center w-full pr-8">
        <h1 className="text-[48px] font-goblin font-extrabold">Contact</h1>
        <div className="flex flex-row justify-center items-center gap-x-2 lg:gap-x-4">
          <div className="box w-[48px] h-[48px] flex justify-center items-center scale-[0.7] lg:scale-[1]">
            <a href="https://github.com/Barnamoy-roy" target="_blank" >
              <FaGithub size={40} />
            </a>
          </div>
          <div className="box w-[48px] h-[48px] flex justify-center items-center scale-[0.7] lg:scale-[1]">
            <a href="https://www.linkedin.com/in/barnamoy-roy-535080202/" target="_blank" >
              <FaLinkedin size={40} />
            </a>
          </div>
          <div className="box w-[48px] h-[48px] flex justify-center items-center scale-[0.7] lg:scale-[1]">
            <a href="https://x.com/barnamoyy" target="_blank" >
              <FaTwitter size={40} />
            </a>
          </div>
        </div>
      </div>
      <p className="text-slate-700 font-md font-vt text-md mt-4">
        I am currently unemployed! if you have any opportunities feel free
        to reach out - I would love to chat! You can reach out to me via my
        personal email, or fill out the form below
      </p>
      <h3 className="mt-4 font-vt">Email: <span className="text-[#0000EE] underline"><a href="">roybarnamoy13@gmail.com</a></span></h3>
      <div className="mt-8">
        <form action="" className="flex flex-col justify-start items-start gap-y-2">
          <label htmlFor="name" className="font-vt font-bold">Name:</label>
          <input type="text" id="name" placeholder="Your name" className="px-2 py-1 contact-input w-full font-vt" />

          <label htmlFor="email" className="font-vt font-bold">Email:</label>
          <input type="text" id="email" placeholder="Your email" className="px-2 py-1 contact-input w-full font-vt" />

          <label htmlFor="phoneno" className="font-vt font-bold">Phone No:</label>
          <input type="text" id="phoneno" placeholder="Your number" className="px-2 py-1 contact-input w-full font-vt" />

          <label htmlFor="Message" className="font-vt font-bold">Message:</label>
          <textarea type="text" id="name" placeholder="Additional message" className="px-2 py-1 contact-input w-full font-vt h-[200px]" />

          <div className="flex flex-row justify-between items-center w-full gap-x-4">
            <button type="submit" className="bg-[#dadbdb] text-black px-4 py-2 text-md font-vt mt-4 w-[200px] contact-input">Send Message</button>
            <h4 className="text-md text-slate-800 font-vt font-bold">All mails are forwarded directly to my personal email</h4>
          </div>
        </form>
      </div>
      <ResumeLink />
    </div>
  );
};

export default PortfolioContact;
