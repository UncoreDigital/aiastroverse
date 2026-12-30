import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ShareCardModal from './ShareCardModal.jsx';
import ScrollToTop from './ScrollToTop.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';

export default function SiteLayout() {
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
        <Outlet />
      </main>

      <Footer />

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
