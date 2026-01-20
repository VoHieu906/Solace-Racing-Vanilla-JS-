export class GameRenderer {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;

        this.LANE_HEIGHT = 100;
        this.CAR_WIDTH = 60;
        this.CAR_HEIGHT = 40;

        this.startRender();
    }

    startRender() {
        let lastTime = 0;
        const loop = (timestamp) => {
            const deltaTime = timestamp - lastTime;
            lastTime = timestamp;

            // Update Logic
            this.game.tick(deltaTime);

            // Draw
            this.draw();

            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    draw() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;

        ctx.clearRect(0, 0, w, h);

        // Draw Lanes
        for (let i = 0; i < 4; i++) {
            const y = i * this.LANE_HEIGHT;

            // Bg
            ctx.fillStyle = '#222';
            ctx.fillRect(0, y, w, this.LANE_HEIGHT - 5);

            // Markings
            ctx.strokeStyle = '#555';
            ctx.setLineDash([20, 20]);
            ctx.beginPath();
            ctx.moveTo(0, y + this.LANE_HEIGHT / 2);
            ctx.lineTo(w, y + this.LANE_HEIGHT / 2);
            ctx.stroke();

            // Label
            ctx.fillStyle = '#888';
            ctx.font = '14px Consolas';
            ctx.fillText(`Lane ${i + 1}`, 10, y + 20);
        }

        // Draw Lights
        for (const light of this.game.lights) {
            const x = (light.position / 100) * (w - 100) + 50;
            const y = light.laneIndex * this.LANE_HEIGHT + this.LANE_HEIGHT / 2;

            ctx.fillStyle = '#fff';
            ctx.fillRect(x - 2, y - 40, 4, 40);

            ctx.fillStyle = '#000';
            ctx.fillRect(x - 15, y - 40, 30, 30);

            ctx.fillStyle = light.type === 'red' ? '#ff0000' : '#00ff00';
            ctx.beginPath();
            ctx.arc(x, y - 25, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowColor = light.type === 'red' ? '#ff0000' : '#00ff00';
            ctx.shadowBlur = 15;
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        // Draw Cars
        for (const car of this.game.cars) {
            const trackWidth = w - this.CAR_WIDTH - 20;
            const x = 10 + (car.visualProgress / 100) * trackWidth;
            const y = car.id * this.LANE_HEIGHT + (this.LANE_HEIGHT - this.CAR_HEIGHT) / 2;

            ctx.fillStyle = car.color;
            ctx.fillRect(x, y, this.CAR_WIDTH, this.CAR_HEIGHT);

            // Windows
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 40, y + 5, 15, 30);

            if (car.isStopped) {
                ctx.fillStyle = '#ff0000';
                ctx.font = 'bold 20px Arial';
                ctx.fillText("STOPPED", x, y - 10);

                const remaining = Math.ceil((car.stopUntil - Date.now()) / 1000);
                if (remaining > 0) {
                    ctx.fillText(`${remaining}s`, x + this.CAR_WIDTH + 10, y + 25);
                }
            }
        }
    }
}
