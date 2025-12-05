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
      
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Discover Amazing Events</h1>
          <p className="hero-subtitle">Find the perfect event happening tonight in your city</p>
          <SearchBar />
        </div>
      </div>

      {/* Main Content */}
      <div className="home-content">
        <section className="events-section">
          <FeaturedEvents />
        </section>
        
        <section className="events-section">
          <NewestEvents />
        </section>
      </div>
      
      <Footer />
    </div>
  )
}

export default HomePage