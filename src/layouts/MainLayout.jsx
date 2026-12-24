
import { useState } from "react";
import { Outlet } from "react-router";
import { Menu, X } from "lucide-react";
import Sidebar from "./Sidebar";
import "./MainLayout.css";

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
        />
      )}

      <button
        className="mobile-menu-button"
        onClick={() => setSidebarOpen((previous) => !previous)}
        aria-label="Toggle navigation"
      >
        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
