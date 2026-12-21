# Plan: separate teacher and student accounts (not built)

Owner goal (2026-12-21): "eventually I would like separate ids and pws for an account".

## Why this is a separate project
Today everything stays in one browser on one device. Logins that work on any device need a server that stores accounts and progress. That means the studio would collect and hold children's information, which `studio/POLICY.md` forbids by default ("No accounts, player names ... Any future export or network sink ... requires owner approval and renewed privacy review"). Under COPPA (amended rule in force since 2025-06-23, compliance by 2026-04-22) and the UK Age Appropriate Design Code, accounts for under-13s need verifiable parental or school consent, a privacy notice, data minimisation, retention limits and deletion on request. Korean users also bring PIPA (consent of a legal guardian for under-14s).

## Recommended shape (lowest-risk)
1. **Teacher accounts only on the server; students get no passwords.** The teacher creates a class and gets a class code. Students pick an anonymous avatar/number on a class page (no names, emails or birthdays). Progress is tied to the class + number.
2. **Store only:** class code, anonymous student number, per-game progress/evidence. No names, free text, audio, images or IP-based analytics.
3. **School-as-consent model:** the teacher/school agrees to terms that cover consent for classroom use; parents can request export/deletion via the teacher.
4. **Retention:** auto-delete class data at the end of the school year unless renewed.
5. **Hosting:** a managed backend in a region acceptable to the owner, with server logs minimised (no IP retention beyond security needs).

## Steps (each needs owner approval where marked)
1. Owner decides: who the accounts are for (one classroom? many schools?) and whether students need their own passwords. **[owner]**
2. Safety & Privacy Reviewer writes the data map and privacy notice; legal review if offered to other schools. **[owner approval; may need paid legal review]**
3. Choose hosting (cost estimate first). **[owner approval to spend]**
4. Build teacher sign-in + class codes; migrate the device-local login as the "offline" fallback.
5. Full QA / accessibility / safety reviews, then a small classroom pilot. **[owner approval to publish]**

Until then, the device-local teacher login and "Next student" reset are the supported classroom flow.
