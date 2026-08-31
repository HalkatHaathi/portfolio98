import React, { useCallback, useEffect, useRef, useState } from "react";

import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

import { useRecoilState } from "recoil";
import { musicAtom, musicFullscreenAtom } from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { musicMinimizeAtom } from "../atoms/minimizeatom";
import {
  MpcForwardIcon,
  MpcNextIcon,
  MpcPauseIcon,
  MpcPlayIcon,
  MpcPrevIcon,
  MpcRewindIcon,
  MpcSpeakerIcon,
  MpcStopIcon,
} from "./MpcControlIcons";
import loadYouTubeIframeApi from "../utils/loadYouTubeIframeApi";
import {
  DEFAULT_TRACKS,
  formatTime,
  searchYouTubeMusic,
} from "../utils/youtubeMusic";

const WINDOW_WIDTH = 520;
const WINDOW_HEIGHT = 520;
const HEADER_HEIGHT = 32;
const MENU_HEIGHT = 22;
const FOOTER_HEIGHT = 28;
const CONTROLS_HEIGHT = 72;

const centerPosition = () => ({
  x: Math.max(16, (window.innerWidth - WINDOW_WIDTH) / 2),
  y: Math.max(16, (window.innerHeight - WINDOW_HEIGHT - 48) / 2),
});

const MENU_ITEMS = ["File", "View", "Play", "Navigate", "Favorites", "Help"];

