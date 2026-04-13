document.addEventListener('DOMContentLoaded', () => {
    UI.init();

    // Реєстрація Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log('SW зареєстровано'))
            .catch(err => console.log('SW помилка:', err));
    }

    // Встановити початкову складність
    Game.setDifficulty('easy');
});