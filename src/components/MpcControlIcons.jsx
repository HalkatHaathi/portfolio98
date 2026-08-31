export const MpcPlayIcon = () => <span className="mpc-icon mpc-icon-play" aria-hidden="true" />;

export const MpcPauseIcon = () => <span className="mpc-icon mpc-icon-pause" aria-hidden="true" />;

export const MpcStopIcon = () => <span className="mpc-icon mpc-icon-stop" aria-hidden="true" />;

export const MpcPrevIcon = () => <span className="mpc-icon mpc-icon-prev" aria-hidden="true" />;

export const MpcRewindIcon = () => <span className="mpc-icon mpc-icon-rewind" aria-hidden="true" />;

export const MpcForwardIcon = () => <span className="mpc-icon mpc-icon-forward" aria-hidden="true" />;

export const MpcNextIcon = () => <span className="mpc-icon mpc-icon-next" aria-hidden="true" />;

const MpcVolumeSvg = () => (
  <svg
    className="mpc-icon-svg"
    width="18"
    height="14"
    viewBox="0 0 18 14"
    aria-hidden="true"
  >
    <rect x="0" y="4" width="3" height="6" fill="#000000" />
    <polygon points="3,3 3,11 9,7" fill="#000000" />
    <path
      d="M10.5 4.5 C12.5 5.5 12.5 8.5 10.5 9.5"
      fill="none"
      stroke="#000000"
      strokeWidth="1.2"
    />
    <path
      d="M12 2.5 C15.5 4.5 15.5 9.5 12 11.5"
      fill="none"
      stroke="#000000"
      strokeWidth="1.2"
    />
  </svg>
);

const MpcMuteSvg = () => (
  <svg
    className="mpc-icon-svg"
    width="18"
    height="14"
    viewBox="0 0 18 14"
    aria-hidden="true"
  >
    <rect x="0" y="4" width="3" height="6" fill="#000000" />
    <polygon points="3,3 3,11 9,7" fill="#000000" />
    <line x1="10" y1="2" x2="16" y2="12" stroke="#000000" strokeWidth="1.5" />
    <line x1="16" y1="2" x2="10" y2="12" stroke="#000000" strokeWidth="1.5" />
  </svg>
);

export const MpcSpeakerIcon = ({ muted = false }) =>
  muted ? <MpcMuteSvg /> : <MpcVolumeSvg />;
