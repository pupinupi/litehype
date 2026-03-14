const socket = io('http://localhost:3000'); // меняешь на реальный хост при деплое
const username = localStorage.getItem('username');
const room = localStorage.getItem('room');
const color = localStorage.getItem('color');

socket.emit('joinRoom', {username, roomCode: room, color});

socket.on('joined', (data) => {
    console.log('Вы подключились, ход:', data.turn);
});

socket.on('roomFull', () => {
    alert('Комната полная!');
});

socket.on('updatePlayers', (players) => {
    console.log('Игроки в комнате:', players);
    // здесь можно отрисовать фишки на поле
});

socket.on('diceRolled', ({roll, playerId, position, turn}) => {
    console.log('Бросок:', roll, 'Фишка:', playerId, 'позиция:', position);
    // обновляем положение фишки на поле
});

socket.on('nextTurn', (turn) => {
    console.log('Ход следующего игрока:', turn);
});
