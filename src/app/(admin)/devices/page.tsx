import { prisma } from "@/lib/db/client";

export const metadata = {
  title: 'Access Devices',
  description: 'View and manage access control devices',
};

export default async function DevicesPage() {
  const devices = await prisma.accessDevice.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { biometricMappings: true } },
    },
  });

  return (
    <div className="py-6 px-1">
      <div>
        <div className="bg-white rounded-xl shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] p-6">
          <h2 className="text-[20px] font-bold text-gray-900 mb-6">
            Access Devices
          </h2>

          {devices.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-6">
                No devices configured yet.
              </p>
              <p className="text-sm text-gray-600">
                Contact your system administrator to add access devices.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {devices.map((device) => (
                <div
                  key={device.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {device.name}
                      </h3>
                      <p className="text-sm text-gray-600">{device.location}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        device.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {device.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Enrolled Members</p>
                      <p className="text-xl font-semibold text-gray-900">
                        {device._count.biometricMappings}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Device ID</p>
                      <p className="text-sm font-mono text-gray-900 break-all">
                        {device.id}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
