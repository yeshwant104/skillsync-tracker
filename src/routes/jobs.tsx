import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Briefcase, Plus, Search, Trash2, Pencil, ExternalLink, Calendar, MapPin } from "lucide-react";
import { getJobs, createJob, updateJob, deleteJob } from "../server/jobs.functions.js";
import { Modal } from "../components/Modal.js";
import { JobForm } from "../components/JobForm.js";
import { StatusBadge, StatusPipeline } from "../components/StatusBadge.js";
import type { JobApplication } from "../../db/schema.js";

export const Route = createFileRoute("/jobs")({
  loader: async () => getJobs(),
  component: JobsPage,
});

const STATUS_FILTERS = ["All", "Applied", "Interview", "Offer", "Rejected"] as const;

function JobsPage() {
  const initialJobs = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    const updated = await getJobs();
    setJobs(updated);
  };

  const handleAdd = async (data: Parameters<typeof createJob>[0]["data"]) => {
    setSaving(true);
    try {
      await createJob({ data });
      await refresh();
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (data: Parameters<typeof createJob>[0]["data"]) => {
    if (!editing) return;
    setSaving(true);
    try {
      await updateJob({ data: { id: editing.id, ...data } });
      await refresh();
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await deleteJob({ data: { id } });
      setJobs((prev) => prev.filter((j) => j.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const filtered = jobs.filter((j) => {
    const matchSearch =
      !search ||
      j.company.toLowerCase().includes(search.toLowerCase()) ||
      j.role.toLowerCase().includes(search.toLowerCase()) ||
      (j.location ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || j.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">SkillSync</span>
          </div>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="text-gray-500 hover:text-gray-900 transition-colors">Dashboard</Link>
            <span className="text-indigo-600 border-b-2 border-indigo-600 pb-0.5">My Applications</span>
          </nav>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Application</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-500 mt-1 text-sm">{jobs.length} total application{jobs.length !== 1 ? "s" : ""}</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, or location..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:border-indigo-300"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table / Cards */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Briefcase className="w-12 h-12 text-indigo-200 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">
              {jobs.length === 0
                ? "No applications yet. Start tracking your job hunt!"
                : "No applications match your filter."}
            </p>
            {jobs.length === 0 && (
              <button
                onClick={() => setShowAdd(true)}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Add First Application
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((job) => {
              const followUpPast = job.followUpDate && job.followUpDate < today;
              const followUpToday = job.followUpDate === today;
              return (
                <div
                  key={job.id}
                  className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <h3 className="text-base font-semibold text-gray-900">{job.company}</h3>
                        <StatusBadge status={job.status} />
                        {(followUpPast || followUpToday) && (
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${followUpPast ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"}`}>
                            {followUpPast ? "Follow-up overdue" : "Follow up today"}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 font-medium">{job.role}</p>
                      <div className="flex items-center gap-4 mt-2 flex-wrap">
                        {job.location && (
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <MapPin className="w-3 h-3" /> {job.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" /> Applied {job.appliedDate}
                        </span>
                        {job.followUpDate && (
                          <span className={`flex items-center gap-1 text-xs ${followUpPast ? "text-red-500" : followUpToday ? "text-amber-500" : "text-gray-400"}`}>
                            <Calendar className="w-3 h-3" /> Follow-up {job.followUpDate}
                          </span>
                        )}
                      </div>
                      {job.notes && (
                        <p className="text-xs text-gray-400 mt-2 line-clamp-1">{job.notes}</p>
                      )}
                      <div className="mt-3">
                        <StatusPipeline current={job.status} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {job.jobUrl && (
                        <a
                          href={job.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="View job posting"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => setEditing(job)}
                        className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(job.id)}
                        disabled={deleting === job.id}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {showAdd && (
        <Modal title="Add Job Application" onClose={() => setShowAdd(false)}>
          <JobForm onSubmit={handleAdd} onCancel={() => setShowAdd(false)} loading={saving} />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit Job Application" onClose={() => setEditing(null)}>
          <JobForm
            initial={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}
