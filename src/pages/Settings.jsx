
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  ShieldCheck,
  Clock,
  Ticket,
  Users,
  Save,
  RotateCcw,
  CheckCircle2,
} from "lucide-react";
import "./Settings.css";

const defaults = {
  platformName: "NEXORA",
  timezone: "Asia/Kolkata",
  dateFormat: "DD/MM/YYYY",
  defaultPriority: "MEDIUM",
  autoAssignment: true,
  escalationAlerts: true,
  slaAlerts: true,
  incidentNotifications: true,
  emailNotifications: false,
  sessionTimeout: "30",
  maintenanceMode: false,
};

const sections = [
  { id: "general", label: "General", icon: SettingsIcon },
  { id: "incidents", label: "Incidents", icon: Ticket },
  { id: "sla", label: "SLA Policies", icon: Clock },
  { id: "teams", label: "Team Management", icon: Users },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
];

function Settings() {
  const [activeSection, setActiveSection] = useState("general");
  const [settings, setSettings] = useState(defaults);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("nexora-settings");
      if (stored) {
        setSettings({ ...defaults, ...JSON.parse(stored) });
      }
    } catch {
      setSettings(defaults);
    }
  }, []);

  const update = (key, value) => {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setSaved(false);
  };

  const saveSettings = () => {
    localStorage.setItem("nexora-settings", JSON.stringify(settings));
    setSaved(true);
  };

  const resetSettings = () => {
    setSettings(defaults);
    localStorage.removeItem("nexora-settings");
    setSaved(false);
  };

  const toggle = (key, label, description) => (
    <div className="setting-row">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={settings[key]}
        className={`setting-switch ${settings[key] ? "enabled" : ""}`}
        onClick={() => update(key, !settings[key])}
      >
        <span />
      </button>
    </div>
  );

  const field = (label, description, key, options) => (
    <div className="setting-field">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <select
        value={settings[key]}
        onChange={(event) => update(key, event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="settings-page">
      <header className="settings-header">
        <div>
          <div className="settings-eyebrow">
            <SettingsIcon size={14} />
            WORKSPACE / CONFIGURATION
          </div>
          <h1>Platform Settings</h1>
          <p>Manage your NEXORA platform preferences and configurations.</p>
        </div>

        <div className="settings-actions">
          <button className="settings-reset" onClick={resetSettings}>
            <RotateCcw size={15} /> Reset
          </button>
          <button className="settings-save" onClick={saveSettings}>
            <Save size={15} /> Save Changes
          </button>
        </div>
      </header>

      {saved && (
        <div className="settings-success">
          <CheckCircle2 size={17} />
          Preferences saved successfully in this browser.
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-navigation">
          <p className="settings-nav-title">CONFIGURATION</p>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className={`settings-nav-item ${
                  activeSection === section.id ? "selected" : ""
                }`}
                onClick={() => setActiveSection(section.id)}
              >
                <Icon size={17} />
                {section.label}
              </button>
            );
          })}
        </aside>

        <main className="settings-content">
          {activeSection === "general" && (
            <section className="settings-card">
              <h2>General Settings</h2>
              <p className="settings-description">
                Configure basic platform preferences.
              </p>

              <div className="setting-field">
                <div>
                  <strong>Platform Name</strong>
                  <p>Name displayed across the platform.</p>
                </div>
                <input
                  value={settings.platformName}
                  onChange={(e) => update("platformName", e.target.value)}
                />
              </div>

              {field("Timezone", "Default platform timezone.", "timezone", [
                { value: "Asia/Kolkata", label: "India Standard Time" },
                { value: "UTC", label: "UTC" },
                { value: "Asia/Tokyo", label: "Japan Standard Time" },
                { value: "America/New_York", label: "Eastern Time" },
              ])}

              {field("Date Format", "How dates are displayed.", "dateFormat", [
                { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
              ])}
            </section>
          )}

          {activeSection === "incidents" && (
            <section className="settings-card">
              <h2>Incident Configuration</h2>
              <p className="settings-description">
                Configure default incident workflow preferences.
              </p>

              {field(
                "Default Priority",
                "Priority assigned as the initial default.",
                "defaultPriority",
                [
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                  { value: "CRITICAL", label: "Critical" },
                ]
              )}

              {toggle(
                "autoAssignment",
                "Automatic Team Assignment",
                "Enable the preference for automatic incident routing."
              )}
            </section>
          )}

          {activeSection === "sla" && (
            <section className="settings-card">
              <h2>SLA Policies</h2>
              <p className="settings-description">
                Manage SLA-related alert preferences.
              </p>

              {toggle(
                "slaAlerts",
                "SLA Breach Alerts",
                "Enable notifications for SLA-related events."
              )}

              {toggle(
                "escalationAlerts",
                "Escalation Alerts",
                "Enable notifications when incidents are escalated."
              )}

              <div className="settings-info">
                <Clock size={19} />
                <div>
                  <strong>Existing SLA Engine</strong>
                  <p>
                    SLA deadlines and breach calculations remain controlled
                    by the existing backend.
                  </p>
                </div>
              </div>
            </section>
          )}

          {activeSection === "teams" && (
            <section className="settings-card">
              <h2>Team Management</h2>
              <p className="settings-description">
                Configure team-related preferences.
              </p>

              {toggle(
                "autoAssignment",
                "Automatic Team Routing",
                "Enable the preference for category-based team assignment."
              )}

              <div className="settings-info">
                <Users size={19} />
                <div>
                  <strong>Team Directory</strong>
                  <p>
                    Manage actual teams and members through the Teams module.
                  </p>
                </div>
              </div>
            </section>
          )}

          {activeSection === "notifications" && (
            <section className="settings-card">
              <h2>Notification Preferences</h2>
              <p className="settings-description">
                Configure your preferred notification options.
              </p>

              {toggle(
                "incidentNotifications",
                "Incident Notifications",
                "Enable the preference for incident-related notifications."
              )}

              {toggle(
                "slaAlerts",
                "SLA Notifications",
                "Enable the preference for SLA-related notifications."
              )}

              {toggle(
                "escalationAlerts",
                "Escalation Notifications",
                "Enable the preference for escalation notifications."
              )}

              {toggle(
                "emailNotifications",
                "Email Notifications",
                "Store your preference for email notifications."
              )}
            </section>
          )}

          {activeSection === "security" && (
            <section className="settings-card">
              <h2>Security Preferences</h2>
              <p className="settings-description">
                Configure local application preferences.
              </p>

              {field(
                "Session Timeout",
                "Preferred session timeout setting.",
                "sessionTimeout",
                [
                  { value: "15", label: "15 minutes" },
                  { value: "30", label: "30 minutes" },
                  { value: "60", label: "60 minutes" },
                  { value: "120", label: "120 minutes" },
                ]
              )}

              {toggle(
                "maintenanceMode",
                "Maintenance Mode Preference",
                "Store a maintenance mode preference for future integration."
              )}

              <div className="settings-info warning">
                <ShieldCheck size={19} />
                <div>
                  <strong>Backend security not configured here</strong>
                  <p>
                    These preferences do not enforce authentication,
                    session expiry, or access-control policies.
                  </p>
                </div>
              </div>
            </section>
          )}

          <div className="settings-bottom-actions">
            <span>Changes are saved locally in this browser.</span>
            <button className="settings-save" onClick={saveSettings}>
              <Save size={15} /> Save Changes
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;
