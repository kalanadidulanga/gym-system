import "dotenv/config";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { Prisma, PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL ?? ""),
});

async function main() {
  const monthlyPackage = await prisma.membershipPackage.upsert({
    where: { id: "pkg-monthly-demo" },
    update: {
      name: "Monthly Access",
      durationDays: 30,
      price: new Prisma.Decimal("49.99"),
    },
    create: {
      id: "pkg-monthly-demo",
      name: "Monthly Access",
      durationDays: 30,
      price: new Prisma.Decimal("49.99"),
    },
  });

  const annualPackage = await prisma.membershipPackage.upsert({
    where: { id: "pkg-annual-demo" },
    update: {
      name: "Annual Access",
      durationDays: 365,
      price: new Prisma.Decimal("499.00"),
    },
    create: {
      id: "pkg-annual-demo",
      name: "Annual Access",
      durationDays: 365,
      price: new Prisma.Decimal("499.00"),
    },
  });

  const frontDoor = await prisma.accessDevice.upsert({
    where: { deviceSerialOrIp: "192.168.1.210" },
    update: {
      name: "Front Door Terminal",
      location: "Main Entrance",
      deviceModel: "Hikvision DS-K1T804EF",
      apiKey: "demo-front-door-key",
      status: "active",
    },
    create: {
      name: "Front Door Terminal",
      location: "Main Entrance",
      deviceModel: "Hikvision DS-K1T804EF",
      deviceSerialOrIp: "192.168.1.210",
      apiKey: "demo-front-door-key",
      status: "active",
    },
  });

  const sideDoor = await prisma.accessDevice.upsert({
    where: { deviceSerialOrIp: "192.168.1.211" },
    update: {
      name: "Side Door Terminal",
      location: "Staff Entrance",
      deviceModel: "Hikvision DS-K1T804MF",
      apiKey: "demo-side-door-key",
      status: "offline",
    },
    create: {
      name: "Side Door Terminal",
      location: "Staff Entrance",
      deviceModel: "Hikvision DS-K1T804MF",
      deviceSerialOrIp: "192.168.1.211",
      apiKey: "demo-side-door-key",
      status: "offline",
    },
  });

  const activeMember = await prisma.member.upsert({
    where: { id: "member-demo-active" },
    update: {
      name: "Ava Carter",
      phone: "+1555000001",
    },
    create: {
      id: "member-demo-active",
      name: "Ava Carter",
      phone: "+1555000001",
    },
  });

  const expiringMember = await prisma.member.upsert({
    where: { id: "member-demo-expiring" },
    update: {
      name: "Liam Patel",
      phone: "+1555000002",
    },
    create: {
      id: "member-demo-expiring",
      name: "Liam Patel",
      phone: "+1555000002",
    },
  });

  const expiredMember = await prisma.member.upsert({
    where: { id: "member-demo-expired" },
    update: {
      name: "Nora Mensah",
      phone: "+1555000003",
    },
    create: {
      id: "member-demo-expired",
      name: "Nora Mensah",
      phone: "+1555000003",
    },
  });

  const now = new Date();
  const activeStart = new Date(now);
  activeStart.setDate(activeStart.getDate() - 5);
  const activeEnd = new Date(activeStart);
  activeEnd.setDate(activeEnd.getDate() + 30);

  const expiringStart = new Date(now);
  expiringStart.setDate(expiringStart.getDate() - 24);
  const expiringEnd = new Date(now);
  expiringEnd.setDate(expiringEnd.getDate() + 2);

  const expiredStart = new Date(now);
  expiredStart.setDate(expiredStart.getDate() - 40);
  const expiredEnd = new Date(now);
  expiredEnd.setDate(expiredEnd.getDate() - 1);

  await prisma.subscription.upsert({
    where: { id: "subscription-demo-active" },
    update: {
      memberId: activeMember.id,
      packageId: monthlyPackage.id,
      startDate: activeStart,
      endDate: activeEnd,
      status: "active",
    },
    create: {
      id: "subscription-demo-active",
      memberId: activeMember.id,
      packageId: monthlyPackage.id,
      startDate: activeStart,
      endDate: activeEnd,
      status: "active",
    },
  });

  await prisma.subscription.upsert({
    where: { id: "subscription-demo-expiring" },
    update: {
      memberId: expiringMember.id,
      packageId: monthlyPackage.id,
      startDate: expiringStart,
      endDate: expiringEnd,
      status: "active",
    },
    create: {
      id: "subscription-demo-expiring",
      memberId: expiringMember.id,
      packageId: monthlyPackage.id,
      startDate: expiringStart,
      endDate: expiringEnd,
      status: "active",
    },
  });

  await prisma.subscription.upsert({
    where: { id: "subscription-demo-expired" },
    update: {
      memberId: expiredMember.id,
      packageId: annualPackage.id,
      startDate: expiredStart,
      endDate: expiredEnd,
      status: "expired",
    },
    create: {
      id: "subscription-demo-expired",
      memberId: expiredMember.id,
      packageId: annualPackage.id,
      startDate: expiredStart,
      endDate: expiredEnd,
      status: "expired",
    },
  });

  const activeMapping = await prisma.biometricMapping.upsert({
    where: {
      deviceId_deviceUserId: {
        deviceId: frontDoor.id,
        deviceUserId: "1001",
      },
    },
    update: {
      memberId: activeMember.id,
      syncStatus: "synced",
      enrolledAt: activeStart,
      lastSyncAttemptAt: now,
    },
    create: {
      memberId: activeMember.id,
      deviceId: frontDoor.id,
      deviceUserId: "1001",
      syncStatus: "synced",
      enrolledAt: activeStart,
      lastSyncAttemptAt: now,
    },
  });

  await prisma.biometricMapping.upsert({
    where: {
      deviceId_deviceUserId: {
        deviceId: frontDoor.id,
        deviceUserId: "1002",
      },
    },
    update: {
      memberId: expiringMember.id,
      syncStatus: "pending",
      enrolledAt: expiringStart,
      lastSyncAttemptAt: now,
    },
    create: {
      memberId: expiringMember.id,
      deviceId: frontDoor.id,
      deviceUserId: "1002",
      syncStatus: "pending",
      enrolledAt: expiringStart,
      lastSyncAttemptAt: now,
    },
  });

  await prisma.biometricMapping.upsert({
    where: {
      deviceId_deviceUserId: {
        deviceId: sideDoor.id,
        deviceUserId: "2003",
      },
    },
    update: {
      memberId: expiredMember.id,
      syncStatus: "pending",
      enrolledAt: expiredStart,
      lastSyncAttemptAt: now,
    },
    create: {
      memberId: expiredMember.id,
      deviceId: sideDoor.id,
      deviceUserId: "2003",
      syncStatus: "pending",
      enrolledAt: expiredStart,
      lastSyncAttemptAt: now,
    },
  });

  const checkInTimestamp = new Date(now.getTime() - 60 * 60 * 1000);
  const checkInEvent = await prisma.accessEvent.upsert({
    where: {
      deviceId_externalEventId: {
        deviceId: frontDoor.id,
        externalEventId: "seed-evt-001",
      },
    },
    update: {
      biometricMappingId: activeMapping.id,
      eventType: "granted",
      eventTimestamp: checkInTimestamp,
      payloadSnapshot: {
        source: "seed",
        userId: "1001",
      },
    },
    create: {
      deviceId: frontDoor.id,
      biometricMappingId: activeMapping.id,
      externalEventId: "seed-evt-001",
      eventType: "granted",
      eventTimestamp: checkInTimestamp,
      payloadSnapshot: {
        source: "seed",
        userId: "1001",
      },
    },
  });

  await prisma.attendanceSession.upsert({
    where: { checkInEventId: checkInEvent.id },
    update: {
      memberId: activeMember.id,
      deviceId: frontDoor.id,
      checkInAt: checkInTimestamp,
      status: "open",
    },
    create: {
      memberId: activeMember.id,
      deviceId: frontDoor.id,
      checkInEventId: checkInEvent.id,
      checkInAt: checkInTimestamp,
      status: "open",
    },
  });

  await prisma.syncJob.upsert({
    where: { id: "syncjob-demo-failed" },
    update: {
      deviceId: sideDoor.id,
      jobType: "member_disable",
      triggeredBy: "expiry_validation",
      status: "failed",
      errorMessage: "Device offline during disable sync.",
      startedAt: now,
      completedAt: now,
    },
    create: {
      id: "syncjob-demo-failed",
      deviceId: sideDoor.id,
      jobType: "member_disable",
      triggeredBy: "expiry_validation",
      status: "failed",
      errorMessage: "Device offline during disable sync.",
      startedAt: now,
      completedAt: now,
    },
  });

  console.log("Seed data ready:");
  console.log(`- Packages: ${monthlyPackage.name}, ${annualPackage.name}`);
  console.log(`- Devices: ${frontDoor.name}, ${sideDoor.name}`);
  console.log(`- Members: ${activeMember.name}, ${expiringMember.name}, ${expiredMember.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
