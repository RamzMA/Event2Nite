import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './HomePage'
import LoginPage from './loginPage/loginPage'
import RegisterPage from './registerPage/register'
import ForgotPasswordPage from "./ForgotPasswordPage/ForgotPasswordPage.jsx";
import ManagerPortalPage from './managerPortal/ManagerPortalPage.jsx';
import ManagerRequestPage from './managerRequest/managerRequest.jsx';
import EventsListPage from './EventsListPage/EventsListPage.jsx';
import DetailsPage from './eventDetails/detailsPage'
import EventCreationPage from './eventCreationPage/eventCreationPage'
import SearchPage from './searchPage/searchPage'
import ProtectedRoute from './components/ProtectedRoute';
import AdminPage from './adminPage/AdminPage';
import ManagerEvents from './managerEvents/managerEvents.jsx';
import MyEvents from './myEvents/myEvents.jsx';
import PrivacyPage from './PrivacyPage/privacy'
import AboutPage from './AboutPage/about'
import ContactPage from './ContactPage/contact'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgotpassword" element={<ForgotPasswordPage />} />
        <Route path="/managerportal" element={<ManagerPortalPage />} />
  <Route path="/manager-request" element={<ManagerRequestPage />} />
        <Route path="/events" element={<EventsListPage />} />
        <Route path="/details/:eventId" element={<DetailsPage />} />
        <Route
          path="/create-event"
          element={<ProtectedRoute role="manager"><EventCreationPage /></ProtectedRoute>}
        />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPage /></ProtectedRoute>} />
        <Route
          path="/managerEvents"
          element={<ProtectedRoute role="manager"><ManagerEvents /></ProtectedRoute>}
        />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/my-events" element={<MyEvents />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App