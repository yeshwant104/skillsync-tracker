import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Briefcase,
  MessageSquare,
  CheckCircle,
  XCircle,
  TrendingUp,
  Bell,
  Plus,
  ExternalLink,
  Calendar,
} from "lucide-react";
import { getJobStats, createJob } from "../server/jobs.functions.js";
import { Modal } from "../components/Modal.js";
import { JobForm } from "../components/JobForm.js";
import { StatusBadge } from "../components/StatusBadge.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export const Route = createFileRoute("/")({
  loader: async () => getJobStats(),
  component: Dashboard,
});

function Dashboard() {
  const stats = Route.useLoaderData();
  const navigate = Route.useNavigate();
  const [mounted, setMounted] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleAdd = async (data: Parameters<typeof createJob>[0]["data"]) => {
    setSaving(true);
    try {
      await createJob({ data });
      setShowAdd(false);
      navigate({ to: "/" });
    } finally {
      setSaving(false);
    }
  };

  const { total, byStatus, upcoming, responseRate } = stats;

  const statCards = [
    { label: "Total Applied", value: total, icon: Briefcase, color: "bg-indigo-500", textColor: "text-indigo-600" },
    { label: "In Interview", value: byStatus.Interview, icon: MessageSquare, color: "bg-amber-500", textColor: "text-amber-600" },
    { label: "Offers", value: byStatus.Offer, icon: CheckCircle, color: "bg-emerald-500", textColor: "text-emerald-600" },
    { label: "Rejected", value: byStatus.Rejected, icon: XCircle, color: "bg-red-400", textColor: "text-red-600" },
    { label: "Response Rate", value: `${responseRate}%`, icon: TrendingUp, color: "bg-violet-500", textColor: "text-violet-600" },
  ];

  const doughnutData = {
    labels: ["Applied", "Interview", "Offer", "Rejected"],
    datasets: [
      {
        data: [byStatus.Applied, byStatus.Interview, byStatus.Offer, byStatus.Rejected],
        backgroundColor: [
          "rgba(99, 102, 241, 0.8)",
          "rgba(245, 158, 11, 0.8)",
          "rgba(16, 185, 129, 0.8)",
          "rgba(239, 68, 68, 0.8)",
        ],
        borderWidth: 0,
      },
    ],
  };

  const barData = {
    labels: ["Applied", "Interview", "Offer", "Rejected"],
    datasets: [
      {
        label: "Applications",
        data: [byStatus.Applied, byStatus.Interview, byStatus.Offer, byStatus.Rejected],
        backgroundColor: [
          "rgba(99, 102, 241, 0.8)",
          "rgba(245, 158, 11, 0.8)",
          "rgba(16, 185, 129, 0.8)",
          "rgba(239, 68, 68, 0.8)",
        ],
        borderRadius: 8,
      },
    ],
  };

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
            <span className="text-indigo-600 border-b-2 border-indigo-600 pb-0.5">Dashboard</span>
            <Link to="/jobs" className="text-gray-500 hover:text-gray-900 transition-colors">
              My Applications
            </Link>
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
        {/* Welcome Banner */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Your Job Hunt Dashboard</h1>
          <p className="text-gray-500 mt-1 text-sm">Track applications, monitor progress, and stay on top of follow-ups.</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {statCards.map((card) => (
            <div key={card.label} className="bg-white rounded-xl shadow-sm p-5 flex flex-col gap-2">
              <div className={`w-9 h-9 ${card.color} rounded-lg flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <div className={`text-2xl font-bold ${card.textColor}`}>{card.value}</div>
              <div className="text-xs text-gray-500 font-medium">{card.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Charts */}
          {mounted && total > 0 && (
            <>
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Application Breakdown</h2>
                <div className="max-w-[220px] mx-auto">
                  <Doughnut
                    data={doughnutData}
                    options={{
                      responsive: true,
                      cutout: "65%",
                      plugins: { legend: { position: "bottom", labels: { boxWidth: 12, padding: 12 } } },
                    }}
                  />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Stage Overview</h2>
                <Bar
                  data={barData}
                  options={{
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                  }}
                />
              </div>
            </>
          )}

          {mounted && total === 0 && (
            <div className="lg:col-span-3 bg-white rounded-xl shadow-sm p-12 text-center">
              <Briefcase className="w-12 h-12 text-indigo-200 mx-auto mb-4" />
              <p className="text-gray-500 text-sm">No applications yet. Add your first job application to get started!</p>
              <button
                onClick={() => setShowAdd(true)}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Add Application
              </button>
            </div>
          )}
        </div>

        {/* Upcoming Follow-ups */}
        {upcoming.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-gray-900">Upcoming Follow-ups</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {upcoming.map((job) => {
                const isToday = job.followUpDate === today;
                const isPast = job.followUpDate! < today;
                return (
                  <div key={job.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isPast ? "bg-red-500" : isToday ? "bg-amber-500" : "bg-emerald-500"}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{job.company}</p>
                        <p className="text-xs text-gray-500 truncate">{job.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <StatusBadge status={job.status} />
                      <div className={`flex items-center gap-1 text-xs font-medium ${isPast ? "text-red-600" : isToday ? "text-amber-600" : "text-gray-500"}`}>
                        <Calendar className="w-3.5 h-3.5" />
                        {isToday ? "Today" : isPast ? "Overdue" : job.followUpDate}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-50">
              <Link to="/jobs" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
                View all applications <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </main>

      {showAdd && (
        <Modal title="Add Job Application" onClose={() => setShowAdd(false)}>
          <JobForm
            onSubmit={handleAdd}
            onCancel={() => setShowAdd(false)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}
