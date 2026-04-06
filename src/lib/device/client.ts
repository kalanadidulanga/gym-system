import type { DevicePollingRequestInput } from "@/lib/validation/device-event";

export type DevicePollingAction = {
  actionType: string;
  userId: string;
  reason: string;
};

export type DevicePollingResponse = {
  status: "ok";
  lastSync: string;
  events: Array<Record<string, unknown>>;
  pendingSyncActions: DevicePollingAction[];
};

export interface DeviceClient {
  pollEvents(input: DevicePollingRequestInput): Promise<DevicePollingResponse>;
}

export class UnimplementedDeviceClient implements DeviceClient {
  async pollEvents(): Promise<DevicePollingResponse> {
    throw new Error("Device polling client not implemented yet.");
  }
}