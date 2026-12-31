// ===================================
// BETWEEN TWO PERSPECTIVES
// HOME SCREEN
// ===================================

document.addEventListener("DOMContentLoaded", () => {

    console.log("Between Two Perspectives loaded!");

    // Main navigation
    const storyButton = document.getElementById("story-button");
    const journalButton = document.getElementById("journal-button");
    const companionButton = document.getElementById("companion-button");

    // Story navigation
    if (storyButton) {
        storyButton.addEventListener("click", () => {
            window.location.href = "map.html";
        });
    }

    // Journal navigation
    if (journalButton) {
        journalButton.addEventListener("click", () => {
            alert("Your journal is coming soon!");
        });
    }

    // Companion interaction
    if (companionButton) {
        companionButton.addEventListener("click", () => {
            alert("Your little companion is waiting for you!");
        });
    }

});
