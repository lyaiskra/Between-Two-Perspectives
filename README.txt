BETWEEN TWO PERSPECTIVES — FIRST AUTHENTICATION IMPLEMENTATION

WHAT CHANGED
- Keeps invitation.png and the existing invitation scene styling.
- Adds code + personal password fields on the invitation screen.
- Adds a SEU profile modal from WELCOME, SEU in Home.
- Keeps the existing beach background and first-time character introduction.
- Adds creator.html with the same brand styling and a separate creator login.
- Adds Supabase Edge Function source at supabase/functions/player-auth/index.ts.
- Adds initial database schema at supabase/setup.sql.

IMPORTANT: THIS PACKAGE IS NOT LIVE UNTIL THE SUPABASE STEPS BELOW ARE COMPLETED.

SUPABASE SETUP
1. In Supabase SQL Editor, run supabase/setup.sql.
2. In Project Settings > Edge Functions > Secrets, set: INVITATION_CODE (same current invitation secret), SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY. The service-role key must ONLY be a server secret; never put it in frontend files.
3. Deploy the Edge Function named player-auth from supabase/functions/player-auth.
4. Create LYAISKRA's own user in Authentication > Users using an email/password you control. Copy that user's UUID.
5. Run the creator profile INSERT statement at the bottom of setup.sql, replacing YOUR-AUTH-USER-UUID with that UUID.
6. Publish all root files to GitHub Pages. Keep the supabase folder in the repository for deployment source, but deploy the function through Supabase CLI or dashboard.

PLAYER LOGIN BEHAVIOR
- SEU enters the invitation code and creates a password on first account creation.
- The same code and password are used on later visits.
- The Edge Function checks the invitation code and uses Supabase Auth for the password.
- The internal email alias is an implementation detail; SEU does not see it.

CURRENT LIMITATIONS / NEXT IMPLEMENTATION STEP
- The recovery flows (creator-assisted reset and one-time recovery code) are NOT implemented in this first package. They need a separate secure recovery Edge Function and creator reset controls. Do not advertise recovery as available yet.
- The creator dashboard is an initial read-only overview. It does not yet have full account-management tools.
- No chapters exist yet, so progress starts empty. The schema reserves arrays for completed chapters, memories, achievements and decisions.
- The creator dashboard and SEU profile read progress through RLS. The creator role must be assigned manually as described above.
- The current Edge Function uses one invitation code from INVITATION_CODE. Protect that code and do not share it publicly.

SECURITY NOTES
- Never expose SUPABASE_SERVICE_ROLE_KEY in HTML, JS, GitHub Pages, or chat.
- The public/publishable key in frontend is expected; it is not a secret.
- Before production use, configure rate limiting/abuse protection for player-auth and test the account activation flow in a private browser.
