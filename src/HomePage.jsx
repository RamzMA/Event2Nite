import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <div>
      <h1>Event2Nite</h1>
      <Link to="/events">
        <button>Browse Events</button>
      </Link>
      <Link to="/create">
        <button>Create Event</button>
      </Link>
    </div>
  )
}

export default HomePage
