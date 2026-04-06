import { prisma } from "@/lib/db/client";

/**
 * Creates a biometric mapping for a member
 * Links a member to a device user ID for fingerprint access
 */
export async function createBiometricMapping(
  memberId: string,
  deviceId: string,
  deviceUserId: string
) {
  // Verify member exists
  const member = await prisma.member.findUnique({
    where: { id: memberId },
  });

  if (!member) {
    throw new Error('Member not found');
  }

  // Verify device exists
  const device = await prisma.accessDevice.findUnique({
    where: { id: deviceId },
  });

  if (!device) {
    throw new Error('Device not found');
  }

  // Check if mapping already exists (should be unique per device)
  const existing = await prisma.biometricMapping.findFirst({
    where: {
      memberId,
      deviceId,
    },
  });

  if (existing) {
    throw new Error('Biometric mapping already exists for this member on this device');
  }

  // Check if device user ID is already mapped to another member
  const deviceUserExists = await prisma.biometricMapping.findFirst({
    where: {
      deviceId,
      deviceUserId,
    },
  });

  if (deviceUserExists) {
    throw new Error('Device user ID already mapped to another member');
  }

  return prisma.biometricMapping.create({
    data: {
      memberId,
      deviceId,
      deviceUserId,
    },
    include: { member: true, device: true },
  });
}

/**
 * Retrieves biometric mappings for a member
 */
export async function getMemberBiometricMappings(memberId: string) {
  return prisma.biometricMapping.findMany({
    where: { memberId },
    include: { device: true },
  });
}

/**
 * Retrieves a biometric mapping by ID
 */
export async function getBiometricMappingById(mappingId: string) {
  return prisma.biometricMapping.findUnique({
    where: { id: mappingId },
    include: { member: true, device: true },
  });
}

/**
 * Finds a member by device user ID
 * Used to resolve device events to members
 */
export async function findMemberByDeviceUser(deviceId: string, deviceUserId: string) {
  return prisma.biometricMapping.findFirst({
    where: {
      deviceId,
      deviceUserId,
    },
    include: { member: true },
  });
}

/**
 * Updates the device user ID for a mapping
 */
export async function updateBiometricMapping(
  mappingId: string,
  newDeviceUserId: string
) {
  // Check if new device user ID is already in use
  const mapping = await prisma.biometricMapping.findUnique({
    where: { id: mappingId },
  });

  if (!mapping) {
    throw new Error('Biometric mapping not found');
  }

  const existing = await prisma.biometricMapping.findFirst({
    where: {
      deviceId: mapping.deviceId,
      deviceUserId: newDeviceUserId,
      id: { not: mappingId }, // Exclude current mapping
    },
  });

  if (existing) {
    throw new Error('Device user ID already in use on this device');
  }

  return prisma.biometricMapping.update({
    where: { id: mappingId },
    data: { deviceUserId: newDeviceUserId },
    include: { member: true, device: true },
  });
}

/**
 * Deletes a biometric mapping
 */
export async function deleteBiometricMapping(mappingId: string) {
  return prisma.biometricMapping.delete({
    where: { id: mappingId },
  });
}

/**
 * Gets all biometric mappings for a device
 */
export async function getDeviceBiometricMappings(deviceId: string) {
  return prisma.biometricMapping.findMany({
    where: { deviceId },
    include: { member: true },
  });
}

/**
 * Checks if a member has a biometric mapping on a device
 */
export async function hasBiometricMapping(memberId: string, deviceId: string): Promise<boolean> {
  const count = await prisma.biometricMapping.count({
    where: {
      memberId,
      deviceId,
    },
  });

  return count > 0;
}
