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
    <section className="rounded-xl bg-white p-6 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-[17px] font-medium text-gray-900">Sync Job Failures</h2>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-gray-100 text-left text-[11px] font-bold tracking-wider text-gray-400 uppercase">
              <th className="pb-3 pr-4">DEVICE</th>
              <th className="pb-3 pr-4">JOB</th>
              <th className="pb-3 pr-4">STATUS</th>
              <th className="pb-3 pr-4">CREATED</th>
              <th className="pb-3">ERROR</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td className="py-4 text-sm text-gray-400" colSpan={5}>
                  No failed sync jobs.
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.id} className="border-b border-gray-50 align-top">
                  <td className="py-3.5 pr-4 text-[13px] font-medium text-gray-900">{job.deviceName}</td>
                  <td className="py-3.5 pr-4 text-[13px] text-gray-500">{job.jobType}</td>
                  <td className="py-3.5 pr-4">
                    <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
                      FAILED
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-[12px] text-gray-500">{job.createdAt}</td>
                  <td className="py-3.5 text-[12px] text-gray-500">{job.errorMessage ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
