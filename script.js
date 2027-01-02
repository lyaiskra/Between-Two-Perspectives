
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
  const confirmWrap = document.getElementById("confirm-wrap");
  const button = document.getElementById("unlock-button");
  const error = document.getElementById("error-message");
  const hint = document.getElementById("auth-hint");
  const transition = document.getElementById("transition-screen");

  if (
    !form || !codeInput || !newFields || !passwordInput ||
    !confirmInput || !confirmWrap || !button || !error ||
    !hint || !transition || !window.supabase?.createClient
  ) {
    console.error("Player authentication could not initialize.");
    if (error) {
      error.textContent = "Account service could not load. Please refresh the page.";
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
  let stage = "code";
  let accountExists = false;

  async function checkExistingSession() {
    const { data, error: sessionError } = await client.auth.getSession();

    if (sessionError) throw sessionError;

    if (data.session) {
      window.location.replace(
        new URL("./home.html", location.href).href
      );
    }
  }

  checkExistingSession().catch(console.error);

  function resetForm() {
    stage = "code";
    accountExists = false;

    newFields.classList.add("is-hidden");
    confirmWrap.classList.add("is-hidden");

    passwordInput.required = false;
    confirmInput.required = false;

    passwordInput.value = "";
    confirmInput.value = "";

    button.textContent = "CONTINUE";
    hint.textContent = "Enter your invitation code to continue.";
  }

  codeInput.addEventListener("input", () => {
    error.textContent = "";

    if (stage !== "code") {
      resetForm();
    }
  });

  async function sendRequest(payload) {
    const response = await fetch(AUTH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong.");
    }

    return result;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (busy) return;

    const code = codeInput.value.trim();

    if (!code) {
      error.textContent = "Enter your invitation code.";
      return;
    }

    busy = true;
    button.disabled = true;
    error.textContent = "";

    try {
      if (stage === "code") {
        button.textContent = "CHECKING...";

        const result = await sendRequest({
          action: "check",
          code
        });

        accountExists = result.accountExists === true;

        newFields.classList.remove("is-hidden");
        passwordInput.required = true;

        if (accountExists) {
          confirmWrap.classList.add("is-hidden");
          confirmInput.required = false;
          confirmInput.value = "";

          passwordInput.autocomplete = "current-password";
          hint.textContent = "Welcome back! Enter your password.";
          button.textContent = "LOG IN";
        } else {
          confirmWrap.classList.remove("is-hidden");
          confirmInput.required = true;

          passwordInput.autocomplete = "new-password";
          hint.textContent = "First visit! Create and confirm your password.";
          button.textContent = "CREATE ACCOUNT";
        }

        stage = "password";
        passwordInput.focus();
        return;
      }

      const password = passwordInput.value;
      const confirmPassword = confirmInput.value;

      if (password.length < 8) {
        throw new Error("Your password must contain at least 8 characters.");
      }

      if (!accountExists && password !== confirmPassword) {
        confirmInput.focus();
        throw new Error("Your passwords do not match.");
      }

      button.textContent = "CHECKING...";

      const payload = {
        action: "authenticate",
        code,
        password
      };

      if (!accountExists) {
        payload.confirmPassword = confirmPassword;
      }

      const result = await sendRequest(payload);

      if (
        !result.session?.access_token ||
        !result.session?.refresh_token
      ) {
        throw new Error("We couldn't complete your login.");
      }

      const { error: sessionError } = await client.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token
      });

      if (sessionError) throw sessionError;

      button.textContent = "WELCOME!";
      transition.classList.add("active");
      transition.setAttribute("aria-hidden", "false");

      setTimeout(() => {
        location.assign(new URL("./home.html", location.href).href);
      }, 850);

    } catch (err) {
      console.error("Player authentication failed:", err);
      error.textContent = err.message || "Something went wrong.";

      button.textContent =
        stage === "code"
          ? "CONTINUE"
          : accountExists
            ? "LOG IN"
            : "CREATE ACCOUNT";

    } finally {
      busy = false;
      button.disabled = false;
    }
  });

  resetForm();
})();
