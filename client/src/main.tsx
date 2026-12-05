import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { PrefsProvider } from "./lib/prefs";
import SiteApp from "./site/SiteApp";
import LandingPage from "./landing/LandingPage";
import LoginPage from "./landing/LoginPage";
import SuperAdmin from "./superadmin/SuperAdmin";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/pinyon-script/400.css";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-ethiopic/500.css";
import "@fontsource/noto-sans-ethiopic/600.css";
import "./index.css";

const AdminApp = lazy(() => import("./admin/AdminApp"));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrefsProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing page */}
          <Route path="/" element={<LandingPage />} />

          {/* Unified login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Super admin */}
          <Route path="/super/*" element={<SuperAdmin />} />

          {/* Each couple's admin panel */}
          <Route
            path="/:slug/admin/*"
            element={
              <Suspense fallback={null}>
                <AdminApp />
              </Suspense>
            }
          />

          {/* Each couple's wedding site */}
          <Route path="/:slug/*" element={<SiteApp />} />
        </Routes>
      </BrowserRouter>
    </PrefsProvider>
  </StrictMode>,
);
