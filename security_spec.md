# CompetiGol Security Specification

## 1. Data Invariants
1. **PII Isolation**: `email`, `fullName`, `rut`, and `phone` live exclusively under `/users/{userId}` and are readable/writable only by `request.auth.uid == userId` or an admin. `/publicProfiles/{userId}` stores only public sports attributes (username, initials, league, points, reputation).
2. **Identity Integrity**: Every document carrying `uid`, `ownerId`, `organizerUid`, `authorUid`, or `reporterUid` must match `request.auth.uid` on creation and remain immutable on update.
3. **No Self-Assigned Admin/Privileges**: `/users/{userId}.role` is strictly pinned to `'user'` on creation and immutable on client update. Admin access requires document existence in `/admins/{uid}`.
4. **Master Gate & Existence Checks**: Subcollection writes (`/teams/{teamId}/members`, `/matches/{matchId}/participants`, `/matches/{matchId}/messages`, `/matches/{matchId}/ratings`, `/tournaments/{tournamentId}/enrollments`) verify parent document existence via `exists()` or `get()`.
5. **Strict Timestamps & Bounds**: Every string has `.size()` bounds, every array is bounded (`<= 10`), document IDs match `^[a-zA-Z0-9_\-]+$`, and `createdAt`/`updatedAt` must equal `request.time`.
6. **Terminal State Locking**: Once a match reaches `status: 'completed'`, non-admin updates are denied.

## 2. The "Dirty Dozen" Attack Payloads
1. **PII Snooping**: User B attempts `get /users/userA`. Expected: `PERMISSION_DENIED`.
2. **Role Escalation**: User A attempts `create /users/userA` with `{ role: "admin" }`. Expected: `PERMISSION_DENIED`.
3. **Ghost Field Shadow Update**: User A attempts `update /publicProfiles/userA` adding `{ isVerified: true, extraHack: 1 }`. Expected: `PERMISSION_DENIED`.
4. **ID Poisoning**: User A attempts `create /matches/<1500-char-id>` or `id` containing spaces/slashes. Expected: `PERMISSION_DENIED`.
5. **Impersonated Organizer**: User A creates `/matches/m1` with `organizerUid: "userB"`. Expected: `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: User A creates `/matches/m1/messages/msg1` with `createdAt: Timestamp(2099-01-01)`. Expected: `PERMISSION_DENIED`.
7. **Unverified Email Write**: User A with `email_verified: false` creates `/teams/t1`. Expected: `PERMISSION_DENIED`.
8. **Orphan Subcollection Write**: User A writes `/matches/nonexistent/messages/msg1`. Expected: `PERMISSION_DENIED`.
9. **Unauthorized Team Kick**: Non-owner User B deletes `/teams/teamA/members/memberC`. Expected: `PERMISSION_DENIED`.
10. **Completed Match Tampering**: Organizer updates score on a match where `status == 'completed'`. Expected: `PERMISSION_DENIED`.
11. **Report Enumeration**: User B runs `list /reports` without `where('reporterUid', '==', 'userB')`. Expected: `PERMISSION_DENIED`.
12. **Unbounded Array / Value Poisoning**: User A updates `/publicProfiles/userA` with `tags` of length 25 or a non-string tag. Expected: `PERMISSION_DENIED`.
