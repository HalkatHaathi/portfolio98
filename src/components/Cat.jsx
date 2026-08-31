import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRecoilState } from 'recoil';
import { catVideoAtom } from "../atoms/catatom";
import catVideo from "../assets/video/catvideo.mp4";
import catGif from "../assets/video/cat.gif";
import catautio from "../assets/audio/cataudio.mp3";
import oiia from "../assets/audio/oiia.mp3";
import { programAtom } from '../atoms/programatom';

const SpinningCat = () => {
    const [escBtn, setBscBtn] = useState(false);
    const videoRef = useRef(null);
    const audioRef = useRef(null);
    const timeoutRef = useRef(null)
    const oiiaRef = useRef(null)
    
    const [runCatVideo, setRunCatVideo] = useRecoilState(catVideoAtom);

    const [activeBtns, setActiveBtns] = useRecoilState(programAtom);
      const removeButton = (btnName) => {
        setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
      };

    useEffect(() => {
        
        if(escBtn){
            setTimeout(() => {
                setBscBtn(false)
            }, 3000);
        }
    },[escBtn])

    useEffect(() => { 
        const img = new Image();
        img.src = catGif; // Preload GIF
    }, []);

    const handleEscape = () => {
        clearTimeout(timeoutRef.current);
        oiiaRef.current.currentTime = 0;
        setRunCatVideo(false)
    }

    const handleStartSound = () => {
        if(oiiaRef.current){
            oiiaRef.current.volume = 0.25;
            oiiaRef.current.play();
        }
    }
  
    const handleAnimationEnd = () => {
        setTimeout(() => {
            if (videoRef.current && audioRef.current) {
                audioRef.current.volume = 0.25;
    
                // Play audio and video simultaneously
                Promise.all([
                    audioRef.current.play(),
                    videoRef.current.play()
                ]).catch((error) => {
                    console.error("Playback failed:", error);
                });
    
                // Stop video after 64 seconds
                timeoutRef.current = setTimeout(() => {
                    setRunCatVideo(false);
                    oiiaRef.current.currentTime = 0;
                }, 64000);
            }
        }, 500);
        removeButton("Cat");
    };

return (
    <>
    <AnimatePresence>
        {runCatVideo && (
            <motion.div className="absolute w-screen h-screen z-[9999] select-none animate-bgFlicker [animation-delay:4s] top-0 left-0"
            onClick={() => setBscBtn(true)}
                exit={{opacity: 0}}
                transition={{ ease: 'easeInOut', duration: 0.5}}
            >
                <div className={`grid absolute w-[52px] h-[45px] border-2 border-black/40 z-10 cursor-pointer text-center place-items-center rounded-md left-1/2 -translate-x-1/2 bg-black/50 text-white transition-all duration-300 ease-in-out top-4 ${escBtn ? 'opacity-100' : 'opacity-0 -top-12'}`}
                    onClick={((e) => {
                        e.stopPropagation();
                        handleEscape();
                    })}
                >
                <span className="relative left-px">ESC</span>
                </div>
                <video src={catVideo}
                    ref={videoRef}
                    muted
                    playsInline
                    controls={false}
                    disablePictureInPicture 
                    controlsList="nodownload noplaybackrate"
                    className="w-full h-full object-cover absolute z-30 animate-videoAppear opacity-100"
                />
                <img src={catGif} alt="" 
                    className='will-change-opacity-transform w-1/5 min-w-[400px] object-cover absolute z-20 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-catAppear'
                    onAnimationStart={handleStartSound}
                    onAnimationEnd={handleAnimationEnd}
                />
                <audio ref={audioRef} src={catautio} />
                <audio ref={oiiaRef} src={oiia} />
            </motion.div>  
        )}
    </AnimatePresence>
    </>
  )
}

export default SpinningCat