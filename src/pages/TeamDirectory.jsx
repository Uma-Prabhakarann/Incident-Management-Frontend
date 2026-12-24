
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Database,
  Network,
  ShieldCheck,
  CreditCard,
  AppWindow,
  Headset,
  Activity,
  AlertCircle,
  X,
  CheckCircle2,
  Layers3,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";

import api from "../services/api";
import "./TeamDirectory.css";

import { useNavigate } from "react-router";
const categoryIcons = {
  DATABASE: Database,
  NETWORK: Network,
  SECURITY: ShieldCheck,
  PAYMENT: CreditCard,
  APPLICATION: AppWindow,
  GENERAL: Headset,
};

const categoryColors = {
  DATABASE: "violet",
  NETWORK: "cyan",
  SECURITY: "rose",
  PAYMENT: "amber",
  APPLICATION: "blue",
  GENERAL: "green",
};

const emptyForm = {
  name: "",
  category: "",
  description: "",
  status: "ACTIVE",
};

 

function TeamDirectory() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  const fetchTeams = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [teamResult, analyticsResult] = await Promise.allSettled([
        api.get("/teams"),
        api.get("/team-analytics/overview"),
      ]);

      if (teamResult.status === "rejected") {
        throw teamResult.reason;
      }

      setTeams(teamResult.value.data || []);

      if (analyticsResult.status === "fulfilled") {
        setAnalytics(analyticsResult.value.data || []);
      } else {
        setAnalytics([]);
        console.error("Team analytics could not be loaded:",
          analyticsResult.reason);
      }
    } catch (err) {
      console.error("Team directory error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load teams. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const analyticsByTeam = useMemo(() => {
    return Object.fromEntries(
      analytics.map((item) => [item.teamId, item])
    );
  }, [analytics]);

  const totalMembers = analytics.reduce(
    (sum, team) => sum + Number(team.totalMembers || 0), 0
  );

  const activeMembers = analytics.reduce(
    (sum, team) => sum + Number(team.activeMembers || 0), 0
  );

  const totalAssignedIncidents = analytics.reduce(
    (sum, team) => sum + Number(team.assignedIncidents || 0), 0
  );

  const activeTeams = teams.filter(
    (team) => team.status === "ACTIVE"
  ).length;

  const filteredTeams = teams.filter((team) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      team.name?.toLowerCase().includes(searchText) ||
      team.category?.toLowerCase().includes(searchText) ||
      team.description?.toLowerCase().includes(searchText);

    const matchesCategory =
      categoryFilter === "ALL" ||
      team.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleCreateTeam = async (event) => {
    event.preventDefault();

    setFormError("");
    setMessage("");

    if (!form.name.trim() || !form.category) {
      setFormError("Please provide a team name and category.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/teams", {
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        status: form.status,
      });

      setMessage("Team created successfully.");
      setForm(emptyForm);
      setShowCreateForm(false);

      await fetchTeams(true);
    } catch (err) {
      console.error("Create team error:", err);
      setFormError(
        err.response?.data?.message ||
        "Unable to create team. Check the team name and category."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <main className="team-directory">
      <section className="team-page-heading">
        <div>
          <div className="team-eyebrow">
            <span className="team-eyebrow-dot" />
            ORGANIZATION / MANAGEMENT
          </div>

          <h1>Team Directory</h1>

          <p>
            Manage operational teams, monitor workload and
            coordinate your incident response organization.
          </p>
        </div>

        <div className="team-heading-actions">
          <button
            className="team-secondary-button"
            onClick={() => fetchTeams(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "team-spin" : ""}
            />
            Refresh
          </button>

          <button
            className="team-primary-button"
            onClick={() => {
              setFormError("");
              setMessage("");
              setShowCreateForm(true);
            }}
          >
            <Plus size={17} />
            Create Team
          </button>
        </div>
      </section>

      {message && (
        <div className="team-success-message">
          <CheckCircle2 size={17} />
          {message}
          <button onClick={() => setMessage("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      <section className="team-stats-grid">
        <article className="team-stat-card">
          <div className="team-stat-top">
            <span>Total Teams</span>
            <div className="team-stat-icon violet">
              <Layers3 size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : teams.length}</strong>
          <small>Registered operational teams</small>
        </article>

        <article className="team-stat-card">
          <div className="team-stat-top">
            <span>Active Teams</span>
            <div className="team-stat-icon green">
              <Activity size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : activeTeams}</strong>
          <small>Currently active teams</small>
        </article>

        <article className="team-stat-card">
          <div className="team-stat-top">
            <span>Total Members</span>
            <div className="team-stat-icon cyan">
              <Users size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : totalMembers}</strong>
          <small>{activeMembers} active members</small>
        </article>

        <article className="team-stat-card">
          <div className="team-stat-top">
            <span>Assigned Incidents</span>
            <div className="team-stat-icon amber">
              <BriefcaseBusiness size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : totalAssignedIncidents}</strong>
          <small>Across all operational teams</small>
        </article>
      </section>

      <section className="team-directory-panel">
        <div className="team-panel-heading">
          <div>
            <h2>Operational Teams</h2>
            <p>Browse and monitor your organization's teams.</p>
          </div>

          <span className="team-result-count">
            {filteredTeams.length} teams
          </span>
        </div>

        <div className="team-toolbar">
          <div className="team-search-box">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search teams, categories..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="team-filter-select"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="ALL">All categories</option>
            <option value="DATABASE">Database</option>
            <option value="NETWORK">Network</option>
            <option value="SECURITY">Security</option>
            <option value="PAYMENT">Payment</option>
            <option value="APPLICATION">Application</option>
            <option value="GENERAL">General</option>
          </select>
        </div>

        {error && (
          <div className="team-error-state">
            <AlertCircle size={20} />
            <div>
              <strong>Unable to load team directory</strong>
              <p>{error}</p>
            </div>
            <button onClick={() => fetchTeams(true)}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="team-loading-state">
            <div className="team-loader" />
            <span>Loading operational teams...</span>
          </div>
        ) : !error && filteredTeams.length === 0 ? (
          <div className="team-empty-state">
            <Users size={32} />
            <h3>No teams found</h3>
            <p>Try another search or category filter.</p>
          </div>
        ) : !error ? (
          <div className="team-cards-grid">
            {filteredTeams.map((team) => {
              const Icon = categoryIcons[team.category] || Users;
              const color = categoryColors[team.category] || "violet";
              const stats = analyticsByTeam[team.id] || {};

              return (
                <article
  className="team-card"
  key={team.id}
  onClick={() => navigate(`/teams/${team.id}/members`)}
  onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      navigate(`/teams/${team.id}/members`);
    }
  }}
  role="button"
  tabIndex={0}
  aria-label={`View members of ${team.name}`}
>
                  <div className="team-card-top">
                    <div className={`team-card-icon ${color}`}>
                      <Icon size={22} />
                    </div>

                    <span
                      className={`team-status ${
                        team.status === "ACTIVE" ? "active" : "inactive"
                      }`}
                    >
                      <span />
                      {team.status || "UNKNOWN"}
                    </span>
                  </div>

                  <div className="team-card-identity">
                    <span className="team-card-category">
                      {team.category}
                    </span>
                    <h3>{team.name}</h3>
                    <p>
                      {team.description || "No team description provided."}
                    </p>
                  </div>

                  <div className="team-card-metrics">
                    <div>
                      <span><BriefcaseBusiness size={15} /> Incidents</span>
                      <strong>{stats.assignedIncidents ?? 0}</strong>
                    </div>

                    <div>
                      <span><Users size={15} /> Members</span>
                      <strong>{stats.totalMembers ?? 0}</strong>
                    </div>

                    <div>
                      <span><UserRound size={15} /> Active</span>
                      <strong>{stats.activeMembers ?? 0}</strong>
                    </div>
                  </div>

                  <div className="team-card-footer">
                    <span>TEAM ID · #{team.id}</span>
                    <span className="team-card-footer-status">
                      {team.status === "ACTIVE" ? "Operational" : "Inactive"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>

      {showCreateForm && (
        <div
          className="team-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowCreateForm(false);
            }
          }}
        >
          <section
            className="team-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-team-title"
          >
            <div className="team-modal-heading">
              <div>
                <span>ORGANIZATION SETUP</span>
                <h2 id="create-team-title">Create a team</h2>
                <p>Add a new operational team to NEXORA.</p>
              </div>

              <button
                className="team-modal-close"
                onClick={() => setShowCreateForm(false)}
                disabled={saving}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateTeam}>
              <label>
                Team name
                <input
                  type="text"
                  placeholder="e.g. Cloud Infrastructure"
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateForm("category", event.target.value)
                  }
                  required
                >
                  <option value="">Select category</option>
                  <option value="DATABASE">Database</option>
                  <option value="NETWORK">Network</option>
                  <option value="SECURITY">Security</option>
                  <option value="PAYMENT">Payment</option>
                  <option value="APPLICATION">Application</option>
                  <option value="GENERAL">General</option>
                </select>
              </label>

              <label>
                Description
                <textarea
                  placeholder="Describe the team's responsibilities..."
                  value={form.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  maxLength={500}
                  rows={3}
                />
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value)}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </label>

              {formError && (
                <div className="team-form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="team-modal-actions">
                <button
                  type="button"
                  className="team-secondary-button"
                  onClick={() => setShowCreateForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="team-primary-button"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create Team"}
                  {!saving && <Plus size={16} />}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default TeamDirectory;
