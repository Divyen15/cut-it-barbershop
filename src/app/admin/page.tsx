"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  CheckCircle,
  XCircle,
  Shield,
  User,
} from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { LoadingSpinner } from "../../components/LoadingSpinner";

type Appointment = {
  id: string;
  customer_name: string;
  customer_email: string;
  service: string;
  service_price: string;
  appointment_date: string;
  appointment_time: string;
  status: "confirmed" | "completed" | "cancelled";
};

type Stats = {
  totalToday: number;
  totalThisWeek: number;
  totalAllTime: number;
  totalUpcoming: number;
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAuth, setIsAuth] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [dateFilter, setDateFilter] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("adminAuth");
    setIsAuth(stored === "true");
    setIsChecking(false);
  }, []);

  useEffect(() => {
    if (!isAuth) return;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const params = new URLSearchParams();
        if (dateFilter) params.set("date", dateFilter);
        if (statusFilter) params.set("status", statusFilter);
        if (search.trim()) params.set("q", search.trim());

        const res = await fetch(`/api/admin-appointments?${params.toString()}`);
        if (!res.ok) {
          throw new Error("Failed to fetch appointments.");
        }
        const data = (await res.json()) as {
          appointments: Appointment[];
          stats: Stats;
        };
        setAppointments(data.appointments);
        setStats(data.stats);
      } catch (error: unknown) {
        console.error(error);
        const message =
          error instanceof Error ? error.message : "Something went wrong.";
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [isAuth, dateFilter, statusFilter, search]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    try {
      setLoadingAuth(true);
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        toast.error("Incorrect password");
        return;
      }
      sessionStorage.setItem("adminAuth", "true");
      setIsAuth(true);
      setPassword("");
    } catch (error: unknown) {
      console.error(error);
      toast.error("Unable to sign in.");
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem("adminAuth");
    setIsAuth(false);
  };

  const updateStatus = async (id: string, status: "completed" | "cancelled") => {
    try {
      const res = await fetch("/api/admin-appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        throw new Error("Failed to update appointment.");
      }
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      toast.success(
        status === "completed"
          ? "Marked as completed."
          : "Appointment cancelled."
      );
    } catch (error: unknown) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message);
    }
  };

  if (isChecking) {
    return null;
  }

  if (!isAuth) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-4"
      >
        <div className="w-full max-w-sm rounded-xl border border-[#c9a84c]/60 bg-[#111111] p-6 shadow-[0_18px_45px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-[#c9a84c]" />
            <h1 className="font-[var(--font-bebas)] text-2xl tracking-[0.22em] text-[#c9a84c]">
              CUT IT — ADMIN
            </h1>
          </div>
          <p className="text-xs text-[#a0a0a0] mb-4">
            Barber access only. Enter the admin password to view today&apos;s
            schedule.
          </p>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#333333] bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[#c9a84c]"
              placeholder="Admin password"
            />
            <button
              type="submit"
              disabled={loadingAuth}
              className="btn btn-primary w-full text-xs uppercase tracking-[0.24em] justify-center disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loadingAuth ? "Checking..." : "Enter"}
            </button>
          </form>
        </div>
      </motion.div>
    );
  }

  const formatTime = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return format(d, "h:mm a");
  };

  const todayLabel = format(new Date(), "EEEE, MMMM d, yyyy");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#0a0a0a] text-white section-padding pt-24 pb-20"
    >
      <div className="section-max-width space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-[var(--font-bebas)] text-3xl tracking-[0.22em] text-[#c9a84c]">
              CUT IT — SCHEDULE
            </h1>
            <p className="text-xs text-[#a0a0a0]">{todayLabel}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="btn btn-outline text-xs uppercase tracking-[0.24em]"
          >
            Sign Out
          </button>
        </div>

        {/* Stats */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats ? (
            <>
              <StatCard label="Today" value={stats.totalToday} />
              <StatCard label="This Week" value={stats.totalThisWeek} />
              <StatCard label="All Time" value={stats.totalAllTime} />
              <StatCard label="Upcoming" value={stats.totalUpcoming} />
            </>
          ) : (
            <div className="col-span-4 text-xs text-[#a0a0a0]">
              Loading stats...
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#222222] bg-[#0c0c0c] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#a0a0a0]">Date</span>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-lg border border-[#333333] bg-black/40 px-2 py-1 text-xs text-white outline-none focus:border-[#c9a84c]"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#a0a0a0]">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#333333] bg-black/40 px-2 py-1 text-xs text-white outline-none focus:border-[#c9a84c]"
              >
                <option value="all">All</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#a0a0a0]">Search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or email"
              className="w-full sm:w-52 rounded-lg border border-[#333333] bg-black/40 px-2 py-1 text-xs text-white outline-none focus:border-[#c9a84c]"
            />
          </div>
        </div>

        {/* Appointments table / cards */}
        <div className="rounded-xl border border-[#222222] bg-[#0c0c0c] p-4 shadow-[0_18px_45px_rgba(0,0,0,0.9)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-10 text-xs text-[#a0a0a0] gap-2">
              <LoadingSpinner size="md" />
              <span>Loading appointments...</span>
            </div>
          ) : appointments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-xs text-[#a0a0a0]">
              <Calendar className="h-6 w-6 text-[#555555]" />
              <span>No appointments found.</span>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <table className="w-full text-xs">
                  <thead className="text-[#a0a0a0] border-b border-[#222222]">
                    <tr>
                      <th className="py-2 text-left font-normal">Time</th>
                      <th className="py-2 text-left font-normal">Customer</th>
                      <th className="py-2 text-left font-normal">Service</th>
                      <th className="py-2 text-left font-normal">Price</th>
                      <th className="py-2 text-left font-normal">Email</th>
                      <th className="py-2 text-left font-normal">Status</th>
                      <th className="py-2 text-right font-normal">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((a) => (
                      <tr key={a.id} className="border-b border-[#222222]">
                        <td className="py-2">{formatTime(a.appointment_time)}</td>
                        <td className="py-2">{a.customer_name}</td>
                        <td className="py-2">{a.service}</td>
                        <td className="py-2 text-[#c9a84c]">{a.service_price}</td>
                        <td className="py-2">{a.customer_email}</td>
                        <td className="py-2">
                          <StatusBadge status={a.status} />
                        </td>
                        <td className="py-2 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => updateStatus(a.id, "completed")}
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-emerald-500/60 text-emerald-400 hover:bg-emerald-500/10"
                              aria-label="Mark completed"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Are you sure you want to cancel this appointment?"
                                  )
                                ) {
                                  updateStatus(a.id, "cancelled");
                                }
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-red-500/60 text-red-400 hover:bg-red-500/10"
                              aria-label="Cancel appointment"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                <AnimatePresence>
                  {appointments.map((a) => (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="rounded-lg border border-[#222222] bg-black/40 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-[#c9a84c]" />
                          <span className="font-medium">{a.customer_name}</span>
                        </div>
                        <span className="text-[11px] text-[#a0a0a0]">
                          {formatTime(a.appointment_time)}
                        </span>
                      </div>
                      <div className="text-[#a0a0a0]">{a.service}</div>
                      <div className="text-[#c9a84c]">{a.service_price}</div>
                      <div className="text-[#a0a0a0]">{a.customer_email}</div>
                      <div className="flex items-center justify-between pt-1">
                        <StatusBadge status={a.status} />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => updateStatus(a.id, "completed")}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-emerald-500/60 text-emerald-400 hover:bg-emerald-500/10"
                            aria-label="Mark completed"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to cancel this appointment?"
                                )
                              ) {
                                updateStatus(a.id, "cancelled");
                              }
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-red-500/60 text-red-400 hover:bg-red-500/10"
                            aria-label="Cancel appointment"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-[#222222] bg-[#0c0c0c] p-3">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#a0a0a0] mb-1">
        {label}
      </p>
      <p className="text-2xl font-semibold text-[#c9a84c]">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: Appointment["status"] }) {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em]";
  if (status === "completed") {
    return (
      <span className={`${base} bg-emerald-500/10 text-emerald-400`}>
        Completed
      </span>
    );
  }
  if (status === "cancelled") {
    return (
      <span className={`${base} bg-red-500/10 text-red-400`}>Cancelled</span>
    );
  }
  return (
    <span className={`${base} bg-[#c9a84c]/10 text-[#c9a84c]`}>Confirmed</span>
  );
}

