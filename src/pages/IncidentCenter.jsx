
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Search,
  RefreshCw,
  RotateCcw,
  Plus,
  Pencil,
  Eye,
  X,
  Save,
} from "lucide-react";

import api from "../services/api";
import "./IncidentCenter.css";

function IncidentCenter() {
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [slaFilter, setSlaFilter] = useState("ALL");

  const [editingIncident, setEditingIncident] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const fetchIncidents = async () => {
    try {
      setError("");
      setLoading(true);

      const response = await api.get("/incidents");
      setIncidents(response.data);
    } catch (err) {
      console.error("Incident API error:", err);
      setError("Unable to load incidents. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const resetFilters = () => {
    setSearchTerm("");
    setPriorityFilter("ALL");
    setStatusFilter("ALL");
    setSlaFilter("ALL");
  };

  const openIncident = (id) => {
    navigate(`/incidents/${id}`);
  };

  const startEditing = (incident) => {
    if (incident.status === "CLOSED") return;

    setEditError("");
    setEditingIncident({
      ...incident,
      title: incident.title || "",
      description: incident.description || "",
      category: incident.category || "GENERAL",
      impact: incident.impact || "MEDIUM",
      urgency: incident.urgency || "MEDIUM",
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditingIncident((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveIncident = async (event) => {
    event.preventDefault();

    if (!editingIncident) return;

    try {
      setSaving(true);
      setEditError("");

      const payload = {
        title: editingIncident.title.trim(),
        description: editingIncident.description.trim(),
        category: editingIncident.category,
        impact: editingIncident.impact,
        urgency: editingIncident.urgency,
        status: editingIncident.status,
      };

      if (!payload.title) {
        setEditError("Please enter an incident title.");
        return;
      }

      await api.put(
        `/incidents/${editingIncident.id}`,
        payload
      );

      setEditingIncident(null);
      await fetchIncidents();
    } catch (err) {
      console.error("Update incident error:", err);

      setEditError(
        err.response?.data?.message ||
        "Unable to update incident. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredIncidents = incidents.filter((incident) => {
    const searchableText = `
      ${incident.id}
      ${incident.title || ""}
      ${incident.description || ""}
      ${incident.priority || ""}
      ${incident.status || ""}
      ${incident.assignedTeam || ""}
      ${incident.slaStatus || ""}
    `.toLowerCase();

    return (
      searchableText.includes(searchTerm.toLowerCase()) &&
      (priorityFilter === "ALL" ||
        incident.priority === priorityFilter) &&
      (statusFilter === "ALL" ||
        incident.status === statusFilter) &&
      (slaFilter === "ALL" ||
        (incident.slaStatus || "NOT_SET") === slaFilter)
    );
  });

  return (
    <div className="incident-center">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">WORKSPACE / INCIDENTS</p>
          <h1>Incident Center</h1>
          <p className="dashboard-subtitle">
            Manage, monitor and investigate operational incidents.
          </p>
        </div>

        <button
          type="button"
          className="create-incident-btn"
          onClick={() => navigate("/incidents/new")}
        >
          <Plus size={18} />
          Create Incident
        </button>
      </header>

      <div className="incident-toolbar">
        <div className="incident-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search incidents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="incident-filter-select"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="ALL">All Priorities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select
          className="incident-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select
          className="incident-filter-select"
          value={slaFilter}
          onChange={(e) => setSlaFilter(e.target.value)}
        >
          <option value="ALL">All SLA Status</option>
          <option value="BREACHED">Breached</option>
          <option value="ON_TRACK">On Track</option>
          <option value="NOT_SET">Not Set</option>
        </select>

        <button
          className="create-incident-btn"
          type="button"
          onClick={fetchIncidents}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

        <button
          className="create-incident-btn"
          type="button"
          onClick={resetFilters}
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>

      <div className="incident-results-info">
        Showing <strong>{filteredIncidents.length}</strong> of{" "}
        <strong>{incidents.length}</strong> incidents
      </div>

      {loading ? (
        <p>Loading incidents...</p>
      ) : error ? (
        <div className="dashboard-error">
          {error}
          <button onClick={fetchIncidents} type="button">
            Try Again
          </button>
        </div>
      ) : (
        <div className="incident-table-container">
          <table className="incident-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>INCIDENT</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ASSIGNED TEAM</th>
                <th>SLA</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="incident-clickable-row"
                    onClick={() => openIncident(incident.id)}
                    title={`View incident #${incident.id}`}
                  >
                    <td>#{incident.id}</td>

                    <td>
                      <div className="incident-title">
                        {incident.title || "Untitled Incident"}
                      </div>
                      <div className="incident-description">
                        {incident.description ||
                          "No description available"}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`priority-badge ${
                          (incident.priority || "unknown").toLowerCase()
                        }`}
                      >
                        {incident.priority || "N/A"}
                      </span>
                    </td>

                    <td>{incident.status || "N/A"}</td>

                    <td>{incident.assignedTeam || "Unassigned"}</td>

                    <td>{incident.slaStatus || "NOT_SET"}</td>

                    <td>
                      <div className="incident-action-group">
                        <button
                          type="button"
                          className="incident-open-btn"
                          aria-label={`Edit incident ${incident.id}`}
                          title={
                            incident.status === "CLOSED"
                              ? "Closed incidents cannot be edited"
                              : "Edit incident"
                          }
                          disabled={incident.status === "CLOSED"}
                          onClick={(event) => {
                            event.stopPropagation();
                            startEditing(incident);
                          }}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          className="incident-open-btn"
                          aria-label={`Open incident ${incident.id}`}
                          title="View incident"
                          onClick={(event) => {
                            event.stopPropagation();
                            openIncident(incident.id);
                          }}
                        >
                          <Eye size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-incidents">
                    No matching incidents found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editingIncident && (
        <div
          className="incident-edit-overlay"
          onClick={() => !saving && setEditingIncident(null)}
        >
          <div
            className="incident-edit-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="incident-edit-header">
              <div>
                <p className="eyebrow">INCIDENT MANAGEMENT</p>
                <h2>Edit Incident #{editingIncident.id}</h2>
              </div>

              <button
                type="button"
                className="incident-edit-close"
                onClick={() => setEditingIncident(null)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveIncident}>
              <label>
                Incident Title
                <input
                  name="title"
                  value={editingIncident.title}
                  onChange={handleEditChange}
                  required
                  maxLength={150}
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={editingIncident.description}
                  onChange={handleEditChange}
                  rows={4}
                />
              </label>

              <label>
                Category
                <select
                  name="category"
                  value={editingIncident.category}
                  onChange={handleEditChange}
                >
                  <option value="DATABASE">Database</option>
                  <option value="NETWORK">Network</option>
                  <option value="SECURITY">Security</option>
                  <option value="PAYMENT">Payment</option>
                  <option value="APPLICATION">Application</option>
                  <option value="GENERAL">General</option>
                </select>
              </label>

              <div className="incident-edit-fields">
                <label>
                  Impact
                  <select
                    name="impact"
                    value={editingIncident.impact}
                    onChange={handleEditChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </label>

                <label>
                  Urgency
                  <select
                    name="urgency"
                    value={editingIncident.urgency}
                    onChange={handleEditChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </label>
              </div>

              {editError && (
                <div className="incident-edit-error">
                  {editError}
                </div>
              )}

              <div className="incident-edit-footer">
                <button
                  type="button"
                  className="incident-edit-cancel"
                  onClick={() => setEditingIncident(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="incident-edit-save"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default IncidentCenter;
