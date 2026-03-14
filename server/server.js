const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static('../')); // отдаём HTML/JS/CSS

// Структура комнат
let rooms = {}; // { roomCode: { players: [], turn: 0, cells, positions, hype } }

io.on('connection', (socket) => {
    console.log('Новое подключение:', socket.id);

    socket.on('joinRoom', ({username, roomCode, color}) => {
        socket.join(roomCode);
        if(!rooms[roomCode]) {
            rooms[roomCode] = {
                players: [],
                turn: 0,
                positions: {},
                hype: {},
            };
        }
        if(rooms[roomCode].players.length >= 4) {
            socket.emit('roomFull');
            return;
        }
        rooms[roomCode].players.push({id: socket.id, username, color});
        rooms[roomCode].positions[socket.id] = 0;
        rooms[roomCode].hype[socket.id] = 0;

        io.to(roomCode).emit('updatePlayers', rooms[roomCode].players);
        socket.emit('joined', {turn: rooms[roomCode].turn});
    });

    socket.on('rollDice', ({roomCode}) => {
        const roll = Math.floor(Math.random()*6)+1;
        const room = rooms[roomCode];
        if(!room) return;

        let playerId = room.players[room.turn].id;
        room.positions[playerId] = (room.positions[playerId] + roll) % 20;

        io.to(roomCode).emit('diceRolled', {
            roll,
            playerId,
            position: room.positions[playerId],
            turn: room.turn
        });

        // Смена хода
        room.turn = (room.turn + 1) % room.players.length;
        io.to(roomCode).emit('nextTurn', room.turn);
    });

    socket.on('disconnect', () => {
        for(let roomCode in rooms){
            let room = rooms[roomCode];
            room.players = room.players.filter(p => p.id !== socket.id);
            delete room.positions[socket.id];
            delete room.hype[socket.id];
            io.to(roomCode).emit('updatePlayers', room.players);
        }
    });
});

server.listen(3000, () => console.log('Сервер запущен на http://localhost:3000'));
