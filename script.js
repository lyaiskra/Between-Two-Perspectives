/*
  INVITATION -> HOME
  Conserva la verificación original con Supabase.
  No hay contraseña local ni segundo acceso.
*/
(() => {
  "use strict";

  const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";
  const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/verify-invitation`;

  const form = document.getElementById("invitation-form");
  const passwordInput = document.getElementById("invitation-code");
  const unlockButton = document.getElementById("unlock-button");
  const errorMessage = document.getElementById("error-message");
  const transitionScreen = document.getElementById("transition-screen");

  if (!form || !passwordInput || !unlockButton || !errorMessage || !transitionScreen) {
    console.error("Invitation setup error: one or more required HTML elements were not found.");
    return;
  }

  let isVerifying = false;

  function showError(message) {
    errorMessage.textContent = message;
    unlockButton.disabled = false;
    unlockButton.textContent = "START GAME";
    isVerifying = false;
  }

  function goToHome() {
    unlockButton.textContent = "WELCOME!";
    transitionScreen.classList.add("active");
    transitionScreen.setAttribute("aria-hidden", "false");

    // Relative to the current GitHub Pages project URL:
    // /Between-Two-Perspectives/ -> /Between-Two-Perspectives/home.html
    window.setTimeout(() => {
      window.location.assign(new URL("./home.html", window.location.href).href);
    }, 900);
  }

  async function verifyInvitation(event) {
    event.preventDefault();
    if (isVerifying) return;

    const enteredCode = passwordInput.value.trim();
    if (!enteredCode) {
      showError("Please enter your invitation code.");
      passwordInput.focus();
      return;
    }

    isVerifying = true;
    unlockButton.disabled = true;
    unlockButton.textContent = "CHECKING...";
    errorMessage.textContent = "";

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_KEY
        },
        body: JSON.stringify({ code: enteredCode }),
        signal: controller.signal
      });

      const responseText = await response.text();
      let result = null;

      try {
        result = responseText ? JSON.parse(responseText) : null;
      } catch {
        throw new Error("The invitation server returned an unreadable response.");
      }

      if (!response.ok) {
        throw new Error(result?.message || `Verification failed (HTTP ${response.status}).`);
      }

      if (result?.valid !== true) {
        throw new Error(result?.message || "Incorrect invitation code. Please try again.");
      }

      goToHome();
    } catch (error) {
      console.error("Invitation verification failed:", error);

      if (error.name === "AbortError") {
        showError("The connection timed out. Please try again.");
      } else if (error.message === "Failed to fetch") {
        showError("Could not connect to the invitation server. Check your connection and try again.");
      } else {
        showError(error.message || "Something went wrong. Please try again.");
      }
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  form.addEventListener("submit", verifyInvitation);
})();
