import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import defaultPic from "../../assets/users/empty_dp.jpeg";
import "./SearchPanel.css";

export default function SearchPanel({ isOpen, onClose }) {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const savedRecent = JSON.parse(localStorage.getItem("recentSearches") || "[]");
    setRecentSearches(savedRecent);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 300);
    }

    if (!isOpen) {
      setQuery("");
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSearch = async (value) => {
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://127.0.0.1:5000/users/search?q=${encodeURIComponent(value)}`
      );

      const data = await response.json();

      if (data.success) {
        const formattedUsers = data.users.map((user) => ({
          id: user.uid,
          uid: user.uid,
          username: user.username || "user",
          fullName: user.name || user.email || "",
          avatar: user.profilePicUrl || user.profilePic || defaultPic,
        }));

        setResults(formattedUsers);
      }
    } catch (error) {
      console.error("Search users error:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const clearInput = () => {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  };

  const handleUserClick = (user) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter((u) => u.id !== user.id);
      const updated = [user, ...filtered].slice(0, 10);

      localStorage.setItem("recentSearches", JSON.stringify(updated));

      return updated;
    });

    navigate(`/app/user/${user.uid}`);
    onClose();
  };

  const removeRecent = (e, userId) => {
    e.stopPropagation();

    setRecentSearches((prev) => {
      const updated = prev.filter((u) => u.id !== userId);
      localStorage.setItem("recentSearches", JSON.stringify(updated));
      return updated;
    });
  };

  const clearAllRecent = () => {
    localStorage.removeItem("recentSearches");
    setRecentSearches([]);
  };

  return (
    <div className={`search-panel ${isOpen ? "open" : ""}`}>
      <div className="search-panel-header">
        <h2>Search</h2>
      </div>

      <div className="search-input-wrapper">
        <span className="search-icon-left">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#8e8e8e"
            strokeWidth="2.5"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>

        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
        />

        {query && (
          <button className="search-clear-btn" onClick={clearInput}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#262626">
              <circle cx="12" cy="12" r="12" fill="#8e8e8e" />
              <line
                x1="8"
                y1="8"
                x2="16"
                y2="16"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <line
                x1="16"
                y1="8"
                x2="8"
                y2="16"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      <div className="search-divider" />

      <div className="search-results-area">
        {!query && (
          <>
            <div className="search-section-header">
              <span className="search-section-title">Recent</span>

              {recentSearches.length > 0 && (
                <button className="search-clear-all" onClick={clearAllRecent}>
                  Clear all
                </button>
              )}
            </div>

            {recentSearches.length === 0 ? (
              <p className="search-empty-text">No recent searches.</p>
            ) : (
              <ul className="search-user-list">
                {recentSearches.map((user) => (
                  <li
                    key={user.id}
                    className="search-user-item"
                    onClick={() => handleUserClick(user)}
                  >
                    <img
                      src={user.avatar || defaultPic}
                      alt={user.username}
                      className="search-user-avatar"
                    />

                    <div className="search-user-info">
                      <span className="search-user-username">
                        {user.username}
                      </span>
                      <span className="search-user-fullname">
                        {user.fullName}
                      </span>
                    </div>

                    <button
                      className="search-remove-btn"
                      onClick={(e) => removeRecent(e, user.id)}
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="#8e8e8e"
                      >
                        <line
                          x1="18"
                          y1="6"
                          x2="6"
                          y2="18"
                          stroke="#8e8e8e"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <line
                          x1="6"
                          y1="6"
                          x2="18"
                          y2="18"
                          stroke="#8e8e8e"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {query && (
          <>
            {loading ? (
              <p className="search-empty-text">Searching...</p>
            ) : results.length === 0 ? (
              <p className="search-empty-text">No results found.</p>
            ) : (
              <ul className="search-user-list">
                {results.map((user) => (
                  <li
                    key={user.id}
                    className="search-user-item"
                    onClick={() => handleUserClick(user)}
                  >
                    <img
                      src={user.avatar || defaultPic}
                      alt={user.username}
                      className="search-user-avatar"
                    />

                    <div className="search-user-info">
                      <span className="search-user-username">
                        {user.username}
                      </span>
                      <span className="search-user-fullname">
                        {user.fullName}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}