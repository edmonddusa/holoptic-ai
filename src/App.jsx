import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { LangLayout } from './context/I18nContext';
import { useEffect } from 'react';
import Home from './pages/Home';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';

function RedirectHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    // Handle redirect from 404.html
    const redirect = sessionStorage.redirect;
    if (redirect && redirect !== window.location.href) {
      sessionStorage.removeItem('redirect');
      const path = redirect.replace(window.location.origin, '');
      navigate(path, { replace: true });
    }
  }, [navigate]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <RedirectHandler />
      {/* One route tree for every language: English at the root (/pricing),
          other languages under a prefix (/hu/pricing). */}
      <Routes>
        <Route path="/:lang?" element={<LangLayout />}>
          <Route index element={<Home />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
