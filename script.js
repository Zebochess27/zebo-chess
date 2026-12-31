const game = new Chess();

const board = document.getElementById("chessboard");
const gameStatus = document.getElementById("gameStatus");
const moveHistory = document.getElementById("moveHistory");

let selectedSquare = null;
let selectedPiece = null;
let gameMode = "computer";
let computerThinking = false;

let computerLevel = "beginner";

function chooseLevel(level) {
    computerLevel = level;
    startGame("computer");
}


// O'YINNI BOSHLASH
function startGame(type) {
    gameMode = type;
    game.reset();

    selectedSquare = null;
    selectedPiece = null;
    computerThinking = false;

    document.getElementById("homeScreen").style.display = "none";
    document.getElementById("gameScreen").style.display = "block";

    drawBoard();
    updateGameInfo();
}

// BOSH MENYUGA QAYTISH
function showMenu() {
    document.getElementById("gameScreen").style.display = "none";
    document.getElementById("homeScreen").style.display = "block";
}

// O'YIN HOLATI VA TARIXI
function updateGameInfo() {
    if (game.in_checkmate()) {
        gameStatus.textContent = "🏆 MOT! O'yin tugadi!";
    } else if (game.in_stalemate()) {
        gameStatus.textContent = "🤝 PAT! Durrang!";
    } else if (game.in_draw()) {
        gameStatus.textContent = "🤝 O'yin durang bilan tugadi!";
    } else if (game.in_check()) {
        gameStatus.textContent = "⚠️ SHAH!";
    } else {
        gameStatus.textContent =
            game.turn() === "w" ? "⚪ Oq yuradi" : "⚫ Qora yuradi";
    }

    // YURISHLAR TARIXI
    moveHistory.innerHTML = "";

    const history = game.history();

    for (let i = 0; i < history.length; i += 2) {
        const li = document.createElement("li");

        const number = Math.floor(i / 2) + 1;
        const whiteMove = history[i];
        const blackMove = history[i + 1] || "";

        li.textContent =
            number + ". " + whiteMove + "   " + blackMove;

        moveHistory.appendChild(li);
    }
}

// KOMPYUTER YURISHI
function computerMove() {
    if (game.game_over()) {
        computerThinking = false;
        updateGameInfo();
        return;
    }

    const moves = game.moves({ verbose: true });

    if (moves.length === 0) {
        computerThinking = false;
        updateGameInfo();
        return;
    }

    const randomMove =
        moves[Math.floor(Math.random() * moves.length)];

    game.move({
        from: randomMove.from,
        to: randomMove.to,
        promotion: "q"
    });

    computerThinking = false;

    updateGameInfo();
    drawBoard();
}

// SHAXMAT TA'XTASINI CHIZISH
function drawBoard() {
    board.innerHTML = "";

    board.style.display = "grid";
    board.style.gridTemplateColumns = "repeat(8, 1fr)";
    board.style.gridTemplateRows = "repeat(8, 1fr)";
    board.style.width = "320px";
    board.style.height = "320px";
    board.style.border = "5px solid #333";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {

            const square = document.createElement("div");

            square.style.position = "relative";
            square.style.width = "100%";
            square.style.height = "100%";
            square.style.display = "flex";
            square.style.justifyContent = "center";
            square.style.alignItems = "center";
            square.style.cursor = "pointer";

            square.style.backgroundColor =
                (row + col) % 2 === 0 ? "#eeeed2" : "#769656";

            const squareName = "abcdefgh"[col] + (8 - row);
            const piece = game.get(squareName);

            // TANLANGAN DONANI BELGILASH
            if (
                selectedPiece &&
                selectedPiece.row === row &&
                selectedPiece.col === col
            ) {
                square.style.outline = "3px solid yellow";
                square.style.zIndex = "1";
            }

            // DONANI KO'RSATISH
            if (piece) {
                const img = document.createElement("img");

                const color = piece.color;
                const type = piece.type.toUpperCase();

                img.src =
                    `https://lichess1.org/assets/piece/cburnett/${color}${type}.svg`;

                img.style.width = "90%";
                img.style.height = "90%";
                img.style.objectFit = "contain";

                square.appendChild(img);
            }

            // RAQAMLAR
            if (col === 0) {
                const number = document.createElement("span");

                number.textContent = 8 - row;
                number.style.position = "absolute";
                number.style.top = "2px";
                number.style.left = "4px";
                number.style.fontSize = "14px";
                number.style.fontWeight = "bold";
                number.style.color =
                    (row + col) % 2 === 0 ? "#769656" : "#eeeed2";

                square.appendChild(number);
            }

            // HARFLAR
            if (row === 7) {
                const letter = document.createElement("span");

                letter.textContent = "abcdefgh"[col];
                letter.style.position = "absolute";
                letter.style.bottom = "2px";
                letter.style.right = "4px";
                letter.style.fontSize = "14px";
                letter.style.fontWeight = "bold";
                letter.style.color =
                    (row + col) % 2 === 0 ? "#769656" : "#eeeed2";

                square.appendChild(letter);
            }

            // DONALARNI BOSHQARISH
            square.addEventListener("click", () => {

                if (game.game_over() || computerThinking) return;

                const currentPiece = game.get(squareName);

                // BIRINCHI BOSISH: DONANI TANLASH
                if (selectedSquare === null) {

                    if (!currentPiece) return;

                    // Kompyuter rejimida faqat oq donalar yuradi
                    if (
                        gameMode === "computer" &&
                        currentPiece.color !== "w"
                    ) return;

                    if (currentPiece.color !== game.turn()) return;

                    selectedSquare = squareName;
                    selectedPiece = { row, col };

                    drawBoard();
                    return;
                }

                // DONANI QAYTA TANLASH
                if (
                    currentPiece &&
                    currentPiece.color === game.turn()
                ) {
                    if (
                        gameMode === "computer" &&
                        currentPiece.color !== "w"
                    ) return;

                    selectedSquare = squareName;
                    selectedPiece = { row, col };

                    drawBoard();
                    return;
                }

                // YURISHNI BAJARISH
                const move = game.move({
                    from: selectedSquare,
                    to: squareName,
                    promotion: "q"
                });

                selectedSquare = null;
                selectedPiece = null;

                if (move) {
                    updateGameInfo();
                    drawBoard();

                    // KOMPYUTER NAVBATI
                    if (
                        gameMode === "computer" &&
                        !game.game_over()
                    ) {
                        computerThinking = true;
                        gameStatus.textContent = "🤖 Kompyuter o'ylayapti...";

                        setTimeout(computerMove, 600);
                    }
                } else {
                    drawBoard();
                }
            });

            board.appendChild(square);
        }
    }
}

// DASTLABKI HOLAT
drawBoard();
updateGameInfo();