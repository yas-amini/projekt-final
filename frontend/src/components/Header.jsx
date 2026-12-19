// Header.jsx - The navigation header for Wearhaus
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Header.css";

function Header() {
  const [searchInput, setSearchInput] = useState("");
  const navigate = useNavigate();

  const handleSearch = (event) => {
    if (event.key === "Enter" && searchInput.trim() !== "") {
      navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
      setSearchInput(""); // Clear search input after navigating
    }
  };

  return (
    <header className="header">
      <div className="header-logo">
        <Link to="/">Wearhaus</Link>
      </div>

      <div className="header-search-and-icons">
        <div className="header-search">
          <input
            type="text"
            aria-label="Sök produkt"
            placeholder="Sök produkt"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyPress={handleSearch}
          />
        </div>
      </div>
    </header>
  );
}

export default Header;
