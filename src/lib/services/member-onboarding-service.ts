import { prisma } from "@/lib/db/client";
import { createMemberEnableSync } from "@/lib/jobs/member-enable-job";
import { z } from 'zod';

/**
 * Complete member onboarding flow
 * Creates member, subscription, and biometric mapping in a single transaction
 */
export const onboardingSchema = z.object({
  // Member details
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(7, 'Phone must be at least 7 characters'),
  // Package assignment
  packageId: z.string().min(1, 'Package is required'),
  // Device and biometric mapping
  deviceId: z.string().min(1, 'Device is required'),
  deviceUserId: z.string().min(1, 'Device user ID is required'),
  // Optional: custom start date
  startDate: z.date().optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

/**
 * Executes the complete member onboarding workflow
 */
export async function onboardMember(input: OnboardingInput) {
  const validated = onboardingSchema.parse(input);

  // Use transaction to ensure all or nothing
  const transactionResult = await prisma.$transaction(async (tx) => {
    // 1. Create member
    const member = await tx.member.create({
      data: {
        name: validated.name,
        phone: validated.phone,
      },
    });

    // 2. Verify package exists and get duration
    const Package = await tx.membershipPackage.findUnique({
      where: { id: validated.packageId },
    });

    if (!Package) {
      throw new Error('Package not found');
    }

    // 3. Create subscription with calculated dates
    const startDate = validated.startDate || new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + Package.durationDays);

    const subscription = await tx.subscription.create({
      data: {
        memberId: member.id,
        packageId: validated.packageId,
        startDate,
        endDate,
        status: 'active',
      },
      include: { package: true },
    });

    // 4. Verify device exists
    const device = await tx.accessDevice.findUnique({
      where: { id: validated.deviceId },
    });

    if (!device) {
      throw new Error('Device not found');
    }

    // 5. Check device user ID uniqueness
    const existing = await tx.biometricMapping.findFirst({
      where: {
        deviceId: validated.deviceId,
        deviceUserId: validated.deviceUserId,
      },
    });

    if (existing) {
      throw new Error(
        'Device user ID already mapped to another member on this device'
      );
    }

    // 6. Create biometric mapping
    const biometricMapping = await tx.biometricMapping.create({
      data: {
        memberId: member.id,
        deviceId: validated.deviceId,
        deviceUserId: validated.deviceUserId,
      },
      include: { device: true },
    });

    // 7. Return core onboarding result for transaction
    return {
      member,
      subscription,
      biometricMapping,
      Package,
    };
  });

  // 8. After successful transaction, create sync job
  let syncJobResult = null;
  try {
    syncJobResult = await createMemberEnableSync(transactionResult.member.id);
  } catch (error) {
    // Log sync job creation failure but don't fail onboarding
    console.log('Warning: Failed to create sync job after onboarding:', error);
  }

  return {
    member: transactionResult.member,
    subscription: transactionResult.subscription,
    biometricMapping: transactionResult.biometricMapping,
    syncJob: syncJobResult,
    onboardingCompletedAt: new Date(),
    message: `Member ${transactionResult.member.name} successfully onboarded with ${transactionResult.Package.name} package`,
  };
}

/**
 * Gets the onboarding summary for a member
 */
export async function getOnboardingSummary(memberId: string) {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    include: {
      subscriptions: {
        include: { package: true },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      biometricMappings: {
        include: { device: true },
      },
    },
  });

  if (!member) {
    throw new Error('Member not found');
  }

  const activeSubscription = member.subscriptions[0];
  const hasActiveAccess =
    activeSubscription &&
    activeSubscription.status === 'active' &&
    activeSubscription.endDate > new Date();

  const hasBiometricEnrollment = member.biometricMappings.length > 0;

  return {
    member,
    isFullyOnboarded: hasActiveAccess && hasBiometricEnrollment,
    activeSubscription,
    biometricMappings: member.biometricMappings,
    enrollmentStatus: {
      hasMember: true,
      hasMembership: hasActiveAccess,
      hasBiometric: hasBiometricEnrollment,
      isReadyForAccess: hasActiveAccess && hasBiometricEnrollment,
    },
  };
}

/**
 * Validates onboarding completeness for a member
 */
export async function validateOnboarding(memberId: string): Promise<boolean> {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    include: {
      subscriptions: true,
      biometricMappings: true,
    },
  });

  if (!member) {
    return false;
  }

  // Check for active subscription
  const now = new Date();
  const hasActiveSubscription = member.subscriptions.some(
    (sub) => sub.status === 'active' && sub.endDate > now
  );

  // Check for biometric mapping
  const hasBiometricMapping = member.biometricMappings.length > 0;

  return hasActiveSubscription && hasBiometricMapping;
}

/**
 * Gets all fully onboarded members (active subscription + biometric mapping)
 */
export async function getFullyOnboardedMembers() {
  const now = new Date();

  const members = await prisma.member.findMany({
    include: {
      subscriptions: {
        where: {
          status: 'active',
          endDate: { gt: now },
        },
        include: { package: true },
      },
      biometricMappings: {
        include: { device: true },
      },
    },
  });

  return members.filter(
    (m) => m.subscriptions.length > 0 && m.biometricMappings.length > 0
  );
}
