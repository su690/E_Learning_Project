import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== "/search") {
      setQuery("");
    }
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      toast.info("Please enter a search term");
      return;
    }

    console.log("Searching for:", trimmedQuery);
    navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch(e);
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-80 max-w-md"
    >
      <input
        type="text"
        placeholder="Search for courses..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyPress={handleKeyPress}
        className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 font-normal"
      />
      <button
        type="submit"
        className="ml-2 text-purple-600 hover:text-purple-800 focus:outline-none transition-colors duration-200"
        aria-label="Search"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </button>
    </form>
  );
};

export default SearchBar;
