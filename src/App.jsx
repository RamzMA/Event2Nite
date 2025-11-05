import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './HomePage'
import LoginPage from './loginPage/loginPage'
import RegisterPage from './registerPage/register'
import ForgotPasswordPage from "./ForgotPasswordPage/ForgotPasswordPage.jsx";
import ManagerPortalPage from './managerPortal/ManagerPortalPage.jsx';
import EventsListPage from './EventsListPage/EventsListPage.jsx';
import DetailsPage from './eventDetails/detailsPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgotpassword" element={<ForgotPasswordPage />} />
        <Route path="/managerportal" element={<ManagerPortalPage />} />
        <Route path="/events" element={<EventsListPage />} />
  <Route path="/details/:eventId" element={<DetailsPage />}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App