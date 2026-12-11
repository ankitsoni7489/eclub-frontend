import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import "./styles/global.css";
// import "./styles/portal.css";

// Auth & Route Protection
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

// Your Existing Landing Page Components
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import AboutSection from "./components/AboutSection.jsx";
import WhyUsSection from "./components/WhyUsSection.jsx";
import VideoIntro from "./components/VideoIntro.jsx";
import video from "./assets/video.mp4";
import GallerySection from "./components/Gallery Section.jsx";
import Footer from "./components/Footer.jsx";

// New Portal Pages
import Login from "./pages/Login.jsx";
import JoinClub from "./pages/JoinClub.jsx";
import UserDashboard from "./pages/user/UserDashboard.jsx";
import LeadDashboard from "./pages/lead/LeadDashboard.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import TeamSection from "./components/TeamSection.jsx";

// Your existing Landing Page wrapped cleanly
function LandingPage() {
  const [siteReady, setSiteReady] = useState(false);

  return (
    <>
      <VideoIntro
        videoSrc={video}
        onComplete={() => setSiteReady(true)}
      />

      <div
        className="page-shell"
        style={{
          opacity: siteReady ? 1 : 0,
          visibility: siteReady ? "visible" : "hidden",
          transition: "opacity 0.6s ease",
        }}
      >
        <Navbar />
        <main>
          <Hero startAnimation={siteReady} />
          <AboutSection />
          
          <WhyUsSection />
          <GallerySection />
          {/* <TeamSection /> */}
          <Footer />
        </main>
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing Page — completely untouched by portal.css */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication & Membership Form — scoped to .eclub-portal */}
          <Route
            path="/login"
            element={
              <div className="eclub-portal">
                <Login />
              </div>
            }
          />
          <Route
            path="/join"
            element={
              <div className="eclub-portal">
                <JoinClub />
              </div>
            }
          />

          {/* Student / Member Dashboard */}
          <Route
            path="/dashboard/user/*"
            element={
              <ProtectedRoute allowedRoles={["user", "team_lead", "admin"]}>
                <div className="eclub-portal">
                  <UserDashboard />
                </div>
              </ProtectedRoute>
            }
          />

          {/* Team Lead Dashboard */}
          <Route
            path="/dashboard/lead/*"
            element={
              <ProtectedRoute allowedRoles={["team_lead", "admin"]}>
                <div className="eclub-portal">
                  <LeadDashboard />
                </div>
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard */}
          <Route
            path="/dashboard/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <div className="eclub-portal">
                  <AdminDashboard />
                </div>
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;