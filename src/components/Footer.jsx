import './Footer.css'

function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-inner">
        <div className="footer-brand">Event2Nite © {year}</div>
        <nav className="footer-links" aria-label="Footer">
          <a href="#">About</a>
          <a href="#">Contact</a>
          <a href="#">Privacy</a>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
