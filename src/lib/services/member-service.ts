import { prisma } from "@/lib/db/client";
import { memberSchema } from "@/lib/validation/member";
import { z } from 'zod';

export type CreateMemberInput = z.infer<typeof memberSchema>;

/**
 * Retrieves all members
 */
export async function getMembers(page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  const [members, total] = await Promise.all([
    prisma.member.findMany({
      skip,
      take: limit,
      include: {
        subscriptions: {
          include: { package: true },
          orderBy: { createdAt: 'desc' },
        },
        biometricMappings: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.member.count(),
  ]);

  return {
    members,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Retrieves a single member by ID
 */
export async function getMemberById(memberId: string) {
  return prisma.member.findUnique({
    where: { id: memberId },
    include: {
      subscriptions: {
        include: { package: true },
        orderBy: { createdAt: 'desc' },
      },
      biometricMappings: true,
      attendanceSessions: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
}

/**
 * Creates a new member
 */
export async function createMember(input: CreateMemberInput) {
  const validated = memberSchema.parse(input);
  
  return prisma.member.create({
    data: {
      name: validated.name,
      phone: validated.phone,
    },
    include: {
      subscriptions: {
        include: { package: true },
      },
      biometricMappings: true,
    },
  });
}

/**
 * Updates an existing member
 */
export async function updateMember(
  memberId: string,
  input: Partial<CreateMemberInput>
) {
  const validated = memberSchema.partial().parse(input);
  
  return prisma.member.update({
    where: { id: memberId },
    data: validated,
    include: {
      subscriptions: {
        include: { package: true },
      },
      biometricMappings: true,
    },
  });
}

/**
 * Deletes a member
 * Will also cascade delete subscriptions and biometric mappings
 */
export async function deleteMember(memberId: string) {
  return prisma.member.delete({
    where: { id: memberId },
  });
}

/**
 * Get member's active subscription
 */
export async function getActiveMembership(memberId: string) {
  return prisma.subscription.findFirst({
    where: {
      memberId,
      status: 'active',
    },
    include: { package: true },
    orderBy: { createdAt: 'desc' },
  });
}
