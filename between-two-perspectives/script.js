
const passwordInput = document.getElementById("invitation-code");
const unlockButton = document.getElementById("unlock-button");
const errorMessage = document.getElementById("error-message");

const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";

const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/verify-invitation`;

async function verifyInvitation() {
    const enteredPassword = passwordInput.value.trim();

    if (!enteredPassword) {
        errorMessage.textContent = "Please enter your invitation code.";
        return;
    }

    unlockButton.disabled = true;
    unlockButton.textContent = "Verifying...";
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
    throw new Error(result.message || "Incorrect invitation code.");
}

window.location.href = "home.html";

    } catch (error) {
        console.error("Invitation verification:", error);

        errorMessage.textContent =
            error.message === "Failed to fetch"
                ? "Connection error. Please try again."
                : error.message;

    } finally {
        unlockButton.disabled = false;
        unlockButton.textContent = "Unlock experience";
    }
}

unlockButton.addEventListener("click", verifyInvitation);

passwordInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        verifyInvitation();
    }
});
