const starterPage = document.querySelector(".starter-page");
const gamePage = document.querySelector(".game-page");
const startBtn = document.querySelector(".start-game");

const gameBoard = document.querySelector(".game-board");
const elMoves = document.getElementById("moves");
const elTime = document.getElementById("time");

const restartBtn = document.getElementById("restartBtn");
const newGameBtn = document.getElementById("newGameBtn");

const themeButtons = document.querySelectorAll(".theme .btns");
const gridButtons = document.querySelectorAll(".grid-size .btns");

/* ===== MODAL ===== */
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalConfirm = document.getElementById("modalConfirm");
const modalCancel = document.getElementById("modalCancel");

let onModalConfirm = null;
let onModalCancel = null;
let modalDismissible = true;

function closeModal() {
  modalOverlay.classList.add("hidden");
  onModalConfirm = null;
  onModalCancel = null;
  modalDismissible = true;
}

function showModal({
  title = "Message",
  text = "",
  confirmText = "OK",
  cancelText = "Cancel",
  hideCancel = false,
  dismissible = true,
  onConfirm = null,
  onCancel = null,
}) {
  modalTitle.textContent = title;
  modalText.innerHTML = text;
  modalConfirm.textContent = confirmText;
  modalCancel.textContent = cancelText;

  modalCancel.style.display = hideCancel ? "none" : "inline-flex";

  onModalConfirm = onConfirm;
  onModalCancel = onCancel;
  modalDismissible = dismissible;

  modalOverlay.classList.remove("hidden");
}

modalConfirm.addEventListener("click", () => {
  const cb = onModalConfirm;
  closeModal();
  if (cb) cb();
});

modalCancel.addEventListener("click", () => {
  const cb = onModalCancel;
  closeModal();
  if (cb) cb();
});

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay && modalDismissible) {
    const cb = onModalCancel;
    closeModal();
    if (cb) cb();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalOverlay.classList.contains("hidden") && modalDismissible) {
    const cb = onModalCancel;
    closeModal();
    if (cb) cb();
  }
});

/* ===== ACTIVE BUTTONS ===== */
function setActive(buttons) {
  if (!buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => btn.classList.remove("activeBtn"));
      button.classList.add("activeBtn");
    });
  });
}

setActive(themeButtons);
setActive(gridButtons);

if (themeButtons.length) themeButtons[0].classList.add("activeBtn");
if (gridButtons.length) gridButtons[0].classList.add("activeBtn");

/* ===== GAME STATE ===== */
let firstCard = null;
let secondCard = null;
let lockBoard = false;

let firstValue = null;
let secondValue = null;

let matchedPairs = 0;
let moves = 0;
let seconds = 0;
let timer = null;

/* ===== TIMER ===== */
function startTimer() {
  stopTimer();

  timer = setInterval(() => {
    seconds++;
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    elTime.textContent = `${min}:${sec < 10 ? "0" + sec : sec}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

/* ===== HELPERS ===== */
function getGridSize() {
  const activeGrid = document.querySelector(".grid-size .activeBtn");
  return activeGrid ? activeGrid.textContent.trim() : "4x4";
}

function getPairCount() {
  return getGridSize() === "6x6" ? 18 : 8;
}

function setGridColumns() {
  gameBoard.style.gridTemplateColumns = getGridSize() === "6x6" ? "repeat(6, 1fr)" : "repeat(4, 1fr)";
}

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

/* ===== DATA ===== */
function generateNumbers() {
  const pairCount = getPairCount();
  const nums = [];

  while (nums.length < pairCount) {
    const n = Math.floor(Math.random() * 99) + 1;
    if (!nums.includes(n)) nums.push(n);
  }

  return shuffleArray([...nums, ...nums]);
}

function generateIcons() {
  const pairCount = getPairCount();

  const icons = [
    "bitcoin.svg",
    "car.svg",
    "cloud.svg",
    "css.svg",
    "euro.svg",
    "folder.svg",
    "html.svg",
    "laptop.svg",
    "man.svg",
    "money.svg",
    "moon.svg",
    "send.svg",
    "shape.svg",
    "shape2.svg",
    "sun.svg",
    "thunder.svg",
    "washing-machine.svg",
    "wifi.svg",
  ];

  const selectedIcons = icons.slice(0, pairCount);
  return shuffleArray([...selectedIcons, ...selectedIcons]);
}

/* ===== GAME ===== */
function generateCards() {
  gameBoard.innerHTML = "";

  moves = 0;
  seconds = 0;
  matchedPairs = 0;
  firstCard = null;
  secondCard = null;
  firstValue = null;
  secondValue = null;
  lockBoard = false;

  elMoves.textContent = "0";
  elTime.textContent = "0:00";

  setGridColumns();

  const activeTheme = document.querySelector(".theme .activeBtn");
  const theme = activeTheme ? activeTheme.textContent.trim() : "Numbers";
  const values = theme === "Icons" ? generateIcons() : generateNumbers();

  values.forEach((value) => {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
      <img src="./img/close-circle.svg" alt="card" />
      <span></span>
    `;

    card.addEventListener("click", () => flipCard(card, value));
    gameBoard.appendChild(card);
  });
}

