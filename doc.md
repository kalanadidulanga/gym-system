# 🏋️ GYM MANAGEMENT + ACCESS CONTROL SYSTEM

## (Single Gym — Hikvision Fingerprint Based)

---

# 🎯 1. SYSTEM OBJECTIVE

Build a system where:

* Admin can register members quickly
* Assign membership packages instantly
* Enroll fingerprint immediately
* Members can enter gym using fingerprint
* Door opens automatically (hardware controlled)
* System logs attendance (IN/OUT)
* Membership validity controls access

---

# 🧠 2. CORE SYSTEM CONCEPT

👉 Membership = Access permission
👉 Fingerprint = Identity
👉 Hikvision Device = Access controller + door trigger
👉 Backend = Data + validation + sync

---

# 🏗️ 3. SYSTEM ARCHITECTURE

```plaintext
[ Admin Web App ]
        ↓
[ Backend System ]
        ↓
[ Database ]

[ Hikvision Device ]
    ↙        ↘
Door Control   Event Push → Backend
```

---

# 🔌 4. HARDWARE ARCHITECTURE (REAL WORLD)

---

## 🔐 Main Device (Biometric Terminal)

Recommended models:

* Hikvision DS-K1T804EF
* Hikvision DS-K1T804MF
* Hikvision MinMoe Series (face + fingerprint optional)

### Responsibilities:

* Store fingerprints
* Match fingerprint locally
* Control door relay
* Send access events

---

## 🚪 Door Lock

### Magnetic Lock (Recommended)

* Model: DS-K4H258S
* 280kg holding force
* Default: locked

---

## 🔘 Exit Button

* Model: DS-K7P01
* Allows exit from inside

---

## ⚡ Power Supply

* 12V DC regulated power supply

---

## 🔐 Optional Security Module (Advanced)

* Model: DS-K2M061
* Prevents tampering

---

## 🧰 Alternative (All-in-One Kit)

* DS-KAS261 Access Control Kit
  👉 Includes everything

---

# ⚡ 5. DOOR CONTROL LOGIC

---

## 🧠 How Door Opens

👉 Device contains internal relay

Flow:

1. Fingerprint scanned
2. Device matches fingerprint
3. If valid → relay triggers
4. Power to lock changes
5. Door unlocks (3–5 seconds)

---

## 🔁 Electrical Flow

```plaintext
Device Relay → Electric Lock → Door Opens
```

---

## ⚠️ IMPORTANT

❌ Backend does NOT open door
✅ Device opens door directly

---

# 🧩 6. SYSTEM MODULES

---

## 👤 Member Management

* Register member
* Edit details
* Store phone, name

---

## 📦 Package Management

* Monthly / Yearly / Custom
* Duration + price

---

## 🧾 Membership System (CORE)

* Assign package to member
* Auto calculate:

  * startDate
  * endDate
* Status:

  * Active / Expired

---

## 🔐 Biometric Identity (Fingerprint)

* Each member linked to fingerprint
* Stored in device
* Identifier stored in system

---

## 🚪 Access Control

* Fingerprint scan
* Device decides access
* Door opens instantly

---

## 📊 Attendance Tracking

* Logs every entry event
* Detect:

  * Check-in
  * Check-out

---

## 🔔 Notifications (Optional Future)

* Membership activation
* Expiry reminders
* WhatsApp alerts

---

# 🧱 7. DATABASE DESIGN

---

## Members

```sql
id
name
phone
createdAt
```

---

## Packages

```sql
id
name
price
durationDays
```

---

## Subscriptions

```sql
id
memberId
packageId
startDate
endDate
status
```

---

## AuthDevices

```sql
id
memberId
type ("fingerprint")
identifier
```

---

## Devices

```sql
id
name
location
apiKey
```

---

## AttendanceLogs

```sql
id
memberId
deviceId
checkIn
checkOut
method
```

---

# ⚙️ 8. CORE SYSTEM FLOWS

