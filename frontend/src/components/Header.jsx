// Header.jsx - The navigation header for Wearhaus
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./Header.css";

function Header({ count, onOpenCart }) {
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
            onKeyDown={handleSearch}
          />
        </div>
        <button type="button" className="bag-button" onClick={onOpenCart}
          aria-haspopup="dialog" aria-label={`Varukorg, ${count} ${count === 1 ? 'vara' : 'varor'}`}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M4.5 7.5h15l1 14h-17z" />
            <path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" />
          </svg>
          <span>{count}</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
