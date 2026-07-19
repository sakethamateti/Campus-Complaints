# Cloud Database & Image Storage Module — Setup & Testing Guide

Owner responsibility covered here: **MongoDB Atlas provisioning, Cloudinary image
storage, complaint image upload/retrieval, and related backend hardening.**

Nothing in authentication, complaint business logic, or the React frontend was
removed or restructured — see "What changed vs. what didn't" below.

---

## 1. Files touched

| File | Change |
|---|---|
| `package.json` | Added `cloudinary` dependency |
| `.env.example` | Added Atlas connection string format + 3 Cloudinary vars |
| `backend/config/db.js` | **Unchanged.** Already Atlas-ready (uses `MONGO_URI` from env) |
| `backend/config/cloudinary.js` | **New.** Configures the Cloudinary SDK from env vars |
| `backend/utils/imageUpload.js` | **New.** Upload/delete/validate helpers (base64 + buffer) |
| `backend/middleware/upload.js` | Switched Multer from disk storage → memory storage |
| `backend/models/Complaint.js` | Added `imagePublicId` field (additive, non-breaking) |
| `backend/controllers/complaintController.js` | `raiseComplaint`/`editComplaint`/`deleteComplaint` now go through Cloudinary; added `uploadComplaintImage` |
| `backend/routes/complaintRoutes.js` | Added `POST /api/complaints/upload-image` |
| `server.js` | Calls `configureCloudinary()` on startup |

---

## 2. Step 1 — Create the MongoDB Atlas database

1. Go to https://cloud.mongodb.com and create a free account (or sign in).
2. **Create a Project** (e.g. `Campus Complaint Portal`).
3. **Build a Database** → choose the **M0 Free** tier → pick a cloud
   provider/region close to your team → name the cluster (e.g. `ccp-cluster`).
4. **Database Access** → Add a new database user (username/password
   authentication). Save the password somewhere safe — it goes in `.env`,
   never in git.
5. **Network Access** → Add IP Address:
   - For local development: `0.0.0.0/0` ("Allow access from anywhere") is
     acceptable for an academic project, but note in your report that in
     production you'd restrict this to your server's IP.
6. **Connect** → *Drivers* → copy the SRV connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@ccp-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Insert your database name (`campusComplaintPortal`) before the `?`, and
   put the whole string in `.env` as `MONGO_URI`. The existing
   `backend/config/db.js` needs **no code changes** — it already reads
   `process.env.MONGO_URI` and fails fast/logs clearly if it's missing or
   unreachable, which is exactly what you want for an Atlas connection.

---

## 3. Step 2 — Create the Cloudinary account

1. Go to https://cloudinary.com/users/register/free and create a free
   account.
2. On the **Dashboard**, copy:
   - Cloud Name
   - API Key
   - API Secret
3. Add them to `.env`:
   ```
   CLOUDINARY_CLOUD_NAME=xxxx
   CLOUDINARY_API_KEY=xxxx
   CLOUDINARY_API_SECRET=xxxx
   ```
4. That's it — no bucket/policy setup needed like raw S3; Cloudinary's free
   tier handles storage, transformation and CDN delivery out of the box.

---

## 4. Environment variables (`.env`)

Copy `.env.example` to `.env` and fill in your real values:

