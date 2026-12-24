
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Users,
  UserRound,
  UserCheck,
  UserX,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Mail,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  BriefcaseBusiness,
  CalendarDays,
} from "lucide-react";

import api from "../services/api";
import "./TeamMembers.css";

const emptyForm = {
  name: "",
  email: "",
  role: "",
  status: "ACTIVE",
};

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    fallback
  );
}

function TeamMembers() {
  const { teamId } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [teamResponse, membersResponse] = await Promise.all([
        api.get(`/teams/${teamId}`),
        api.get(`/team-members/team/${teamId}`),
      ]);

      setTeam(teamResponse.data);
      setMembers(membersResponse.data || []);
    } catch (err) {
      console.error("Team members loading error:", err);
      setError(
        getErrorMessage(
          err,
          "Unable to load team information and members."
        )
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeMembers = members.filter(
    (member) => member.status === "ACTIVE"
  ).length;

  const inactiveMembers = members.length - activeMembers;

  const filteredMembers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        member.name?.toLowerCase().includes(searchText) ||
        member.email?.toLowerCase().includes(searchText) ||
        member.role?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        member.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const openCreateForm = () => {
    setEditingMember(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (member) => {
    setEditingMember(member);
    setForm({
      name: member.name || "",
      email: member.email || "",
      role: member.role || "",
      status: member.status || "ACTIVE",
    });
    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingMember(null);
    setForm(emptyForm);
    setFormError("");
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setMessage("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role.trim(),
      status: form.status,
    };

    if (!payload.name || !payload.email || !payload.role) {
      setFormError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      if (editingMember) {
        await api.put(
          `/team-members/${editingMember.id}`,
          payload
        );
        setMessage("Team member updated successfully.");
      } else {
        await api.post(
          `/team-members/team/${teamId}`,
          payload
        );
        setMessage("Team member added successfully.");
      }

      closeForm();
      await fetchData(true);
    } catch (err) {
      console.error("Team member save error:", err);
      setFormError(
        getErrorMessage(
          err,
          "Unable to save member. Check the details and try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Remove ${member.name} from ${team?.name || "this team"}?`
    );

    if (!confirmed) return;

    setDeletingId(member.id);
    setMessage("");

    try {
      await api.delete(`/team-members/${member.id}`);
      setMessage(`${member.name} was removed successfully.`);
      await fetchData(true);
    } catch (err) {
      console.error("Member removal error:", err);
      setError(
        getErrorMessage(err, "Unable to remove this team member.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="tm-page">
      <button
        className="tm-back-button"
        onClick={() => navigate("/teams")}
      >
        <ArrowLeft size={17} />
        Back to Team Directory
      </button>

      <section className="tm-heading">
        <div>
          <div className="tm-eyebrow">
            <span />
            ORGANIZATION / TEAM MANAGEMENT
          </div>

          <h1>{loading ? "Loading team..." : team?.name || "Team Members"}</h1>

          <p>
            Manage team members, responsibilities and operational access.
          </p>
        </div>

        <div className="tm-heading-actions">
          <button
            className="tm-secondary-button"
            onClick={() => fetchData(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "tm-spin" : ""}
            />
            Refresh
          </button>

          <button
            className="tm-primary-button"
            onClick={openCreateForm}
            disabled={loading || !team}
          >
            <Plus size={17} />
            Add Member
          </button>
        </div>
      </section>

      {team && (
        <section className="tm-team-banner">
          <div className="tm-team-banner-icon">
            <Users size={23} />
          </div>

          <div className="tm-team-banner-info">
            <span>{team.category || "OPERATIONAL TEAM"}</span>
            <h2>{team.name}</h2>
            <p>{team.description || "No team description available."}</p>
          </div>

          <span
            className={`tm-status ${
              team.status === "ACTIVE" ? "active" : "inactive"
            }`}
          >
            <span />
            {team.status || "UNKNOWN"}
          </span>
        </section>
      )}

      {message && (
        <div className="tm-success-message">
          <CheckCircle2 size={17} />
          {message}
          <button
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className="tm-stats-grid">
        <article className="tm-stat-card">
          <div className="tm-stat-top">
            <span>Total Members</span>
            <div className="tm-stat-icon violet">
              <Users size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : members.length}</strong>
          <small>Registered team members</small>
        </article>

        <article className="tm-stat-card">
          <div className="tm-stat-top">
            <span>Active Members</span>
            <div className="tm-stat-icon green">
              <UserCheck size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : activeMembers}</strong>
          <small>Currently active members</small>
        </article>

        <article className="tm-stat-card">
          <div className="tm-stat-top">
            <span>Inactive Members</span>
            <div className="tm-stat-icon amber">
              <UserX size={19} />
            </div>
          </div>
          <strong>{loading ? "—" : inactiveMembers}</strong>
          <small>Inactive team accounts</small>
        </article>

        <article className="tm-stat-card">
          <div className="tm-stat-top">
            <span>Team Status</span>
            <div className="tm-stat-icon cyan">
              <ShieldCheck size={19} />
            </div>
          </div>
          <strong className="tm-stat-status">
            {loading ? "—" : team?.status || "UNKNOWN"}
          </strong>
          <small>Operational team status</small>
        </article>
      </section>

      {error && (
        <div className="tm-error-state">
          <AlertCircle size={20} />
          <div>
            <strong>Unable to load team members</strong>
            <p>{error}</p>
          </div>
          <button onClick={() => fetchData(true)}>Retry</button>
        </div>
      )}

      <section className="tm-members-panel">
        <div className="tm-panel-heading">
          <div>
            <h2>Team Members</h2>
            <p>View and manage people assigned to this team.</p>
          </div>

          <span className="tm-result-count">
            {filteredMembers.length} members
          </span>
        </div>

        <div className="tm-toolbar">
          <div className="tm-search-box">
            <Search size={17} />
            <input
  id="memberSearch"
  name="memberSearch"
  type="text"
  placeholder="Search by name, email or role..."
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
  className="tm-filter-select"
  id="memberStatus"
  name="memberStatus"
  value={statusFilter}
  onChange={(event) => setStatusFilter(event.target.value)}
>
  <option value="ALL">All statuses</option>
  <option value="ACTIVE">Active</option>
  <option value="INACTIVE">Inactive</option>
</select>
        </div>

        {loading ? (
          <div className="tm-loading-state">
            <div className="tm-loader" />
            <span>Loading team members...</span>
          </div>
        ) : !error && filteredMembers.length === 0 ? (
          <div className="tm-empty-state">
            <div>
              <Users size={30} />
            </div>
            <h3>{members.length === 0 ? "No members yet" : "No matching members"}</h3>
            <p>
              {members.length === 0
                ? "Add your first member to this operational team."
                : "Try changing your search or status filter."}
            </p>
            {members.length === 0 && (
              <button className="tm-primary-button" onClick={openCreateForm}>
                <Plus size={16} />
                Add First Member
              </button>
            )}
          </div>
        ) : !error ? (
          <div className="tm-table-wrap">
            <table className="tm-table">
              <thead>
                <tr>
                  <th>MEMBER</th>
                  <th>ROLE</th>
                  <th>JOINED</th>
                  <th>STATUS</th>
                  <th className="tm-actions-heading">ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="tm-member-identity">
                        <div className="tm-avatar">
                          {(member.name || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{member.name}</strong>
                          <span>
                            <Mail size={13} />
                            {member.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="tm-role">
                        <BriefcaseBusiness size={14} />
                        {member.role}
                      </span>
                    </td>

                    <td>
                      <span className="tm-date">
                        <CalendarDays size={14} />
                        {member.joinedAt
                          ? new Date(member.joinedAt).toLocaleDateString()
                          : "—"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`tm-status ${
                          member.status === "ACTIVE" ? "active" : "inactive"
                        }`}
                      >
                        <span />
                        {member.status || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <div className="tm-row-actions">
                        <button
                          className="tm-icon-button edit"
                          onClick={() => openEditForm(member)}
                          title="Edit member"
                          aria-label={`Edit ${member.name}`}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="tm-icon-button delete"
                          onClick={() => handleDelete(member)}
                          disabled={deletingId === member.id}
                          title="Remove member"
                          aria-label={`Remove ${member.name}`}
                        >
                          {deletingId === member.id ? (
                            <RefreshCw size={16} className="tm-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {showForm && (
        <div
          className="tm-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              closeForm();
            }
          }}
        >
          <section
            className="tm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tm-modal-title"
          >
            <div className="tm-modal-heading">
              <div>
                <span>TEAM MEMBER MANAGEMENT</span>
                <h2 id="tm-modal-title">
                  {editingMember ? "Edit team member" : "Add team member"}
                </h2>
                <p>
                  {editingMember
                    ? "Update member information and account status."
                    : `Add a member to ${team?.name || "this team"}.`}
                </p>
              </div>

              <button
                className="tm-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Email address
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={(event) => updateForm("email", event.target.value)}
                  required
                />
              </label>

              <label>
                Role / Designation
                <input
                  type="text"
                  placeholder="e.g. Database Administrator"
                  value={form.role}
                  onChange={(event) => updateForm("role", event.target.value)}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Account status
                <select
                  value={form.status}
                  onChange={(event) => updateForm("status", event.target.value)}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </label>

              {formError && (
                <div className="tm-form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="tm-modal-actions">
                <button
                  type="button"
                  className="tm-secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="tm-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingMember
                      ? "Save Changes"
                      : "Add Member"}
                  {!saving && <CheckCircle2 size={16} />}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default TeamMembers;
