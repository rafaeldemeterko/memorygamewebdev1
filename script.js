let loading = true;

const nCards = 8;
let cards = [];
const attemptsSpan = document.getElementById('attempts');
const board = document.getElementById("board")

function createCard(value) {
  const memoryCard = document.createElement("div");
  memoryCard.classList.add("memory-card");
  memoryCard.dataset.cardValue = value;

  const frontFace = document.createElement("div")
  frontFace.classList.add("front-face");
  const backFace = document.createElement("div")
  backFace.classList.add("back-face");

  const frontParagraph = document.createElement("p");
  const backParagraph = document.createElement("p");

  frontParagraph.textContent = value;
  backParagraph.textContent = "?";

  frontFace.appendChild(frontParagraph);
  backFace.appendChild(backParagraph);
  memoryCard.appendChild(frontFace);
  memoryCard.appendChild(backFace);

  return memoryCard;
}

for (let i = 0; i < nCards; i++) {
  const newCard1 = createCard(i);
  const newCard2 = createCard(i);
  board.appendChild(newCard1);
  board.appendChild(newCard2);
  cards.push(newCard1);
  cards.push(newCard2);
}

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let attempts = 0;
let matchedPairs = 0;

let skipShuffle = !!localStorage.getItem("memoryGame");

function flipCard() {
  if (loading) return;          
  if (lockBoard) return;
  if (this === firstCard) return;

  this.classList.add('flip');

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  hasFlippedCard = false;

  checkForMatch();
}

function checkForMatch() {
  if (loading) return;          

  attempts++;
  attemptsSpan.textContent = attempts;

  let isMatch = firstCard.dataset.cardValue === secondCard.dataset.cardValue;

  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  firstCard.classList.add("matched");
  secondCard.classList.add("matched");

  firstCard.dataset.disabled = "true";
  secondCard.dataset.disabled = "true";

  firstCard.removeEventListener('click', flipCard);
  secondCard.removeEventListener('click', flipCard);

  matchedPairs++;

  if (matchedPairs === nCards) {
    setTimeout(endGame, 1000);
  }

  saveProgress();
  resetBoard();
}

function unflipCards() {
  lockBoard = true;

  setTimeout(() => {
    firstCard.classList.remove('flip');
    secondCard.classList.remove('flip');

    saveProgress();
    resetBoard();
  }, 1500);
}

function resetBoard() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

(function shuffle() {
  if (skipShuffle) return;
  cards.forEach(card => {
    let randomPos = Math.floor(Math.random() * cards.length);
    card.style.order = randomPos;
  });
})();

cards.forEach(card => card.addEventListener('click', flipCard));

function endGame() {
  lockBoard = true;

  const playerName = prompt(`Parabéns! Você completou o jogo em ${attempts} tentativas.\n\nDigite seu nome para salvar:`);

  if (playerName && playerName.trim() !== "") {
    saveScoreByAjax(playerName);
  } else {
    alert("Pontuação não salva. Reiniciando o jogo.");
    window.location.href = 'index.php?page=jogar';
  }

  clearProgress();
}

function saveScoreByAjax(playerName) {
  const formData = new FormData();
  formData.append('nome', playerName);
  formData.append('tentativas', attempts);

  fetch('salvar_pontuacao.php', {
    method: 'POST',
    body: formData,
    headers: { 'X-Requested-With': 'XMLHttpRequest' }
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Erro do servidor: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      alert("Pontuação salva! Redirecionando para o placar.");
      window.location.href = 'index.php?page=placar';
    })
    .catch(error => {
      alert('Houve um erro ao salvar sua pontuação.');
      window.location.href = 'index.php?page=jogar';
    });
}

function saveProgress() {
  const cardStates = cards.map(card => ({
    value: card.dataset.cardValue,
    flipped: card.classList.contains('flip'),
    matched: card.classList.contains('matched'),
    order: card.style.order
  }));

  localStorage.setItem("memoryGame", JSON.stringify({
    attempts,
    matchedPairs,
    cardStates
  }));
}

function clearProgress() {
  localStorage.removeItem("memoryGame");
  location.reload();
}

function loadProgress() {
  const save = localStorage.getItem("memoryGame");
  if (!save) {
    loading = false;   
    return;
  }

  const data = JSON.parse(save);

  attempts = data.attempts || 0;
  matchedPairs = data.matchedPairs || 0;
  attemptsSpan.textContent = attempts;

  data.cardStates.forEach((state, index) => {
    const card = cards[index];

    if (state.order !== undefined) card.style.order = state.order;
    if (state.flipped) card.classList.add("flip");
    if (state.matched) {
      card.classList.add("matched");
      card.dataset.disabled = "true";
      card.removeEventListener("click", flipCard);
    }
  });

  loading = false;       
}

loadProgress();
