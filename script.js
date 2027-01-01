
(() => {
  "use strict";

  const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";
  const AUTH_URL = `${SUPABASE_URL}/functions/v1/player-auth`;

  const form = document.getElementById("invitation-form");
  const codeInput = document.getElementById("invitation-code");
  const passwordInput = document.getElementById("new-password");
  const confirmInput = document.getElementById("confirm-password");
  const confirmWrap = document.getElementById("confirm-wrap");
  const button = document.getElementById("unlock-button");
  const error = document.getElementById("error-message");
  const hint = document.getElementById("auth-hint");
  const transition = document.getElementById("transition-screen");

  if (
    !form || !codeInput || !passwordInput ||
    !confirmInput || !confirmWrap || !button ||
    !error || !hint || !transition
  ) {
    console.error("The invitation screen is missing a required element.");
    return;
  }

  if (!window.supabase?.createClient) {
    error.textContent =
      "Account service could not load. Please refresh the page.";
    return;
  }

  const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      }
    }
  );

  let busy = false;

  function updatePasswordHint() {
    const hasCode = codeInput.value.trim().length > 0;

    passwordInput.required = hasCode;
    confirmInput.required = false;

    confirmWrap.classList.toggle("is-hidden", !hasCode);

    hint.textContent = hasCode
      ? "First visit? Create a password and confirm it. Returning player? Enter your current password and leave confirmation blank."
      : "Enter your invitation code to continue.";
  }

  async function checkExistingSession() {
    const { data, error: sessionError } =
      await client.auth.getSession();

    if (sessionError) throw sessionError;

    if (data.session) {
      window.location.replace(
        new URL("./home.html", window.location.href).href
      );
    }
  }

  checkExistingSession().catch((err) => {
    console.warn("Could not check the existing session", err);
  });

  codeInput.addEventListener("input", () => {
    error.textContent = "";
    updatePasswordHint();
  });

  passwordInput.addEventListener("input", () => {
    error.textContent = "";
  });

  confirmInput.addEventListener("input", () => {
    error.textContent = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (busy) return;

    const code = codeInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    if (!code) {
      error.textContent = "Enter your invitation code.";
      codeInput.focus();
      return;
    }

    if (!password) {
      error.textContent = "Enter your personal password.";
      passwordInput.focus();
      return;
    }

    if (password.length < 8) {
      error.textContent =
        "Your password must contain at least 8 characters.";
      passwordInput.focus();
      return;
    }

    if (confirmPassword && password !== confirmPassword) {
      error.textContent = "Your passwords do not match.";
      confirmInput.focus();
      return;
    }

    busy = true;
    button.disabled = true;
    button.textContent = "CHECKING...";
    error.textContent = "";

    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, 20000);

    try {
      const response = await fetch(AUTH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_KEY
        },
        body: JSON.stringify({
          code,
          password,
          confirmPassword
        }),
        signal: controller.signal
      });

      const result = await response.json().catch(() => ({}));

      if (
        !response.ok ||
        !result.session?.access_token ||
        !result.session?.refresh_token
      ) {
        throw new Error(
          result.message ||
          "We couldn't verify your access. Please check your details."
        );
      }

      const { error: sessionError } =
        await client.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token
        });

      if (sessionError) throw sessionError;

      button.textContent = "WELCOME!";

      transition.classList.add("active");
      transition.setAttribute("aria-hidden", "false");

      window.setTimeout(() => {
        window.location.assign(
          new URL("./home.html", window.location.href).href
        );
      }, 850);

    } catch (err) {
      console.error("Player authentication failed", err);

      error.textContent =
        err.name === "AbortError"
          ? "Connection timed out. Please try again."
          : (err.message || "Something went wrong. Please try again.");

      button.disabled = false;
      button.textContent = "CONTINUE";
      busy = false;

    } finally {
      window.clearTimeout(timeoutId);
    }
  });

  updatePasswordHint();
})();
