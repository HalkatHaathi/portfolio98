import YahooLogo from "../assets/icons/Window/yahoo.png";

const QUICK_LINKS = [
  "Yellow Pages",
  "White Pages",
  "News",
  "Sports",
  "Weather",
  "Maps",
  "Stock Quotes",
  "Travel",
  "Jobs",
  "Personals",
];

const DIRECTORY = [
  {
    title: "Arts and Humanities",
    xtra: false,
    links: ["Photography", "Architecture", "Art History", "Literature"],
  },
  {
    title: "Business and Economy",
    xtra: true,
    links: ["Companies", "Investments", "Classifieds", "Jobs"],
  },
  {
    title: "Computers and Internet",
    xtra: true,
    links: ["Internet", "Software", "Multimedia", "Web Directories"],
  },
  {
    title: "Education",
    xtra: false,
    links: ["College and University", "K-12", "Libraries", "Distance Learning"],
  },
  {
    title: "Entertainment",
    xtra: true,
    links: ["Cool Links", "Movies", "Music", "Humor"],
  },
  {
    title: "Government",
    xtra: false,
    links: ["Elections", "Military", "Law", "Taxes"],
  },
  {
    title: "Health",
    xtra: true,
    links: ["Medicine", "Diseases", "Fitness", "Pharmacy"],
  },
  {
    title: "News and Media",
    xtra: true,
    links: ["Full Coverage", "Newspapers", "TV", "Magazines"],
  },
  {
    title: "Recreation and Sports",
    xtra: true,
    links: ["Sports", "Games", "Outdoors", "Travel"],
  },
  {
    title: "Reference",
    xtra: false,
    links: ["Libraries", "Dictionaries", "Encyclopedias", "Quotes"],
  },
  {
    title: "Regional",
    xtra: false,
    links: ["Countries", "U.S. States", "Cities", "World"],
  },
  {
    title: "Science",
    xtra: false,
    links: ["Computer Science", "Biology", "Physics", "Engineering"],
  },
  {
    title: "Social Science",
    xtra: false,
    links: ["Anthropology", "Sociology", "Psychology", "Archaeology"],
  },
  {
    title: "Society and Culture",
    xtra: false,
    links: ["People", "Environment", "Religion", "Issues"],
  },
];

const FOOTER_LINKS = [
  "How to Suggest a Site",
  "Company Info",
  "Privacy Policy",
  "Terms of Service",
  "Yahoo! How-To",
];

const DIRECTORY_LEFT = DIRECTORY.slice(0, 7);
const DIRECTORY_RIGHT = DIRECTORY.slice(7);

const YahooHomePage = ({ onSearch }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get("q")?.toString().trim();
    if (query) onSearch(query);
  };

  return (
    <div className="yahoo-home h-full overflow-auto bg-white text-black">
      <div className="yahoo-home-topline" />

      <div className="yahoo-home-header">
        <div className="yahoo-home-util yahoo-home-util--left">
          <button type="button" className="yahoo-link" onClick={() => onSearch("news")}>
            What&apos;s New
          </button>
          <span className="yahoo-dot">·</span>
          <button type="button" className="yahoo-link" onClick={() => onSearch("email")}>
            Check Email
          </button>
        </div>

        <div className="yahoo-home-brand">
          <img src={YahooLogo} alt="Yahoo!" className="yahoo-home-logo" />

          <form className="yahoo-home-search" onSubmit={handleSubmit}>
            <div className="yahoo-search-controls">
              <input
                type="text"
                name="q"
                className="yahoo-search-input"
                placeholder=""
                aria-label="Search Yahoo"
              />
              <button type="submit" className="yahoo-search-btn">
                Search
              </button>
            </div>
            <button type="button" className="yahoo-link yahoo-search-options">
              options
            </button>
          </form>
        </div>

        <div className="yahoo-home-util yahoo-home-util--right">
          <button type="button" className="yahoo-link" onClick={() => onSearch("personalize")}>
            My Yahoo!
          </button>
          <span className="yahoo-dot">·</span>
          <button type="button" className="yahoo-link" onClick={() => onSearch("help")}>
            Help
          </button>
        </div>
      </div>

      <p className="yahoo-home-tagline">
        <button type="button" className="yahoo-link" onClick={() => onSearch("yahoo games")}>
          Yahoo! Games
        </button>
        {" "}
        — play online chess, backgammon, bridge, blackjack and more...
      </p>

      <div className="yahoo-quick-links">
        {QUICK_LINKS.map((link, index) => (
          <span key={link}>
            {index > 0 && <span className="yahoo-dot">·</span>}
            <button type="button" className="yahoo-link" onClick={() => onSearch(link)}>
              {link}
            </button>
          </span>
        ))}
      </div>

      <hr className="yahoo-rule" />

      <div className="yahoo-directory-wrap">
        <div className="yahoo-directory">
          <div className="yahoo-directory-col">
            {DIRECTORY_LEFT.map((section) => (
              <div key={section.title} className="yahoo-directory-section">
                <div className="yahoo-directory-title">
                  <span className="yahoo-bullet">•</span>
                  <button
                    type="button"
                    className="yahoo-link yahoo-category-link"
                    onClick={() => onSearch(section.title)}
                  >
                    {section.title}
                  </button>
                  {section.xtra && <span className="yahoo-xtra"> [Xtra!]</span>}
                </div>
                <p className="yahoo-directory-links">
                  {section.links.map((link, index) => (
                    <span key={link}>
                      {index > 0 && ", "}
                      <button type="button" className="yahoo-link" onClick={() => onSearch(link)}>
                        {link}
                      </button>
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
          <div className="yahoo-directory-col">
            {DIRECTORY_RIGHT.map((section) => (
              <div key={section.title} className="yahoo-directory-section">
                <div className="yahoo-directory-title">
                  <span className="yahoo-bullet">•</span>
                  <button
                    type="button"
                    className="yahoo-link yahoo-category-link"
                    onClick={() => onSearch(section.title)}
                  >
                    {section.title}
                  </button>
                  {section.xtra && <span className="yahoo-xtra"> [Xtra!]</span>}
                </div>
                <p className="yahoo-directory-links">
                  {section.links.map((link, index) => (
                    <span key={link}>
                      {index > 0 && ", "}
                      <button type="button" className="yahoo-link" onClick={() => onSearch(link)}>
                        {link}
                      </button>
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <hr className="yahoo-rule" />

      <div className="yahoo-footer-links">
        {FOOTER_LINKS.map((link, index) => (
          <span key={link}>
            {index > 0 && <span className="yahoo-dot">·</span>}
            <button type="button" className="yahoo-link">
              {link}
            </button>
          </span>
        ))}
      </div>
    </div>
  );
};

export default YahooHomePage;
