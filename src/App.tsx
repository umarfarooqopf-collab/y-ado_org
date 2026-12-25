import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { VolunteerAuthProvider } from "@/contexts/VolunteerAuthContext";
import SiteLayout from "@/components/SiteLayout";
import { SiteProvider } from "@/lib/site";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";

// Each page loads when it is opened, which keeps the first visit fast.
const About = lazy(() => import("@/pages/About"));
const FocusArea = lazy(() => import("@/pages/FocusArea"));
const Team = lazy(() => import("@/pages/Team"));
const Events = lazy(() => import("@/pages/Events"));
const EventDetail = lazy(() => import("@/pages/EventDetail"));
const EventReg = lazy(() => import("@/pages/EventReg"));
const Publications = lazy(() => import("@/pages/Publications"));
const NewsDetail = lazy(() => import("@/pages/NewsDetail"));
const Gallery = lazy(() => import("@/pages/Gallery"));
const Volunteers = lazy(() => import("@/pages/Volunteers"));
const Contact = lazy(() => import("@/pages/Contact"));
const Donate = lazy(() => import("@/pages/Donate"));
const VolunteerRegister = lazy(() => import("@/pages/VolunteerRegister"));
const VolunteerLogin = lazy(() => import("@/pages/VolunteerLogin"));
const VolunteerDashboard = lazy(() => import("@/pages/VolunteerDashboard"));
const AdminApp = lazy(() => import("@/admin/AdminApp"));

const PublicSite = () => (
  <SiteProvider>
    <SiteLayout />
  </SiteProvider>
);

const App = () => (
  <>
    <Toaster />
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />

          <Route element={<PublicSite />}>
            <Route index element={<Index />} />
            <Route path="about" element={<About />} />
            <Route path="focus/:slug" element={<FocusArea />} />
            <Route path="team" element={<Team />} />
            <Route path="events" element={<Events />} />
            <Route path="events/:id" element={<EventDetail />} />
            <Route path="event/reg" element={<EventReg />} />
            <Route path="publications" element={<Publications />} />
            <Route path="news/:id" element={<NewsDetail />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="volunteers" element={<Volunteers />} />
            <Route path="contact" element={<Contact />} />
            <Route path="donate" element={<Donate />} />
            <Route path="volunteer/register" element={<VolunteerRegister />} />
            <Route path="volunteer/login" element={<VolunteerAuthProvider><VolunteerLogin /></VolunteerAuthProvider>} />
            <Route path="volunteer/dashboard" element={<VolunteerAuthProvider><VolunteerDashboard /></VolunteerAuthProvider>} />
            <Route path="index.html" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </>
);

export default App;
