import {atom} from 'recoil'

import Showcase from "../assets/icons/Desktop/showcase.png";

export const programAtom = atom({
    key: 'programAtom',
    default: [{icon: Showcase, text: "Showcase '24"}]
});

