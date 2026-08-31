import React from "react";

import ResumeLink from "../ResumeLink";
import cheatcode1 from "../../../assets/projectimgs/cheatcode1.png";
import cheatcode2 from "../../../assets/projectimgs/cheatcode2.png";
import cheatcode3 from "../../../assets/projectimgs/cheatcode3.png";

const Cheatcode = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Cheatcode</h1>
      <h4 className="text-md font-bold font-vt">
        <span className="font-goblin">Do DSA more beautifully.</span>
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8"></p>
      <ResumeLink />
      <div className="mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">cheatcode.com</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Okay, I have a lot to write about this. The cheatcode is to date the
          complex project I have worked on, I originally came across the idea of
          making a leetcode clone from a YouTube video. Making a clone of
          Leetcode is the most bold move I can make. I mean, leetcode is the
          most popular platform for DSA, and I am trying to make a clone of it.
          I have to say that I have not made a complete clone of leetcode, it
          still has There are a lot of features missing, but I am proud of what
          I have made so far.
        </p>
        {/* image will come here */}
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Again, like most of my projects, Next.js and Typescript make the
          foundations of this project. tailwind for styling and MongoDB for
          database.   I have also chosen to use Monaco Editor for creating a
          sandbox enviornment.   I have to admit that ShadCN reduces the time to
          create components by so much, it's honestly a game changer. This time,
          though, I I didn't run into any issues with TypeScript; you can say I
          had pretty much mastered it! haha.
        </p>
        <img src={cheatcode2} alt="" className="mt-10" />
        <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
        <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a href="">[GitHub]-Site Repository</a>
          </li>
        </ul>
        <img src={cheatcode1} alt="" className="mt-10" />
        <p className="text-slate-800 font-md font-vt text-md my-8">
          The main issue I ran into while making this project was the sandbox
          and the remote compilation engine. I could have easily used something
          like Judge 0, but again, my main objective is to learn while building
          a project.  When talking about scalability, sure something like Judge0
          would scale much better than my script, but I guess we can use
          something like AWS Lambda and EC2 instances to scale this project.
        </p>
        <p className="text-slate-800 font-md font-vt text-md my-8">
          While trying to figure out how to make the compilation engine, I
          extensively took the help of online dev lords and communities and
          finally settled on making a Python script for 4 languages: Python,
          Java, Javascript, and C++. The Python script is farely simple; it
          takes the code, the language, and the input testcase data and passes
          them into the run_code function. which then spins up another function
          on the basis of the language. The compilation and running code for
          each language are different, but most of them use Python's subprocess
          module, and I also containerized the entire server using Docker.
        </p>
        <img src={cheatcode3} alt="" className="mt-10" />
        <p className="text-slate-800 font-md font-vt text-md my-8">
          Mind you, this project is not complete yet. There are a lot more
          features that I wish to add to it, like a favorite section, user
          section where they can track their progress and other stuff (secret):
          P. I am so proud of this project it really reflects all my learning in
          Full stack web development up to this point.
        </p>
      </div>
    </div>
  );
};

export default Cheatcode;
