```javascript
(() => {
  "use strict";

  const SUPABASE_URL =
    "https://vqjtuxhrcbjcgbjwtvro.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";

  const AUTH_URL =
    `${SUPABASE_URL}/functions/v1/player-auth`;

  const form = document.getElementById("invitation-form");
  const codeInput = document.getElementById("invitation-code");
  const authExtra = document.getElementById("auth-extra");
  const passwordInput = document.getElementById("new-password");
  const confirmWrap = document.getElementById("confirm-wrap");
  const confirmInput = document.getElementById("confirm-password");
  const button = document.getElementById("unlock-button");
  const error = document.getElementById("error-message");
  const hint = document.getElementById("auth-hint");
  const transition = document.getElementById("transition-screen");

  if (
    !form ||
    !codeInput ||
    !authExtra ||
    !passwordInput ||
    !confirmWrap ||
    !confirmInput ||
    !button ||
    !error ||
    !hint ||
    !transition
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

  // Always show the invitation screen when the website is opened.
  // A saved session must not skip the invitation screen.
  authExtra.classList.add("is-hidden");
  confirmWrap.classList.add("is-hidden");

  passwordInput.required = false;
  confirmInput.required = false;

  // Show the password fields after the invitation code is entered.
  codeInput.addEventListener("input", () => {
    error.textContent = "";

    if (codeInput.value.trim().length > 0) {
      authExtra.classList.remove("is-hidden");
      confirmWrap.classList.remove("is-hidden");

      passwordInput.required = true;
      confirmInput.required = true;

      hint.textContent =
        "First visit? Create a password. Returning? Enter your current password in both fields.";
    } else {
      authExtra.classList.add("is-hidden");
      confirmWrap.classList.add("is-hidden");

      passwordInput.required = false;
      confirmInput.required = false;

      passwordInput.value = "";
      confirmInput.value = "";

      hint.textContent =
        "Enter your invitation code to continue.";
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (busy) return;

    const code = codeInput.value.trim();
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    error.textContent = "";

    if (!code) {
      error.textContent = "Enter your invitation code.";
      codeInput.focus();
      return;
    }

    if (!password) {
      error.textContent = "Enter your password.";
      passwordInput.focus();
      return;
    }

    if (password.length < 8) {
      error.textContent =
        "Your password must contain at least 8 characters.";
      passwordInput.focus();
      return;
    }

    if (password !== confirm) {
      error.textContent = "Your passwords do not match.";
      confirmInput.focus();
      return;
    }

    busy = true;
    button.disabled = true;
    button.textContent = "CHECKING...";

    const controller = new AbortController();

    const timeout = setTimeout(() => {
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
          password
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

      const { error: sessionError } = await client.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token
      });

      if (sessionError) {
        throw sessionError;
      }

      button.textContent = "WELCOME!";

      transition.classList.add("active");
      transition.setAttribute("aria-hidden", "false");

      setTimeout(() => {
        window.location.assign(
          new URL("./home.html", window.location.href).href
        );
      }, 850);

    } catch (err) {
      console.error("Player authentication failed:", err);

      if (err.name === "AbortError") {
        error.textContent =
          "Connection timed out. Please try again.";
      } else {
        error.textContent =
          err.message || "Something went wrong. Please try again.";
      }

      button.disabled = false;
      button.textContent = "CONTINUE";
      busy = false;

    } finally {
      clearTimeout(timeout);
    }
  });
})();
```
