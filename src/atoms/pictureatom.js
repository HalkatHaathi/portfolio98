import { atom } from "recoil";

export const pictureViewerAtom = atom({
  key: "pictureViewerAtom",
  default: {
    open: false,
    path: "",
    name: "",
    icon: "", // optional: use picture icon
  },
});
