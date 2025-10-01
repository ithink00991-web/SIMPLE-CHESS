// complex logic for chess game with piece movement, turn management, and last-move highlighting but 
// its good for understanding basic chess mechanics


const board = document.getElementById('chess-board');
const initialBoard = [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
];

let currentBoard = JSON.parse(JSON.stringify(initialBoard));
let selectedPiece = null;
let lastMoveCoords = null; // Stores the coordinates of the last moved piece's destination
let currentPlayer = 'white'; // 'white' or 'black'

const pieceEmojis = {
    'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
    'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
};

function createBoard() {
    board.innerHTML = '';
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const square = document.createElement('div');
            square.classList.add('square');
            square.classList.add((i + j) % 2 === 0 ? 'light' : 'dark');
            square.dataset.row = i;
            square.dataset.col = j;

            const piece = currentBoard[i][j];
            if (piece) {
                square.textContent = pieceEmojis[piece];
            }

            // Apply last-move highlight if this is the last moved square
            if (lastMoveCoords && lastMoveCoords[0] === i && lastMoveCoords[1] === j) {
                square.classList.add('last-move');
            }

            square.addEventListener('click', () => handleSquareClick(i, j));
            board.appendChild(square);
        }
    }
}

function handleSquareClick(row, col) {
    const piece = currentBoard[row][col];

    if (selectedPiece) {
        // A piece is already selected, try to move it
        const [prevRow, prevCol] = selectedPiece;
        if (isValidMove(prevRow, prevCol, row, col)) {
            movePiece(prevRow, prevCol, row, col);
            selectedPiece = null;
            clearHighlights();
            switchPlayer();
        } else {
            // Invalid move, deselect
            selectedPiece = null;
            clearHighlights();
            createBoard(); // Re-render to clear highlights
        }
    } else if (piece && isCurrentPlayerPiece(piece)) {
        // Select a piece
        selectedPiece = [row, col];
        highlightSelected(row, col);
        highlightPossibleMoves(row, col);
    }
}

function isCurrentPlayerPiece(piece) {
    if (currentPlayer === 'white') {
        return piece === piece.toUpperCase();
    } else {
        return piece === piece.toLowerCase();
    }
}

function highlightSelected(row, col) {
    const square = board.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    if (square) {
        square.classList.add('selected');
    }
}

function clearHighlights() {
    document.querySelectorAll('.selected').forEach(s => s.classList.remove('selected'));
    document.querySelectorAll('.possible-move').forEach(s => s.classList.remove('possible-move'));
    document.querySelectorAll('.last-move').forEach(s => s.classList.remove('last-move'));
}

function highlightPossibleMoves(row, col) {
    // This is a simplified example. A real chess game would need complex logic
    // to determine valid moves for each piece type, considering blockages, checks, etc.
    // For now, let's just highlight adjacent squares as a placeholder.
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const targetRow = row + i;
            const targetCol = col + j;

            if (targetRow >= 0 && targetRow < 8 && targetCol >= 0 && targetCol < 8 && !(i === 0 && j === 0))//make sure your highlight in board and exclude selected piece
                 {
                const targetPiece = currentBoard[targetRow][targetCol];
                if (!targetPiece || (isCurrentPlayerPiece(currentBoard[row][col]) && !isCurrentPlayerPiece(targetPiece))) {
                    const square = board.querySelector(`[data-row="${targetRow}"][data-col="${targetCol}"]`);
                    if (square) {
                        square.classList.add('possible-move');
                    }
                }
            }
        }
    }
}


function isValidMove(startRow, startCol, endRow, endCol) {
    const startPiece = currentBoard[startRow][startCol];
    const endPiece = currentBoard[endRow][endCol];

    if (!startPiece) return false;
    if (startRow === endRow && startCol === endCol) return false;
    if (endPiece && isCurrentPlayerPiece(startPiece) === isCurrentPlayerPiece(endPiece)) return false;

    // Pawn movement rules
    if (startPiece === 'P') { // White pawn
        // Move forward one square
        if (endCol === startCol && endRow === startRow - 1 && !endPiece) return true;
        // Move forward two squares from starting position
        if (startRow === 6 && endCol === startCol && endRow === 4 && !endPiece && !currentBoard[5][startCol]) return true;
        // Capture diagonally
        if (Math.abs(endCol - startCol) === 1 && endRow === startRow - 1 && endPiece && endPiece === endPiece.toLowerCase()) return true;
        return false;
    }
    if (startPiece === 'p') { // Black pawn
        if (endCol === startCol && endRow === startRow + 1 && !endPiece) return true;
        if (startRow === 1 && endCol === startCol && endRow === 3 && !endPiece && !currentBoard[2][startCol]) return true;
        if (Math.abs(endCol - startCol) === 1 && endRow === startRow + 1 && endPiece && endPiece === endPiece.toUpperCase()) return true;
        return false;
    }

    return true;
}

