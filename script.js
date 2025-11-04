// ========================================
// VARIABLES GLOBALES
// ========================================
const board = document.getElementById('board');
const statusMessage = document.getElementById('statusMessage');
const statusIcon = document.getElementById('statusIcon');
const statusText = document.getElementById('statusText');
const statusSubtext = document.getElementById('statusSubtext');
const resetBtn = document.getElementById('resetBtn');
const clearScoreBtn = document.getElementById('clearScoreBtn');

let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let isThinking = false;

const scores = {
    player: 0,
    machine: 0,
    tie: 0
};

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Filas
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columnas
    [0, 4, 8], [2, 4, 6]              // Diagonales
];

// ========================================
// INICIALIZACIÓN
// ========================================
function initGame() {
    createBoard();
    loadScores();
    updateStatus('¡Tu turno!', 'Elige una casilla para comenzar', '⚡');
}

function createBoard() {
    board.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.addEventListener('click', handleCellClick);
        board.appendChild(cell);
    }
}

// ========================================
// MANEJO DE EVENTOS
// ========================================
function handleCellClick(e) {
    const index = e.target.closest('.cell').dataset.index;
    
    if (gameBoard[index] !== '' || !gameActive || isThinking) {
        return;
    }

    makeMove(index, 'X');
    
    if (gameActive) {
        isThinking = true;
        updateStatus('Pensando...', 'La IA está calculando su jugada', '🤔', true);
        
        setTimeout(() => {
            machineMove();
            isThinking = false;
            if (gameActive) {
                updateStatus('¡Tu turno!', 'Planifica tu próximo movimiento', '⚡');
            }
        }, 800);
    }
}

resetBtn.addEventListener('click', resetGame);
clearScoreBtn.addEventListener('click', clearScores);

// ========================================
// LÓGICA DEL JUEGO
// ========================================
function makeMove(index, player) {
    gameBoard[index] = player;
    const cell = board.children[index];
    const symbol = document.createElement('span');
    symbol.textContent = player;
    cell.appendChild(symbol);
    cell.classList.add('filled', player.toLowerCase());
    
    checkResult();
}

function machineMove() {
    if (!gameActive) return;
    
    const bestMove = getBestMove();
    makeMove(bestMove, 'O');
}

function getBestMove() {
    // 1. Intentar ganar
    for (let i = 0; i < 9; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = 'O';
            if (checkWinner('O')) {
                gameBoard[i] = '';
                return i;
            }
            gameBoard[i] = '';
        }
    }

    // 2. Bloquear al jugador
    for (let i = 0; i < 9; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = 'X';
            if (checkWinner('X')) {
                gameBoard[i] = '';
                return i;
            }
            gameBoard[i] = '';
        }
    }

    // 3. Tomar el centro
    if (gameBoard[4] === '') {
        return 4;
    }

    // 4. Tomar una esquina disponible
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => gameBoard[i] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // 5. Tomar cualquier casilla
    const available = gameBoard.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
    return available[Math.floor(Math.random() * available.length)];
}

function checkWinner(player) {
    return winningConditions.some(condition => {
        return condition.every(index => gameBoard[index] === player);
    });
}

function checkResult() {
    let roundWon = false;
    let winningCombination = null;

    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
            roundWon = true;
            winningCombination = condition;
            break;
        }
    }

    if (roundWon) {
        const winner = gameBoard[winningCombination[0]];
        gameActive = false;
        
        winningCombination.forEach(index => {
            board.children[index].classList.add('winner');
        });

        if (winner === 'X') {
            scores.player++;
            updateScore('player', scores.player);
            updateStatus('¡Victoria!', '¡Excelente estrategia!', '🎉');
        } else {
            scores.machine++;
            updateScore('machine', scores.machine);
            updateStatus('Derrota', 'La IA fue más astuta esta vez', '😔');
        }
        
        saveScores();
        return;
    }

    if (!gameBoard.includes('')) {
        gameActive = false;
        scores.tie++;
        updateScore('tie', scores.tie);
        updateStatus('¡Empate!', 'Ambos jugaron muy bien', '🤝');
        saveScores();
    }
}

// ========================================
// ACTUALIZACIÓN DE UI
// ========================================
function updateStatus(text, subtext, icon, loading = false) {
    statusText.textContent = text;
    statusSubtext.textContent = subtext;
    statusIcon.textContent = icon;
    
    if (loading) {
        statusMessage.classList.add('loading');
    } else {
        statusMessage.classList.remove('loading');
    }
}

function updateScore(type, value) {
    const element = document.getElementById(`${type}Score`);
    element.textContent = value;
    element.parentElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
        element.parentElement.style.transform = 'scale(1)';
    }, 300);
}

// ========================================
// GESTIÓN DE MARCADOR
// ========================================
function saveScores() {
    const scoresData = {
        player: scores.player,
        machine: scores.machine,
        tie: scores.tie
    };
    Object.keys(scoresData).forEach(key => {
        document.getElementById(`${key}Score`).textContent = scoresData[key];
    });
}

function loadScores() {
    document.getElementById('playerScore').textContent = scores.player;
    document.getElementById('machineScore').textContent = scores.machine;
    document.getElementById('tieScore').textContent = scores.tie;
}

function clearScores() {
    scores.player = 0;
    scores.machine = 0;
    scores.tie = 0;
    saveScores();
    updateStatus('Marcador limpiado', 'Comienza desde cero', '🗑️');
}

// ========================================
// RESET DEL JUEGO
// ========================================
function resetGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    currentPlayer = 'X';
    isThinking = false;
    createBoard();
    updateStatus('¡Tu turno!', 'Nueva partida comenzada', '⚡');
}

// ========================================
// INICIAR JUEGO
// ========================================
initGame();