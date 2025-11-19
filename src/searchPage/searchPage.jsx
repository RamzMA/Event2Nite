import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import NavBar from "../components/NavBar";
import { app } from "../firebase";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  limit,
  where
} from "firebase/firestore";
import "./SearchPage.css";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [qText, setQText] = useState(initialQuery);
  const [events, setEvents] = useState([]);     // results to display
  const [allEvents, setAllEvents] = useState([]); // full dataset for autocomplete
  const [loading, setLoading] = useState(false);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Handle submit (pressing search button)
  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams(qText ? { q: qText } : {});
    setShowSuggestions(false);
  };

  // Fetch all events once (for search + autocomplete)
  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);

      const db = getFirestore(app);
      const snap = await getDocs(query(collection(db, "events"), limit(200), where("permitted", "==", true)   ));

      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAllEvents(all);

      const q = (searchParams.get("q") || "").trim().toLowerCase();

      if (!q) {
        setEvents(all);
        setLoading(false);
        return;
      }

      const filtered = all.filter((e) => {
        const fields = [
          e.title,
          e.name,
          e.city,
          e.address,
          e.description,
          e.genre,
          e.type,
        ];

        return fields
          .filter(Boolean)
          .map((v) => v.toString().toLowerCase())
          .some((v) => v.includes(q));
      });

      setEvents(filtered);
      setLoading(false);
    };

    loadEvents();
  }, [searchParams]);

  // Autocomplete handler
  const handleInputChange = (e) => {
    const value = e.target.value;
    setQText(value);

    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const needle = value.toLowerCase();

    const matches = allEvents
      .filter((e) =>
        [e.title, e.name, e.city, e.address, e.description, e.genre]
          .filter(Boolean)
          .map((v) => v.toString().toLowerCase())
          .some((v) => v.includes(needle))
      )
      .slice(0, 8);

    setSuggestions(matches);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (value) => {
    setQText(value);
    setSearchParams({ q: value });
    setShowSuggestions(false);
  };

  const fmt = (d) =>
    d?.toDate ? d.toDate().toLocaleString() : d ? new Date(d).toLocaleString() : "";

  return (
    <div className="search-page">
      <NavBar />

      <div className="search-page-container">
        <h2>Search events</h2>

        {/* SEARCH BAR */}
        <form className="search-form" onSubmit={handleSubmit}>
          <div className="search-input-wrapper">
            <input
              type="text"
              value={qText}
              onChange={handleInputChange}
              placeholder="Search events (name, city, description...)"
              className="search-input"
            />

            {/* AUTOCOMPLETE DROPDOWN */}
            {showSuggestions && suggestions.length > 0 && (
              <ul className="suggestions-box">
                {suggestions.map((s) => (
                  <li
                    key={s.id}
                    className="suggestion-item"
                    onClick={() =>
                      handleSuggestionClick(s.title || s.name || "")
                    }
                  >
                    {s.title || s.name || "Untitled"}
                    <span className="suggestion-meta">
                      {s.city || s.address || ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button type="submit" className="search-button">
            Search
          </button>
        </form>

        {loading && <p>Loading…</p>}
        {!loading && events.length === 0 && <p>No results.</p>}

        {/* RESULTS LIST */}
        <ul className="search-results">
          {events.map((e) => (
            <li key={e.id} className="search-result-item">
              <h3 className="search-result-title">
                <Link to={`/details/${e.id}`}>
                  {e.title || e.name || "Untitled"}
                </Link>
              </h3>
              <div className="search-result-meta">{e.city || e.address || "—"}</div>
              <div className="search-result-meta search-result-date">
                {fmt(e.date)}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
