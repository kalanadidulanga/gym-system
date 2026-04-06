import { prisma } from "@/lib/db/client";
import { membershipPackageSchema } from "@/lib/validation/package";
import { z } from 'zod';

export type CreatePackageInput = z.infer<typeof membershipPackageSchema>;

/**
 * Retrieves all membership packages
 */
export async function getPackages() {
  return prisma.membershipPackage.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Retrieves a single package by ID
 */
export async function getPackageById(packageId: string) {
  return prisma.membershipPackage.findUnique({
    where: { id: packageId },
  });
}

/**
 * Creates a new membership package
 */
export async function createPackage(input: CreatePackageInput) {
  const validated = membershipPackageSchema.parse(input);
  
  return prisma.membershipPackage.create({
    data: {
      name: validated.name,
      durationDays: validated.durationDays,
      price: validated.price,
    },
  });
}

/**
 * Updates an existing membership package
 */
export async function updatePackage(
  packageId: string,
  input: Partial<CreatePackageInput>
) {
  // Only validate fields that are provided
  const validated = membershipPackageSchema.partial().parse(input);
  
  return prisma.membershipPackage.update({
    where: { id: packageId },
    data: validated,
  });
}

/**
 * Deletes a membership package
 * Soft delete: checks if any subscriptions reference this package
 */
export async function deletePackage(packageId: string) {
  // Check if package is referenced by any subscriptions
  const subscriptionCount = await prisma.subscription.count({
    where: { packageId },
  });

  if (subscriptionCount > 0) {
    throw new Error(
      `Cannot delete package: ${subscriptionCount} active subscription(s) reference this package`
    );
  }

  return prisma.membershipPackage.delete({
    where: { id: packageId },
  });
}