const MusicPlayerWindow = ({ icon, heading }) => {
  const [, setMusicWindow] = useRecoilState(musicAtom);
  const [isFullScreen, setIsFullScreen] = useRecoilState(musicFullscreenAtom);
  const [isMinimized, setIsMinimized] = useRecoilState(musicMinimizeAtom);
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);

  const [position, setPosition] = useState(centerPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const [queue, setQueue] = useState(DEFAULT_TRACKS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showPlaylist, setShowPlaylist] = useState(true);
  const [playerError, setPlayerError] = useState("");

  const playerRef = useRef(null);
  const playerContainerRef = useRef(null);
  const progressTimerRef = useRef(null);
  const currentIndexRef = useRef(0);
  const queueRef = useRef(queue);
  const loadTrackRef = useRef(null);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  const currentTrack = queue[currentIndex] || null;
  const contentHeight =
    WINDOW_HEIGHT - HEADER_HEIGHT - MENU_HEIGHT - FOOTER_HEIGHT - CONTROLS_HEIGHT - 12;

  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  const clearProgressTimer = () => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  const startProgressTimer = useCallback(() => {
    clearProgressTimer();
    progressTimerRef.current = setInterval(() => {
      const player = playerRef.current;
      if (!player?.getCurrentTime) return;
      setCurrentTime(player.getCurrentTime() || 0);
      setDuration(player.getDuration() || 0);
    }, 500);
  }, []);

  const destroyPlayer = useCallback(() => {
    clearProgressTimer();
    if (playerRef.current?.destroy) {
      playerRef.current.destroy();
      playerRef.current = null;
    }
    setPlayerReady(false);
  }, []);

  const loadTrack = useCallback(
    (index, autoplay = true) => {
      const track = queue[index];
      if (!track || !playerRef.current?.loadVideoById) return;

      setPlayerError("");
      setCurrentIndex(index);
      playerRef.current.loadVideoById({
        videoId: track.id,
        startSeconds: 0,
      });

      if (autoplay) {
        playerRef.current.playVideo();
        setIsPlaying(true);
        startProgressTimer();
      } else {
        setIsPlaying(false);
      }
    },
    [queue, startProgressTimer]
  );

  useEffect(() => {
    loadTrackRef.current = loadTrack;
  }, [loadTrack]);

  const initPlayer = useCallback(async () => {
    try {
      const YT = await loadYouTubeIframeApi();
      if (!playerContainerRef.current || playerRef.current) return;

      playerRef.current = new YT.Player(playerContainerRef.current, {
        height: "1",
        width: "1",
        videoId: queue[0]?.id,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(volume);
            setPlayerReady(true);
            setDuration(event.target.getDuration() || 0);
          },
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              startProgressTimer();
            } else if (event.data === YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === YT.PlayerState.ENDED) {
              const prev = currentIndexRef.current;
              const nextQueue = queueRef.current;
              const next = prev + 1 < nextQueue.length ? prev + 1 : 0;
              loadTrackRef.current?.(next, true);
            }
          },
          onError: () => {
            setPlayerError("This track cannot be played. Try another song.");
            setIsPlaying(false);
          },
        },
      });
    } catch {
      setPlayerError("Failed to load the music player.");
    }
  }, [startProgressTimer, volume]);

  useEffect(() => {
    initPlayer();
    return () => destroyPlayer();
    // Player should initialize once per window mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isFullScreen) {
        setIsFullScreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreen, setIsFullScreen]);

  useEffect(() => {
    if (!playerRef.current?.setVolume) return;
    playerRef.current.setVolume(isMuted ? 0 : volume);
  }, [isMuted, volume]);

  const handleMouseDown = (e) => {
    if (e.target.closest(".window-menu")) return;
    setIsDragging(true);
    setOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handlePlay = () => {
    if (!playerRef.current) return;
    playerRef.current.playVideo();
    setIsPlaying(true);
    startProgressTimer();
  };

  const handlePause = () => {
    if (!playerRef.current) return;
    playerRef.current.pauseVideo();
    setIsPlaying(false);
    clearProgressTimer();
  };

  const handleStop = () => {
    if (!playerRef.current) return;
    playerRef.current.stopVideo();
    setIsPlaying(false);
    setCurrentTime(0);
    clearProgressTimer();
  };

  const handlePrevious = () => {
    const nextIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;
    loadTrack(nextIndex, true);
  };

  const handleNext = () => {
    const nextIndex = currentIndex + 1 < queue.length ? currentIndex + 1 : 0;
    loadTrack(nextIndex, true);
  };

  const handleSeek = (e) => {
    if (!playerRef.current?.seekTo || !duration) return;
    const value = Number(e.target.value);
    playerRef.current.seekTo(value, true);
    setCurrentTime(value);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setSearchLoading(true);
    setSearchError("");

    try {
      const results = await searchYouTubeMusic(trimmed);
      setSearchResults(results);
      setShowPlaylist(true);
    } catch (error) {
      setSearchError(error.message || "Search failed.");
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const playSearchResult = (track, index) => {
    const nextQueue = searchResults.length ? searchResults : queue;
    setQueue(nextQueue);
    setCurrentIndex(index);
    setSearchResults([]);
    setSearchQuery("");

    if (playerRef.current?.loadVideoById) {
      setPlayerError("");
      playerRef.current.loadVideoById({ videoId: track.id, startSeconds: 0 });
      playerRef.current.playVideo();
      setIsPlaying(true);
      startProgressTimer();
    }
  };

  const playQueueTrack = (index) => {
    loadTrack(index, true);
  };

  const handleClose = () => {
    destroyPlayer();
    setMusicWindow(false);
    removeButton(heading);
  };

  const playlistTracks = searchResults.length ? searchResults : queue;

  return (
    <div
      className={`${
        isMinimized ? "hidden" : "flex"
      } absolute z-[9995] text-black cursor-default ${
        isFullScreen ? "inset-0 w-full h-full" : ""
      } flex-col bg-[#bbc3c4] p-1`}
      id="music-window"
      style={
        isFullScreen
          ? undefined
          : {
              width: `${WINDOW_WIDTH}px`,
              height: `${WINDOW_HEIGHT}px`,
              left: `${position.x}px`,
              top: `${position.y}px`,
            }
      }
    >
      <div
        className="window-heading shrink-0 bg-gradient-to-r from-[#0000a2] to-[#126fc2] flex flex-row justify-between items-center"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div className="flex flex-row justify-center items-center px-2">
          <img src={icon} alt="" className="w-[24px] h-[24px]" />
          <h4 className="text-white font-bold px-2 py-1 text-sm">{heading}</h4>
        </div>
        <div className="window-menu flex flex-row gap-1 px-1">
          <img
            src={Minimize}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={() => setIsMinimized(true)}
          />
          <img
            src={Maximize}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={() => setIsFullScreen(!isFullScreen)}
          />
          <img
            src={Cross}
            alt=""
            className="w-[20px] h-[20px] cursor-pointer"
            onClick={handleClose}
          />
        </div>
      </div>

      <div className="mpc-menu shrink-0 bg-[#c0c0c0] border-b border-[#808080] px-1">
        {MENU_ITEMS.map((item) => (
          <button key={item} type="button" className="mpc-menu-item">
            {item}
          </button>
        ))}
      </div>

      <div
        className={`mpc-body flex-1 min-h-0 flex flex-col bg-[#c0c0c0] overflow-hidden ${
          showPlaylist ? "" : "mpc-body-no-list"
        }`}
        style={isFullScreen ? undefined : { height: `${contentHeight}px` }}
      >
        <div className={`mpc-display ${showPlaylist ? "" : "mpc-display-expanded"}`}>
          {currentTrack ? (
            <>
              <img
                src={currentTrack.thumbnail}
                alt=""
                className="mpc-display-art"
              />
              <div className="mpc-display-overlay">
                <p className="mpc-display-title">{currentTrack.title}</p>
                <p className="mpc-display-artist">{currentTrack.channel}</p>
                {!playerReady && <p className="mpc-display-status">Loading player...</p>}
                {playerError && <p className="mpc-display-error">{playerError}</p>}
              </div>
            </>
          ) : (
            <div className="mpc-display-empty">No track selected</div>
          )}
        </div>

        <form className="mpc-search shrink-0" onSubmit={handleSearch}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search YouTube Music..."
            className="mpc-search-input"
            aria-label="Search YouTube Music"
          />
          <button type="submit" className="mpc-btn" disabled={searchLoading}>
            {searchLoading ? "..." : "Search"}
          </button>
          <button
            type="button"
            className="mpc-btn"
            onClick={() => setShowPlaylist((prev) => !prev)}
          >
            {showPlaylist ? "Hide" : "Show"} List
          </button>
        </form>

        {searchError && <p className="mpc-search-error shrink-0">{searchError}</p>}

        {showPlaylist && (
          <div className="mpc-playlist flex-1 min-h-0 overflow-auto">
            {searchResults.length > 0 && (
              <p className="mpc-playlist-heading">Search Results</p>
            )}
            {playlistTracks.map((track, index) => {
              const isActive =
                !searchResults.length && index === currentIndex;
              return (
                <button
                  key={`${track.id}-${index}`}
                  type="button"
                  className={`mpc-playlist-item ${isActive ? "mpc-playlist-item-active" : ""}`}
                  onClick={() =>
                    searchResults.length
                      ? playSearchResult(track, index)
                      : playQueueTrack(index)
                  }
                >
                  <img src={track.thumbnail} alt="" className="mpc-playlist-thumb" />
                  <span className="mpc-playlist-text">
                    <span className="mpc-playlist-title">{track.title}</span>
                    <span className="mpc-playlist-channel">{track.channel}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mpc-controls shrink-0 bg-[#c0c0c0] px-2 py-1">
        <div className="mpc-seek-row">
          <span className="mpc-time">{formatTime(currentTime)}</span>
          <div className="mpc-slider-shell mpc-slider-shell-seek">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={Math.min(currentTime, duration || 0)}
              onChange={handleSeek}
              className="mpc-slider mpc-slider-seek"
              aria-label="Seek"
            />
          </div>
          <span className="mpc-time">{formatTime(duration)}</span>
        </div>

        <div className="mpc-transport-row">
          <div className="mpc-transport-group">
            <button type="button" className="mpc-control-btn" onClick={handlePlay} title="Play">
              <MpcPlayIcon />
            </button>
            <button type="button" className="mpc-control-btn" onClick={handlePause} title="Pause">
              <MpcPauseIcon />
            </button>
            <button type="button" className="mpc-control-btn" onClick={handleStop} title="Stop">
              <MpcStopIcon />
            </button>
          </div>

          <span className="mpc-divider" />

          <div className="mpc-transport-group">
            <button
              type="button"
              className="mpc-control-btn"
              onClick={handlePrevious}
              title="Previous"
            >
              <MpcPrevIcon />
            </button>
            <button
              type="button"
              className="mpc-control-btn"
              onClick={() => playerRef.current?.seekTo(Math.max(0, currentTime - 10), true)}
              title="Rewind 10s"
            >
              <MpcRewindIcon />
            </button>
            <button
              type="button"
              className="mpc-control-btn"
              onClick={() =>
                playerRef.current?.seekTo(Math.min(duration, currentTime + 10), true)
              }
              title="Forward 10s"
            >
              <MpcForwardIcon />
            </button>
            <button type="button" className="mpc-control-btn" onClick={handleNext} title="Next">
              <MpcNextIcon />
            </button>
          </div>

          <span className="mpc-divider" />

          <div className="mpc-volume-group">
            <button
              type="button"
              className="mpc-control-btn mpc-control-btn-speaker"
              onClick={() => setIsMuted((prev) => !prev)}
              title={isMuted ? "Unmute" : "Mute"}
            >
              <MpcSpeakerIcon muted={isMuted} />
            </button>
            <div className="mpc-slider-shell mpc-slider-shell-volume">
              <div className="mpc-volume-wedge" aria-hidden="true" />
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setIsMuted(false);
                }}
                className="mpc-slider mpc-slider-volume"
                aria-label="Volume"
              />
            </div>
          </div>
        </div>
      </div>

      <div ref={playerContainerRef} className="mpc-yt-host" aria-hidden="true" />

      <footer
        id="window-footer"
        className="shrink-0 bg-[#bbc3c4] flex flex-row w-full justify-center items-center"
      >
        <div></div>
        <div></div>
      </footer>
    </div>
  );
};

export default MusicPlayerWindow;
