const nCards = 3;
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

  return (memoryCard);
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
let lockBoard = false; // Bloqueia o tabuleiro para evitar cliques rápidos
let firstCard, secondCard;
let attempts = 0;
let matchedPairs = 0; // Contador de pares encontrados

function flipCard() {
  // Se o tabuleiro estiver bloqueado ou a carta clicada for a mesma, ignora o clique
  if (lockBoard) return;
  if (this === firstCard) return;

  this.classList.add('flip'); // Adiciona a classe 'flip' à carta clicada

  if (!hasFlippedCard) {
    // Primeiro clique
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  // Segundo clique
  secondCard = this;
  hasFlippedCard = false; // Reseta para o próximo turno

  checkForMatch();
}

function checkForMatch() {
  // Incrementa o contador de tentativas
  attempts++;
  attemptsSpan.textContent = attempts;

  // Verifica se os data-attributes das duas cartas são iguais
  let isMatch = firstCard.dataset.cardValue === secondCard.dataset.cardValue;

  // Se for um par, desabilita as cartas. Se não, vira-as de volta.
  isMatch ? disableCards() : unflipCards();
}

function disableCards() {
  // Remove o ouvinte de evento para que as cartas não possam mais ser clicadas
  firstCard.removeEventListener('click', flipCard);
  secondCard.removeEventListener('click', flipCard);

  // Incrementa o contador de pares
  matchedPairs++;
  // Verifica se o jogo terminou (todos os pares encontrados)
  if (matchedPairs === nCards) {
    // Atraso para o jogador ver a última carta virar
    setTimeout(endGame, 1000);
  }

  resetBoard();
}

function unflipCards() {
  lockBoard = true; // Bloqueia o tabuleiro

  // Após 1.5 segundos, remove a classe 'flip' para virar as cartas de volta
  setTimeout(() => {
    firstCard.classList.remove('flip');
    secondCard.classList.remove('flip');

    resetBoard();
  }, 1500);
}

function resetBoard() {
  // Reseta as variáveis de estado do jogo
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

(function shuffle() {
  cards.forEach(card => {
    let randomPos = Math.floor(Math.random() * cards.length);
    card.style.order = randomPos;
  });
})();


// Adiciona o evento de clique a cada uma das cartas
cards.forEach(card => card.addEventListener('click', flipCard));


// ===================================================================
// NOVO: FUNÇÕES DE FIM DE JOGO E SALVAMENTO
// ===================================================================

function endGame() {
  // Desabilita o tabuleiro para evitar mais cliques
  lockBoard = true;

  // MODIFICADO: Pergunta o nome do jogador via prompt
  const playerName = prompt(`Parabéns! Você completou o jogo em ${attempts} tentativas.\n\nDigite seu nome para salvar:`);

  // Verifica se o usuário inseriu um nome e não clicou em "Cancelar"
  if (playerName && playerName.trim() !== "") {
    // Chama a função de salvamento, passando o nome e as tentativas.
    // Mude para 'saveScoreByForm(playerName)' para testar o outro método.
    saveScoreByAjax(playerName);
  } else {
    // Se o usuário cancelar ou não digitar nada, apenas recarrega o jogo
    alert("Pontuação não salva. Reiniciando o jogo.");
    window.location.href = 'index.php';
  }
}

/**
 * MÉTODO 1: Salvar pontuação usando AJAX (Fetch API)
 */
function saveScoreByAjax(playerName) {
  // O número de tentativas é pego da variável global 'attempts'

  // Cria um objeto FormData para enviar os dados
  const formData = new FormData();
  formData.append('nome', playerName);
  formData.append('tentativas', attempts);

  console.log("Enviando (AJAX):", playerName, attempts);

  // Usa a API Fetch para enviar os dados para o script PHP
  fetch('salvar_pontuacao.php', {
    method: 'POST',
    body: formData,
    headers: {
      // Adiciona um header para o PHP identificar que é um AJAX
      'X-Requested-With': 'XMLHttpRequest'
    }
  })
    .then(response => {
      // Verifica se a resposta do servidor foi OK (status 200-299)
      if (!response.ok) {
        // Se der erro, joga um erro para o .catch()
        throw new Error(`Erro do servidor: ${response.status}`);
      }
      // Converte a resposta em JSON
      return response.json();
    })
    .then(data => {
      // 'data' é o JSON retornado pelo PHP (ex: {status: 'success', ...})
      console.log('Resposta do servidor (AJAX):', data.message);

      // Redireciona para a página inicial após o sucesso
      alert("Pontuação salva! O jogo será reiniciado.");
      window.location.href = 'index.php';
    })
    .catch(error => {
      console.error('Falha ao salvar pontuação via AJAX:', error);
      alert('Houve um erro ao salvar sua pontuação. Verifique o console.');
      // Mesmo se falhar, redireciona
      window.location.href = 'index.php';
    });
}


/**
 * MÉTODO 2: Salvar pontuação usando envio de Formulário Oculto
 */
/*
function saveScoreByForm(playerName) {
  console.log("Enviando (Formulário Oculto):", playerName, attempts);

  // Preenche os campos ocultos com o nome e as tentativas
  document.getElementById('hiddenName').value = playerName;
  document.getElementById('hiddenAttempts').value = attempts;
  
  // Submete o formulário
  // Isso causará um recarregamento da página, enviando os dados 
  // para 'salvar_pontuacao.php' via POST.
  document.getElementById('scoreForm').submit();
}
*/
