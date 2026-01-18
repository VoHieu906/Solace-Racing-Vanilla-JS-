export function startMockStream(game) {
    // Generate data for each car
    game.cars.forEach(car => {
        const speed = 0.9 + Math.random() * 0.5;

        setInterval(() => {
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
        if (Math.random() > 0.6) {
            game.spawnRandomLight();
        }
    }, 2000);
}
