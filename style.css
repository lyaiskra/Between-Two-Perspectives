
:root {
    --cream: #F3EBDD;
    --sage: #A9C5A0;
    --forest: #526B50;
    --terracotta: #D99A78;
    --butter: #E9C982;
    --night: #20243D;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

html,
body {
    width: 100%;
    min-height: 100%;
}

body {
    min-height: 100vh;
    min-height: 100dvh;
    overflow: hidden;
    background: var(--night);
    font-family: 'VT323', monospace;
}

.game {
    width: 100%;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
}

.room-scene {
    position: relative;
    width: 100%;
    height: 100%;

    /* Nombre exacto del archivo */
    background-image: url("./invitation.png");

    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

/* INVITATION CONTENT */

.invitation-screen {
    position: absolute;
    inset: 0;

    width: min(92%, 850px);
    height: auto;

    margin: auto;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    text-align: center;
    color: var(--cream);

    /* Sin panel ni fondo encima de la ilustración */
    background: transparent;
    border: none;
    box-shadow: none;

    padding: 24px 16px;
}

/* SMALL INTRO TEXT */

.game-eyebrow {
    color: var(--butter);
    font-family: 'Press Start 2P', monospace;

    font-size: clamp(9px, 1vw, 13px);
    line-height: 1.8;

    margin-bottom: 22px;

    text-shadow:
        2px 2px 0 var(--night),
        -1px -1px 0 var(--night);
}

/* MAIN TITLE */

.invitation-screen h1 {
    color: var(--cream);

    font-family: 'Press Start 2P', monospace;
    font-size: clamp(19px, 2.5vw, 32px);

    line-height: 1.9;
    letter-spacing: -1px;

    text-align: center;

    text-shadow:
        3px 3px 0 var(--night),
        0 0 12px rgba(32, 36, 61, 0.7);
}

/* SUBTITLE */

.game-subtitle {
    color: var(--sage);

    font-family: 'VT323', monospace;
    font-size: clamp(23px, 2.4vw, 32px);

    line-height: 1.4;
    margin-top: 12px;

    text-shadow:
        2px 2px 0 var(--night),
        0 0 8px rgba(32, 36, 61, 0.8);
}

/* INVITATION CODE AREA */

.invitation-form {
    width: min(100%, 390px);

    display: flex;
    flex-direction: column;
    align-items: center;

    gap: 13px;
    margin-top: 34px;
}

.invitation-form label {
    color: var(--butter);

    font-family: 'Press Start 2P', monospace;
    font-size: clamp(8px, 0.85vw, 11px);

    line-height: 1.9;
    text-align: center;

    text-shadow: 2px 2px 0 var(--night);
}

/* PASSWORD INPUT */

#invitation-code {
    width: 100%;
    padding: 12px 16px;

    color: var(--cream);
    background: rgba(32, 36, 61, 0.88);

    border: 2px solid var(--sage);
    border-radius: 2px;

    outline: none;

    font-family: 'VT323', monospace;
    font-size: 23px;

    text-align: center;

    box-shadow: 3px 3px 0 rgba(20, 22, 35, 0.8);
}

#invitation-code::placeholder {
    color: #C0B8C9;
    opacity: 1;
}

#invitation-code:focus {
    border-color: var(--butter);
    background: rgba(48, 59, 89, 0.95);
}

/* START BUTTON */

#unlock-button {
    padding: 15px 23px;

    color: #303047;
    background: var(--butter);

    border: 2px solid #A97861;
    border-radius: 2px;

    box-shadow: 3px 3px 0 rgba(20, 22, 35, 0.85);

    font-family: 'Press Start 2P', monospace;
    font-size: clamp(9px, 0.9vw, 12px);

    cursor: pointer;

    transition:
        transform 0.15s ease,
        background 0.15s ease;
}

#unlock-button:hover {
    background: #F5DFA8;
    transform: translateY(-2px);
}

#unlock-button:active {
    transform: translateY(2px);
    box-shadow: 1px 1px 0 rgba(20, 22, 35, 0.85);
}

#unlock-button:disabled {
    opacity: 0.65;
    cursor: wait;
}

/* ERROR MESSAGE */

#error-message {
    min-height: 18px;

    color: #FFC0AF;
    font-family: 'VT323', monospace;
    font-size: 21px;

    text-align: center;
    text-shadow: 2px 2px 0 var(--night);
}

/* TRANSITION */

.transition-screen {
    position: fixed;
    inset: 0;
    z-index: 10;

    display: flex;
    align-items: center;
    justify-content: center;

    background: var(--night);

    opacity: 0;
    visibility: hidden;

    transition:
        opacity 0.8s ease,
        visibility 0.8s ease;
}

.transition-screen.active {
    opacity: 1;
    visibility: visible;
}

.transition-content {
    text-align: center;
    color: var(--cream);
}

.transition-content p {
    font-family: 'Press Start 2P', monospace;
    font-size: clamp(10px, 1.3vw, 16px);
    line-height: 2;
}

.transition-content span {
    display: inline-block;
    margin-top: 20px;

    color: var(--butter);
    font-size: 36px;

    animation: sparkle 1s infinite alternate;
}

@keyframes sparkle {
    from {
        transform: scale(0.8);
        opacity: 0.6;
    }

    to {
        transform: scale(1.2);
        opacity: 1;
    }
}

/* MOBILE */

@media (max-width: 700px) {

    .room-scene {
        background-position: center;
    }

    .invitation-screen {
        width: 94%;
        padding: 20px 10px;
    }

    .game-eyebrow {
        font-size: 8px;
        margin-bottom: 16px;
    }

    .invitation-screen h1 {
        font-size: clamp(15px, 4vw, 21px);
        line-height: 1.9;
    }

    .game-subtitle {
        font-size: 23px;
        margin-top: 8px;
    }

    .invitation-form {
        width: min(90%, 340px);
        margin-top: 25px;
        gap: 11px;
    }

    .invitation-form label {
        font-size: 8px;
    }

    #invitation-code {
        font-size: 21px;
        padding: 10px;
    }

    #unlock-button {
        font-size: 9px;
        padding: 13px 18px;
    }
}
