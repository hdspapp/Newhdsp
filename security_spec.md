# Security Specification: HDSP Karachi CMS & Public Site

1. **Roles & Authorization:**
   - **Public (Unauthenticated):** May read active public catalog collections (`/categories`, `/reviews`, `/pricing`), published blog posts (`/blogs` where `published == true`), public business contact information (`/settings/site`), and `/test/connection` health check. Cannot read draft blogs, admin records, or perform any writes.
   - **Admin (`hdsp1285@gmail.com` with verified email, OR UID listed in `/admins/{uid}`):** Full CRUD (create, read, update, delete) on `categories`, `reviews`, `blogs`, `pricing`, `settings/site`, and `admins`.

2. **Schema & Integrity Enforcement:**
   - Catch-all default deny rule at the top of `firestore.rules`.
   - Strict `hasAll` and `hasOnly` field checks via standalone `isValid[Entity](data)` validators on both `create` and `update`.
   - Server timestamp enforcement (`createdAt == request.time`, `updatedAt == request.time`) and `createdAt` immutability on `update`.
   - String length limits, safe URL validation (`https://...` or `/...` relative paths), integer range checks (`rating` 1..5, `sortOrder` 0..1000), and bounded list lengths (`duties`, `qualifications`, `verificationBadges`, `tags`).
   - Document path ID safety (`isValidId`) on all single-document rules.
