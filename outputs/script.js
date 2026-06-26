// Lista central del juego: aqui se modifican nombres, imagenes y respuestas.
const objects = [
  { name: "Dados", image: "images/dados.svg", correct: false },
  { name: "Muñeco robot con IA", image: "images/robot-ia.svg", correct: true },
  { name: "Reloj inteligente", image: "images/reloj-inteligente.svg", correct: true },
  { name: "Refrigerador inteligente", image: "images/refrigerador-inteligente.svg", correct: true },
  { name: "Taza de café", image: "images/taza-cafe.svg", correct: false },
  { name: "Celular", image: "images/celular.svg", correct: true },
  { name: "Xilófono de colores", image: "images/xilofono.svg", correct: false },
  { name: "Exoesqueleto", image: "images/exoesqueleto.svg", correct: true },
  { name: "Cuaderno", image: "images/cuaderno.svg", correct: false },
  { name: "Dron", image: "images/dron.svg", correct: true }
];

const totalCorrect = objects.filter((item) => item.correct).length;
const state = { found: 0, hits: 0, errors: 0, seconds: 0, timerId: null, gameFinished: false };

const cardsGrid = document.querySelector("#cardsGrid");
const foundCounter = document.querySelector("#foundCounter");
const hitsCounter = document.querySelector("#hitsCounter");
const errorsCounter = document.querySelector("#errorsCounter");
const timer = document.querySelector("#timer");
const statusMessage = document.querySelector("#statusMessage");
const endScreen = document.querySelector("#endScreen");
const restartButton = document.querySelector("#restartButton");
const finalTime = document.querySelector("#finalTime");
const finalHits = document.querySelector("#finalHits");
const finalErrors = document.querySelector("#finalErrors");
const correctSound = document.querySelector("#correctSound");
const errorSound = document.querySelector("#errorSound");

// El boton nativo permite seleccionar con raton, tactil, Enter y barra espaciadora.
document.addEventListener("DOMContentLoaded", startGame);
restartButton.addEventListener("click", startGame);

function startGame() {
  resetState();
  renderCards(shuffleArray([...objects]));
  updateCounters();
  startTimer();
  endScreen.classList.remove("show");
  endScreen.setAttribute("aria-hidden", "true");
  statusMessage.textContent = "Juego iniciado. Busca los dispositivos inteligentes.";
}

function resetState() {
  state.found = 0;
  state.hits = 0;
  state.errors = 0;
  state.seconds = 0;
  state.gameFinished = false;
  clearInterval(state.timerId);
  removeConfetti();
}

function renderCards(items) {
  cardsGrid.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("button");
    card.className = "object-card";
    card.type = "button";
    card.dataset.correct = String(item.correct);
    card.setAttribute("aria-label", `Seleccionar ${item.name}`);
    card.innerHTML = `<img src="${item.image}" alt="" aria-hidden="true"><span>${item.name}</span>`;
    card.addEventListener("click", () => handleSelection(card, item));
    cardsGrid.appendChild(card);
  });
}

function handleSelection(card, item) {
  if (state.gameFinished || card.disabled) return;
  item.correct ? markCorrect(card, item.name) : markIncorrect(card, item.name);
}

function markCorrect(card, name) {
  state.found += 1;
  state.hits += 1;
  card.classList.add("correct");
  card.disabled = true;
  card.setAttribute("aria-label", `${name}, correcto, dispositivo inteligente encontrado`);
  card.insertAdjacentHTML("beforeend", '<span class="checkmark" aria-hidden="true">✔</span>');
  playSound(correctSound, "success");
  updateCounters();
  statusMessage.textContent = `Correcto: ${name} es un dispositivo inteligente.`;
  if (state.found === totalCorrect) finishGame();
}

function markIncorrect(card, name) {
  state.errors += 1;
  card.classList.add("incorrect");
  playSound(errorSound, "error");
  updateCounters();
  statusMessage.textContent = `Incorrecto: ${name} no pertenece a los dispositivos inteligentes.`;
  window.setTimeout(() => card.classList.remove("incorrect"), 500);
}

function updateCounters() {
  foundCounter.textContent = `${state.found} / ${totalCorrect}`;
  hitsCounter.textContent = String(state.hits);
  errorsCounter.textContent = String(state.errors);
  timer.textContent = formatTime(state.seconds);
}

function startTimer() {
  timer.textContent = "00:00";
  state.timerId = window.setInterval(() => {
    state.seconds += 1;
    timer.textContent = formatTime(state.seconds);
  }, 1000);
}

function finishGame() {
  state.gameFinished = true;
  clearInterval(state.timerId);
  finalTime.textContent = formatTime(state.seconds);
  finalHits.textContent = String(state.hits);
  finalErrors.textContent = String(state.errors);
  endScreen.classList.add("show");
  endScreen.setAttribute("aria-hidden", "false");
  statusMessage.textContent = "Excelente. Has identificado todos los dispositivos inteligentes.";
  createConfetti();
  restartButton.focus();
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function shuffleArray(array) {
  for (let index = array.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [array[index], array[randomIndex]] = [array[randomIndex], array[index]];
  }
  return array;
}

function playSound(audioElement, type) {
  audioElement.currentTime = 0;
  const playAttempt = audioElement.play();
  if (playAttempt !== undefined) playAttempt.catch(() => playGeneratedTone(type));
}

// Reserva sin librerias externas para navegadores que bloqueen el archivo de audio.
function playGeneratedTone(type) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = type === "success" ? 680 : 180;
  gain.gain.setValueAtTime(0.001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.22);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.24);
}

function createConfetti() {
  const colors = ["#ffcc33", "#2ec4b6", "#ff5c8a", "#7b61ff", "#28a745", "#ff8c42"];
  for (let index = 0; index < 90; index += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[index % colors.length];
    piece.style.animationDuration = `${2.5 + Math.random() * 2.6}s`;
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    piece.style.setProperty("--drift", `${Math.random() * 220 - 110}px`);
    document.body.appendChild(piece);
  }
  window.setTimeout(removeConfetti, 5600);
}

function removeConfetti() {
  document.querySelectorAll(".confetti-piece").forEach((piece) => piece.remove());
}
