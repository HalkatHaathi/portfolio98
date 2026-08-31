import React from "react";
import { useRecoilState } from "recoil";
import { alertAtom } from "/src/atoms/alertatom";
import Cross from "/src/assets/icons/Window/Cross.png";

const Alert = () => {
  const [alertState, setAlertState] = useRecoilState(alertAtom);

  const handleClose = () => {
    setAlertState({
      show: false,
      message: "",
      action: () => {},
      closeAction: () => {},
      icon: null,
    });
  };

  if (!alertState.show) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" id="fakeselect">
      <div className="w-[400px] bg-[#bbc3c4] p-1" id="window">
        <div className="window-heading bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center">
          <div className="flex flex-row justify-center items-center px-2">
            <h4 className="text-white font-bold px-2 py-1 text-sm">Alert</h4>
          </div>
          <div className="window-menu flex flex-row gap-1 px-1">
            <img
              src={Cross}
              alt=""
              className="w-[20px] h-[20px] cursor-pointer"
              onClick={handleClose}
            />
          </div>
        </div>
        <div className="p-4 text-center text-black tracking-tight leading-6 font-vt justify-between flex flex-row font-normal">
          <img src={alertState.icon} className="w-8 h-8" />
          {alertState.message}
        </div>
        <div className="flex justify-center pb-2">
          <button
            className="px-4 py-1 mx-2 font-vt text-sm bg-[#bbc3c4] border-2 border-t-white border-l-white border-r-gray-800 border-b-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-r-white active:border-b-white"
            onClick={() => {
              alertState.closeAction();
              handleClose();
            }}
          >
            Cancel
          </button>
          <button
            className="px-4 py-1 mx-2 font-vt text-sm bg-[#bbc3c4] border-2 border-t-white border-l-white border-r-gray-800 border-b-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-r-white active:border-b-white"
            onClick={() => {
              alertState.action();
              handleClose();
            }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default Alert;
