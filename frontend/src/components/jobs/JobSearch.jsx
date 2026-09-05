import React, { useState, useEffect, useRef } from "react";
import { Search, X, Loader2 } from "lucide-react";

const JobSearch = ({
  onSearch,
  initialValue = "",
  placeholder = "ស្វែងរកការងារ ពាក្យគន្លឹះ ឬឈ្មោះក្រុមហ៊ុន...",
  className = "",
}) => {
  const [query, setQuery] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const handleSearch = (value) => {
    setQuery(value);
    setIsLoading(true);

    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      onSearch(value);
      setIsLoading(false);
    }, 500);
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      clearTimeout(debounceTimer.current);
      onSearch(query);
      setIsLoading(false);
    }
  };

  return (
    <div className={`relative font-['Kantumruy_Pro',sans-serif] ${className}`}>
      <div
        className={`bg-white border rounded-2xl sm:rounded-2xl p-2 transition-all duration-300 ${
          isFocused
            ? "border-blue-500 ring-4 ring-blue-500/10 shadow-lg shadow-blue-500/5"
            : "border-slate-200/90 shadow-sm hover:border-slate-300 hover:shadow-md"
        }`}
      >
        <div className="relative flex items-center w-full px-3 py-1">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mr-3 transition-colors duration-200 ${
              isFocused
                ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Search className="w-4 h-4" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-transparent py-2 text-sm sm:text-base font-semibold text-slate-800 placeholder-slate-400 outline-none"
          />

          {isLoading && (
            <div className="shrink-0 mr-2">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            </div>
          )}

          {query && (
            <button
              onClick={handleClear}
              className="shrink-0 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
              aria-label="លុបការស្វែងរក"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSearch;
