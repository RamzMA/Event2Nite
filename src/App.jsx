<<<<<<< HEAD
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './HomePage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Router>
  )
// =======
// import { BrowserRouter, Routes, Route } from 'react-router-dom';
// import LoginPage from './loginPage/loginPage';
// import RegisterPage from './registerPage/register';

// function App() {
//   return (
//     <>
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<LoginPage />} />
//         <Route path="/register" element={<RegisterPage />} />
//         <Route path="/loginPage" element={<LoginPage />} />
//       </Routes>
//     </BrowserRouter>
//     </>
//   );
// >>>>>>> 0a0da1b10d356ebbbdf75d6794c53ff0bd63a958
// }

export default App;