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
            lastMessageTime: 0
        }));
        this.lights = [];
    }

    updateCarData(racerId, newProgress) {
        const car = this.cars[racerId];
        if (!car) return;

        car.lastMessageTime = Date.now();

        if (car.isStopped) {
            // Check if we should resume
            if (Date.now() >= car.stopUntil) {
                car.isStopped = false;
                car.stopUntil = null;
                // Resume updating if new data is fresher/ahead
                if (newProgress > car.progress) car.progress = newProgress;
            }
        } else {
            if (newProgress > car.progress) car.progress = newProgress;
        }
    }

    tick(dt) {
        const now = Date.now();

        // 1. Check resumes
        for (const car of this.cars) {
            if (car.isStopped && car.stopUntil && now >= car.stopUntil) {
                car.isStopped = false;
                car.stopUntil = null;
            }

            // 2. Interpolate visual position
            if (!car.isStopped) {
                const diff = car.progress - car.visualProgress;
                if (Math.abs(diff) > 0.01) {
                    const speed = 0.05 * (dt / 16);
                    car.visualProgress += diff * speed;
                }
            }
        }

        // 3. Collision checks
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

    stopSingleCar = (carId, duration = 5000) => {
        const car = this.cars[carId];
        this.stopCar(car, duration);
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
