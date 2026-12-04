import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import MessRatings from "./pages/MessRatings";
import NGLChat from "./pages/NGLChat";
import ComplaintsNGL from "./pages/ComplaintsNGL";
import Noticeboard from "./pages/Noticeboard";
import LostFound from "./pages/LostFound";
import AppFeedback from "./pages/AppFeedback";
import AdminPanel from "./pages/AdminPanel";
import WelcomePage from "./components/WelcomePage";
import Toast from "./components/Toast";
import { DataProvider } from "./context/DataContext";

const ADMIN_SLUG = (import.meta.env.VITE_ADMIN_PATH || "owner").replace(/^\/+/, "");

function isSecretAdminRoute() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  const hash = window.location.hash.replace(/^#\/?/, "");
  return path === ADMIN_SLUG || hash === ADMIN_SLUG;
}

export default function App() {
  const [page, setPage] = useState("mess");
  const [entered, setEntered] = useState(() => sessionStorage.getItem("hp_entered") === "1");
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [isAdminRoute, setIsAdminRoute] = useState(isSecretAdminRoute);

  useEffect(() => {
    const savedTheme = localStorage.getItem("hp_theme") || "sunset";
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (!localStorage.getItem("hp_device_id")) localStorage.setItem("hp_device_id", crypto.randomUUID());

    const onHashOrPop = () => setIsAdminRoute(isSecretAdminRoute());
    window.addEventListener("hashchange", onHashOrPop);
    window.addEventListener("popstate", onHashOrPop);
    return () => {
      window.removeEventListener("hashchange", onHashOrPop);
      window.removeEventListener("popstate", onHashOrPop);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  if (isAdminRoute) {
    return (
      <DataProvider>
        <div className="page-content fade-in" style={{ maxWidth: 1120, margin: "0 auto", paddingTop: "2rem" }}>
          <div style={{ marginBottom: "1rem" }}>
            <button
              className="btn btn-secondary"
              onClick={() => {
                window.history.pushState({}, "", "/");
                setIsAdminRoute(false);
              }}
            >
              ← Back to Boys Hostel 1
            </button>
          </div>
          <AdminPanel showToast={showToast} />
        </div>
        {toast && <Toast message={toast} />}
      </DataProvider>
    );
  }

  if (!entered) {
    return (
      <WelcomePage
        onEnter={(targetPage = "mess") => {
          sessionStorage.setItem("hp_entered", "1");
          setPage(targetPage);
          setEntered(true);
        }}
      />
    );
  }

  const pages = {
    mess: <MessRatings showToast={showToast} search={search} />,
    ngl: <NGLChat showToast={showToast} search={search} />,
    complaints: <ComplaintsNGL showToast={showToast} search={search} />,
    notices: <Noticeboard showToast={showToast} search={search} />,
    lostfound: <LostFound showToast={showToast} search={search} />,
    feedback: <AppFeedback showToast={showToast} />,
  };

  return (
    <DataProvider>
      <div className="app-layout">
        <Sidebar activePage={page} setPage={setPage} />
        <div className="main-area">
          <TopBar search={search} setSearch={setSearch} onClearSearch={() => setSearch("")} />
          <div className="page-content fade-in" key={page}>{pages[page]}</div>
        </div>
        {toast && <Toast message={toast} />}
      </div>
    </DataProvider>
  );
}
