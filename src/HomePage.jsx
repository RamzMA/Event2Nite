import NavBar from './components/NavBar'

function HomePage() {
  return (
    <div>
      <NavBar />
      <div style={{ padding: '2rem' }}>
        <h1>Welcome to Event2Nite</h1>
        <p>Discover amazing events happening tonight!</p>
      </div>
    </div>
  )
}

export default HomePage
