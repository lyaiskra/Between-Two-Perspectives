const passwordInput = document.getElementById("invitation-code");
const unlockButton = document.getElementById("unlock-button");
const errorMessage = document.getElementById("error-message");
const transitionScreen = document.getElementById("transition-screen");

const FUNCTION_URL =
    "https://vqjtuxhrcbjcgbjwtvro.supabase.co/functions/v1/verify-invitation";

const SUPABASE_KEY =
    "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";

let isVerifying = false;

// TRANSITION

function startTransition() {
    transitionScreen.classList.add("active");
    transitionScreen.setAttribute("aria-hidden", "false");

    setTimeout(function () {
        window.location.href = "home.html";
    }, 3000);
}

// VERIFY INVITATION

async function verifyInvitation() {
    if (isVerifying) return;

    const enteredPassword = passwordInput.value.trim();

    if (!enteredPassword) {
        errorMessage.textContent = "Please enter your invitation code.";
        passwordInput.focus();
        return;
    }

    isVerifying = true;
    unlockButton.disabled = true;
    errorMessage.textContent = "";

    try {
        const response = await fetch(FUNCTION_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_KEY
            },
            body: JSON.stringify({
                code: enteredPassword
            })
        });

        const responseText = await response.text();

        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error("Invalid server response. Please try again.");
        }

        if (!response.ok || !result || result.valid !== true) {
            throw new Error(
                result?.message || "Incorrect invitation code."
            );
        }

        unlockButton.textContent = "Access granted!";
        startTransition();

    } catch (error) {
        console.error("Invitation verification:", error);

        errorMessage.textContent =
            error.message === "Failed to fetch"
                ? "Connection error. Please try again."
                : error.message;

        unlockButton.disabled = false;
        isVerifying = false;
    }
}

// BUTTON

unlockButton.addEventListener("click", verifyInvitation);

// ENTER KEY

passwordInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        verifyInvitation();
    }
});
