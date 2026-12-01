import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { stripLang } from '../i18n/languages';

export default function Layout() {
  const { pathname, hash } = useLocation();
  const scroller = useRef(null);
  // Ignore the language prefix, so switching language keeps the position.
  const page = stripLang(pathname);
  useEffect(() => {
    // The content area scrolls, not the window, so the browser's own jump to
    // #anchors doesn't reach it. Links like /#models land on that section;
    // other page changes start at the top.
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView();
    else scroller.current?.scrollTo(0, 0);
  }, [page, hash]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Header />
      <div ref={scroller} style={{ flex: 1, overflowY: 'auto' }} data-scroll-container>
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}
