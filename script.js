(() => {
  "use strict";
  const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";
  const AUTH_URL = `${SUPABASE_URL}/functions/v1/player-auth`;
  const form = document.getElementById("invitation-form");
  const codeInput = document.getElementById("invitation-code");
  const newFields = document.getElementById("new-account-fields");
  const passwordInput = document.getElementById("new-password");
  const confirmInput = document.getElementById("confirm-password");
  const button = document.getElementById("unlock-button");
  const error = document.getElementById("error-message");
  const hint = document.getElementById("auth-hint");
  const transition = document.getElementById("transition-screen");
  if (!form || !codeInput || !passwordInput || !confirmInput || !button || !error || !hint || !transition || !window.supabase?.createClient) {
    if (error) error.textContent = "Account service could not load. Please refresh the page.";
    return;
  }
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  let busy = false;
  let accountExists = false;

  async function checkExistingSession() {
    const { data: { session } } = await client.auth.getSession();
    if (session) window.location.replace(new URL("./home.html", location.href).href);
  }
  checkExistingSession().catch(console.warn);

  async function detectAccount() {
    // The server does not reveal account existence. Keep the existing first-visit
    // confirmation flow, while ensuring the wrapper exists before changing it.
    accountExists = false;
    if (!newFields) return;
    newFields.classList.remove("is-hidden");
    const confirmWrap = document.getElementById("confirm-wrap");
    if (confirmWrap) confirmWrap.classList.remove("is-hidden");
    passwordInput.required = true;
    confirmInput.required = true;
    hint.textContent = "First visit? Create a password and confirm it. Returning player? Enter your current password.";
  }
  codeInput.addEventListener("input", () => {
    error.textContent = "";
    if (codeInput.value.trim().length > 0) detectAccount();
    else {
      const confirmWrap = document.getElementById("confirm-wrap");
      if (confirmWrap) confirmWrap.classList.add("is-hidden");
      passwordInput.required = true;
      confirmInput.required = false;
      hint.textContent = "Enter your invitation code to continue.";
    }
  });
  // Password fields are shown after the invitation code is entered; existing players use the same fields.
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    const code = codeInput.value.trim();
    const password = passwordInput.value;
    const confirm = confirmInput.value;
    if (!code || !password) { error.textContent = "Enter your invitation code and password."; return; }
    if (password.length < 8) { error.textContent = "Your password must contain at least 8 characters."; return; }
    if (password !== confirm) { error.textContent = "Your passwords do not match."; confirmInput.focus(); return; }
    busy = true; button.disabled = true; button.textContent = "CHECKING..."; error.textContent = "";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(AUTH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": SUPABASE_KEY },
        body: JSON.stringify({ code, password }), signal: controller.signal
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.session?.access_token || !result.session?.refresh_token) {
        throw new Error(result.message || "We couldn't verify your access. Please check your details.");
      }
      const { error: sessionError } = await client.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token
      });
      if (sessionError) throw sessionError;
      button.textContent = "WELCOME!";
      transition.classList.add("active"); transition.setAttribute("aria-hidden", "false");
      setTimeout(() => location.assign(new URL("./home.html", location.href).href), 850);
    } catch (err) {
      console.error("Player authentication failed", err);
      error.textContent = err.name === "AbortError" ? "Connection timed out. Please try again." : (err.message || "Something went wrong.");
      button.disabled = false; button.textContent = "CONTINUE"; busy = false;
    } finally { clearTimeout(timeout); }
  });
})();