---

# 🟢 FLOW 1 — REGISTER MEMBER + ACTIVATE

1. Admin clicks “Add Member”
2. Enter details
3. Select package
4. Save

👉 System:

* Creates member
* Creates subscription
* Membership active immediately

---

# 🟢 FLOW 2 — FINGERPRINT ENROLLMENT

1. Admin clicks “Enroll Fingerprint”
2. Device enters enroll mode
3. User places finger
4. Device stores fingerprint
5. Device assigns user ID

👉 Backend:

* Stores mapping (member ↔ device userId)

---

# 🟢 FLOW 3 — ACCESS ENTRY

1. User places finger
2. Device:

   * matches fingerprint
   * checks if user exists
3. If valid:

   * door opens
   * event generated

---

# 🟢 FLOW 4 — EVENT SYNC

Device sends event:

```json
{
  "userId": "123",
  "event": "accessGranted",
  "time": "2026-03-23T10:00:00"
}
```

---

Backend:

* Map userId → member
* Check membership validity
* Log attendance

---

# 🟢 FLOW 5 — ATTENDANCE LOGIC

```plaintext
If no open session → CHECK IN
If already checked in → CHECK OUT
```

---

# 🟢 FLOW 6 — MEMBERSHIP EXPIRY

* Daily check OR runtime validation
* If expired:

  * Mark inactive
  * Disable user in device (important)

---

# 🔐 9. DEVICE ↔ SYSTEM INTEGRATION

---

## Required Capabilities

* User management API (add/delete users)
* Event push (HTTP callback)
* Network access (LAN)

---

## Data Sync Strategy

---

### When Member Created

👉 System → Device:

* Create user
* Register fingerprint

---

### When Membership Expires

👉 System → Device:

* Disable user OR delete user

---

### When Access Happens

👉 Device → System:

* Send event

---

# 📊 10. ATTENDANCE HANDLING

---

## Event Types

* accessGranted
* accessDenied

---

## Logging Rules

* First scan → check-in
* Next scan → check-out

---

## Additional Tracking

* Device ID
* Method (fingerprint)

---

# 🎨 11. USER EXPERIENCE (IMPORTANT)

---

## Registration Flow

👉 Single smooth flow:

* Add member
* Assign package
* Enroll fingerprint
* Done

---

## Entry Experience

👉 Instant (<1 second):

* Finger scan
* Door opens

---

## Admin Experience

* Clear dashboard
* Expiring members visible
* Easy renew button

---

# ⚠️ 12. SYSTEM RULES & CONSTRAINTS

---

## ❌ No browser fingerprint scanning

## ❌ No backend door trigger

---

## ✅ Device controls access

## ✅ Backend controls membership

## ✅ System syncs both

---

# 🚀 13. DEVELOPMENT PHASES

---

## Phase 1 — Core System

* Member management
* Packages
* Subscriptions

---

## Phase 2 — Device Integration

* Add users to device
* Fingerprint enrollment
* Event receiving

---

## Phase 3 — Access + Logs

* Attendance tracking
* Entry validation

---

## Phase 4 — Enhancements

* Dashboard analytics
* Notifications

---

# ⚠️ 14. RISKS & SOLUTIONS

---

## Device Offline

👉 Cache logs → sync later

---

## Membership Expired but still in device

👉 Must sync disable regularly

---

## Network failure

👉 Device still works (offline mode)

---

# 🧩 15. FINAL SYSTEM SUMMARY

---

👉 Admin registers member
👉 Assigns package
👉 Enrolls fingerprint
👉 Device stores fingerprint
👉 Member scans finger
👉 Device opens door
👉 Event sent to backend
👉 Backend logs attendance
👉 Membership controls access via sync

---

# 🏁 FINAL NOTE

This system is:

✅ Real-world deployable
✅ Hardware integrated
✅ Scalable later
✅ Foundation for SaaS

---