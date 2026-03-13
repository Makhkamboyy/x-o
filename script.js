document.addEventListener('DOMContentLoaded', () => {
    const board = document.getElementById('board');
    const cells = document.querySelectorAll('.cell');
    const pXLabel = document.getElementById('p-x');
    const pOLabel = document.getElementById('p-o');
    const scoreXEl = document.getElementById('score-x');
    const scoreOEl = document.getElementById('score-o');
    const scoreTiesEl = document.getElementById('score-ties');
    const resetBtn = document.getElementById('reset-btn');
    const modal = document.getElementById('modal');
    const modeModal = document.getElementById('mode-modal');
    const winnerTextReal = document.getElementById('winner-text');
    const newGameBtn = document.getElementById('new-game-btn');
    const restartScoreBtn = document.getElementById('restart-score-btn');
    
    // Mode buttons
    const pvpBtn = document.getElementById('pvp-btn');
    const pvcBtn = document.getElementById('pvc-btn');

    let currentPlayer = 'X';
    let gameState = ["", "", "", "", "", "", "", "", ""];
    let gameActive = true;
    let gameMode = 'pvp'; // 'pvp' or 'pvc'
    let scores = { X: 0, O: 0, ties: 0 };

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    // Initialize mode selection
    pvpBtn.addEventListener('click', () => selectMode('pvp'));
    pvcBtn.addEventListener('click', () => selectMode('pvc'));

    function selectMode(mode) {
        gameMode = mode;
        modeModal.classList.remove('active');
        fullReset();
    }

    function handleCellClick(e) {
        const clickedCell = e.target;
        const clickedIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (gameState[clickedIndex] !== "" || !gameActive) return;

        updateCell(clickedCell, clickedIndex);
        
        if (checkResult()) return;

        if (gameMode === 'pvc' && gameActive) {
            gameActive = false; // Temporarily disable while AI thinking
            setTimeout(makeAiMove, 500);
        } else {
            changePlayer();
        }
    }

    function makeAiMove() {
        const bestMove = getBestMove(gameState);
        const cell = cells[bestMove];
        
        gameActive = true; // Re-enable
        currentPlayer = 'O'; // AI is always O
        updateCell(cell, bestMove);
        
        if (!checkResult()) {
            changePlayer();
        }
    }

    function updateCell(cell, index) {
        gameState[index] = currentPlayer;
        cell.textContent = currentPlayer;
        cell.classList.add(currentPlayer.toLowerCase());
        
        if ('vibrate' in navigator) {
            navigator.vibrate(50);
        }
    }

    function changePlayer() {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        if (currentPlayer === 'X') {
            pXLabel.classList.add('active');
            pOLabel.classList.remove('active');
        } else {
            pOLabel.classList.add('active');
            pXLabel.classList.remove('active');
        }
    }

    function checkResult() {
        let roundWon = false;
        let winningLine = null;

        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
                roundWon = true;
                winningLine = [a, b, c];
                break;
            }
        }

        if (roundWon) {
            highlightWinner(winningLine);
            scores[currentPlayer]++;
            updateScores();
            const playerText = (gameMode === 'pvc' && currentPlayer === 'O') ? 'ROBOT' : currentPlayer;
            endGame(`${playerText} G'ALABA QILDI!`);
            return true;
        }

        let roundDraw = !gameState.includes("");
        if (roundDraw) {
            scores.ties++;
            updateScores();
            endGame("DURANG!");
            return true;
        }

        return false;
    }

    function highlightWinner(line) {
        line.forEach(index => {
            cells[index].classList.add('winner');
        });
    }

    function updateScores() {
        scoreXEl.textContent = scores.X;
        scoreOEl.textContent = scores.O;
        scoreTiesEl.textContent = scores.ties;
    }

    function endGame(message) {
        gameActive = false;
        winnerTextReal.textContent = message;
        if (message.includes('X')) winnerTextReal.style.color = 'var(--x-color)';
        else if (message.includes('O') || message.includes('ROBOT')) winnerTextReal.style.color = 'var(--o-color)';
        else winnerTextReal.style.color = 'var(--text-main)';

        setTimeout(() => {
            modal.classList.add('active');
        }, 600);
    }

    function resetGameLayout() {
        currentPlayer = 'X';
        gameState = ["", "", "", "", "", "", "", "", ""];
        gameActive = true;
        pXLabel.classList.add('active');
        pOLabel.classList.remove('active');
        modal.classList.remove('active');
        cells.forEach(cell => {
            cell.textContent = "";
            cell.classList.remove('x', 'o', 'winner');
        });
    }

    function fullReset() {
        scores = { X: 0, O: 0, ties: 0 };
        updateScores();
        resetGameLayout();
    }

    // AI Minimax Algorithm
    function getBestMove(board) {
        let bestScore = -Infinity;
        let move;
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "O";
                let score = minimax(board, 0, false);
                board[i] = "";
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    function minimax(board, depth, isMaximizing) {
        let result = checkWinnerForMinimax(board);
        if (result !== null) {
            return result === 'O' ? 10 - depth : result === 'X' ? depth - 10 : 0;
        }

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === "") {
                    board[i] = "O";
                    let score = minimax(board, depth + 1, false);
                    board[i] = "";
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === "") {
                    board[i] = "X";
                    let score = minimax(board, depth + 1, true);
                    board[i] = "";
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    function checkWinnerForMinimax(board) {
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (board[a] !== "" && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        if (!board.includes("")) return 'tie';
        return null;
    }

    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', () => modeModal.classList.add('active'));
    newGameBtn.addEventListener('click', resetGameLayout);
    restartScoreBtn.addEventListener('click', fullReset);
});

