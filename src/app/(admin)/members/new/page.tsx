import { prisma } from "@/lib/db/client";
import { MemberOnboardingForm } from "@/components/members/member-onboarding-form";

export const metadata = {
  title: 'Add New Member',
  description: 'Onboard a new gym member with package and biometric enrollment',
};

export default async function MembersNewPage() {
  // Fetch packages and devices for the form
  const [packages, devices] = await Promise.all([
    prisma.membershipPackage.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        durationDays: true,
        price: true,
      },
    }),
    prisma.accessDevice.findMany({
      where: { status: 'active' },
      select: {
        id: true,
        name: true,
        location: true,
      },
    }),
  ]);

  if (packages.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-yellow-900 mb-2">
            No Packages Available
          </h2>
          <p className="text-yellow-700">
            Please create membership packages before onboarding members.
          </p>
          <a
            href="/packages"
            className="mt-4 inline-block bg-yellow-600 text-white x py-2 px-4 rounded-md hover:bg-yellow-700"
          >
            Manage Packages
          </a>
        </div>
      </div>
    );
  }

  if (devices.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-yellow-900 mb-2">
            No Access Devices Available
          </h2>
          <p className="text-yellow-700">
            Please add access devices before onboarding members.
          </p>
          <a
            href="/devices"
            className="mt-4 inline-block bg-yellow-600 text-white py-2 px-4 rounded-md hover:bg-yellow-700"
          >
            Add Devices
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4">
      <MemberOnboardingForm
        packages={packages.map((pkg) => ({
          ...pkg,
          price: Number(pkg.price),
        }))}
        devices={devices}
      />
    </div>
  );
}
