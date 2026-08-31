import { atom } from "recoil";

export const alertAtom = atom({
  key: "alertAtom",
  default: {
    show: false,
    message: "",
    action: () => {},
  },
});
