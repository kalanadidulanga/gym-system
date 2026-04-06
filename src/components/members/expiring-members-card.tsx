import { RenewMembershipButton } from "@/components/members/renew-membership-button";

type ExpiringMemberRow = {
  subscriptionId: string;
  memberName: string;
  packageName: string;
  endDate: string;
};

export function ExpiringMembersCard({ members }: { members: ExpiringMemberRow[] }) {
  return (
    <section className="rounded-xl bg-white p-6 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-[17px] font-medium text-gray-900">Expiring Memberships</h2>
      </div>

      <div className="space-y-4">
        {members.length === 0 ? (
          <p className="text-sm text-gray-400">No memberships are expiring soon.</p>
        ) : (
          members.map((member) => (
            <div key={member.subscriptionId} className="flex items-center gap-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600`}>
                <span className="text-[14px] font-bold leading-none">{member.memberName.charAt(0)}</span>
              </div>
              <div className="min-w-0 flex-1">
                 <div className="truncate text-[14px] font-medium text-gray-900">{member.memberName}</div>
                 <div className="truncate text-[11px] font-medium text-gray-400 mt-0.5">Expires {member.endDate}</div>
              </div>
              <span
                 className={`rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700`}
              >
                DUE
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
