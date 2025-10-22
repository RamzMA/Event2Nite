import NavBar from './components/NavBar'
import FeaturedEvents from './components/FeaturedEvents'
import NewestEvents from './components/NewestEvents'
import SearchBar from './components/SearchBar'
import Footer from './components/Footer'
import './HomePage.css'

function HomePage() {
  return (
    <div className="home-page">
      <NavBar />
      <div className="home-content">
        <h1>Welcome to Event2Nite</h1>
        <p>Discover amazing events happening tonight!</p>

        <SearchBar />

        <div className="home-sections">
          <FeaturedEvents />
          <NewestEvents />
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default HomePage
