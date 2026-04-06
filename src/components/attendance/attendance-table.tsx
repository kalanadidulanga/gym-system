type AttendanceRow = {
  id: string;
  memberLabel: string;
  deviceLabel: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: string;
};

type AuditRow = {
  id: string;
  deviceLabel: string;
  eventTimestamp: string;
  eventType: string;
  memberLabel: string;
  auditReason: string;
};

export function AttendanceTable(props: {
  sessions: AttendanceRow[];
  auditRows: AuditRow[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-950">Recent Attendance</h2>
          <span className="text-sm text-gray-500">{props.sessions.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 pr-4">Member</th>
                <th className="py-2 pr-4">Device</th>
                <th className="py-2 pr-4">Check In</th>
                <th className="py-2 pr-4">Check Out</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {props.sessions.length === 0 ? (
                <tr>
                  <td className="py-4 text-gray-500" colSpan={5}>
                    No attendance sessions recorded yet.
                  </td>
                </tr>
              ) : (
                props.sessions.map((session) => (
                  <tr key={session.id} className="border-b border-gray-100 align-top">
                    <td className="py-3 pr-4 font-medium text-gray-900">{session.memberLabel}</td>
                    <td className="py-3 pr-4 text-gray-600">{session.deviceLabel}</td>
                    <td className="py-3 pr-4 text-gray-600">{session.checkInAt}</td>
                    <td className="py-3 pr-4 text-gray-600">{session.checkOutAt ?? "Open"}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-gray-700">
                        {session.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-950">Audit Queue</h2>
          <span className="text-sm text-gray-500">{props.auditRows.length} events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-2 pr-4">Reason</th>
                <th className="py-2 pr-4">Member</th>
                <th className="py-2 pr-4">Device</th>
                <th className="py-2 pr-4">Event</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody>
              {props.auditRows.length === 0 ? (
                <tr>
                  <td className="py-4 text-gray-500" colSpan={5}>
                    No audit events to review.
                  </td>
                </tr>
              ) : (
                props.auditRows.map((event) => (
                  <tr key={event.id} className="border-b border-gray-100 align-top">
                    <td className="py-3 pr-4 font-medium text-gray-900">{event.auditReason}</td>
                    <td className="py-3 pr-4 text-gray-600">{event.memberLabel}</td>
                    <td className="py-3 pr-4 text-gray-600">{event.deviceLabel}</td>
                    <td className="py-3 pr-4 text-gray-600">{event.eventType}</td>
                    <td className="py-3 text-gray-600">{event.eventTimestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
