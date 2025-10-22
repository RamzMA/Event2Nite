import NavBar from './components/NavBar'
import FeaturedEvents from './components/FeaturedEvents'
import NewestEvents from './components/NewestEvents'
import './HomePage.css'

function HomePage() {
  return (
    <div className="home-page">
      <NavBar />
      <div className="home-content">
        <h1>Welcome to Event2Nite</h1>
        <p>Discover amazing events happening tonight!</p>

        <div className="home-sections">
          <FeaturedEvents />
          <NewestEvents />
        </div>
      </div>
    </div>
  )
}

export default HomePage