function highlightPossibleMoves(row, col) {
    clearHighlights();
    highlightSelected(row, col);
    const piece = currentBoard[row][col];

    if (piece === 'P') {
        // White pawn
        if (row > 0 && !currentBoard[row - 1][col]) {
            highlightSquare(row - 1, col);
            if (row === 6 && !currentBoard[row - 2][col]) {
                highlightSquare(row - 2, col);
            }
        }
        // Captures
        if (row > 0 && col > 0 && currentBoard[row - 1][col - 1] && currentBoard[row - 1][col - 1] === currentBoard[row - 1][col - 1].toLowerCase()) {
            highlightSquare(row - 1, col - 1);
        }
        if (row > 0 && col < 7 && currentBoard[row - 1][col + 1] && currentBoard[row - 1][col + 1] === currentBoard[row - 1][col + 1].toLowerCase()) {
            highlightSquare(row - 1, col + 1);
        }
        return;
    }
    if (piece === 'p') {
        // Black pawn
        if (row < 7 && !currentBoard[row + 1][col]) {
            highlightSquare(row + 1, col);
            if (row === 1 && !currentBoard[row + 2][col]) {
                highlightSquare(row + 2, col);
            }
        }
        // Captures
        if (row < 7 && col > 0 && currentBoard[row + 1][col - 1] && currentBoard[row + 1][col - 1] === currentBoard[row + 1][col - 1].toUpperCase()) {
            highlightSquare(row + 1, col - 1);
        }
        if (row < 7 && col < 7 && currentBoard[row + 1][col + 1] && currentBoard[row + 1][col + 1] === currentBoard[row + 1][col + 1].toUpperCase()) {
            highlightSquare(row + 1, col + 1);
        }
        return;
    }

    // For other pieces, keep your placeholder logic
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const targetRow = row + i;
            const targetCol = col + j;
            if (targetRow >= 0 && targetRow < 8 && targetCol >= 0 && targetCol < 8 && !(i === 0 && j === 0)) {
                const targetPiece = currentBoard[targetRow][targetCol];
                if (!targetPiece || (isCurrentPlayerPiece(currentBoard[row][col]) && !isCurrentPlayerPiece(targetPiece))) {
                    highlightSquare(targetRow, targetCol);
                }
            }
        }
    }
}

function highlightSquare(row, col) {
    const square = board.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    if (square) {
        square.classList.add('possible-move');
    }
}
// ...existing code...

function movePiece(startRow, startCol, endRow, endCol) {
    currentBoard[endRow][endCol] = currentBoard[startRow][startCol];
    currentBoard[startRow][startCol] = '';
    lastMoveCoords = [endRow, endCol]; // Store the destination of the last move
    createBoard(); // Re-render the board after move
    checkGameOver(); // Check for game over after each move
}

function checkGameOver() {
    let whiteKing = false;
    let blackKing = false;
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            if (currentBoard[i][j] === '♛') whiteKing = true;
            if (currentBoard[i][j] === '♕') blackKing = true;
        }
    }
    if (!whiteKing || !blackKing) {
        setTimeout(() => {
            alert(
                !whiteKing
                    ? "Game Over! Black wins. White king is captured."
                    : "Game Over! White wins. Black king is captured."
            );
        }, 100);
        board.style.pointerEvents = "none";
    }
}



function movePiece(startRow, startCol, endRow, endCol) {
    currentBoard[endRow][endCol] = currentBoard[startRow][startCol];
    currentBoard[startRow][startCol] = '';
    lastMoveCoords = [endRow, endCol]; // Store the destination of the last move
    createBoard(); // Re-render the board after move
}

function switchPlayer() {
    currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
    console.log(`Current player: ${currentPlayer}`);
    // You might want to update a UI element to show whose turn it is
}

createBoard();
