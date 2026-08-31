import React, { useEffect, useState } from "react";

import Minimize from "../assets/icons/Window/Minimize.png";
import Maximize from "../assets/icons/Window/Maximize.png";
import Cross from "../assets/icons/Window/Cross.png";

import { useRecoilState } from "recoil";
import {
  internetExplorerAtom,
  internetExplorerFullscreenAtom,
} from "../atoms/watom";
import { programAtom } from "../atoms/programatom";
import { ieMinimizeAtom } from "../atoms/minimizeatom";
import YahooHomePage from "./YahooHomePage";

const WINDOW_WIDTH = 800;
const WINDOW_HEIGHT = 560;
const HEADER_HEIGHT = 32;
const TOOLBAR_HEIGHT = 36;
const FOOTER_HEIGHT = 28;

const yahooSearchUrl = (query) =>
  `https://search.yahoo.com/search?p=${encodeURIComponent(query)}`;

const centerPosition = () => ({
  x: Math.max(16, (window.innerWidth - WINDOW_WIDTH) / 2),
  y: Math.max(16, (window.innerHeight - WINDOW_HEIGHT - 48) / 2),
});

const flattenDdgTopics = (topics) => {
  const results = [];
  for (const item of topics || []) {
    if (item.Topics) {
      results.push(...flattenDdgTopics(item.Topics));
    } else if (item.FirstURL && item.Text) {
      results.push({ title: item.Text, url: item.FirstURL, source: "DuckDuckGo" });
    }
  }
  return results;
};

const searchDuckDuckGo = (query) =>
  new Promise((resolve, reject) => {
    const callbackName = `ddg_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    const timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error("Search timed out"));
    }, 10000);

    const cleanup = () => {
      clearTimeout(timeoutId);
      delete window[callbackName];
      script.remove();
    };

    window[callbackName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("Search failed"));
    };

    script.src = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&callback=${callbackName}`;
    document.body.appendChild(script);
  });

const searchWikipedia = async (query) => {
  const url = `https://en.wikipedia.org/w/api.php?origin=*&action=opensearch&search=${encodeURIComponent(query)}&limit=8&format=json`;
  const response = await fetch(url);
  if (!response.ok) return [];

  const [, titles, descriptions, urls] = await response.json();
  return titles.map((title, index) => ({
    title,
    description: descriptions[index] || "",
    url: urls[index],
    source: "Wikipedia",
  }));
};

