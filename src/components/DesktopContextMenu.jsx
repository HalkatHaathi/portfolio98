import React from "react";
import { IoMdArrowDropright } from "react-icons/io";

import Settings from "../assets/icons/Desktop/Settings.png";
import Document from "../assets/icons/Desktop/Folder.png";

const DesktopContextMenu = ({ x, y, onRefresh, onChangeWallpaper, onClose }) => {
  const items = [
    { id: "refresh", label: "Refresh", disabled: false, onClick: onRefresh },
    { id: "divider-1", type: "divider" },
    { id: "arrange", label: "Arrange Icons", disabled: true, arrow: true },
    { id: "paste", label: "Paste", disabled: true },
    { id: "paste-shortcut", label: "Paste Shortcut", disabled: true },
    { id: "divider-2", type: "divider" },
    { id: "new", label: "New", disabled: true, arrow: true, icon: Document },
    { id: "properties", label: "Properties", disabled: true, icon: Settings },
    { id: "divider-3", type: "divider" },
    {
      id: "wallpaper",
      label: "Change Wallpaper",
      disabled: false,
      onClick: onChangeWallpaper,
    },
  ];

  return (
    <div
      className="desktop-context-menu"
      style={{ left: x, top: y }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item) => {
        if (item.type === "divider") {
          return <div key={item.id} className="desktop-context-divider" />;
        }

        return (
          <button
            key={item.id}
            type="button"
            className={`desktop-context-item ${item.disabled ? "desktop-context-item-disabled" : ""}`}
            disabled={item.disabled}
            onClick={() => {
              if (item.disabled) return;
              item.onClick?.();
              onClose();
            }}
          >
            <span className="desktop-context-item-main">
              {item.icon ? (
                <img src={item.icon} alt="" className="desktop-context-icon" />
              ) : (
                <span className="desktop-context-icon-spacer" />
              )}
              <span className="font-vt text-xs">{item.label}</span>
            </span>
            {item.arrow ? <IoMdArrowDropright className="desktop-context-arrow" /> : null}
          </button>
        );
      })}
    </div>
  );
};

export default DesktopContextMenu;
