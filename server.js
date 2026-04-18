const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.static(__dirname));
app.use(express.json());

// Store active rooms and players
const rooms = new Map();
const players = new Map();

// Helper function to generate room code
function generateRoomCode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
}

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('New player connected:', socket.id);

    // Handle room creation
    socket.on('createRoom', (playerName) => {
        const roomCode = generateRoomCode();
        
        // Create room object
        const room = {
            code: roomCode,
            player1: {
                id: socket.id,
                name: playerName,
                number: null,
                guess: null,
                ready: false
            },
            player2: {
                id: null,
                name: null,
                number: null,
                guess: null,
                ready: false
            },
            status: 'waiting',
            currentTurn: null,
            createdAt: Date.now()
        };

        // Store room
        rooms.set(roomCode, room);
        players.set(socket.id, { roomCode, role: 'player1' });

        // Join socket to room
        socket.join(roomCode);

        console.log(`Room created: ${roomCode} by ${playerName}`);
        
        // Send room code to player
        socket.emit('roomCreated', {
            roomCode,
            playerName,
            playerRole: 'player1'
        });

        // Broadcast room status
        io.to(roomCode).emit('roomStatus', {
            player1: room.player1.name,
            player2: room.player2.name,
            status: room.status
        });
    });

    // Handle room joining
    socket.on('joinRoom', (data) => {
        console.log('joinRoom event received:', data);
        const { roomCode, playerName } = data;
        const room = rooms.get(roomCode);

        if (!room) {
            console.log('Room not found:', roomCode);
            socket.emit('joinFailed', { message: 'Room not found!' });
            return;
        }

        if (room.player2.id !== null) {
            console.log('Room is full:', roomCode);
            socket.emit('joinFailed', { message: 'Room is full!' });
            return;
        }

        // Add player 2 to room
        room.player2.id = socket.id;
        room.player2.name = playerName;
        room.status = 'playing';

        players.set(socket.id, { roomCode, role: 'player2' });
        socket.join(roomCode);

        console.log(`Player 2 joined room: ${roomCode}`);

        // Notify both players
        socket.emit('roomJoined', {
            roomCode,
            playerName,
            playerRole: 'player2',
            opponent: room.player1.name
        });

        // Notify player 1 that player 2 joined
        io.to(roomCode).emit('gameStart', {
            player1: room.player1.name,
            player2: room.player2.name
        });
    });

    // Handle number submission
    socket.on('submitNumber', (data) => {
        const { roomCode, number } = data;
        const room = rooms.get(roomCode);

        if (!room) return;

        // Update the player's number
        if (room.player1.id === socket.id) {
            room.player1.number = number;
            room.player1.ready = true;
        } else if (room.player2.id === socket.id) {
            room.player2.number = number;
            room.player2.ready = true;
        }

        const readyCount = [room.player1.ready, room.player2.ready].filter(Boolean).length;

        // Notify both players about ready state
        io.to(roomCode).emit('playerReady', {
            readyCount,
            player: room.player1.id === socket.id ? 'player1' : 'player2'
        });

        // Check if both players are ready
        if (room.player1.ready && room.player2.ready) {
            room.status = 'playing';
            room.currentTurn = 'player1';  // Player 1 always starts guessing
            io.to(roomCode).emit('bothPlayersReady', {
                message: 'Both players submitted their numbers. Game is starting!',
                currentTurn: 'player1'
            });
        } else {
            // Confirm submission to the player who submitted
            socket.emit('numberSubmitted', {
                readyCount
            });
        }
    });

    // Handle guess submission
    socket.on('submitGuess', (data) => {
        const { roomCode, guess } = data;
        const room = rooms.get(roomCode);

        if (!room) return;

        // Determine which player is guessing
        const isPlayer1 = room.player1.id === socket.id;
        const playerRole = isPlayer1 ? 'player1' : 'player2';

        // Check if it's this player's turn
        if (room.currentTurn !== playerRole) {
            socket.emit('turnError', {
                message: 'It is not your turn! Wait for your opponent to guess.',
                currentTurn: room.currentTurn
            });
            return;
        }

        // Store the guess
        if (isPlayer1) {
            room.player1.guess = guess;
        } else {
            room.player2.guess = guess;
        }

        // Send feedback to player who guessed
        if (isPlayer1) {
            // Player 1 guessing Player 2's number
            socket.emit('guessFeedback', {
                correct: guess === room.player2.number,
                tooLow: guess < room.player2.number,
                tooHigh: guess > room.player2.number
            });
        } else {
            // Player 2 guessing Player 1's number
            socket.emit('guessFeedback', {
                correct: guess === room.player1.number,
                tooLow: guess < room.player1.number,
                tooHigh: guess > room.player1.number
            });
        }

        // Check if current player got it right
        const guessedCorrect = isPlayer1 ? 
            guess === room.player2.number : 
            guess === room.player1.number;

        if (guessedCorrect) {
            // Current player won!
            const winnerName = isPlayer1 ? room.player1.name : room.player2.name;
            io.to(roomCode).emit('gameEnd', {
                winner: winnerName,
                winnerRole: playerRole,
                player1Number: room.player1.number,
                player2Number: room.player2.number,
                guessedCorrect: true
            });
            room.status = 'finished';
        } else {
            // Switch turn to the other player
            room.currentTurn = isPlayer1 ? 'player2' : 'player1';
            
            // Determine feedback for display
            let feedback = '';
            if (isPlayer1) {
                if (guess < room.player2.number) feedback = 'Too Low ⬆️';
                else feedback = 'Too High ⬇️';
            } else {
                if (guess < room.player1.number) feedback = 'Too Low ⬆️';
                else feedback = 'Too High ⬇️';
            }
            
            // Notify both players to switch turns
            io.to(roomCode).emit('turnSwitch', {
                message: isPlayer1 ? 
                    `${room.player1.name} guessed ${guess} (${feedback}). It's ${room.player2.name}'s turn now!` :
                    `${room.player2.name} guessed ${guess} (${feedback}). It's ${room.player1.name}'s turn now!`,
                currentTurn: room.currentTurn,
                lastGuess: guess,
                lastGuesser: isPlayer1 ? room.player1.name : room.player2.name,
                feedback: feedback
            });
        }
    });

    // Handle play again
    socket.on('playAgain', (roomCode) => {
        const room = rooms.get(roomCode);
        
        if (room) {
            room.player1.number = null;
            room.player1.guess = null;
            room.player1.ready = false;
            room.player2.number = null;
            room.player2.guess = null;
            room.player2.ready = false;
            room.status = 'playing';
            room.currentTurn = null;  // Reset turn

            io.to(roomCode).emit('resetGame', {
                message: 'Game reset. Enter your new secret number!'
            });
        }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        const playerInfo = players.get(socket.id);
        
        if (playerInfo) {
            const { roomCode } = playerInfo;
            const room = rooms.get(roomCode);

            if (room) {
                // Notify other player
                io.to(roomCode).emit('playerDisconnected', {
                    message: 'Other player disconnected!'
                });

                // Delete room if it's empty
                setTimeout(() => {
                    if (!room.player1.id || !room.player2.id) {
                        rooms.delete(roomCode);
                    }
                }, 5000);
            }

            players.delete(socket.id);
        }

        console.log('Player disconnected:', socket.id);
    });
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'MultiplayerGuessingGame.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🎮 Multiplayer Guessing Game Server running on http://localhost:${PORT}`);
    console.log(`Server is ready for players to connect!`);
});
