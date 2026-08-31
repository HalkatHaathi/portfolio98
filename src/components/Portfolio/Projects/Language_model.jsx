import React from "react";

import ResumeLink from "../ResumeLink";
import signlang1 from "../../../assets/projectimgs/signlang1.jpeg";
import signlang2 from "../../../assets/projectimgs/signlang2.jpeg";

const Language_model = () => {
  return (
    <div className="overflow-auto w-full h-full lg:pr-8">
      <h1 className="text-[48px] font-goblin font-extrabold">Sign Language Model</h1>
      <h4 className="text-md font-bold font-vt">
        <span className="font-goblin">
          An easy way to interpret sign language
        </span>
      </h4>
      <p className="text-slate-800 font-md font-vt text-md mt-8">
        One of the most challenging projects that I have worked on is this because frankly this was my first
        machine learning project and I didnt had any expectations going into this but it turned out pretty good.
        A major problem we face today as a society is the communication gap between the hearing and the deaf.
        This project aims to bridge that gap by providing a way to interpret sign language into text.
      </p>
      <ResumeLink />
      <div className="mt-10">
        <h1 className="font-vt font-extrabold text-[36px]">Model.py</h1>
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          I got this idea when I was surfing the internet about what project to build as a beginner AI/ML project.
          This project in particular caught my eye because of its complex nature and the technologies used. I have never
          worked with computer vision and keypoint trackers before and this seemed like a great learning opportunity.
          It took a lot of effor to build this thing and I ocassionaly ran into errors but I was able to resolve them
          by looking at the documentation and asking for help from the community.
        </p>
        {/* image will come here */}
        <p className="text-slate-800 font-md font-vt text-md mt-8">
          I have built the model using tensorflow for developing the model, numpy for the mathematical operation
          and collecting the data points I have used openCV for image processing and keypoint tracking. The model is
          a very simple LSTM (Long Short Term Memory) model that takes in the keypoints of the hand and then predicts
          the sign language. I have trained the model on the ASL (American Sign Language) dataset and it has an accuracy
          of 97%. The interesting thing about this project is the user can give the model its own data by forming hand signs
          at their own face and for each letter.
        </p>
        <img src={signlang1} alt="" className="mt-10" />
        <h1 className="font-vt font-bold text-2xl mt-4">Links</h1>
        <ul className="mb-8 mt-4 list-disc flex flex-col px-8 justify-start items-start gap-y-2">
          <li className="text-[#0000EE] underline font-vt font-bold text-lg">
            <a href="https://github.com/Barnamoyy/Sign_language_model">[GitHub]-Project Repository</a>
          </li>
        </ul>
        <img src={signlang2} alt="" className="mt-10" />
        <p className="text-slate-800 font-md font-vt text-md my-8">
          I personally think this project can be improved by adding more data to the model and training it on a larger dataset.
          I have also thought of adding more features to the model like predicting the words in a sentence and then converting it
          into text. I have also thought of adding a feature where the model can predict the sign language of a person in real time.
        </p>
      </div>
    </div>
  );
};

export default Language_model;