export class DebugPanel {
    constructor(game) {
        this.game = game;
        this.container = document.getElementById('statsGrid');
        this.elements = [];

        this.init();
        this.startLoop();
    }

    init() {
        this.container.innerHTML = '';
        this.game.cars.forEach(car => {
            const div = document.createElement('div');
            div.className = 'car-stat';
            div.style.borderLeft = `5px solid ${car.color}`;

            // Detailed Table
            div.innerHTML = `
                <div class="stat-header">
                    <strong>Lane ${car.id + 1}</strong>
                    <span class="status">WAITING</span>
                </div>
                <progress max="100" value="0"></progress>
                
                <div class="stat-details">
                    <div>Visual: <span class="val-visual">0.00</span>%</div>
                    <div>Target: <span class="val-target">0.00</span>%</div>
                    <div>Last Data: <span class="val-latency">-</span></div>
                    <div>Next Light: <span class="val-light">None</span></div>
                </div>
            `;

            this.container.appendChild(div);

            this.elements.push({
                progress: div.querySelector('progress'),
                status: div.querySelector('.status'),
                valVisual: div.querySelector('.val-visual'),
                valTarget: div.querySelector('.val-target'),
                valLatency: div.querySelector('.val-latency'),
                valLight: div.querySelector('.val-light')
            });
        });
    }

    startLoop() {
        const update = () => {
            const now = Date.now();

            this.game.cars.forEach((car, i) => {
                const el = this.elements[i];

                // Progress
                el.progress.value = car.visualProgress;
                el.valVisual.textContent = car.visualProgress.toFixed(2);
                el.valTarget.textContent = car.progress.toFixed(2);

                // Latency
                if (car.lastMessageTime > 0 && !this.game.isPaused && !this.game.isFinished) {
                    const ago = now - car.lastMessageTime;
                    el.valLatency.textContent = `${ago}ms ago`;
                }

                // Status / Lights
                let lightInfo = 'None';
                // Find closest light in this lane
                const laneLights = this.game.lights.filter(l => l.laneIndex === i && l.active);
                if (laneLights.length > 0) {
                    // Sort by distance
                    const closest = laneLights.sort((a, b) => a.position - b.position)[0];
                    const dist = closest.position - car.visualProgress;

                    if (dist > 0) {
                        lightInfo = `RED in ${dist.toFixed(1)}%`;
                    } else if (dist > -5) {
                        lightInfo = `INSIDE ZONE`;
                    }
                }
                el.valLight.textContent = lightInfo;
                // Highlight if light is imminent
                el.valLight.style.color = (lightInfo !== 'None') ? '#ff4444' : '#888';

                // Main Status
                if (car.isStopped) {
                    const remaining = Math.max(0, Math.ceil((car.stopUntil - now) / 1000));
                    el.status.textContent = `STOPPED (${remaining}s)`;
                    el.status.className = 'status bad';
                } else {
                    el.status.textContent = 'RUNNING';
                    el.status.className = 'status good';
                }
            });
            requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
    }
}