const InternetExplorerWindow = ({ icon, heading }) => {
  const [, setIeWindow] = useRecoilState(internetExplorerAtom);
  const [isFullScreen, setIsFullScreen] = useRecoilState(
    internetExplorerFullscreenAtom
  );
  const [isMinimized, setIsMinimized] = useRecoilState(ieMinimizeAtom);
  const [activeBtns, setActiveBtns] = useRecoilState(programAtom);

  const [position, setPosition] = useState(centerPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [address, setAddress] = useState("");
  const [view, setView] = useState("home");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [abstract, setAbstract] = useState(null);
  const [notice, setNotice] = useState("");

  const contentHeight =
    WINDOW_HEIGHT - HEADER_HEIGHT - TOOLBAR_HEIGHT - FOOTER_HEIGHT - 8;

  const removeButton = (btnName) => {
    setActiveBtns((prevBtns) => prevBtns.filter((btn) => btn.text !== btnName));
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isFullScreen) {
        setIsFullScreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreen, setIsFullScreen]);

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

  const runSearch = async (searchQuery) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setLoading(true);
    setError("");
    setNotice("");
    setQuery(trimmed);
    setAddress(trimmed);
    setView("search");

    try {
      const [ddgData, wikiResults] = await Promise.all([
        searchDuckDuckGo(trimmed).catch(() => null),
        searchWikipedia(trimmed).catch(() => []),
      ]);

      const ddgResults = flattenDdgTopics(ddgData?.RelatedTopics || []);

      if (ddgData?.AbstractURL && ddgData?.AbstractText) {
        setAbstract({
          text: ddgData.AbstractText,
          url: ddgData.AbstractURL,
          source: ddgData.AbstractSource || "DuckDuckGo",
        });
      } else {
        setAbstract(null);
      }

      const merged = [...ddgResults];
      for (const wiki of wikiResults) {
        if (!merged.some((item) => item.url === wiki.url)) {
          merged.push(wiki);
        }
      }

      setResults(merged);

      if (merged.length === 0 && !ddgData?.AbstractText) {
        setError("No results found. Try the Yahoo button for a full web search.");
      }
    } catch {
      setError("Search failed. Please try again or use the Yahoo button.");
      setResults([]);
      setAbstract(null);
    } finally {
      setLoading(false);
    }
  };

  const navigate = (value = address) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    if (/^https?:\/\//i.test(trimmed)) {
      window.open(trimmed, "_blank", "noopener,noreferrer");
      setNotice(`Opened ${trimmed} in a new browser tab.`);
      setView("notice");
      setAddress(trimmed);
      return;
    }

    runSearch(trimmed);
  };

  const openInYahoo = () => {
    const trimmed = address.trim() || query.trim();
    if (!trimmed) return;
    window.open(yahooSearchUrl(trimmed), "_blank", "noopener,noreferrer");
  };

  const goHome = () => {
    setView("home");
    setAddress("");
    setError("");
    setNotice("");
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate();
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full font-vt text-sm text-black">
          Searching...
        </div>
      );
    }

    if (view === "home") {
      return <YahooHomePage onSearch={runSearch} />;
    }

    if (view === "notice") {
      return (
        <div className="p-6 font-vt text-sm text-black h-full overflow-auto">
          <p>{notice}</p>
        </div>
      );
    }

    if (error && results.length === 0 && !abstract) {
      return (
        <div className="p-6 font-vt text-sm text-red-700 h-full overflow-auto">
          <p>{error}</p>
        </div>
      );
    }

    return (
      <div className="p-4 font-vt text-sm text-black h-full overflow-auto">
        <div className="ie-results-header">
          <p className="text-xs text-gray-700 mb-0">
            Results for &quot;{query}&quot;
          </p>
          <button type="button" className="yahoo-link text-xs" onClick={goHome}>
            Yahoo! Home
          </button>
        </div>

        {abstract && (
          <div className="mb-4 p-2 border border-gray-400 bg-[#ffffcc]">
            <p className="mb-2">{abstract.text}</p>
            <a
              href={abstract.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-800 underline"
            >
              {abstract.source}
            </a>
          </div>
        )}

        <ul className="space-y-3">
          {results.map((result) => (
            <li key={result.url}>
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-800 underline block"
              >
                {result.title}
              </a>
              {result.description && (
                <p className="text-xs text-gray-700 mt-0.5">{result.description}</p>
              )}
              <p className="text-[10px] text-gray-500">{result.source}</p>
            </li>
          ))}
        </ul>

        {error && <p className="mt-4 text-xs text-red-700">{error}</p>}

        <button
          type="button"
          className="mt-6 font-vt text-xs px-2 py-1 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040]"
          onClick={openInYahoo}
        >
          View more on Yahoo
        </button>
      </div>
    );
  };

  return (
    <div
      className={`${
        isMinimized ? "hidden" : "flex"
      } absolute z-[9996] text-black cursor-default ${
        isFullScreen ? "inset-0 w-full h-full" : ""
      } flex-col bg-[#bbc3c4] p-1`}
      id="ie-window"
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
            onClick={() => {
              setIeWindow(false);
              removeButton(heading);
            }}
          />
        </div>
      </div>

      <form
        className="ie-toolbar shrink-0 flex flex-row items-center gap-2 px-2 py-1 bg-[#bbc3c4]"
        onSubmit={handleSubmit}
      >
        <label htmlFor="ie-address" className="font-vt text-xs whitespace-nowrap">
          Address
        </label>
        <input
          id="ie-address"
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Search the web or enter a URL"
          className="flex-1 min-w-0 font-vt text-xs px-1 py-0.5 contact-input bg-white text-black"
        />
        <button
          type="button"
          className="font-vt text-xs px-2 py-0.5 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-b-white active:border-r-white whitespace-nowrap"
          onClick={openInYahoo}
        >
          Yahoo
        </button>
        <button
          type="submit"
          className="font-vt text-xs px-2 py-0.5 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040] active:border-t-[#404040] active:border-l-[#404040] active:border-b-white active:border-r-white"
        >
          Go
        </button>
      </form>

      <div
        className="ie-content flex-1 min-h-0 bg-white overflow-hidden"
        style={
          isFullScreen
            ? undefined
            : { width: "100%", height: `${contentHeight}px` }
        }
      >
        {renderContent()}
      </div>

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

export default InternetExplorerWindow;
