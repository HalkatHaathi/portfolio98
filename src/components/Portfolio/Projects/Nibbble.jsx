import React from "react";

import ResumeLink from "../ResumeLink";
import dribbble1 from "../../../assets/projectimgs/dribbbl1.png";
import dribbble2 from "../../../assets/projectimgs/dribbble2.jpeg";

const Nibbble = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Nibbble</h1>
      <h4 className="text-md font-bold font-vt">
        <span className="font-goblin">
          A simple yet sophisticated Dribbble clone
        </span>
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        If you have ever wandered around the creative space, you might have
        heard of platforms like Dribbble, Behance, etc. These platforms are a
        great way to showcase your work and get feedback from the community.
        They also help you get hired by companies looking for design geeks.
        Nibbble is a simple clone of Dribbble. It is a platform where you can
        showcase your work.
      </p>
      <ResumeLink />
      <div className="mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">nibbble.com</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          When I first came across the idea of Dribbble, I was kind of confused
          as to why would ever someone need a platform to showcase their work?
          Just send cold emails and make offline connections. It was not until
          my time at college when I was getting into freelancing that I realized
          the struggels of freelance. Although I got the idea of this project
          from a youtube video but I have developed the project completely on my
          own adding my own twist and turns to the original boring design.
        </p>
        {/* image will come here */}
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          I have mainly used Next.js for frontend. You would be surprised to
          know that this was my first time using working with Next.js and making
          a full fledged application. This time around I was also playing with
          typescript and getting my head around what the hell is a TYPEERROR! I
          am not going to lie using typescript caused me to run into many
          issues, most of which were solved by banging my head on the table but
          mind you all these errors were not enough to stop me from making the
          application modern, fast, responsive and basically deliver what its
          supposed to do.
        </p>
        <img src={dribbble1} alt="" className="mt-10" />
        <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
        <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a href="">[Website]-nibbble.com</a>
          </li>
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a href="">[GitHub]-Site Repository</a>
          </li>
        </ul>
        <img src={dribbble2} alt="" className="mt-10" />
        <p className="text-slate-800 font-md font-vt text-md my-8">
          Another major challenge that I faced was the backend. I wanted to
          create a one-to-many relationship between users and their posts, this
          was pretty easy to resolve, but then I wanted to store the user posts.
          to the cloud. This was where the real challenge began. I spent many
          days searching for the right cloud storage service. I tried to work.
          with Cloudinary but never got it to work the way I wanted it to. I
          then moved to the firebase, and it was a breeze to work with. I was
          able to get the user posts stored in the cloud and then fetch them
          back to the frontend.
        </p>
        <p className="text-slate-800 font-md font-vt text-md my-8">
          Though I don't have any future plans to work on this project, I have
          uploaded the whole thing to GitHub so that you can take a look at the
          code and maybe even contribute to it. I am always open to new ideas.
        </p>
      </div>
    </div>
  );
};

export default Nibbble;
