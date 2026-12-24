
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
  Ticket,
  ShieldCheck,
  CircleDot,
  TrendingUp,
  Server,
} from "lucide-react";

import api from "../services/api";
import "./Dashboard.css";

const COLORS = {
  critical: "#F87171",
  high: "#F59E0B",
  medium: "#8B5CF6",
  low: "#22D3EE",
  open: "#8B5CF6",
  progress: "#22D3EE",
  resolved: "#34D399",
  closed: "#64748B",
};

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString("en-IN");

function Dashboard() {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/analytics/dashboard");
      setAnalytics(response.data);
    } catch (err) {
      console.error("Analytics API error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please check the backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);


const metrics = useMemo(() => {
  const data = analytics || {};

  return {
    total: data.totalIncidents ?? 0,
    open: data.openIncidents ?? 0,
    inProgress: data.inProgressIncidents ?? 0,
    critical: data.criticalIncidents ?? 0,
    resolved: data.resolvedIncidents ?? 0,
    closed: data.closedIncidents ?? 0,
    breached: data.slaBreachedIncidents ?? 0,
    onTrack: data.slaOnTrackIncidents ?? 0,
    compliance: data.slaCompliancePercentage ?? null,
  };
}, [analytics]);


  const priorityData = useMemo(
    () =>
      Object.entries(analytics?.priorityDistribution || {}).map(
        ([name, value]) => ({
          name,
          value: Number(value || 0),
        })
      ),
    [analytics]
  );

  const trendData = useMemo(
    () =>
      Object.entries(analytics?.dailyIncidentTrends || {})
        .map(([date, count]) => ({
          date,
          incidents: Number(count || 0),
        }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [analytics]
  );

  const teamData = useMemo(
    () =>
      Object.entries(analytics?.teamWorkload || {})
        .map(([team, count]) => ({
          team,
          incidents: Number(count || 0),
        }))
        .sort((a, b) => b.incidents - a.incidents),
    [analytics]
  );

  const statusData = [
    { name: "Open", value: metrics.open, color: COLORS.open },
    {
      name: "In Progress",
      value: metrics.inProgress,
      color: COLORS.progress,
    },
    {
      name: "Resolved",
      value: metrics.resolved,
      color: COLORS.resolved,
    },
    { name: "Closed", value: metrics.closed, color: COLORS.closed },
  ].filter((item) => item.value > 0);

  const stats = [
    {
      title: "Total Incidents",
      value: metrics.total,
      note: "All recorded incidents",
      icon: Ticket,
      color: "violet",
    },
    {
      title: "Open Incidents",
      value: metrics.open,
      note: "Awaiting investigation",
      icon: CircleDot,
      color: "blue",
    },
    {
      title: "In Progress",
      value: metrics.inProgress,
      note: "Currently being handled",
      icon: Activity,
      color: "cyan",
    },
    {
      title: "Critical Incidents",
      value: metrics.critical,
      note: "Highest priority incidents",
      icon: AlertTriangle,
      color: "red",
    },
    {
      title: "SLA Compliance",
      value:
        metrics.compliance != null
          ? `${Number(metrics.compliance).toFixed(2)}%`
          : "—",
      note: "SLA compliance rate",
      icon: Clock3,
      color: "orange",
    },
   {
  title: "Completed Incidents",
  value: metrics.resolved + metrics.closed,
  note: "Resolved or closed successfully",
  icon: CheckCircle2,
  color: "green",
},
  ];

  const hasIncidentData = metrics.total > 0;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">OVERVIEW / OPERATIONS INTELLIGENCE</p>
          <h1>Executive Dashboard</h1>
          <p className="dashboard-subtitle">
            Monitor incidents, operational health and SLA performance
            across NEXORA.
          </p>
        </div>

        <div className="dashboard-header-actions">
          <button
            className="dashboard-refresh-btn"
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "dashboard-spin" : ""}
            />
            Refresh
          </button>

          <button
            className="create-incident-btn"
            onClick={() => navigate("/incidents/new")}
          >
            <Plus size={18} />
            Create Incident
          </button>
        </div>
      </header>

      {error && (
        <div className="dashboard-error" role="alert">
          <AlertTriangle size={17} />
          {error}
          <button onClick={() => fetchAnalytics(true)}>
            Retry
          </button>
        </div>
      )}

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="stat-title">{stat.title}</p>

              <h2>
                {loading
                  ? "..."
                  : error
                    ? "—"
                    : typeof stat.value === "number"
                      ? formatNumber(stat.value)
                      : stat.value}
              </h2>

              <span className="stat-change">
                {loading ? "Loading data..." : stat.note}
              </span>
            </article>
          );
        })}
      </section>

      <section className="dashboard-lower-grid">
        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Incident Trends</h3>
              <p>Daily incident creation activity</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="chart-container">
            {loading ? (
              <p>Loading incident trends...</p>
            ) : trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ top: 10, right: 12, left: -15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.15)"
                  />
                  <XAxis
                    dataKey="date"
                    stroke="#94A3B8"
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#94A3B8"
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid #51458A",
                      borderRadius: "10px",
                      color: "#F1F5F9",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="incidents"
                    name="Incidents"
                    stroke="#8B5CF6"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#22D3EE" }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart-message">
                <Activity size={25} />
                <p>No incident trend data available.</p>
              </div>
            )}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Priority Distribution</h3>
              <p>Incidents grouped by priority</p>
            </div>
            <AlertTriangle size={20} />
          </div>

          <div className="chart-container">
            {loading ? (
              <p>Loading priority data...</p>
            ) : priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    outerRadius={88}
                    innerRadius={55}
                    paddingAngle={4}
                  >
                    {priorityData.map((entry, index) => {
                      const color =
                        COLORS[entry.name.toLowerCase()] ||
                        ["#8B5CF6", "#22D3EE", "#F59E0B", "#EF4444"][
                          index % 4
                        ];

                      return (
                        <Cell key={entry.name} fill={color} />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid #51458A",
                      borderRadius: "10px",
                      color: "#F1F5F9",
                    }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="chart-legend-text">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart-message">
                <AlertTriangle size={25} />
                <p>No priority data available.</p>
              </div>
            )}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Team Workload</h3>
              <p>Incident distribution across teams</p>
            </div>
            <UsersIcon />
          </div>

          <div className="chart-container">
            {loading ? (
              <p>Loading team workload...</p>
            ) : teamData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={teamData}
                  layout="vertical"
                  margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148,163,184,0.15)"
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="#94A3B8"
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="team"
                    width={135}
                    stroke="#94A3B8"
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid #51458A",
                      borderRadius: "10px",
                      color: "#F1F5F9",
                    }}
                  />
                  <Bar
                    dataKey="incidents"
                    name="Assigned Incidents"
                    fill="#8B5CF6"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={25}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart-message">
                <Activity size={25} />
                <p>No team workload data available.</p>
              </div>
            )}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Incident Status</h3>
              <p>Current lifecycle distribution</p>
            </div>
            <Server size={20} />
          </div>

          <div className="chart-container">
            {loading ? (
              <p>Loading incident status...</p>
            ) : statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={88}
                    innerRadius={55}
                    paddingAngle={4}
                  >
                    {statusData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid #51458A",
                      borderRadius: "10px",
                      color: "#F1F5F9",
                    }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="chart-legend-text">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart-message">
                <Ticket size={25} />
                <p>
                  {hasIncidentData
                    ? "No status breakdown available."
                    : "No incidents recorded yet."}
                </p>
              </div>
            )}
          </div>
        </article>
      </section>

      <section className="dashboard-panel sla-panel">
        <div className="panel-heading">
          <div>
            <h3>Service Level Agreement Health</h3>
            <p>Operational SLA monitoring summary</p>
          </div>
          <ShieldCheck size={21} />
        </div>

        <div className="sla-summary-grid">
          <div className="sla-summary-item">
            <span className="sla-summary-icon green">
              <CheckCircle2 size={19} />
            </span>
            <div>
              <small>On Track</small>
              <strong>{loading ? "..." : formatNumber(metrics.onTrack)}</strong>
            </div>
          </div>

          <div className="sla-summary-item">
            <span className="sla-summary-icon red">
              <AlertTriangle size={19} />
            </span>
            <div>
              <small>Breached</small>
              <strong>{loading ? "..." : formatNumber(metrics.breached)}</strong>
            </div>
          </div>

          <div className="sla-summary-item">
            <span className="sla-summary-icon cyan">
              <Clock3 size={19} />
            </span>
            <div>
              <small>Compliance Rate</small>
              <strong>
                {loading
                  ? "..."
                  : metrics.compliance != null
                    ? `${Number(metrics.compliance).toFixed(2)}%`
                    : "—"}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <div className="dashboard-footer-note">
        <span className="dashboard-live-indicator" />
        Dashboard data is retrieved from the NEXORA backend.
      </div>
    </div>
  );
}

function UsersIcon() {
  return <Activity size={20} />;
}

export default Dashboard;
