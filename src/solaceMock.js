export function startMockStream(game) {
    // Generate data for each car
    game.cars.forEach(car => {
        const speed = 1.5 + Math.random() * 0.6;

        setInterval(() => {
            if (game.isPaused || game.isFinished) return;
            let currentTarget = car.progress;
            if (currentTarget < 100) {
                // Random increment
                const increment = Math.random() * 1.5 * speed;
                const newProgress = Math.min(currentTarget + increment, 100);
                game.updateCarData(car.id, newProgress);
            }
        }, 500);
    });

    // Generate Traffic Lights
    setInterval(() => {
        if (game.isPaused || game.isFinished) return;
        if (Math.random() > 0.6) {
            game.spawnRandomLight();
        }
    }, 2000);
}
