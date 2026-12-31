
const passwordInput = document.getElementById("invitation-code");
const unlockButton = document.getElementById("unlock-button");
const errorMessage = document.getElementById("error-message");

const transitionScreen = document.getElementById("transition-screen");

const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";

const FUNCTION_URL =
    `${SUPABASE_URL}/functions/v1/verify-invitation`;

let isVerifying = false;

/* START TRANSITION */

function startTransition() {

    transitionScreen.classList.add("active");

    transitionScreen.setAttribute("aria-hidden", "false");

    setTimeout(() => {
        window.location.href = "home.html";
    }, 3000);

}

/* VERIFY INVITATION */

async function verifyInvitation() {

    if (isVerifying) return;

    const enteredPassword = passwordInput.value.trim();

    if (!enteredPassword) {

        errorMessage.textContent =
            "Please enter your invitation code.";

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
                "apikey": "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V"
            },

            body: JSON.stringify({
                code: enteredPassword
            })

        });

        const result = await response.json();

        if (!response.ok || !result.valid) {

            throw new Error(
                result.message || "Incorrect invitation code."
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

/* BUTTON CLICK */

unlockButton.addEventListener("click", verifyInvitation);

/* ENTER KEY */

passwordInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        verifyInvitation();
    }

});