function flipCard(card, value) {
  if (lockBoard) return;
  if (card === firstCard) return;
  if (card.classList.contains("matched")) return;

  openCard(card, value);

  if (!firstCard) {
    firstCard = card;
    firstValue = value;
    return;
  }

  secondCard = card;
  secondValue = value;
  lockBoard = true;

  moves++;
  elMoves.textContent = moves;

  checkMatch();
}

function openCard(card, value) {
  const activeTheme = document.querySelector(".theme .activeBtn");
  const theme = activeTheme ? activeTheme.textContent.trim() : "Numbers";

  if (theme === "Icons") {
    card.querySelector("img").src = `./img/${value}`;
    card.querySelector("span").textContent = "";
  } else {
    card.querySelector("span").textContent = value;
    card.querySelector("img").src = "./img/open-circle.svg";
  }
}

function closeCard(card) {
  const activeTheme = document.querySelector(".theme .activeBtn");
  const theme = activeTheme ? activeTheme.textContent.trim() : "Numbers";

  if (theme === "Icons") {
    card.querySelector("img").src = "./img/close-circle.svg";
  } else {
    card.querySelector("span").textContent = "";
    card.querySelector("img").src = "./img/close-circle.svg";
  }
}

function checkMatch() {
  if (firstValue === secondValue) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    matchedPairs++;
    resetTurn();
    checkWin();
  } else {
    setTimeout(() => {
      closeCard(firstCard);
      closeCard(secondCard);
      resetTurn();
    }, 800);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  firstValue = null;
  secondValue = null;
  lockBoard = false;
}

function goToStarterPage() {
  stopTimer();
  gamePage.classList.add("hidden");
  starterPage.style.display = "flex";
  starterPage.classList.remove("slide-up");
}

function checkWin() {
  if (matchedPairs === getPairCount()) {
    stopTimer();

    setTimeout(() => {
      showModal({
        title: "🎉 You won!",
        text: `Ajoyib natija!<br><br><strong>Moves:</strong> ${moves}<br><strong>Time:</strong> ${elTime.textContent}`,
        confirmText: "Play Again",
        cancelText: "New Game",
        dismissible: false,
        onConfirm: () => {
          generateCards();
          startTimer();
        },
        onCancel: () => {
          goToStarterPage();
        },
      });
    }, 250);
  }
}

/* ===== EVENTS ===== */
startBtn.addEventListener("click", () => {
  starterPage.classList.add("slide-up");

  setTimeout(() => {
    starterPage.style.display = "none";
    gamePage.classList.remove("hidden");

    generateCards();

    showModal({
      title: "Are you ready?",
      text: "O`yinni boshlashga tayyormisiz?",
      confirmText: "Yes",
      cancelText: "No",
      onConfirm: () => {
        startTimer();
      },
      onCancel: () => {
        goToStarterPage();
      },
    });
  }, 600);
});

restartBtn.addEventListener("click", () => {
  showModal({
    title: "Restart game?",
    text: "Hozirgi progress yo`qoladi.",
    confirmText: "Restart",
    cancelText: "Cancel",
    onConfirm: () => {
      generateCards();
      startTimer();
    },
  });
});

newGameBtn.addEventListener("click", () => {
  showModal({
    title: "New game?",
    text: "Joriy o`yin yopilib, bosh sahifaga qaytiladi.",
    confirmText: "Yes",
    cancelText: "No",
    onConfirm: () => {
      goToStarterPage();
    },
  });
});
