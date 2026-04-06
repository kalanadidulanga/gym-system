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
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl bg-white p-6 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[17px] font-medium text-gray-900">Recent Attendance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                <th className="pb-3 pr-4">MEMBER</th>
                <th className="pb-3 pr-4">DEVICE</th>
                <th className="pb-3 pr-4">CHECK IN</th>
                <th className="pb-3 pr-4">CHECK OUT</th>
                <th className="pb-3">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {props.sessions.length === 0 ? (
                <tr>
                  <td className="py-4 text-sm text-gray-400" colSpan={5}>
                    No attendance sessions recorded yet.
                  </td>
                </tr>
              ) : (
                props.sessions.map((session) => (
                  <tr key={session.id} className="border-b border-gray-50 align-top">
                    <td className="py-3.5 pr-4 text-[13px] font-medium text-gray-900">{session.memberLabel}</td>
                    <td className="py-3.5 pr-4 text-[13px] text-gray-500">{session.deviceLabel}</td>
                    <td className="py-3.5 pr-4 text-[12px] text-gray-500">{session.checkInAt}</td>
                    <td className="py-3.5 pr-4 text-[12px] text-gray-500">{session.checkOutAt ?? "Open"}</td>
                    <td className="py-3.5">
                      <span className="rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700">
                        {session.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[17px] font-medium text-gray-900">Audit Queue</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                <th className="pb-3 pr-4">REASON</th>
                <th className="pb-3 pr-4">MEMBER</th>
                <th className="pb-3 pr-4">DEVICE</th>
                <th className="pb-3 pr-4">EVENT</th>
                <th className="pb-3">TIME</th>
              </tr>
            </thead>
            <tbody>
              {props.auditRows.length === 0 ? (
                <tr>
                  <td className="py-4 text-sm text-gray-400" colSpan={5}>
                    No audit events to review.
                  </td>
                </tr>
              ) : (
                props.auditRows.map((event) => (
                  <tr key={event.id} className="border-b border-gray-50 align-top">
                    <td className="py-3.5 pr-4 text-[13px] font-medium text-gray-900">{event.auditReason}</td>
                    <td className="py-3.5 pr-4 text-[13px] text-gray-500">{event.memberLabel}</td>
                    <td className="py-3.5 pr-4 text-[13px] text-gray-500">{event.deviceLabel}</td>
                    <td className="py-3.5 pr-4 text-[13px] text-gray-500">{event.eventType}</td>
                    <td className="py-3.5 text-[12px] text-gray-500">{event.eventTimestamp}</td>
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
