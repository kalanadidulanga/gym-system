import { AttendanceTable } from "@/components/attendance/attendance-table";
import { SyncJobTable } from "@/components/attendance/sync-job-table";
import { ExpiringMembersCard } from "@/components/members/expiring-members-card";
import { getDeviceHealthOverview } from "@/lib/services/device-service";
import { getExpiryOverview } from "@/lib/services/membership-expiry-service";
import { getSyncJobDashboard } from "@/lib/services/sync-job-service";
import { getAuditOverview } from "@/lib/services/access-audit-service";
import { getAttendanceOverview } from "@/lib/services/attendance-session-service";
import { Activity, Users, ShieldAlert, Wifi } from "lucide-react";

export default async function DashboardPage() {
  const [attendanceOverview, auditOverview, expiryOverview, syncJobOverview, deviceHealth] = await Promise.all([
    getAttendanceOverview(),
    getAuditOverview(),
    getExpiryOverview(),
    getSyncJobDashboard(),
    getDeviceHealthOverview(),
  ]);

  const stats = [
    {
      label: "Visits Today",
      value: attendanceOverview.todayCount,
      icon: Activity,
      accent: true,
    },
    {
      label: "Open Sessions",
      value: attendanceOverview.openSessionsCount,
      icon: Users,
      accent: false,
    },
    {
      label: "Denied Events",
      value: auditOverview.deniedCount,
      icon: ShieldAlert,
      accent: false,
    },
    {
      label: "Offline Devices",
      value: deviceHealth.offlineCount,
      icon: Wifi,
      accent: false,
    },
  ];

  return (
    <section className="space-y-6">
      {/* Title Section exactly like Donezo */}
      <div className="flex items-end justify-between pb-2">
        <div>
          <h1 className="text-[32px] font-medium tracking-tight text-gray-900">Dashboard</h1>
          <p className="mt-1 text-[14px] text-gray-400 font-medium">Plan, prioritize, and accomplish your tasks with ease.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex h-11 items-center gap-2 rounded-full bg-primary-800 px-5 text-sm font-medium text-white shadow-[0_4px_14px_-2px_rgba(29,94,61,0.4)] transition hover:bg-primary-900">
            <span className="text-lg leading-none">+</span> Add Project
          </button>
          <button className="flex h-11 items-center justify-center rounded-full border-[1.5px] border-gray-900 bg-transparent px-5 text-sm font-semibold text-gray-900 transition hover:bg-gray-100">
            Import Data
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, i) => {
          // Donezo screenshot: first card is dark green, others are white
          const isFirst = i === 0;
          return (
            <div
              key={stat.label}
              className={`relative flex flex-col justify-between overflow-hidden rounded-xl p-5 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] ${
                isFirst
                  ? "bg-primary-800 text-white"
                  : "bg-white text-gray-900"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div
                    className={`text-[15px] font-medium ${
                      isFirst ? "text-white/90" : "text-gray-900"
                    }`}
                  >
                    {stat.label}
                  </div>
                  <div className="mt-2 text-[40px] font-medium leading-none tracking-tight">
                    {stat.value}
                  </div>
                </div>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                    isFirst
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-gray-200 bg-white text-gray-600"
                  }`}
                >
                  {/* Small top-right arrow like Donezo */}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17l9.2-9.2M17 17V7H7"/></svg>
                </div>
              </div>
              
              <div className={`mt-6 flex items-center gap-1.5 text-[11px] font-medium ${isFirst ? 'text-primary-200' : 'text-gray-400'}`}>
                 <div className={`flex h-4 w-7 items-center justify-center rounded border ${isFirst ? 'border-primary-400/30 bg-primary-400/20' : 'border-gray-200 bg-gray-50'}`}>
                   <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V6M5 12l7-7 7 7"/></svg>
                 </div>
                 Increased from last month
              </div>
            </div>
          );
        })}
      </div>

      {/* Expiring + Device Health */}
      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <ExpiringMembersCard
          members={expiryOverview.expiringSubscriptions.map((subscription) => ({
            subscriptionId: subscription.id,
            memberName: subscription.member.name,
            packageName: subscription.package.name,
            endDate: subscription.endDate.toLocaleDateString(),
          }))}
        />

        <section className="rounded-xl bg-white p-6 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[17px] font-medium text-gray-900">Device Health</h2>
            <span className="flex h-7 items-center justify-center rounded-full border border-gray-200 px-3 text-[11px] font-semibold text-gray-600">
              <span className="mr-1 leading-none">+</span> New
            </span>
          </div>

          <div className="space-y-4">
            {deviceHealth.devices.length === 0 ? (
              <p className="text-sm text-gray-400">No devices configured yet.</p>
            ) : (
              deviceHealth.devices.map((device) => (
                <div key={device.id} className="flex items-center gap-4">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${device.status === 'active' ? 'bg-primary-50 text-primary-600' : 'bg-red-50 text-red-500'}`}>
                    <Activity size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium text-gray-900">{device.name}</div>
                    <div className="truncate text-[11px] font-medium text-gray-400 mt-0.5">Last sync: {device.lastSyncAt ? device.lastSyncAt.toLocaleDateString() : "—"}</div>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      device.status === "active"
                        ? "bg-primary-50 text-primary-800"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {device.status.toUpperCase()}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Attendance + Audit */}
      <AttendanceTable
        sessions={attendanceOverview.recentSessions.map((session) => ({
          id: session.id,
          memberLabel: session.member.name,
          deviceLabel: session.device.name,
          checkInAt: session.checkInAt.toLocaleString(),
          checkOutAt: session.checkOutAt ? session.checkOutAt.toLocaleString() : null,
          status: session.status,
        }))}
        auditRows={auditOverview.recentAuditEvents.map((event) => ({
          id: event.id,
          deviceLabel: event.device.name,
          eventTimestamp: event.eventTimestamp.toLocaleString(),
          eventType: event.eventType,
          memberLabel: event.biometricMapping?.member.name ?? "Unmatched device",
          auditReason: event.auditReason ?? "review_required",
        }))}
      />

      {/* Sync failures */}
      <SyncJobTable
        jobs={syncJobOverview.failedJobs.map((job) => ({
          id: job.id,
          deviceName: job.device.name,
          jobType: job.jobType,
          status: job.status,
          createdAt: job.createdAt.toLocaleString(),
          errorMessage: job.errorMessage,
        }))}
      />
    </section>
  );
}