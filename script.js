
const invitationForm = document.getElementById("invitation-form");
const passwordInput = document.getElementById("invitation-code");
const unlockButton = document.getElementById("unlock-button");
const errorMessage = document.getElementById("error-message");
const transitionScreen = document.getElementById("transition-screen");

const SUPABASE_URL =
    "https://vqjtuxhrcbjcgbjwtvro.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";

const FUNCTION_URL =
    `${SUPABASE_URL}/functions/v1/verify-invitation`;

let isVerifying = false;

invitationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isVerifying) return;

    const enteredCode = passwordInput.value.trim();

    if (!enteredCode) {
        errorMessage.textContent =
            "Please enter your invitation code.";
        passwordInput.focus();
        return;
    }

    isVerifying = true;
    unlockButton.disabled = true;
    unlockButton.textContent = "CHECKING...";
    errorMessage.textContent = "";

    try {
        const response = await fetch(FUNCTION_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_KEY
            },
            body: JSON.stringify({
                code: enteredCode
            })
        });

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error("Invalid server response.");
        }

        if (!response.ok || !result || result.valid !== true) {
            throw new Error(
                result?.message || "Incorrect invitation code."
            );
        }

        unlockButton.textContent = "WELCOME!";

        transitionScreen.classList.add("active");
        transitionScreen.setAttribute("aria-hidden", "false");

        setTimeout(() => {
            window.location.href = "home.html";
        }, 3000);

    } catch (error) {
        console.error("Invitation verification:", error);

        errorMessage.textContent =
            error.message === "Failed to fetch"
                ? "Connection error. Please try again."
                : error.message;

        unlockButton.disabled = false;
        unlockButton.textContent = "START GAME";

        isVerifying = false;
    }
});
