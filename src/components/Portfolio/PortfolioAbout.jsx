import React from "react";

import ResumeLink from "./ResumeLink";
import portfoliopic from "../../assets/pictures/Portfoliopic.jpeg";

const PortfolioAbout = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Welcome</h1>
      <h4 className="text-md font-bold font-vt">I'm Barnamoy Roy</h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        Hi, hello, namaste. I hope you are having a good day. I am Barnamoy, a third year
        student at BITS Pilani Goa, pursuing a dual degree in MSc. Physics and B.E.
        Electrical and Communication Engineering.
        <br />
        <br />
        I first got into programming around 15, mostly through CS Dojo and a few too many
        YouTube rabbit holes. Python was my first language. Probably not the conventional
        starting point, but it stuck, and things have kept moving from there ever since.
      </p>
      <ResumeLink />
      <h1 className="my-4 text-slate-800 font-goblin text-[36px] font-bold">
        About me
      </h1>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        Outside of work and college, I am a huge One Piece fan, I love cooking, and I take
        training seriously. I also have a soft spot for potatoes.
        <br />
        <br />
        I am organised, a bit of a perfectionist, and I care about doing things properly.
        I like knowing why something works, not just that it does.
      </p>
      <div className="w-full h-auto my-6">
        <img
          src={
            "https://images.unsplash.com/photo-1603695762547-fba8b88ac8ad?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          }
          alt=""
          style={{ maxWidth: "100%", height: "auto", display: "block" }}
        />
        <h5 className="text-center font-md font-vt text">
          <span className="font-bold font-vt mt-4 text-lg">Figure 1a:</span>{" "}
          Actual picture of me coding this website
        </h5>
      </div>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        Computers have been part of my life for as long as I can remember. My first real
        exposure was Windows XP when I was seven, and I have followed the journey through
        every version since. Building things on a screen was never just a hobby for me. It
        became the work I wanted to keep doing.
        <br />
        <br />
        These days I am especially drawn to product and GenAI work, the kind where you
        have to understand users, make tradeoffs, and ship something people can actually
        use. I have always been the person friends and family call when something tech
        related breaks. I still enjoy being that person.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 place-content-center h-fit">
        <div>
          <h1 className="my-4 text-slate-800 font-goblin text-[36px] font-bold">
            My Hobbies
          </h1>
          <p className="text-slate-800 font-md font-vt text-md mt-8">
            I spend a fair amount of time in the gym. For the record, I can bench 180,
            deadlift 315, and squat 265 lbs. Beyond that, I like creative work like video
            editing and graphic design. A friend and I once started a small design agency.
            It did not go anywhere, but it was a good lesson in what it takes to build
            something from scratch. Lately, most of my free time goes into Blender and 3D
            modelling.
          </p>
          <p className="text-slate-800 font-md font-vt text-md mt-8">
            My parents would probably tell you I have ADHD. I prefer to call it
            multitasking. Music while coding, cosmology videos during cardio, a book on
            the metro. It works for me.
          </p>
        </div>
        <div className="flex flex-col justify-center items-center">
          <img
            src={
              portfoliopic
            }
            alt=""
            className="my-4 transform w-[300px] h-auto"
          />
          <h5 className="text-center font-lg font-vt text-lg">
            <span className="font-bold font-vt">Figure 1b:</span> Me, June 2024
          </h5>
        </div>
      </div>
      <p className="mt-4 text-slate-800 font-md font-vt text-md">
        If any of this resonates, I would love to hear from you. I am always open to a
        conversation, whether that is about work, projects, or just swapping recommendations
        for anime and recipes.
      </p>
      <p className="mt-4 text-slate-800 font-md font-vt text-md mb-8">
        You can reach me at{" "}
        <span className="text-[#0000EE] underline">
          <a href="mailto:roybarnamoy13@gmail.com">roybarnamoy13@gmail.com</a>
        </span>
      </p>
    </div>
  );
};

export default PortfolioAbout;
