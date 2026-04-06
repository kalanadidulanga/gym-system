import { prisma } from "@/lib/db/client";

export async function getAuditTrail(options?: {
  limit?: number;
  onlyDenied?: boolean;
  onlyUnknown?: boolean;
}) {
  const events = await prisma.accessEvent.findMany({
    take: options?.limit ?? 25,
    orderBy: { eventTimestamp: "desc" },
    include: {
      device: true,
      biometricMapping: {
        include: {
          member: true,
        },
      },
    },
    where: options?.onlyDenied
      ? { eventType: "denied" }
      : undefined,
  });

  const auditEntries = events
    .map((event) => {
      const snapshot =
        event.payloadSnapshot && typeof event.payloadSnapshot === "object"
          ? (event.payloadSnapshot as Record<string, unknown>)
          : {};
      const auditReason =
        typeof snapshot.auditReason === "string"
          ? snapshot.auditReason
          : event.eventType === "denied"
            ? "denied_access"
            : !event.biometricMappingId
              ? "unknown_user"
              : null;

      return {
        ...event,
        auditReason,
      };
    })
    .filter((event) => event.auditReason !== null)
    .filter((event) => (options?.onlyUnknown ? event.auditReason === "unknown_user" : true));

  return auditEntries;
}

export async function getAuditOverview() {
  const [recentAuditEvents, deniedCount, unknownCount] = await Promise.all([
    getAuditTrail({ limit: 10 }),
    prisma.accessEvent.count({ where: { eventType: "denied" } }),
    prisma.accessEvent.count({ where: { biometricMappingId: null } }),
  ]);

  return {
    recentAuditEvents,
    deniedCount,
    unknownCount,
  };
}