```
PORT=3000
MONGO_URI=mongodb+srv://<db_username>:<db_password>@<cluster-name>.mongodb.net/campusComplaintPortal?retryWrites=true&w=majority
JWT_SECRET=CampusComplaintPortal@JWT#2026$SecureKey
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

`.env` is already listed in `.gitignore` — never commit it.

---

## 5. Install the new dependency

```bash
npm install
```

This pulls in `cloudinary` (added to `package.json`). No other new packages
are required — image buffering uses Node's built-in `Buffer`/streams plus
Multer (already a dependency), not a third-party Cloudinary-Multer adapter,
to keep the dependency surface small and easy to explain in a viva/defense.

---

## 6. How image upload now works

**Nothing in the frontend had to change.** `StudentComplaintForm.jsx`
already reads the selected file with `FileReader` and sends it as a
`data:image/...;base64,...` string inside the JSON body of
`POST /api/complaints` and `PUT /api/complaints/:id`. The backend now:

1. Validates the string is actually an allowed image type and ≤ 5MB
   (`backend/utils/imageUpload.js` → `validateBase64Image`).
2. Uploads it to Cloudinary via `cloudinary.uploader.upload(...)`, into the
   `campus_complaint_portal/complaints` folder.
3. Stores the returned **secure HTTPS URL** in `Complaint.image` (still a
   plain string — so `<img src={complaint.image}>` in
   `MaintenanceDashboard.jsx` keeps working unchanged) and the Cloudinary
   `public_id` in the new `Complaint.imagePublicId` field, used internally
   for cleanup.
4. On edit, if a new image replaces an old one, the old Cloudinary asset is
   deleted (`deleteImageFromCloudinary`) so orphaned files don't pile up.
5. On complaint deletion, the associated Cloudinary image is deleted too.

**Bonus, additive endpoint** — `POST /api/complaints/upload-image`
(`multipart/form-data`, field name `image`) uploads a raw file straight to
Cloudinary via Multer memory storage and returns `{ url, publicId }`. This
demonstrates the "real" multipart upload pattern for the report/demo, and
can be adopted by the frontend later without any backend changes.

Error handling: invalid file type, oversized file, or a misconfigured/absent
Cloudinary account all return clear `400`/`502` JSON errors instead of
crashing the server or silently failing.

---

## 7. What changed vs. what didn't

**Did NOT touch:** `middleware/auth.js`, `authController.js`,
`adminController.js`, `maintenanceController.js`, `profileController.js`,
any route files other than `complaintRoutes.js`, and every file under `src/`
(the React frontend). Login, JWT auth, role checks, complaint status flows,
and dashboards are untouched.

**Did touch (additively):**
- `Complaint.image` still holds a plain URL string — old behavior preserved,
  just pointing at Cloudinary now instead of a local base64 blob.
- One new schema field (`imagePublicId`) — has a default, won't break any
  existing document or query.
- One new route (`/upload-image`) — purely additive.

---

## 8. Testing procedure

### 8.1 Server boot check
```bash
npm run dev
```
Look for, in order:
```
MongoDB Connected successfully to host: ccp-cluster-shard-...mongodb.net
Cloudinary configured successfully.
Full-stack server running on http://localhost:3000
```
If `MONGO_URI` is wrong, `db.js` logs the exact error and the API layer
returns `503` on every `/api/*` route except `/api/health` — this was
already built into `server.js` and still applies.
If Cloudinary env vars are missing, you'll see the warning block from
`configureCloudinary()`, and any image-bearing request will fail with a
clear `502 Cloudinary is not configured...` instead of a silent crash.

### 8.2 Functional test — via the UI
1. Log in as a Student.
2. Raise a complaint and attach a photo (< 5MB, jpg/png/webp/gif).
3. Confirm the success toast, then open the complaint.
4. In MongoDB Atlas → Browse Collections → `complaints`, confirm the new
   document has `image` set to an `https://res.cloudinary.com/...` URL and
   `imagePublicId` populated.
5. In the Cloudinary Dashboard → Media Library →
   `campus_complaint_portal/complaints`, confirm the uploaded image appears.
6. As Maintenance/Admin, open the complaint detail view and confirm the
   photo renders (this is the existing `<img src={complaint.image}>` in
   `MaintenanceDashboard.jsx` — now serving from Cloudinary's CDN).
7. Edit the complaint with a new photo → confirm the old Cloudinary asset is
   removed from the Media Library and the new one appears.
8. Delete the complaint → confirm its Cloudinary asset is removed too.

### 8.3 API-level test (curl / Postman)
```bash
# 1. Login to get a JWT
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<student-email>","password":"<password>"}'

# 2. Raise a complaint with a base64 image (existing flow)
curl -X POST http://localhost:3000/api/complaints \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
        "title":"Broken tube light",
        "description":"Tube light flickering in room 204",
        "category":"Electrical",
        "location":"Academic Block A",
        "roomNumber":"204",
        "priority":"Medium",
        "image":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB..."
      }'
# Expect 201, and data.image to be an https://res.cloudinary.com/... URL

# 3. (Bonus) Dedicated multipart upload endpoint
curl -X POST http://localhost:3000/api/complaints/upload-image \
  -H "Authorization: Bearer <TOKEN>" \
  -F "image=@/path/to/photo.jpg"
# Expect 201 with { data: { url, publicId } }

# 4. Retrieve and confirm the image URL is stored/served correctly
curl http://localhost:3000/api/complaints/COMP-001 \
  -H "Authorization: Bearer <TOKEN>"
```

### 8.4 Negative tests (for the report's "validation & error handling" section)
- Submit a non-image base64 string (e.g. a PDF data URI) → expect `400`.
- Submit an oversized image (> 5MB) → expect `400`.
- Temporarily unset a `CLOUDINARY_*` var and restart → expect the startup
  warning, and a `502` on any complaint-with-image request (rest of the API
  keeps working normally).
- Temporarily set an invalid `MONGO_URI` → expect the existing `503`
  "Database connection is not established" behavior on all `/api/*` routes.

---

## 9. Suggested report/demo talking points

- Why Cloudinary over storing images in MongoDB or on local disk: CDN
  delivery, automatic optimization, no server disk-space growth, easy to
  scale horizontally since the Express server no longer needs a persistent
  local filesystem for uploads.
- Why the `image` field stays a string instead of becoming a nested object:
  minimizes blast radius on a shared codebase — teammates' existing frontend
  code needed zero changes.
- Cleanup-on-replace/delete demonstrates awareness of storage-cost hygiene,
  a common evaluation point in cloud-computing coursework.
