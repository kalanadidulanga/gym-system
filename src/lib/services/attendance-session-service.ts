import { prisma } from "@/lib/db/client";

export async function getOpenAttendanceSession(memberId: string) {
  return prisma.attendanceSession.findFirst({
    where: {
      memberId,
      status: "open",
    },
    include: {
      member: true,
      device: true,
      checkInEvent: true,
    },
    orderBy: { checkInAt: "desc" },
  });
}

export async function applyGrantedAccessEvent(args: {
  memberId: string;
  deviceId: string;
  accessEventId: string;
  eventTimestamp: Date;
}) {
  const openSession = await getOpenAttendanceSession(args.memberId);

  if (!openSession) {
    const session = await prisma.attendanceSession.create({
      data: {
        memberId: args.memberId,
        deviceId: args.deviceId,
        checkInEventId: args.accessEventId,
        checkInAt: args.eventTimestamp,
        status: "open",
      },
      include: {
        member: true,
        device: true,
        checkInEvent: true,
        checkOutEvent: true,
      },
    });

    return {
      action: "check_in" as const,
      session,
    };
  }

  const session = await prisma.attendanceSession.update({
    where: { id: openSession.id },
    data: {
      checkOutEventId: args.accessEventId,
      checkOutAt: args.eventTimestamp,
      status: "closed",
    },
    include: {
      member: true,
      device: true,
      checkInEvent: true,
      checkOutEvent: true,
    },
  });

  return {
    action: "check_out" as const,
    session,
  };
}

export async function listAttendanceSessions(options?: {
  memberId?: string;
  limit?: number;
  status?: "open" | "closed";
}) {
  return prisma.attendanceSession.findMany({
    take: options?.limit ?? 20,
    where: {
      memberId: options?.memberId,
      status: options?.status,
    },
    orderBy: { checkInAt: "desc" },
    include: {
      member: true,
      device: true,
      checkInEvent: true,
      checkOutEvent: true,
    },
  });
}

export async function getAttendanceOverview() {
  const [recentSessions, openSessionsCount, todayCount] = await Promise.all([
    listAttendanceSessions({ limit: 10 }),
    prisma.attendanceSession.count({ where: { status: "open" } }),
    prisma.attendanceSession.count({
      where: {
        checkInAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
  ]);

  return {
    recentSessions,
    openSessionsCount,
    todayCount,
  };
}
