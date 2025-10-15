import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './loginPage/loginPage';
import RegisterPage from './registerPage/register';

function App() {
  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/loginPage" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
    </>
  );
}

export default App;