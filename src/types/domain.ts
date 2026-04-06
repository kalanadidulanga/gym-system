export const subscriptionStatuses = ["active", "expired", "cancelled"] as const;
export const deviceStatuses = ["active", "offline"] as const;
export const syncStatuses = ["pending", "synced", "failed"] as const;
export const accessEventTypes = ["granted", "denied"] as const;
export const attendanceStatuses = ["open", "closed"] as const;
export const syncJobTypes = [
  "full_sync",
  "member_enable",
  "member_disable",
  "poll_reconcile",
] as const;
export const syncJobTriggers = [
  "manual",
  "expiry_validation",
  "webhook_failure",
  "renewal",
] as const;
export const syncJobStatuses = ["pending", "in_progress", "succeeded", "failed"] as const;

export type SubscriptionStatus = (typeof subscriptionStatuses)[number];
export type DeviceStatus = (typeof deviceStatuses)[number];
export type SyncStatus = (typeof syncStatuses)[number];
export type AccessEventType = (typeof accessEventTypes)[number];
export type AttendanceStatus = (typeof attendanceStatuses)[number];
export type SyncJobType = (typeof syncJobTypes)[number];
export type SyncJobTrigger = (typeof syncJobTriggers)[number];
export type SyncJobStatus = (typeof syncJobStatuses)[number];