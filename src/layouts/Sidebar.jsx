
import "./Sidebar.css";

import {
  LayoutDashboard,
  Ticket,
  ChartNoAxesCombined,
  Users,
  Settings,
  ShieldCheck,
  Activity,
  ChevronLeft,
  ClipboardList,
} from "lucide-react";

import { NavLink } from "react-router";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { name: "Incident Center", path: "/incidents", icon: Ticket },
      { name: "Audit Center", path: "/audit", icon: ClipboardList },
      { name: "Department Analytics", path: "/analytics", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Teams", path: "/teams", icon: Users },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

function Sidebar({ isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={25} />
        </div>

        <div className="brand-text">
          <h2>NEXORA</h2>
          <span>INCIDENT INTELLIGENCE</span>
        </div>

        <button
          className="collapse-button"
          aria-label="Collapse sidebar"
          type="button"
          onClick={onClose}
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <div className="workspace-label">
        <Activity size={15} />
        <span>OPERATIONS WORKSPACE</span>
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.title}>
            <p className="nav-group-title">{group.title}</p>

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="system-status-dot" />

        <div>
          <p>All systems operational</p>
          <span>NEXORA PLATFORM</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
