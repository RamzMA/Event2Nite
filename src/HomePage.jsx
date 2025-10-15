import NavBar from './components/NavBar'
import './HomePage.css'

function HomePage() {
  return (
    <div className="home-page">
      <NavBar />
      <div style={{ padding: '2rem' }}>
        <h1>Welcome to Event2Nite</h1>
        <p>Discover amazing events happening tonight!</p>
      </div>
    </div>
  )
}

export default HomePage
