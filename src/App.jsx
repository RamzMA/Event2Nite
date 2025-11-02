import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './HomePage'
import LoginPage from './loginPage/loginPage'
import RegisterPage from './registerPage/register'
import DetailsPage from './eventDetails/detailsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/details/:eventId" element={<DetailsPage />}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App