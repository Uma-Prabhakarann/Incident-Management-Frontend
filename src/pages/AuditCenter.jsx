
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";

import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  CirclePlus,
  Clock3,
  Download,
  FileText,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ClipboardList,
} from "lucide-react";

import api from "../services/api";
import "./AuditCenter.css";

function getActionIcon(action) {
  if (action.includes("CREATED")) return CirclePlus;
  if (action.includes("ESCALATED")) return ArrowUpRight;
  if (action.includes("BREACHED")) return ShieldAlert;
  if (action.includes("RESOLVED")) return CheckCircle2;
  if (action.includes("CLOSED")) return CheckCircle2;
  if (action.includes("REOPENED")) return RotateCcw;
  if (action.includes("UPDATED")) return Pencil;
  if (action.includes("STATUS_CHANGED")) return ArrowLeftRight;

  return Activity;
}

function getActionLabel(action) {
  return action
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function AuditCenter() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [incidentFilter, setIncidentFilter] = useState("");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/incidents/activities");

      const data = response.data;

      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.value)
          ? data.value
          : [];

      setActivities(records);
    } catch (err) {
      console.error("Audit activity loading failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load audit records. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const availableActions = useMemo(() => {
    return [...new Set(activities.map((item) => item.action))]
      .filter(Boolean)
      .sort();
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return activities.filter((item) => {
      const matchesSearch =
        !search ||
        String(item.id).includes(search) ||
        String(item.incidentId).includes(search) ||
        (item.action || "").toLowerCase().includes(search) ||
        (item.details || "").toLowerCase().includes(search);

      const matchesAction =
        actionFilter === "ALL" ||
        item.action === actionFilter;

      const matchesIncident =
        !incidentFilter ||
        String(item.incidentId) === incidentFilter.trim();

      return (
        matchesSearch &&
        matchesAction &&
        matchesIncident
      );
    });
  }, [
    activities,
    searchTerm,
    actionFilter,
    incidentFilter,
  ]);

  const statistics = useMemo(() => {
    return {
      total: activities.length,

      created: activities.filter((item) =>
        item.action?.includes("CREATED")
      ).length,

      escalated: activities.filter((item) =>
        item.action?.includes("ESCALATED")
      ).length,

      breached: activities.filter((item) =>
        item.action?.includes("BREACHED")
      ).length,
    };
  }, [activities]);

  const exportCSV = () => {
    if (filteredActivities.length === 0) return;

    const headers = [
      "Activity ID",
      "Incident ID",
      "Action",
      "Details",
      "Created At",
    ];

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replaceAll('"', '""')}"`;
    };

    const rows = filteredActivities.map((item) => [
      item.id,
      item.incidentId,
      item.action,
      item.details,
      item.createdAt,
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map(escapeCSV).join(",")
      ),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nexora-audit-report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setActionFilter("ALL");
    setIncidentFilter("");
  };

  return (
    <div className="audit-page">

      <div className="audit-header">
        <div>
          <div className="audit-eyebrow">
            <ShieldAlert size={14} />
            GOVERNANCE / SYSTEM MONITORING
          </div>

          <h1>Audit & Activity Center</h1>

          <p>
            A centralized record of incident operations,
            escalations and system activity.
          </p>
        </div>

        <div className="audit-header-actions">
          <button
            className="audit-button secondary"
            onClick={fetchActivities}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "audit-spinning" : ""}
            />
            Refresh
          </button>

          <button
            className="audit-button primary"
            onClick={exportCSV}
            disabled={filteredActivities.length === 0}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="audit-stats">

        <div className="audit-stat-card">
          <div className="audit-stat-icon purple">
            <Activity size={20} />
          </div>

          <div>
            <span>Total Activity Events</span>
            <h2>{statistics.total}</h2>
            <small>Recorded audit events</small>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon cyan">
            <CirclePlus size={20} />
          </div>

          <div>
            <span>Incident Creations</span>
            <h2>{statistics.created}</h2>
            <small>Creation events recorded</small>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon orange">
            <ArrowUpRight size={20} />
          </div>

          <div>
            <span>Escalations</span>
            <h2>{statistics.escalated}</h2>
            <small>Escalation events recorded</small>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon red">
            <AlertTriangle size={20} />
          </div>

          <div>
            <span>SLA Breaches</span>
            <h2>{statistics.breached}</h2>
            <small>Breach events recorded</small>
          </div>
        </div>

      </div>

      <section className="audit-content">

        <div className="audit-content-header">
          <div>
            <div className="audit-section-title">
              <ClipboardList size={19} />
              <h2>Global Activity Log</h2>
            </div>

            <p>
              Review and trace recorded incident activities.
            </p>
          </div>

          <div className="audit-record-count">
            {filteredActivities.length} RECORDS
          </div>
        </div>

        <div className="audit-filters">

          <div className="audit-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search activity, details or incident ID..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

          <div className="audit-filter-select">
            <FileText size={16} />

            <select
              value={actionFilter}
              onChange={(event) =>
                setActionFilter(event.target.value)
              }
            >
              <option value="ALL">All activity types</option>

              {availableActions.map((action) => (
                <option key={action} value={action}>
                  {getActionLabel(action)}
                </option>
              ))}
            </select>
          </div>

          <div className="audit-incident-filter">
            <input
              type="number"
              min="1"
              placeholder="Incident ID"
              value={incidentFilter}
              onChange={(event) =>
                setIncidentFilter(event.target.value)
              }
            />
          </div>

          <button
            className="audit-clear-button"
            onClick={clearFilters}
          >
            Clear filters
          </button>

        </div>

        {error && (
          <div className="audit-error">
            <AlertTriangle size={18} />
            {error}
            <button onClick={fetchActivities}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="audit-empty">
            <RefreshCw className="audit-spinning" size={25} />
            <p>Loading audit records...</p>
          </div>
        ) : !error && filteredActivities.length === 0 ? (
          <div className="audit-empty">
            <Search size={30} />
            <h3>No activity records found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : !error && (
          <div className="audit-table-wrapper">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>ACTIVITY</th>
                  <th>INCIDENT</th>
                  <th>EVENT DETAILS</th>
                  <th>TIMESTAMP</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredActivities.map((item) => {
                  const Icon = getActionIcon(item.action);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="audit-event-cell">
                          <div className="audit-event-icon">
                            <Icon size={17} />
                          </div>

                          <div>
                            <strong>
                              {getActionLabel(item.action || "")}
                            </strong>

                            <span>
                              Event #{item.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="audit-incident-id">
                          #{item.incidentId}
                        </span>
                      </td>

                      <td>
                        <div className="audit-details">
                          {item.details || "No details available"}
                        </div>
                      </td>

                      <td>
                        <div className="audit-timestamp">
                          <Clock3 size={14} />
                          {formatDate(item.createdAt)}
                        </div>
                      </td>

                      <td>
                        <Link
                          className="audit-view-link"
                          to={`/incidents/${item.incidentId}`}
                        >
                          View
                          <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="audit-footer">
          <span>
            Showing {filteredActivities.length} of {activities.length} events
          </span>

          <span>
            <CheckCircle2 size={14} />
            Connected to NEXORA activity service
          </span>
        </div>

      </section>
    </div>
  );
}

export default AuditCenter;
