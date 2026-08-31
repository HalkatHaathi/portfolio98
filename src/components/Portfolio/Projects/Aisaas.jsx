import React from "react";

import ResumeLink from "../ResumeLink";
import aisaas1 from "../../../assets/projectimgs/aisaas1.png";
import aisaas2 from "../../../assets/projectimgs/aisaas2.png";
import aisaas3 from "../../../assets/projectimgs/aisaas3.png";

const Aisaas = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">AI-SaaS</h1>
      <h4 className="text-md font-bold font-vt">
        <span className="font-goblin">An all in one AI platform.</span>
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        Okay, so let's do this! AI-SaaS is a project that I have worked on for
        quite a while. It took a lot of patience, but It was all worth it in the
        end. AI-SaaS, or Genius, as I like to call it, is a platform where you
        can generate chat, code, music, images, and videos all use prompts.
      </p>
      <ResumeLink />
      <div className="mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">genius.com</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          Genius in itself isn't a new idea. A lot of people have already built
          such platforms. They are actually very easy to make, you just call
          APIs from different services. Genius uses mainly two services, the
          first  being OpenAI's ChatGPT. and the second one is Replicate, which
          is itself a platform that hosts a lot of AI services on a pay-per-use
          model. However when developing genius, my main goal was to learn how
          to actually build a working SaaS, which means setting up the user
          limits, payment gateways, and the actual service.
        </p>
        {/* image will come here */}
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          All of my projects are built using Next.js and Typescript, and Genius
          is no different. I have used prisma as an orm, but this time, instead
          of going with a document-style database, I went with a RDBMS and used
          a third party service called supabase which allowed me to create MySQL
          tables on the fly. Having a GUI makes things really easy especially
          when you have to create and manage a lot of tables. I chose Stripe as
          my payment gateway, and let me say this, It was NOT A BREEZE! working
          with stripe is a nightmare and I wouldn't even wish it on my worst
          enemy.
        </p>
        <img src={aisaas1} alt="" className="mt-10" />
        <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
        <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a href="">[Website]-genius.com</a>
          </li>
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a href="">[GitHub]-Site Repository</a>
          </li>
        </ul>
        <img src={aisaas2} alt="" className="mt-10" />
        <p className="text-slate-800 font-md font-vt text-md my-8">
          Okay, you might have guessed the pattern by now. I always run into
          issues with my projects, and the same goes for this one. My main
          challenge with Genius was to set the user limit and the payment
          gateway. First, let's talk about the user limit. Coming up with the
          logic was somewhat difficult, but the actual implementation was pretty
          easy. You just have to make a user table check for the number of times
          the user has called the API, and if the limit exceeds that, you just
          block the user. The payment gateway, on the other hand, was a
          nightmare. Integrating Stripe webhooks and connecting them to the
          database was nasty. I had to go through a lot of documentation. and
          even surf through stackoverflow to get it working.
        </p>
        <img src={aisaas3} alt="" />
        <p className="text-slate-800 font-md font-vt text-md my-8">
          AI-SaaS is my only project that is ready for production. I have
          already deployed it on Vercel, and I don't have any future plans for
          it. The source code is available on GitHub, and you can check it out
          if you want. I am really proud of what I have made, and I hope you
          like it too.
        </p>
      </div>
    </div>
  );
};

export default Aisaas;
