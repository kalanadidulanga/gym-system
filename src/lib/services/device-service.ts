import { prisma } from "@/lib/db/client";

export type DeviceStatus = 'active' | 'offline';

/**
 * Retrieves all access devices
 */
export async function getDevices() {
  return prisma.accessDevice.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Retrieves a device by ID
 */
export async function getDeviceById(deviceId: string) {
  return prisma.accessDevice.findUnique({
    where: { id: deviceId },
    include: {
      biometricMappings: {
        include: { member: true },
      },
    },
  });
}

/**
 * Creates a new access device
 */
export async function createDevice(data: {
  name: string;
  location: string;
  apiKey: string;
  deviceModel: string;
  deviceSerialOrIp: string;
}) {
  return prisma.accessDevice.create({
    data: {
      name: data.name,
      location: data.location,
      deviceModel: data.deviceModel,
      deviceSerialOrIp: data.deviceSerialOrIp,
      apiKey: data.apiKey,
      status: 'active',
    },
  });
}

/**
 * Updates a device
 */
export async function updateDevice(
  deviceId: string,
  data: Partial<{
    name: string;
    location: string;
    apiKey: string;
    status: "active" | "offline";
    deviceModel: string;
    deviceSerialOrIp: string;
  }>
) {
  return prisma.accessDevice.update({
    where: { id: deviceId },
    data,
  });
}

/**
 * Gets active devices
 */
export async function getActiveDevices() {
  return prisma.accessDevice.findMany({
    where: { status: 'active' },
  });
}

/**
 * Gets device enrollment count
 */
export async function getDeviceEnrollmentCount(deviceId: string) {
  return prisma.biometricMapping.count({
    where: { deviceId },
  });
}

/**
 * Gets device biometric mappings
 */
export async function getDeviceMappings(deviceId: string) {
  return prisma.biometricMapping.findMany({
    where: { deviceId },
    include: { member: true },
  });
}

export async function getDeviceHealthOverview() {
  const devices = await prisma.accessDevice.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          biometricMappings: true,
          syncJobs: true,
        },
      },
    },
  });

  return {
    devices,
    offlineCount: devices.filter((device) => device.status === 'offline').length,
  };
}
