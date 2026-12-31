
/* =========================================
   BETWEEN TWO PERSPECTIVES
   HOME SCREEN - JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    console.log("Between Two Perspectives is ready!");

    // =====================================
    // ELEMENTS
    // =====================================

    const startButton = document.getElementById("start-game-button");

    const storyButton = document.getElementById("story-button");
    const journalButton = document.getElementById("journal-button");
    const companionButton = document.getElementById("companion-button");

    // =====================================
    // START GAME
    // =====================================

    if (startButton) {
        startButton.addEventListener("click", () => {

            const explorationSection = document.querySelector(
                ".exploration-section"
            );

            if (explorationSection) {
                explorationSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });
    }

    // =====================================
    // OUR STORY
    // =====================================

    if (storyButton) {
        storyButton.addEventListener("click", () => {

            window.location.href = "map.html";

        });
    }

    // =====================================
    // JOURNAL
    // =====================================

    if (journalButton) {
        journalButton.addEventListener("click", () => {

            alert("Your journal is coming soon!");

        });
    }

    // =====================================
    // LITTLE COMPANION
    // =====================================

    if (companionButton) {
        companionButton.addEventListener("click", () => {

            alert("Your little companion is waiting for you!");

        });
    }

});
