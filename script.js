
const passwordInput = document.getElementById("invitation-code");
const unlockButton = document.getElementById("unlock-button");
const errorMessage = document.getElementById("error-message");

const transitionScreen = document.getElementById("transition-screen");
const leavesContainer = document.getElementById("leaves-container");

const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";

const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/verify-invitation`;

let isVerifying = false;

// CREATE LEAVES

function createLeaves() {
    leavesContainer.innerHTML = "";

    for (let i = 0; i < 35; i++) {
        const leaf = document.createElement("span");

        leaf.classList.add("leaf");

        leaf.style.left = `${Math.random() * 100}%`;
        leaf.style.animationDelay = `${Math.random() * 1.2}s`;
        leaf.style.animationDuration = `${2.5 + Math.random() * 1.5}s`;

        const size = 12 + Math.random() * 13;

        leaf.style.width = `${size}px`;
        leaf.style.height = `${size * 1.5}px`;

        leavesContainer.appendChild(leaf);
    }
}

// START TRANSITION

function startTransition() {
    createLeaves();

    transitionScreen.classList.add("active");

    transitionScreen.setAttribute("aria-hidden", "false");

    setTimeout(() => {
        window.location.href = "home.html";
    }, 3500);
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
            throw new Error(
                result.message || "Incorrect invitation code."
            );
        }

        // ACCESS GRANTED

        unlockButton.textContent = "Access granted!";

        startTransition();

    } catch (error) {

        console.error("Invitation verification:", error);

        errorMessage.textContent =
            error.message === "Failed to fetch"
                ? "Connection error. Please try again."
                : error.message;

        unlockButton.disabled = false;
        unlockButton.textContent = "Enter the world";

        isVerifying = false;
    }
}

// BUTTON CLICK

unlockButton.addEventListener("click", verifyInvitation);

// ENTER KEY

passwordInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        verifyInvitation();
    }

});
