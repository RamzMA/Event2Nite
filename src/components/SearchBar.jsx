import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SearchBar.css'

export default function SearchBar() {
  const [term, setTerm] = useState('')
  const navigate = useNavigate()

  const onSubmit = (e) => {
    e.preventDefault()
    const q = term.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <form className="searchbar-wrap" role="search" onSubmit={onSubmit}>
      <div className="searchbar">
        <input
          type="text"
          placeholder="Search events (city, artist, venue...)"
          aria-label="Search events"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <button type="submit" aria-label="Search">Search</button>
      </div>
    </form>
  )
}
