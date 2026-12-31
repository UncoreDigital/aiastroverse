import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import BottomNav from './BottomNav.jsx';
import ShareCardModal from './ShareCardModal.jsx';
import ScrollToTop from './ScrollToTop.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';

export default function SiteLayout({ children }) {
  const { pathname } = useLocation();
  const {
    horoscopeData,
    shareModalSignId,
    closeShareModal,
  } = useCosmic();

  return (
    <div className="app-shell">
      <ScrollToTop />
      <div className="starfield starfield-far" aria-hidden="true" />
      <div className="starfield starfield-near" aria-hidden="true" />
      <div className="cosmic-nebula" aria-hidden="true" />

      <Header />

      <main className="main-content" id="main-content">
        <div key={pathname} className="route-transition">
          {children || <Outlet />}
        </div>
      </main>

      <Footer />
      <BottomNav />

      <ShareCardModal
        isOpen={Boolean(shareModalSignId)}
        readings={horoscopeData?.readings}
        apiDate={horoscopeData?.date}
        initialSignId={shareModalSignId}
        onClose={closeShareModal}
      />
    </div>
  );
}
