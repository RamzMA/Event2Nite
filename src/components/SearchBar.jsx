import './SearchBar.css'

function SearchBar() {
  return (
    <div className="searchbar-wrap" role="search">
      <div className="searchbar">
        <input
          type="text"
          placeholder="Search events (city, artist, venue...)"
          aria-label="Search events"
        />
        <button type="button" aria-label="Search" title="Search">Search</button>
      </div>
    </div>
  )
}

export default SearchBar
