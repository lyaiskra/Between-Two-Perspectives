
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
  const newFields = document.querySelector(".auth-extra");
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
    !newFields ||
    !passwordInput ||
    !button ||
    !error ||
    !hint ||
    !window.supabase?.createClient
  ) {
    console.error("The login form could not be initialized.");

    if (error) {
      error.textContent =
        "Account service could not load. Please refresh the page.";
    }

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

  // Always display index.html when opening the main website.
  // A saved session must not skip the introduction screen.

  // The server handles both first-time activation and returning players.
  // Do not require password confirmation for existing accounts.

  function showPasswordFields() {
    newFields.classList.remove("is-hidden");

    passwordInput.required = true;

    if (confirmWrap) {
      confirmWrap.classList.add("is-hidden");
    }

    if (confirmInput) {
      confirmInput.required = false;
      confirmInput.value = "";
    }

    hint.textContent =
      "First visit? Create a password. If your account already exists, use your current password.";
  }

  function hidePasswordFields() {
    newFields.classList.add("is-hidden");

    passwordInput.required = false;
    passwordInput.value = "";

    if (confirmInput) {
      confirmInput.required = false;
      confirmInput.value = "";
    }

    error.textContent = "";

    hint.textContent =
      "Enter your invitation code to continue.";
  }

  codeInput.addEventListener("input", () => {
    error.textContent = "";

    if (codeInput.value.trim().length > 0) {
      showPasswordFields();
    } else {
      hidePasswordFields();
    }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (busy) return;

    const code = codeInput.value.trim();
    const password = passwordInput.value;

    if (!code) {
      error.textContent =
        "Enter your invitation code.";

      codeInput.focus();
      return;
    }

    if (!password) {
      error.textContent =
        "Enter your personal password.";

      passwordInput.focus();
      return;
    }

    if (password.length < 8) {
      error.textContent =
        "Your password must contain at least 8 characters.";

      passwordInput.focus();
      return;
    }

    busy = true;
    button.disabled = true;
    button.textContent = "CHECKING...";
    error.textContent = "";

    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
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

      const { error: sessionError } =
        await client.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token
        });

      if (sessionError) {
        throw sessionError;
      }

      button.textContent = "WELCOME!";

      if (transition) {
        transition.classList.add("active");
        transition.setAttribute("aria-hidden", "false");
      }

      window.setTimeout(() => {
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
          err.message || "Something went wrong.";
      }

      button.disabled = false;
      button.textContent = "CONTINUE";
      busy = false;

    } finally {
      window.clearTimeout(timeout);
    }
  });

  // Initial form state.
  hidePasswordFields();

})();
