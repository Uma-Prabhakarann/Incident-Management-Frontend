
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Users,
  Ticket,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
  AlertCircle,
  Layers3,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import api from "../services/api";
import "./TeamAnalytics.css";

const COLORS = [
  "#8B7CFF",
  "#28C7FA",
  "#36D399",
  "#F6B94A",
  "#F477A5",
  "#9CA3AF",
];

function TeamAnalytics() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/team-analytics/overview");
      setTeams(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Team analytics error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load team analytics. Please check the backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const stats = useMemo(() => {
    return {
      totalTeams: teams.length,
      activeTeams: teams.filter(
        (team) => team.status === "ACTIVE"
      ).length,
      totalMembers: teams.reduce(
        (sum, team) => sum + Number(team.totalMembers || 0),
        0
      ),
      assignedIncidents: teams.reduce(
        (sum, team) => sum + Number(team.assignedIncidents || 0),
        0
      ),
    };
  }, [teams]);

  const workloadData = useMemo(
    () =>
      teams.map((team) => ({
        name: team.teamName,
        incidents: Number(team.assignedIncidents || 0),
      })),
    [teams]
  );

  const distributionData = useMemo(
    () =>
      teams
        .filter((team) => Number(team.assignedIncidents || 0) > 0)
        .map((team) => ({
          name: team.teamName,
          value: Number(team.assignedIncidents || 0),
        })),
    [teams]
  );

  if (loading) {
    return (
      <div className="team-analytics-loading">
        <RefreshCw className="loading-spinner" size={26} />
        <p>Loading team intelligence...</p>
      </div>
    );
  }

  return (
    <div className="team-analytics-page">
      <header className="team-analytics-header">
        <div>
          <div className="analytics-eyebrow">
            <Activity size={14} />
            WORKSPACE / INTELLIGENCE
          </div>

          <h1>Team Analytics</h1>

          <p>
            Monitor team workload, resource allocation and operational
            distribution across NEXORA.
          </p>
        </div>

        <button
          className="analytics-refresh-btn"
          onClick={() => loadAnalytics(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "loading-spinner" : ""}
          />
          Refresh Data
        </button>
      </header>

      {error && (
        <div className="analytics-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="analytics-stat-grid">
        <article className="analytics-stat-card">
          <div className="analytics-stat-icon purple">
            <Layers3 size={21} />
          </div>
          <span>Total Teams</span>
          <strong>{stats.totalTeams}</strong>
          <small>Registered operational teams</small>
        </article>

        <article className="analytics-stat-card">
          <div className="analytics-stat-icon green">
            <ShieldCheck size={21} />
          </div>
          <span>Active Teams</span>
          <strong>{stats.activeTeams}</strong>
          <small>Currently active teams</small>
        </article>

        <article className="analytics-stat-card">
          <div className="analytics-stat-icon blue">
            <Users size={21} />
          </div>
          <span>Total Members</span>
          <strong>{stats.totalMembers}</strong>
          <small>Across all registered teams</small>
        </article>

        <article className="analytics-stat-card">
          <div className="analytics-stat-icon orange">
            <Ticket size={21} />
          </div>
          <span>Assigned Incidents</span>
          <strong>{stats.assignedIncidents}</strong>
          <small>Incidents assigned to teams</small>
        </article>
      </section>

      <section className="analytics-chart-grid">
        <article className="analytics-panel workload-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Team Workload</h2>
              <p>Incident assignments by operational team</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="analytics-chart">
            {teams.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={workloadData}
                  margin={{ top: 15, right: 12, left: -18, bottom: 10 }}
                >
                  <CartesianGrid
                    stroke="#30344F"
                    strokeDasharray="4 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#A7ABC5", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={65}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#A7ABC5", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#191D39",
                      border: "1px solid #383D60",
                      borderRadius: "10px",
                      color: "#FFFFFF",
                    }}
                    cursor={{ fill: "rgba(139,124,255,0.08)" }}
                  />
                  <Bar
                    dataKey="incidents"
                    name="Assigned Incidents"
                    fill="#8B7CFF"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="analytics-empty">No team data available.</div>
            )}
          </div>
        </article>

        <article className="analytics-panel distribution-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Incident Distribution</h2>
              <p>Share of assigned incidents by team</p>
            </div>
            <Activity size={20} />
          </div>

          <div className="analytics-chart">
            {distributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={4}
                  >
                    {distributionData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#191D39",
                      border: "1px solid #383D60",
                      borderRadius: "10px",
                      color: "#FFFFFF",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="analytics-empty">
                No assigned incidents to visualize.
              </div>
            )}
          </div>

          <div className="distribution-legend">
            {distributionData.map((team, index) => (
              <div className="distribution-legend-item" key={team.name}>
                <span
                  className="legend-dot"
                  style={{
                    background: COLORS[index % COLORS.length],
                  }}
                />
                <span>{team.name}</span>
                <strong>{team.value}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="analytics-panel team-overview-panel">
        <div className="analytics-panel-heading">
          <div>
            <h2>Operational Team Overview</h2>
            <p>Team status, staffing and incident allocation</p>
          </div>
          <Users size={20} />
        </div>

        <div className="analytics-table-wrapper">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>TEAM</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
                <th>MEMBERS</th>
                <th>ACTIVE MEMBERS</th>
                <th>INCIDENTS</th>
              </tr>
            </thead>

            <tbody>
              {teams.map((team) => (
                <tr key={team.teamId}>
                  <td className="analytics-team-name">
                    {team.teamName}
                  </td>
                  <td>
                    <span className="analytics-category">
                      {team.category}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`analytics-status ${
                        team.status === "ACTIVE" ? "active" : "inactive"
                      }`}
                    >
                      {team.status}
                    </span>
                  </td>
                  <td>{team.totalMembers}</td>
                  <td>{team.activeMembers}</td>
                  <td className="analytics-incident-count">
                    {team.assignedIncidents}
                  </td>
                </tr>
              ))}

              {teams.length === 0 && (
                <tr>
                  <td colSpan="6" className="analytics-empty-row">
                    No teams found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default TeamAnalytics;
