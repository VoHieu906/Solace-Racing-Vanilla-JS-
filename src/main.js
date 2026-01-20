import { RacingGame } from './game.js';
import { GameRenderer } from './renderer.js';
import { startMockStream } from './solaceMock.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    resize(canvas);
    window.addEventListener('resize', () => resize(canvas));

    const game = new RacingGame();

    new GameRenderer(canvas, game);

    startMockStream(game);

    const toggleBtn = document.getElementById('toggleGameBtn');

    toggleBtn.addEventListener('click', () => {
        if (game.isPaused) {
            game.startGame();
            toggleBtn.textContent = 'Stop';
        } else {
            game.stopGame();
            toggleBtn.textContent = 'Start';
        }
    });

    const resetBtn = document.getElementById('resetGameBtn');
    resetBtn.addEventListener('click', () => {
        game.resetGame();
    });

});

function resize(canvas) {
    canvas.width = window.innerWidth;
    canvas.height = 450; // 4 lanes * 100 + padding
}
