import { Suspense, useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Heart } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const SiteLayout = () => {
  const { pathname, hash } = useLocation();

  // New page: start at the top, or at the linked section.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  const onDonate = pathname.toLowerCase().startsWith("/donate");
  return (
    <>
      <Navigation />
      <main id="main" className="min-h-[60vh]">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      {!onDonate && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <Link to="/donate" className="btn-red w-full">
            <Heart size={20} aria-hidden="true" /> Donate
          </Link>
        </div>
      )}
    </>
  );
};

export default SiteLayout;
