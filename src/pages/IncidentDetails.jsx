
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  RefreshCw,
  Clock3,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Users,
  CalendarDays,
  Zap,
  CheckCircle2,
  RotateCcw,
  Lock,
  FileText,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import "./IncidentDetails.css";

function IncidentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [activities, setActivities] = useState([]);
  const [remainingTime, setRemainingTime] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [resolutionNotes, setResolutionNotes] = useState("");
  const [reopenReason, setReopenReason] = useState("");
  const [showResolveForm, setShowResolveForm] = useState(false);
  const [showReopenForm, setShowReopenForm] = useState(false);

  const fetchIncidentData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setActionError("");

      const incidentResponse = await api.get(`/incidents/${id}`);
      setIncident(incidentResponse.data);

      const [activityResult, timeResult] = await Promise.allSettled([
        api.get(`/incidents/${id}/activities`),
        api.get(`/sla/remaining/${id}`),
      ]);

      if (activityResult.status === "fulfilled") {
        setActivities(activityResult.value.data || []);
      } else {
        setActivities([]);
      }

      if (timeResult.status === "fulfilled") {
        setRemainingTime(timeResult.value.data);
      } else {
        setRemainingTime("Unable to retrieve remaining time");
      }
    } catch (err) {
      console.error("Incident details error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load incident details. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchIncidentData();
  }, [fetchIncidentData]);

  const performAction = async (action, successMessage) => {
    try {
      setActionLoading(true);
      setMessage("");
      setActionError("");

      await action();

      setMessage(successMessage);
      setShowResolveForm(false);
      setShowReopenForm(false);
      setResolutionNotes("");
      setReopenReason("");

      await fetchIncidentData(true);
    } catch (err) {
      console.error("Incident action error:", err);
      setActionError(
        err.response?.data?.message ||
          err.response?.data ||
          "The requested action could not be completed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString();
  };

  // Keep the SLA status consistent throughout this page.
  // A recorded breach remains a breach even if the incident is closed.
  const getDisplaySlaStatus = () => {
    if (!incident) return "NOT_SET";

    const recordedStatus = String(incident.slaStatus || "").toUpperCase();

    if (recordedStatus === "BREACHED") {
      return "BREACHED";
    }

    if (recordedStatus === "NOT_SET" || !incident.slaDeadline) {
      return recordedStatus || "NOT_SET";
    }

    if (
      incident.status !== "RESOLVED" &&
      incident.status !== "CLOSED"
    ) {
      const deadline = new Date(incident.slaDeadline);

      if (
        !Number.isNaN(deadline.getTime()) &&
        Date.now() > deadline.getTime()
      ) {
        return "BREACHED";
      }
    }

    return recordedStatus || "ON_TRACK";
  };

  const handleEscalate = () => {
    if (
      !incident ||
      Number(incident.escalationLevel ?? 0) >= 3 ||
      getDisplaySlaStatus() !== "BREACHED" ||
      incident.status === "RESOLVED" ||
      incident.status === "CLOSED" ||
      actionLoading
    ) {
      return;
    }

    performAction(
      () => api.post(`/escalations/${id}`),
      "Incident escalated successfully."
    );
  };

  const handleResolve = (event) => {
    event.preventDefault();

    if (!resolutionNotes.trim()) {
      setActionError("Please enter resolution notes.");
      return;
    }

    performAction(
      () =>
        api.post(`/incidents/${id}/resolve`, {
          resolutionNotes: resolutionNotes.trim(),
        }),
      "Incident resolved successfully."
    );
  };

  const handleReopen = (event) => {
    event.preventDefault();

    if (!reopenReason.trim()) {
      setActionError("Please provide a reason for reopening.");
      return;
    }

    performAction(
      () =>
        api.post(`/incidents/${id}/reopen`, {
          reason: reopenReason.trim(),
        }),
      "Incident reopened successfully."
    );
  };

  const handleClose = () => {
    const confirmed = window.confirm(
      "Are you sure you want to close this incident?"
    );

    if (!confirmed) return;

    performAction(
      () => api.post(`/incidents/${id}/close`),
      "Incident closed successfully."
    );
  };

  const statusClass = (value) =>
    (value || "unknown").toLowerCase().replaceAll("_", "-");

  if (loading) {
    return (
      <div className="incident-details-state">
        <LoaderCircle className="loading-spinner" size={30} />
        <p>Loading incident investigation...</p>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="incident-details-state">
        <AlertTriangle size={32} />
        <h2>Unable to open incident</h2>
        <p>{error || "Incident not found."}</p>

        <button
          className="details-secondary-btn"
          onClick={() => navigate("/incidents")}
        >
          <ArrowLeft size={17} />
          Back to Incidents
        </button>

        <button
          className="details-primary-btn"
          onClick={() => fetchIncidentData()}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const isClosed = incident.status === "CLOSED";
  const isResolved = incident.status === "RESOLVED";
  const displaySlaStatus = getDisplaySlaStatus();

  const escalationLevel = Number(incident.escalationLevel ?? 0);
  const hasReachedMaxEscalation = escalationLevel >= 3;

  const canEscalate =
    !isClosed &&
    !isResolved &&
    !hasReachedMaxEscalation &&
    displaySlaStatus === "BREACHED";

  const canResolve =
    incident.status === "OPEN" ||
    incident.status === "IN_PROGRESS";

  return (
    <div className="incident-details-page">
      <header className="details-header">
        <div>
          <button
            className="details-back-btn"
            onClick={() => navigate("/incidents")}
          >
            <ArrowLeft size={17} />
            Back to Incident Center
          </button>

          <p className="eyebrow">
            WORKSPACE / INCIDENTS / INVESTIGATION
          </p>

          <div className="details-title-row">
            <h1>{incident.title}</h1>
            <span className={`details-status ${statusClass(incident.status)}`}>
              {incident.status?.replaceAll("_", " ")}
            </span>
          </div>

          <p className="details-subtitle">
            Incident #{incident.id} · Created{" "}
            {formatDate(incident.createdAt)}
          </p>
        </div>

        <button
          className="details-secondary-btn"
          onClick={() => fetchIncidentData(true)}
          disabled={refreshing || actionLoading}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "loading-spinner" : ""}
          />
          Refresh
        </button>
      </header>

      {message && (
        <div className="details-alert success-alert">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {actionError && (
        <div className="details-alert error-alert">
          <AlertTriangle size={18} />
          {String(actionError)}
        </div>
      )}

      <section className="details-kpi-grid">
        <div className="details-kpi-card">
          <div className="details-kpi-icon priority-icon">
            <AlertTriangle size={20} />
          </div>
          <span>Priority</span>
          <strong>{incident.priority || "N/A"}</strong>
          <small>Calculated by impact and urgency</small>
        </div>

        <div className="details-kpi-card">
          <div className="details-kpi-icon sla-icon">
            <Clock3 size={20} />
          </div>
          <span>SLA Status</span>
          <strong className={`sla-${statusClass(displaySlaStatus)}`}>
            {displaySlaStatus}
          </strong>
          <small>{remainingTime || "Not available"}</small>
        </div>

        <div className="details-kpi-card">
          <div className="details-kpi-icon team-icon">
            <Users size={20} />
          </div>
          <span>Assigned Team</span>
          <strong>{incident.assignedTeam || "Unassigned"}</strong>
          <small>Responsible response team</small>
        </div>

        <div className="details-kpi-card">
          <div className="details-kpi-icon activity-icon">
            <Activity size={20} />
          </div>
          <span>Activity Records</span>
          <strong>{activities.length}</strong>
          <small>Recorded incident events</small>
        </div>
      </section>

      <div className="details-main-grid">
        <div className="details-left-column">
          <section className="details-panel">
            <div className="details-panel-heading">
              <div>
                <span className="panel-eyebrow">INCIDENT INFORMATION</span>
                <h2>Overview</h2>
              </div>
              <FileText size={21} />
            </div>

            <div className="incident-description-block">
              <h3>Description</h3>
              <p>{incident.description || "No description provided."}</p>
            </div>

            <div className="details-information-grid">
              <div>
                <span>Category</span>
                <strong>{incident.category || "Not specified"}</strong>
              </div>
              <div>
                <span>Impact</span>
                <strong>{incident.impact || "N/A"}</strong>
              </div>
              <div>
                <span>Urgency</span>
                <strong>{incident.urgency || "N/A"}</strong>
              </div>
              <div>
                <span>Escalation Level</span>
                <strong>{escalationLevel}</strong>
              </div>
              <div>
                <span>Escalation Status</span>
                <strong>{incident.escalationStatus || "NOT_ESCALATED"}</strong>
              </div>
              <div>
                <span>Reopen Count</span>
                <strong>{incident.reopenCount ?? 0}</strong>
              </div>
              <div>
                <span>SLA Deadline</span>
                <strong>{formatDate(incident.slaDeadline)}</strong>
              </div>
              <div>
                <span>Last Escalated</span>
                <strong>{formatDate(incident.lastEscalatedAt)}</strong>
              </div>
            </div>
          </section>

          <section className="details-panel">
            <div className="details-panel-heading">
              <div>
                <span className="panel-eyebrow">WORKFLOW</span>
                <h2>Incident Actions</h2>
              </div>
              <Zap size={21} />
            </div>

            <p className="workflow-description">
              Perform the next operational action based on the current incident status.
            </p>

            <div className="workflow-action-grid">
              <button
                className="workflow-action escalate-action"
                onClick={handleEscalate}
                disabled={actionLoading || !canEscalate}
                title={
                  hasReachedMaxEscalation
                    ? "Maximum escalation level reached"
                    : displaySlaStatus !== "BREACHED"
                      ? "Escalation is available only after an SLA breach"
                      : isResolved || isClosed
                        ? "Resolved or closed incidents cannot be escalated"
                        : "Escalate incident"
                }
              >
                <Zap size={19} />
                <span>
                  {hasReachedMaxEscalation
                    ? "Maximum Level Reached"
                    : "Escalate Incident"}
                </span>
              </button>

              <button
                className="workflow-action resolve-action"
                onClick={() => {
                  setActionError("");
                  setShowResolveForm(!showResolveForm);
                  setShowReopenForm(false);
                }}
                disabled={actionLoading || !canResolve}
              >
                <CheckCircle2 size={19} />
                <span>Resolve Incident</span>
              </button>

              <button
                className="workflow-action reopen-action"
                onClick={() => {
                  setActionError("");
                  setShowReopenForm(!showReopenForm);
                  setShowResolveForm(false);
                }}
                disabled={actionLoading || !isResolved}
              >
                <RotateCcw size={19} />
                <span>Reopen Incident</span>
              </button>

              <button
                className="workflow-action close-action"
                onClick={handleClose}
                disabled={actionLoading || !isResolved}
              >
                <Lock size={19} />
                <span>Close Incident</span>
              </button>
            </div>

            {showResolveForm && (
              <form className="workflow-form" onSubmit={handleResolve}>
                <h3>Resolution Notes</h3>
                <p>Explain how this incident was resolved.</p>
                <textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Enter resolution details..."
                  rows={4}
                  required
                />
                <div className="workflow-form-actions">
                  <button
                    type="button"
                    className="details-secondary-btn"
                    onClick={() => setShowResolveForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="details-primary-btn"
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Processing..." : "Confirm Resolution"}
                  </button>
                </div>
              </form>
            )}

            {showReopenForm && (
              <form className="workflow-form" onSubmit={handleReopen}>
                <h3>Reopen Reason</h3>
                <p>Explain why this resolved incident needs further investigation.</p>
                <textarea
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  placeholder="Enter reopening reason..."
                  rows={4}
                  required
                />
                <div className="workflow-form-actions">
                  <button
                    type="button"
                    className="details-secondary-btn"
                    onClick={() => setShowReopenForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="details-primary-btn"
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Processing..." : "Confirm Reopen"}
                  </button>
                </div>
              </form>
            )}

            {actionLoading && (
              <p className="action-processing">
                <LoaderCircle size={16} className="loading-spinner" />
                Processing incident action...
              </p>
            )}

            {hasReachedMaxEscalation && (
              <p className="workflow-note">
                Maximum escalation level (3) reached. This incident is assigned to the Incident Management Team and cannot be escalated further.
              </p>
            )}

            {!hasReachedMaxEscalation &&
              !isResolved &&
              !isClosed &&
              displaySlaStatus !== "BREACHED" && (
                <p className="workflow-note">
                  Escalation becomes available after the incident SLA is breached.
                </p>
              )}

            {isClosed && (
              <p className="workflow-note">
                This incident is closed. Workflow actions are restricted.
              </p>
            )}
          </section>

          {(incident.resolutionNotes ||
            incident.reopenReason ||
            incident.resolvedAt ||
            incident.reopenedAt) && (
            <section className="details-panel">
              <div className="details-panel-heading">
                <div>
                  <span className="panel-eyebrow">HISTORY</span>
                  <h2>Resolution & Reopening</h2>
                </div>
                <CalendarDays size={21} />
              </div>

              {incident.resolutionNotes && (
                <div className="history-item">
                  <span>Resolution Notes</span>
                  <p>{incident.resolutionNotes}</p>
                </div>
              )}
              {incident.resolvedAt && (
                <div className="history-item">
                  <span>Resolved At</span>
                  <p>{formatDate(incident.resolvedAt)}</p>
                </div>
              )}
              {incident.reopenReason && (
                <div className="history-item">
                  <span>Reopen Reason</span>
                  <p>{incident.reopenReason}</p>
                </div>
              )}
              {incident.reopenedAt && (
                <div className="history-item">
                  <span>Reopened At</span>
                  <p>{formatDate(incident.reopenedAt)}</p>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="details-right-column">
          <section className="details-panel timeline-panel">
            <div className="details-panel-heading">
              <div>
                <span className="panel-eyebrow">AUDIT TRAIL</span>
                <h2>Activity Timeline</h2>
              </div>
              <Activity size={21} />
            </div>

            {activities.length > 0 ? (
              <div className="activity-timeline">
                {activities.map((activity) => (
                  <div className="timeline-item" key={activity.id}>
                    <div className="timeline-marker">
                      <Activity size={15} />
                    </div>
                    <div className="timeline-content">
                      <strong>
                        {(activity.action || "ACTIVITY").replaceAll("_", " ")}
                      </strong>
                      <p>{activity.details || "No additional details."}</p>
                      <time>{formatDate(activity.createdAt)}</time>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="timeline-empty">
                <Activity size={26} />
                <p>No activity records available.</p>
              </div>
            )}
          </section>

          <section className="details-panel sla-panel">
            <div className="details-panel-heading">
              <div>
                <span className="panel-eyebrow">SERVICE LEVEL</span>
                <h2>SLA Monitoring</h2>
              </div>
              <ShieldCheck size={21} />
            </div>

            <div className="sla-detail-row">
              <span>Current status</span>
              <strong className={`sla-${statusClass(displaySlaStatus)}`}>
                {displaySlaStatus}
              </strong>
            </div>

            <div className="sla-detail-row">
              <span>Deadline</span>
              <strong>{formatDate(incident.slaDeadline)}</strong>
            </div>

            <div className="sla-remaining-block">
              <Clock3 size={20} />
              <div>
                <span>Remaining time</span>
                <strong>{remainingTime || "Not available"}</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default IncidentDetails;
