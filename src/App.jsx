import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LangLayout } from './context/I18nContext';
import Home from './pages/Home';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';

// Every page path, without a language prefix. The build pre-renders each of
// these in every language (scripts/prerender.mjs).
export const PAGES = ['/', '/pricing', '/contact'];

// One route tree for every language: English at the root (/pricing), other
// languages under a prefix (/hu/pricing). The browser wraps it in a
// BrowserRouter; the pre-render wraps it in a StaticRouter.
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/:lang?" element={<LangLayout />}>
        <Route index element={<Home />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
