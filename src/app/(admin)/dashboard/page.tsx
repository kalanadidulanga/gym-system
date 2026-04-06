import { AttendanceTable } from "@/components/attendance/attendance-table";
import { SyncJobTable } from "@/components/attendance/sync-job-table";
import { ExpiringMembersCard } from "@/components/members/expiring-members-card";
import { getDeviceHealthOverview } from "@/lib/services/device-service";
import { getExpiryOverview } from "@/lib/services/membership-expiry-service";
import { getSyncJobDashboard } from "@/lib/services/sync-job-service";
import { getAuditOverview } from "@/lib/services/access-audit-service";
import { getAttendanceOverview } from "@/lib/services/attendance-session-service";

export default async function DashboardPage() {
  const [attendanceOverview, auditOverview, expiryOverview, syncJobOverview, deviceHealth] = await Promise.all([
    getAttendanceOverview(),
    getAuditOverview(),
    getExpiryOverview(),
    getSyncJobDashboard(),
    getDeviceHealthOverview(),
  ]);

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-gray-950">Gym Dashboard</h1>
        <p className="max-w-3xl text-sm leading-6 text-gray-600">
          Live attendance and audit visibility for the fingerprint access flow.
          Granted events open and close sessions, while denied and unmatched
          scans remain visible for staff review.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Visits Today</div>
          <div className="mt-2 text-3xl font-semibold text-gray-950">
            {attendanceOverview.todayCount}
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Open Sessions</div>
          <div className="mt-2 text-3xl font-semibold text-gray-950">
            {attendanceOverview.openSessionsCount}
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Denied Events</div>
          <div className="mt-2 text-3xl font-semibold text-gray-950">
            {auditOverview.deniedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="text-sm text-gray-500">Offline Devices</div>
          <div className="mt-2 text-3xl font-semibold text-gray-950">
            {deviceHealth.offlineCount}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
        <ExpiringMembersCard
          members={expiryOverview.expiringSubscriptions.map((subscription) => ({
            subscriptionId: subscription.id,
            memberName: subscription.member.name,
            packageName: subscription.package.name,
            endDate: subscription.endDate.toLocaleDateString(),
          }))}
        />

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-950">Device Health</h2>
              <p className="text-sm text-gray-500">Current sync and event heartbeat across enrolled devices.</p>
            </div>
            <span className="text-sm text-gray-500">{deviceHealth.devices.length} devices</span>
          </div>

          <div className="space-y-3">
            {deviceHealth.devices.length === 0 ? (
              <p className="text-sm text-gray-500">No devices configured yet.</p>
            ) : (
              deviceHealth.devices.map((device) => (
                <div key={device.id} className="rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium text-gray-950">{device.name}</div>
                      <div className="text-sm text-gray-600">{device.location}</div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ${device.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>
                      {device.status}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-gray-600 md:grid-cols-2">
                    <div>Last event: {device.lastEventAt ? device.lastEventAt.toLocaleString() : "No events yet"}</div>
                    <div>Last sync: {device.lastSyncAt ? device.lastSyncAt.toLocaleString() : "No sync yet"}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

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
          memberLabel: event.biometricMapping?.member.name ?? "Unmatched device user",
          auditReason: event.auditReason ?? "review_required",
        }))}
      />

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