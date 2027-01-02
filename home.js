(() => {
  "use strict";

  const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";

  const previewMode = new URLSearchParams(location.search).get("preview") === "1";

  const introScreen = document.getElementById("intro-screen");
  const homeScreen = document.getElementById("home-screen");
  const acceptButton = document.getElementById("accept-seu");
  const homeHint = document.getElementById("home-hint");

  const openProfile = document.getElementById("open-profile");
  const backdrop = document.getElementById("profile-backdrop");
  const closeProfile = document.getElementById("close-profile");
  const logoutButton = document.getElementById("player-logout");
  const profileStatus = document.getElementById("profile-status");

  const giftButton = document.getElementById("new-year-gift");
  const giftBackdrop = document.getElementById("gift-backdrop");
  const closeGift = document.getElementById("close-gift");
  const collectGiftButton = document.getElementById("collect-gift");
  const giftStatus = document.getElementById("gift-status");

  const momentsBackdrop = document.getElementById("moments-backdrop");
  const openMoments = document.getElementById("open-special-moments");
  const closeMoments = document.getElementById("close-moments");
  const momentsList = document.getElementById("moments-list");

  const openNewspaper = document.getElementById("open-newspaper");
  const newspaperBackdrop = document.getElementById("newspaper-backdrop");
  const closeNewspaper = document.getElementById("close-newspaper");

  const openStories = document.getElementById("open-stories");
  const comingSoonBackdrop = document.getElementById("coming-soon-backdrop");
  const closeComingSoon = document.getElementById("close-coming-soon");
  const comingSoonOk = document.getElementById("coming-soon-ok");

  let navigationReturnFocus = null;

  const ACCEPTED_KEY_PREFIX = "btp_seu_character_accepted";
  const EVENT_ID = "new-year-2027-letter";

  const EVENT_RECORD = {
    id: EVENT_ID,
    title: "A New Year's Letter",
    image: "new-year-letter.png",
    collected_at: null
  };

  if (!introScreen || !homeScreen || !acceptButton || !homeHint) {
    console.error("The required HOME elements could not be found.");
    return;
  }

  // PREVIEW MODE
  // This mode never connects to or modifies the real player account.

  const client = !previewMode && window.supabase?.createClient(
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

  let currentUser = null;
  let progressData = {};
  let previewCollected = false;

  let homeIsVisible = false;
  let progressReady = previewMode;

  let giftRevealTimer = null;
  let giftRevealScheduled = false;
  let giftRevealElapsed = false;

  let giftReturnFocus = null;

  if (previewMode) {
    document.body.classList.add("preview-mode");

    document.getElementById("preview-banner")
      ?.classList.remove("is-hidden");

    logoutButton?.classList.add("is-hidden");

    if (profileStatus) {
      profileStatus.textContent =
        "Preview only — this is not SEU’s saved account.";
    }
  }

  // CHECK WHETHER THE LETTER HAS BEEN COLLECTED

  function isGiftCollected() {
    if (previewMode) {
      return previewCollected;
    }

    return (
      Array.isArray(progressData.special_moments) &&
      progressData.special_moments.some(item => item.id === EVENT_ID)
    );
  }

  // CONTROL THE GIFT BUTTON ON HOME

  function showHomeEvent() {
    if (!giftButton) return;

    const letterIsOpen =
      giftBackdrop &&
      !giftBackdrop.classList.contains("is-hidden");

    const shouldHide =
      !homeIsVisible ||
      !progressReady ||
      !giftRevealElapsed ||
      isGiftCollected() ||
      letterIsOpen;

    giftButton.classList.toggle("is-hidden", shouldHide);
  }

  // WAIT 2.2 SECONDS AFTER ENTERING HOME

  function scheduleHomeEvent() {
    showHomeEvent();

    if (
      !homeIsVisible ||
      !progressReady ||
      giftRevealScheduled ||
      isGiftCollected()
    ) {
      return;
    }

    giftRevealScheduled = true;

    giftRevealTimer = window.setTimeout(() => {
      giftRevealElapsed = true;
      showHomeEvent();
    }, 2200);
  }

  // ENTER HOME

  function revealHome() {
    introScreen.classList.add("is-hidden");
    homeScreen.classList.remove("is-hidden");

    homeIsVisible = true;

    scheduleHomeEvent();
  }

  // EACH ACCOUNT HAS ITS OWN CHARACTER ACCEPTANCE

  function getAcceptedKey(user) {
    if (!user?.id) return null;
    return `${ACCEPTED_KEY_PREFIX}:${user.id}`;
  }

  acceptButton.addEventListener("click", () => {
    if (!previewMode) {
      const acceptedKey = getAcceptedKey(currentUser);

      if (!acceptedKey) {
        homeHint.textContent = "Your account is still loading. Please wait a moment.";
        return;
      }

      try {
        localStorage.setItem(acceptedKey, "yes");
      } catch (error) {
        console.warn("The character choice could not be saved.", error);
      }
    }

    revealHome();
  });

  // NEWSPAPER

  function showNewspaper() {
    navigationReturnFocus = openNewspaper;

    newspaperBackdrop?.classList.remove("is-hidden");
    newspaperBackdrop?.setAttribute("aria-hidden", "false");

    closeNewspaper?.focus();
  }

  function hideNewspaper() {
    newspaperBackdrop?.classList.add("is-hidden");
    newspaperBackdrop?.setAttribute("aria-hidden", "true");

    if (
      navigationReturnFocus &&
      document.contains(navigationReturnFocus)
    ) {
      navigationReturnFocus.focus();
    }
  }

  openNewspaper?.addEventListener("click", showNewspaper);
  closeNewspaper?.addEventListener("click", hideNewspaper);

  newspaperBackdrop?.addEventListener("click", event => {
    if (event.target === newspaperBackdrop) {
      hideNewspaper();
    }
  });

  // STORIES — COMING SOON

  function showComingSoon() {
    navigationReturnFocus = openStories;

    comingSoonBackdrop?.classList.remove("is-hidden");
    comingSoonBackdrop?.setAttribute("aria-hidden", "false");

    comingSoonOk?.focus();
  }

  function hideComingSoon() {
    comingSoonBackdrop?.classList.add("is-hidden");
    comingSoonBackdrop?.setAttribute("aria-hidden", "true");

    if (
      navigationReturnFocus &&
      document.contains(navigationReturnFocus)
    ) {
      navigationReturnFocus.focus();
    }
  }

  openStories?.addEventListener("click", showComingSoon);
  closeComingSoon?.addEventListener("click", hideComingSoon);
  comingSoonOk?.addEventListener("click", hideComingSoon);

  comingSoonBackdrop?.addEventListener("click", event => {
    if (event.target === comingSoonBackdrop) {
      hideComingSoon();
    }
  });

  // LOAD PLAYER PROGRESS

  async function getProgress() {
    if (previewMode) {
      return {
        data: null,
        user: null
      };
    }

    if (!client) {
      throw new Error("The account connection is unavailable.");
    }

    const {
      data: { user },
      error: userError
    } = await client.auth.getUser();

    if (userError || !user) {
      throw new Error(
        "Your session could not be verified. Please sign in again."
      );
    }

    currentUser = user;

    const { data, error } = await client
      .from("player_progress")
      .select("progress_data,current_chapter,current_checkpoint")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    progressData = data?.progress_data || {};

    return {
      data,
      user
    };
  }

  // SPECIAL MOMENTS

  function renderMoments() {
    if (!momentsList) return;

    const items = previewMode
      ? (
          previewCollected
            ? [{ ...EVENT_RECORD, collected_at: "Preview" }]
            : []
        )
      : (progressData.special_moments || []);

    momentsList.replaceChildren();

    if (!items.length) {
      const empty = document.createElement("p");

      empty.className = "moments-empty";
      empty.textContent =
        "Your collected memories will live here.";

      momentsList.append(empty);
      return;
    }

    items.forEach(item => {
      const card = document.createElement("div");
      card.className = "moment-item";

      const image = document.createElement("img");
      image.src = "./new-year-letter.png";
      image.alt = "Pixel-art New Year's letter";

      const title = document.createElement("span");
      title.textContent = item.title || "A Special Moment";

      const view = document.createElement("button");
      view.type = "button";
      view.className = "pixel-button moment-view";
      view.textContent = "VIEW LETTER";

      view.addEventListener("click", () => {
        hideMoments();
        showGift(true, openMoments);
      });

      card.append(image, title, view);
      momentsList.append(card);
    });
  }

  // REFRESH PROGRESS AND PROFILE COUNTERS

  async function refreshProgress() {
    if (previewMode) {
      // Preview must show the character introduction.
      introScreen.classList.remove("is-hidden");
      homeScreen.classList.add("is-hidden");
      homeIsVisible = false;

      document.getElementById("chapter-count").textContent = "0";
      document.getElementById("memory-count").textContent = "0";
      document.getElementById("achievement-count").textContent = "0";

      document.getElementById("profile-progress-text").textContent =
        "Demo profile — chapters and memories will appear here as the story is built.";

      progressReady = true;

      document.getElementById("memory-count").textContent =
        String(previewCollected ? 1 : 0);

      renderMoments();
      scheduleHomeEvent();

      return;
    }

    try {
      const { data, user } = await getProgress();
      const d = progressData;
      const acceptedKey = getAcceptedKey(user);

      let hasAcceptedCharacter = false;

      try {
        hasAcceptedCharacter =
          acceptedKey !== null && localStorage.getItem(acceptedKey) === "yes";
      } catch (storageError) {
        console.warn("The character choice could not be read.", storageError);
      }

      if (hasAcceptedCharacter) {
        // The intro starts hidden in home.html.
        // This prevents it from flashing while the choice is checked.
        revealHome();
      } else {
        // First visit for this account: show the character choice.
        homeScreen.classList.add("is-hidden");
        introScreen.classList.remove("is-hidden");
        homeIsVisible = false;
      }

      document.getElementById("chapter-count").textContent =
        String((d.completed_chapters || []).length);

      document.getElementById("memory-count").textContent =
        String(
          (d.memories || []).length +
          (d.special_moments || []).length
        );

      document.getElementById("achievement-count").textContent =
        String((d.achievements || []).length);

      if (data?.current_chapter) {
        document.getElementById("profile-progress-text").textContent =
          `Current chapter: ${data.current_chapter}`;
      }

      progressReady = true;

      renderMoments();
      scheduleHomeEvent();

    } catch (error) {
      console.warn("Progress could not be loaded", error);

      progressReady = false;

      // If the session cannot be verified, don't leave both screens hidden.
      homeScreen.classList.add("is-hidden");
      introScreen.classList.remove("is-hidden");
      homeIsVisible = false;

      showHomeEvent();

      if (profileStatus) {
        profileStatus.textContent =
          "Progress is temporarily unavailable.";
      }
    }
  }

  // OPEN THE GIFT LETTER

  function showGift(asMemory = false, returnFocus = giftButton) {
    giftReturnFocus = returnFocus;

    const eyebrow =
      giftBackdrop?.querySelector(".gift-eyebrow");

    const title =
      document.getElementById("gift-title");

    if (eyebrow) {
      eyebrow.textContent = asMemory
        ? "A SAVED SPECIAL MOMENT"
        : "A NEW YEAR'S GIFT";
    }

    if (title) {
      title.textContent = asMemory
        ? "A memory to keep ♡"
        : "A letter for you ♡";
    }

    if (collectGiftButton) {
      collectGiftButton.classList.toggle(
        "is-hidden",
        asMemory
      );

      collectGiftButton.disabled = false;
    }

    if (giftStatus) {
      giftStatus.textContent = asMemory
        ? "Collected with love ♡"
        : "";
    }

    // Hide the gift box while the letter is open.
    giftButton?.classList.add("is-hidden");

    giftBackdrop?.classList.remove("is-hidden");
    giftBackdrop?.setAttribute("aria-hidden", "false");

    closeGift?.focus();
  }

  // CLOSE THE LETTER

  function hideGift() {
    giftBackdrop?.classList.add("is-hidden");
    giftBackdrop?.setAttribute("aria-hidden", "true");

    // The gift returns only if it has not been collected.
    showHomeEvent();

    if (
      giftReturnFocus &&
      document.contains(giftReturnFocus)
    ) {
      giftReturnFocus.focus();

    } else if (
      giftButton &&
      !giftButton.classList.contains("is-hidden")
    ) {
      giftButton.focus();
    }
  }

  // OPEN SPECIAL MOMENTS

  function showMoments() {
    refreshProgress().finally(() => {
      renderMoments();

      momentsBackdrop?.classList.remove("is-hidden");
      momentsBackdrop?.setAttribute("aria-hidden", "false");

      closeMoments?.focus();
    });
  }

  function hideMoments() {
    momentsBackdrop?.classList.add("is-hidden");
    momentsBackdrop?.setAttribute("aria-hidden", "true");

    openMoments?.focus();
  }

  // GIFT BUTTON EVENT

  giftButton?.addEventListener("click", () => {
    showGift(false, giftButton);
  });

  closeGift?.addEventListener("click", hideGift);

  giftBackdrop?.addEventListener("click", event => {
    if (event.target === giftBackdrop) {
      hideGift();
    }
  });

  openMoments?.addEventListener("click", showMoments);
  closeMoments?.addEventListener("click", hideMoments);

  momentsBackdrop?.addEventListener("click", event => {
    if (event.target === momentsBackdrop) {
      hideMoments();
    }
  });

  // COLLECT THE LETTER

  collectGiftButton?.addEventListener("click", async () => {
    collectGiftButton.disabled = true;

    if (giftStatus) {
      giftStatus.textContent = "Saving your letter…";
    }

    // PREVIEW: simulated collection only.

    if (previewMode) {
      previewCollected = true;
      progressReady = true;

      if (giftStatus) {
        giftStatus.textContent =
          "Collected in this preview. No player account was changed.";
      }

      showHomeEvent();
      renderMoments();

      document.getElementById("memory-count").textContent = "1";

      collectGiftButton.textContent = "COLLECTED ✓";

      return;
    }

    // REAL ACCOUNT: save the letter in Supabase.

    try {
      const { data } = await getProgress();

      const moments = Array.isArray(progressData.special_moments)
        ? [...progressData.special_moments]
        : [];

      if (!moments.some(item => item.id === EVENT_ID)) {
        moments.push({
          ...EVENT_RECORD,
          collected_at: new Date().toISOString()
        });
      }

      const updated = {
        ...progressData,
        special_moments: moments
      };

      const { error } = await client
        .from("player_progress")
        .upsert(
          {
            user_id: currentUser.id,
            current_chapter: data?.current_chapter ?? null,
            current_checkpoint: data?.current_checkpoint ?? null,
            progress_data: updated,
            updated_at: new Date().toISOString()
          },
          {
            onConflict: "user_id"
          }
        );

      if (error) throw error;

      progressData = updated;

      if (giftStatus) {
        giftStatus.textContent =
          "Your letter is safely saved in SPECIAL MOMENTS ♡";
      }

      collectGiftButton.textContent = "COLLECTED ✓";

      showHomeEvent();
      renderMoments();

      document.getElementById("memory-count").textContent =
        String(
          (progressData.memories || []).length +
          moments.length
        );

    } catch (error) {
      console.error(
        "Could not save the special moment",
        error
      );

      if (giftStatus) {
        giftStatus.textContent =
          error.message ||
          "The letter could not be saved. Please try again.";
      }

      collectGiftButton.disabled = false;
    }
  });

  // PROFILE

  function showProfile() {
    backdrop?.classList.remove("is-hidden");
    backdrop?.setAttribute("aria-hidden", "false");

    refreshProgress();

    closeProfile?.focus();
  }

  function hideProfile() {
    backdrop?.classList.add("is-hidden");
    backdrop?.setAttribute("aria-hidden", "true");

    openProfile?.focus();
  }

  openProfile?.addEventListener("click", showProfile);
  closeProfile?.addEventListener("click", hideProfile);

  backdrop?.addEventListener("click", event => {
    if (event.target === backdrop) {
      hideProfile();
    }
  });

  // ESCAPE KEY

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    if (!newspaperBackdrop?.classList.contains("is-hidden")) {
      hideNewspaper();

    } else if (
      !comingSoonBackdrop?.classList.contains("is-hidden")
    ) {
      hideComingSoon();

    } else if (
      !giftBackdrop?.classList.contains("is-hidden")
    ) {
      hideGift();

    } else if (
      !momentsBackdrop?.classList.contains("is-hidden")
    ) {
      hideMoments();

    } else if (
      !backdrop?.classList.contains("is-hidden")
    ) {
      hideProfile();
    }
  });

  // LOGOUT

  logoutButton?.addEventListener("click", async () => {
    if (previewMode) return;

    logoutButton.disabled = true;
    logoutButton.textContent = "SIGNING OUT…";

    if (client) {
      await client.auth.signOut();
    }

    location.replace(
      new URL("./index.html", location.href).href
    );
  });

  // INITIALIZE PROGRESS

  refreshProgress();

})();
