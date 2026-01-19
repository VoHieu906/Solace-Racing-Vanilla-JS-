export class RacingGame {
    constructor() {
        const colors = ['#ff4444', '#44ff44', '#ffff44', '#bd00ff'];
        this.cars = Array.from({ length: 4 }, (_, i) => ({
            id: i,
            color: colors[i % colors.length],
            progress: 0,
            visualProgress: 0,
            isStopped: false,
            stopUntil: null,
            lastMessageTime: 0,
        }));
        this.lights = [];
        this.isPaused = true;
        this.isFinished = false;
        this.winner = null;
    }

    startGame() {
        if (this.isFinished) {
            this.resetGame();
        }
        this.isPaused = false;
    }


    stopGame() {
        this.isPaused = true;

        this.cars.forEach(car => {
            car.isStopped = false;
            car.stopUntil = null;
        });
    }


    endGame(winningCar) {
        this.isFinished = true;
        this.winner = winningCar;
        this.stopGame();

        this.cars.forEach((car) => {
            car.isStopped = true;
            car.stopUntil = null;
        })

        alert(`🏆 Car ${winningCar.id} WIN!`);
    }

    resetGame() {
        this.isFinished = false;
        this.winner = null;
        this.lights = [];

        this.cars.forEach(car => {
            car.progress = 0;
            car.visualProgress = 0;
            car.isStopped = false;
            car.stopUntil = null;
        });
    }

    updateCarData(racerId, newProgress) {
        if (this.isPaused || this.isFinished) return;

        const car = this.cars[racerId];
        if (!car) return;

        car.lastMessageTime = Date.now();

        if (!car.isStopped && newProgress > car.progress) {
            car.progress = Math.min(newProgress, 100);

        }
    }


    tick(deltaTime) {
        if (this.isPaused || this.isFinished) return;

        const now = Date.now();

        for (const car of this.cars) {

            // 1. Resume stopped car (red light)
            if (car.isStopped && car.stopUntil && now >= car.stopUntil) {
                car.isStopped = false;
                car.stopUntil = null;
            }

            // 2. Interpolate visual position
            if (!car.isStopped) {
                const diff = car.progress - car.visualProgress;

                if (Math.abs(diff) > 0.01) {
                    const speed = 0.05 * (deltaTime / 16);
                    car.visualProgress += diff * speed;
                }
            }

            // 3. WIN CHECK
            if (
                car.progress >= 100 &&
                car.visualProgress >= 99.9 &&
                !this.isFinished
            ) {
                car.visualProgress = 100;
                this.endGame(car);
                return; // stop processing further cars
            }
        }

        // 4. Collision checks
        this.checkLightCollisions(now);
    }


    checkLightCollisions(now) {
        for (const light of this.lights) {
            if (!light.active) continue;

            const car = this.cars[light.laneIndex];
            if (car.isStopped) continue;

            // Check overlap
            const dist = light.position - car.visualProgress;

            // If running into the light (within 2 units)
            if (dist < 2 && dist > -1) {
                this.redLightStop(car, now);
            }
        }
    }

    stopCar(car, duration = 5000) {
        const now = Date.now();

        car.isStopped = true;
        car.stopUntil = now + duration;
    }

    redLightStop(car) {
        this.stopCar(car);
        console.log(`Car ${car.id} stopped at red light!`);
    }

    spawnRandomLight() {

        const lane = Math.floor(Math.random() * 4);
        const car = this.cars[lane];

        const hasLightInLane = this.lights.some((light) => light.laneIndex === lane && light.active);
        if (hasLightInLane) {
            console.log(`Lane ${lane} already has a light!`);
            return;
        };

        if (car.progress >= 95) return;

        // Spawn 15-35 units ahead
        const pos = Math.min(car.progress + 5 + Math.random() * 20, 95);

        const light = {
            id: Date.now(),
            laneIndex: lane,
            position: pos,
            active: true,
            type: 'red',
        };

        this.lights.push(light);

        // Remove light after 7s
        setTimeout(() => {
            const idx = this.lights.indexOf(light);
            if (idx > -1) {
                this.lights.splice(idx, 1);
            }
        }, 7000);
    }
}
