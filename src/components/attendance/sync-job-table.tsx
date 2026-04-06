type SyncJobRow = {
  id: string;
  deviceName: string;
  jobType: string;
  status: string;
  createdAt: string;
  errorMessage: string | null;
};

export function SyncJobTable({ jobs }: { jobs: SyncJobRow[] }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">Sync Job Failures</h2>
          <p className="text-sm text-gray-500">Recent sync problems that may require retry or device recovery.</p>
        </div>
        <span className="text-sm text-gray-500">{jobs.length} jobs</span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th className="py-2 pr-4">Device</th>
              <th className="py-2 pr-4">Job</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Created</th>
              <th className="py-2">Error</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td className="py-4 text-gray-500" colSpan={5}>
                  No failed sync jobs.
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.id} className="border-b border-gray-100 align-top">
                  <td className="py-3 pr-4 font-medium text-gray-900">{job.deviceName}</td>
                  <td className="py-3 pr-4 text-gray-600">{job.jobType}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-red-700">
                      {job.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-gray-600">{job.createdAt}</td>
                  <td className="py-3 text-gray-600">{job.errorMessage ?? "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
