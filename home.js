/*
  HOME flow:
  1. The invitation code is verified by Supabase on index.html.
  2. The browser opens home.html directly.
  3. Seu is introduced; the player must accept her.
  4. The beach HOME scene is revealed.
  LYAISKRA is part of the narrative later, not a selectable character.
*/
(() => {
  "use strict";

  const introScreen = document.getElementById("intro-screen");
  const homeScreen = document.getElementById("home-screen");
  const acceptSeuButton = document.getElementById("accept-seu");
  const homeHint = document.getElementById("home-hint");
  const ACCEPTED_KEY = "btp_seu_character_accepted";

  if (!introScreen || !homeScreen || !acceptSeuButton || !homeHint) {
    console.error("HOME setup error: a required element was not found.");
    return;
  }

  function revealHome() {
    introScreen.classList.add("is-hidden");
    homeScreen.classList.remove("is-hidden");
  }

  acceptSeuButton.addEventListener("click", () => {
    try {
      localStorage.setItem(ACCEPTED_KEY, "yes");
    } catch (error) {
      console.warn("Could not save Seu acceptance in this browser.", error);
    }
    revealHome();
  });

  document.querySelectorAll("[data-note]").forEach((button) => {
    button.addEventListener("click", () => {
      homeHint.textContent = button.dataset.note;
    });
  });

  // If Seu was already accepted on this browser, skip the introduction next time.
  try {
    if (localStorage.getItem(ACCEPTED_KEY) === "yes") revealHome();
  } catch (error) {
    // If local storage is unavailable, show the introduction normally.
  }
})();
