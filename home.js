// Seu es la única protagonista que se presenta para ser aceptada.
// LYAISKRA no aparece como personaje seleccionable: entra más adelante en la historia.
const introScreen = document.getElementById('intro-screen');
const homeScreen = document.getElementById('home-screen');
const acceptSeuButton = document.getElementById('accept-seu');
const homeHint = document.getElementById('home-hint');
const ACCEPTED_KEY = 'btp_seu_character_accepted';

function revealHome(){
  introScreen.classList.add('is-hidden');
  homeScreen.classList.remove('is-hidden');
}

acceptSeuButton.addEventListener('click', () => {
  try { localStorage.setItem(ACCEPTED_KEY, 'yes'); } catch (_) {}
  revealHome();
});

document.querySelectorAll('[data-note]').forEach(button => {
  button.addEventListener('click', () => { homeHint.textContent = button.dataset.note; });
});

// La presentación se muestra en la primera visita. En las siguientes,
// si ya aceptó a Seu en este navegador, se abre directamente el escenario HOME.
try {
  if (localStorage.getItem(ACCEPTED_KEY) === 'yes') revealHome();
} catch (_) {}
