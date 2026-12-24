
import { useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  ClipboardPlus,
  FileText,
  Layers3,
  ShieldCheck,
  Send,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import "./CreateIncident.css";

const initialForm = {
  title: "",
  description: "",
  category: "APPLICATION",
  impact: "MEDIUM",
  urgency: "MEDIUM",
};

const categories = [
  { value: "DATABASE", label: "Database" },
  { value: "NETWORK", label: "Network" },
  { value: "SECURITY", label: "Security" },
  { value: "PAYMENT", label: "Payment" },
  { value: "APPLICATION", label: "Application" },
  { value: "GENERAL", label: "General Support" },
];

const teams = {
  DATABASE: "Database Team",
  NETWORK: "Network Operations",
  SECURITY: "Security Team",
  PAYMENT: "Payment Engineering",
  APPLICATION: "Application Support",
  GENERAL: "General Support",
};

function CreateIncident() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdIncident, setCreatedIncident] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setCreatedIncident(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setCreatedIncident(null);

    if (!form.title.trim()) {
      setError("Please enter an incident title.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter an incident description.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        impact: form.impact,
        urgency: form.urgency,
      };

      const response = await api.post("/incidents", payload);

      setCreatedIncident(response.data);
      setForm(initialForm);
    } catch (err) {
      console.error("Incident creation error:", err);

      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.detail;

      setError(
        serverMessage ||
        "Unable to create the incident. Please check the backend and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-incident-page">
      <header className="create-page-header">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/incidents")}
        >
          <ArrowLeft size={17} />
          Back to Incidents
        </button>

        <div className="create-heading">
          <div className="create-heading-icon">
            <ClipboardPlus size={25} />
          </div>

          <div>
            <p className="eyebrow">WORKSPACE / INCIDENTS / NEW</p>
            <h1>Create Incident</h1>
            <p className="dashboard-subtitle">
              Report an operational issue and let NEXORA handle the workflow.
            </p>
          </div>
        </div>
      </header>

      {createdIncident && (
        <div className="creation-success">
          <CheckCircle2 size={21} />

          <div>
            <strong>Incident created successfully!</strong>
            <p>
              Incident #{createdIncident.id} has been registered.
              Priority: {createdIncident.priority}.
              Assigned team: {createdIncident.assignedTeam || "Pending"}.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/incidents")}
          >
            View Incidents
          </button>
        </div>
      )}

      {error && (
        <div className="creation-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      <form className="incident-creation-layout" onSubmit={handleSubmit}>
        <div className="creation-main-column">
          <section className="creation-card">
            <div className="creation-section-heading">
              <div className="section-icon">
                <FileText size={19} />
              </div>

              <div>
                <h2>Incident Information</h2>
                <p>Describe the issue that needs attention.</p>
              </div>
            </div>

            <div className="creation-field">
              <label htmlFor="title">Incident Title <span>*</span></label>

              <input
                id="title"
                name="title"
                type="text"
                placeholder="e.g. Payment gateway unavailable"
                value={form.title}
                onChange={handleChange}
                maxLength={150}
                required
              />

              <small>Maximum 150 characters.</small>
            </div>

            <div className="creation-field">
              <label htmlFor="description">Description <span>*</span></label>

              <textarea
                id="description"
                name="description"
                placeholder="Explain what happened, which service is affected and any relevant details..."
                value={form.description}
                onChange={handleChange}
                rows={6}
                required
              />

              <small>Provide enough information for the assigned team to investigate.</small>
            </div>
          </section>

          <section className="creation-card">
            <div className="creation-section-heading">
              <div className="section-icon">
                <Layers3 size={19} />
              </div>

              <div>
                <h2>Classification</h2>
                <p>Choose the category that best describes the issue.</p>
              </div>
            </div>

            <div className="creation-field">
              <label htmlFor="category">Incident Category <span>*</span></label>

              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="automatic-assignment">
              <div className="assignment-icon">
                <ShieldCheck size={20} />
              </div>

              <div>
                <strong>Automatic Team Assignment</strong>
                <p>
                  Expected team: <span>{teams[form.category]}</span>
                </p>
                <small>
                  Final assignment is determined by the backend.
                </small>
              </div>
            </div>
          </section>

          <section className="creation-card">
            <div className="creation-section-heading">
              <div className="section-icon">
                <AlertCircle size={19} />
              </div>

              <div>
                <h2>Impact Assessment</h2>
                <p>Assess the business impact and urgency of this issue.</p>
              </div>
            </div>

            <div className="assessment-grid">
              <div className="creation-field">
                <label htmlFor="impact">Impact <span>*</span></label>

                <select
                  id="impact"
                  name="impact"
                  value={form.impact}
                  onChange={handleChange}
                  required
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>

                <small>How significantly is the service affected?</small>
              </div>

              <div className="creation-field">
                <label htmlFor="urgency">Urgency <span>*</span></label>

                <select
                  id="urgency"
                  name="urgency"
                  value={form.urgency}
                  onChange={handleChange}
                  required
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>

                <small>How quickly does this need attention?</small>
              </div>
            </div>

            <div className="backend-notice">
              <ShieldCheck size={18} />
              <p>
                NEXORA automatically calculates priority, assigns the team
                and establishes the SLA deadline after submission.
              </p>
            </div>
          </section>

          <div className="creation-actions">
            <button
              type="button"
              className="cancel-creation-button"
              onClick={() => navigate("/incidents")}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-incident-button"
              disabled={loading}
            >
              {loading ? (
                "Creating Incident..."
              ) : (
                <>
                  <Send size={17} />
                  Create Incident
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="creation-side-column">
          <div className="creation-card workflow-card">
            <div className="workflow-heading">
              <ShieldCheck size={20} />
              <h2>What happens next?</h2>
            </div>

            <div className="workflow-step">
              <span>01</span>
              <div>
                <strong>Priority Calculation</strong>
                <p>Impact and urgency determine priority.</p>
              </div>
            </div>

            <div className="workflow-step">
              <span>02</span>
              <div>
                <strong>Team Assignment</strong>
                <p>The category determines the responsible team.</p>
              </div>
            </div>

            <div className="workflow-step">
              <span>03</span>
              <div>
                <strong>SLA Initialization</strong>
                <p>An SLA deadline is calculated automatically.</p>
              </div>
            </div>

            <div className="workflow-step">
              <span>04</span>
              <div>
                <strong>Activity Recording</strong>
                <p>The creation event is added to incident history.</p>
              </div>
            </div>
          </div>

          <div className="creation-card information-card">
            <h3>Before submitting</h3>
            <p>
              Ensure the incident title and description clearly explain
              the operational issue. Accurate impact and urgency values
              help NEXORA determine the appropriate priority.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default CreateIncident;
