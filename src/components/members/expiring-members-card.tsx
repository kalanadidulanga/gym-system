import { RenewMembershipButton } from "@/components/members/renew-membership-button";

type ExpiringMemberRow = {
  subscriptionId: string;
  memberName: string;
  packageName: string;
  endDate: string;
};

export function ExpiringMembersCard({ members }: { members: ExpiringMemberRow[] }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-950">Expiring Memberships</h2>
          <p className="text-sm text-gray-500">Members who need renewal before device access is lost.</p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          {members.length} due soon
        </span>
      </div>

      <div className="space-y-4">
        {members.length === 0 ? (
          <p className="text-sm text-gray-500">No memberships are expiring soon.</p>
        ) : (
          members.map((member) => (
            <div key={member.subscriptionId} className="flex flex-col gap-3 rounded-xl border border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-medium text-gray-950">{member.memberName}</div>
                <div className="text-sm text-gray-600">{member.packageName}</div>
                <div className="text-xs text-gray-500">Expires {member.endDate}</div>
              </div>
              <RenewMembershipButton subscriptionId={member.subscriptionId} />
            </div>
          ))
        )}
      </div>
    </section>
  );
}
