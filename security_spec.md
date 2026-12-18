# ANU Technologies CMS – Security Specification

## Data Invariants
1. Only an authenticated, verified admin (UID in `/admins/{uid}` or verified owner email `pravallikap626@gmail.com` / `arunapasagadugula@gmail.com`) may write to `gallery`, `courses`, `settings`, update/delete `reviews`, or read/update/delete `enquiries`.
2. Public visitors can ONLY read `gallery`, `courses` where `published == true`, `reviews` where `status == 'approved'`, and `settings/site` + `settings/contact`.
3. Public visitors can ONLY create `reviews` with `status == 'pending'`, integer `rating` 1..5, and strict allowlisted keys. They cannot read pending/rejected reviews, approve reviews, or change existing ratings.
4. Public visitors can create `enquiries` with `status == 'new'` and strict allowlisted keys, and can never read, list, update, or delete any enquiry (PII isolation).
5. All string fields enforce explicit `.size()` bounds; all list fields enforce `.size() <= MAX` and check element 0 type; all `createdAt` / `updatedAt` timestamps must equal `request.time`.
6. Document IDs match `^[a-zA-Z0-9_-]+$` and length `<= 128`.
7. Admin accounts cannot be created or self-promoted via client Firestore writes (`/admins/{uid}` denies all client writes).
8. Firebase Storage restricts uploads under `gallery/` and `courses/` to authenticated admins, `image/*` MIME types (`jpeg`, `png`, `webp`, `gif`), and max size 5 MB.

## Adversarial Test Cases ("Dirty Dozen")
1. Anonymous user attempts to write a `gallery` item -> DENIED.
2. Non-admin authenticated user attempts to delete a `course` -> DENIED.
3. Visitor submits a `review` with `status: 'approved'` -> DENIED.
4. Visitor submits a `review` with `rating: 6` or `rating: 0` or `rating: "5"` -> DENIED.
5. Visitor submits a `review` with an extra shadow field `isVerified: true` -> DENIED.
6. Visitor attempts to `list` all `reviews` without filtering `status == 'approved'` -> DENIED.
7. Non-admin authenticated user attempts to `list` or `get` `enquiries` -> DENIED (PII leak blocked).
8. Attacker with unverified email matching admin email attempts admin write -> DENIED (`email_verified == true` required).
9. Attacker attempts to write `/admins/{uid}` to promote themselves -> DENIED.
10. Visitor submits an `enquiry` with `status: 'contacted'` or 20KB `message` -> DENIED.
11. Admin or attacker attempts to change `createdAt` on an existing `course` or `enquiry` -> DENIED (immutable).
12. Visitor uploads a non-image executable or >5MB file to Firebase Storage -> DENIED.
