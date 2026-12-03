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
import AccessGate from "./components/AccessGate";
import Toast from "./components/Toast";
import { DataProvider } from "./context/DataContext";

export default function App() {
  const [page, setPage] = useState("mess");
  const [hasAccess, setHasAccess] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (localStorage.getItem("hp_access")) setHasAccess(true);
    if (!localStorage.getItem("hp_device_id")) localStorage.setItem("hp_device_id", crypto.randomUUID());
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  if (!hasAccess) {
    return <AccessGate onAccess={() => { localStorage.setItem("hp_access", "1"); setHasAccess(true); }} />;
  }

  const pages = {
    mess: <MessRatings showToast={showToast} search={search} />,
    ngl: <NGLChat showToast={showToast} search={search} />,
    complaints: <ComplaintsNGL showToast={showToast} search={search} />,
    notices: <Noticeboard showToast={showToast} search={search} />,
    lostfound: <LostFound showToast={showToast} search={search} />,
    feedback: <AppFeedback showToast={showToast} />,
    admin: <AdminPanel showToast={showToast} />,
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
