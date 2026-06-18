import { useState } from "react";
import type { JobApplication } from "../../db/schema.js";

const STATUS_OPTIONS = ["Applied", "Interview", "Offer", "Rejected"] as const;
type Status = (typeof STATUS_OPTIONS)[number];

interface JobFormProps {
  initial?: Partial<JobApplication>;
  onSubmit: (data: {
    company: string;
    role: string;
    appliedDate: string;
    status: Status;
    notes: string;
    followUpDate: string | null;
    jobUrl: string;
    location: string;
  }) => void;
  onCancel: () => void;
  loading?: boolean;
}

export function JobForm({ initial, onSubmit, onCancel, loading }: JobFormProps) {
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    company: initial?.company ?? "",
    role: initial?.role ?? "",
    appliedDate: initial?.appliedDate ?? today,
    status: (initial?.status ?? "Applied") as Status,
    notes: initial?.notes ?? "",
    followUpDate: initial?.followUpDate ?? "",
    jobUrl: initial?.jobUrl ?? "",
    location: initial?.location ?? "",
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      followUpDate: form.followUpDate || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
          <input
            required
            value={form.company}
            onChange={set("company")}
            placeholder="e.g. Google"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
          <input
            required
            value={form.role}
            onChange={set("role")}
            placeholder="e.g. Software Engineer"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Applied Date *</label>
          <input
            required
            type="date"
            value={form.appliedDate}
            onChange={set("appliedDate")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
          <select
            value={form.status}
            onChange={set("status")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            value={form.location}
            onChange={set("location")}
            placeholder="e.g. Remote, Bangalore"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Reminder</label>
          <input
            type="date"
            value={form.followUpDate}
            onChange={set("followUpDate")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Job URL</label>
          <input
            type="url"
            value={form.jobUrl}
            onChange={set("jobUrl")}
            placeholder="https://..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={set("notes")}
            placeholder="Recruiter contact, interview rounds, salary info..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          {loading ? "Saving..." : initial?.id ? "Update Application" : "Add Application"}
        </button>
      </div>
    </form>
  );
}
