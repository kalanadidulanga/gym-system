# Device Polling Contract

## Purpose

Defines the reconciliation contract used when the backend polls a Hikvision device for missed access events or pending synchronization confirmation.

## Poll Request

**Endpoint pattern**: `/api/sync/device/{deviceId}/poll`

**Trigger sources**:
- scheduled polling interval
- manual retry by admin
- webhook failure recovery

**Request fields**:
- `deviceId`: logical device identifier in the system
- `since`: ISO timestamp for last successfully processed device event
- `includePendingActions`: boolean flag indicating whether disable/enable confirmations should be fetched

## Expected Device Response Shape

```json
{
  "status": "ok",
  "lastSync": "2026-04-06T14:20:00Z",
  "events": [
    {
      "eventId": "evt-1001",
      "eventTime": "2026-04-06T14:21:00Z",
      "deviceId": "front-door-1",
      "eventType": "access_granted",
      "userId": "123",
      "method": "fingerprint"
    }
  ],
  "pendingSyncActions": [
    {
      "actionType": "disable_user",
      "userId": "123",
      "reason": "membership_expired"
    }
  ]
}
```

## Processing Rules

- Polling results must pass through the same validation and deduplication rules as webhook events.
- `eventId` and `eventTime` should be used together for duplicate detection when both are available.
- Polling must not create duplicate attendance sessions for already processed access events.
- Pending sync action confirmations should update corresponding `SyncJob` records.
- Failed polling attempts should produce or update a `SyncJob` record with retry metadata.

## Failure Handling

- If the device is unreachable, record polling failure without changing member access state.
- If a polled event references an unknown `userId`, persist the raw event for investigation and do not create attendance.
- If the device returns partial results, process valid events and retain a retry marker for the unresolved remainder.