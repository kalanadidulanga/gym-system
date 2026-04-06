import { prisma } from "@/lib/db/client";
import { PackageForm } from "@/components/packages/package-form";

export const metadata = {
  title: 'Manage Packages',
  description: 'Create and manage membership packages',
};

export default async function PackagesPage() {
  const packages = await prisma.membershipPackage.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { subscriptions: true } },
    },
  });

  return (
    <div className="py-6 px-1">
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-1">
            <PackageForm />
          </div>

          {/* Packages List Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] p-6">
              <h2 className="text-[20px] font-bold text-gray-900 mb-6">
                Membership Packages
              </h2>

              {packages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No packages yet. Create one to get started.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Name
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Duration
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Price
                        </th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Active Members
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {packages.map((pkg) => (
                        <tr
                          key={pkg.id}
                          className="border-b border-gray-100 hover:bg-gray-50 transition"
                        >
                          <td className="py-3 px-4 text-gray-900">{pkg.name}</td>
                          <td className="py-3 px-4 text-gray-700">
                            {pkg.durationDays} days
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            ${Number(pkg.price).toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {pkg._count.subscriptions}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
