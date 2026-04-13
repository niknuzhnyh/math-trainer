const UI = {
    elements: {},

    init() {
        // Екрани
        this.elements.menuScreen = document.getElementById('menuScreen');
        this.elements.gameScreen = document.getElementById('gameScreen');
        this.elements.resultsScreen = document.getElementById('resultsScreen');

        // Елементи меню
        this.elements.diffBtns = document.querySelectorAll('.diff-btn');
        this.elements.startBtn = document.getElementById('startBtn');
        this.elements.wrongAnswersBtn = document.getElementById('wrongAnswersBtn');
        this.elements.wrongCount = document.getElementById('wrongCount');

        // Елементи гри
        this.elements.pauseBtn = document.getElementById('pauseBtn');
        this.elements.quitBtn = document.getElementById('quitBtn');
        this.elements.scoreValue = document.getElementById('scoreValue');
        this.elements.correctValue = document.getElementById('correctValue');
        this.elements.wrongValue = document.getElementById('wrongValue');
        this.elements.streakValue = document.getElementById('streakValue');
        this.elements.timerFill = document.getElementById('timerFill');
        this.elements.timerText = document.getElementById('timerText');
        this.elements.expression = document.getElementById('expression');
        this.elements.answerInput = document.getElementById('answerInput');
        this.elements.submitBtn = document.getElementById('submitBtn');

        // Елементи результатів
        this.elements.finalScore = document.getElementById('finalScore');
        this.elements.finalCorrect = document.getElementById('finalCorrect');
        this.elements.finalWrong = document.getElementById('finalWrong');
        this.elements.finalStreak = document.getElementById('finalStreak');
        this.elements.accuracyFill = document.getElementById('accuracyFill');
        this.elements.accuracyText = document.getElementById('accuracyText');
        this.elements.playAgainBtn = document.getElementById('playAgainBtn');
        this.elements.menuBtn = document.getElementById('menuBtn');

        // Оверлеї
        this.elements.pauseOverlay = document.getElementById('pauseOverlay');
        this.elements.resumeBtn = document.getElementById('resumeBtn');
        this.elements.pauseQuitBtn = document.getElementById('pauseQuitBtn');
        this.elements.wrongOverlay = document.getElementById('wrongOverlay');
        this.elements.wrongList = document.getElementById('wrongList');
        this.elements.closeWrongBtn = document.getElementById('closeWrongBtn');
        this.elements.closeWrongBtn2 = document.getElementById('closeWrongBtn2');
        this.elements.clearWrongBtn = document.getElementById('clearWrongBtn');
        this.elements.countdownOverlay = document.getElementById('countdownOverlay');
        this.elements.countdown = document.getElementById('countdown');

        this.bindEvents();
        this.updateWrongBadge();
    },

    bindEvents() {
        // Вибір складності
        this.elements.diffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.elements.diffBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                Game.setDifficulty(btn.dataset.diff);
            });
        });

        // Старт
        this.elements.startBtn.addEventListener('click', () => this.startCountdown());

        // Відправити відповідь
        this.elements.submitBtn.addEventListener('click', () => this.submitAnswer());
        this.elements.answerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.submitAnswer();
        });

        // Пауза
        this.elements.pauseBtn.addEventListener('click', () => this.pauseGame());

        // Вийти з гри
        this.elements.quitBtn.addEventListener('click', () => {
            Game.end();
            this.showScreen('resultsScreen');
        });

        // Продовжити
        this.elements.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.elements.pauseQuitBtn.addEventListener('click', () => {
            this.hidePause();
            Game.end();
            this.showScreen('resultsScreen');
        });

        // Неправильні відповіді
        this.elements.wrongAnswersBtn.addEventListener('click', () => this.showWrongAnswers());
        this.elements.closeWrongBtn.addEventListener('click', () => this.hideWrongAnswers());
        this.elements.closeWrongBtn2.addEventListener('click', () => this.hideWrongAnswers());
        this.elements.clearWrongBtn.addEventListener('click', () => this.clearWrongAnswers());

        // Результати
        this.elements.playAgainBtn.addEventListener('click', () => this.startCountdown());
        this.elements.menuBtn.addEventListener('click', () => this.showScreen('menuScreen'));
    },

    startCountdown() {
        this.showScreen('gameScreen');
        this.elements.countdownOverlay.classList.remove('hidden');

        let count = 3;
        this.elements.countdown.textContent = count;

        const interval = setInterval(() => {
            count--;
            if (count > 0) {
                this.elements.countdown.textContent = count;
                // Перезапуск анімації
                this.elements.countdown.style.animation = 'none';
                this.elements.countdown.offsetHeight; // reflow
                this.elements.countdown.style.animation = 'countPop 0.8s ease';
            } else if (count === 0) {
                this.elements.countdown.textContent = 'GO!';
                this.elements.countdown.style.color = 'var(--success)';
                this.elements.countdown.style.animation = 'none';
                this.elements.countdown.offsetHeight;
                this.elements.countdown.style.animation = 'countPop 0.8s ease';
            } else {
                clearInterval(interval);
                this.elements.countdownOverlay.classList.add('hidden');
                this.elements.countdown.style.color = 'var(--accent)';
                Game.start();
                this.elements.answerInput.value = '';
                this.elements.answerInput.focus();
            }
        }, 800);
    },

    submitAnswer() {
        const value = this.elements.answerInput.value.trim();
        if (value === '') return;
        Game.checkAnswer(parseFloat(value));
        this.elements.answerInput.value = '';
        this.elements.answerInput.focus();
    },

    pauseGame() {
        Game.pause();
        this.elements.pauseOverlay.classList.remove('hidden');
    },

    resumeGame() {
        this.hidePause();
        Game.resume();
        this.elements.answerInput.focus();
    },

    hidePause() {
        this.elements.pauseOverlay.classList.add('hidden');
    },

    showWrongAnswers() {
        const wrong = Storage.getWrongAnswers();
        this.elements.wrongList.innerHTML = '';

        if (wrong.length === 0) {
            this.elements.wrongList.innerHTML = '<p class="empty-message">Поки що немає помилок! 🎉</p>';
        } else {
            wrong.slice(0, 50).forEach(item => {
                const div = document.createElement('div');
                div.className = 'wrong-item';
                div.innerHTML = `
                    <span class="expr">${item.expression}</span>
                    <span class="answer">
                        Ваша: ${item.userAnswer} |
                        <span>${item.correctAnswer}</span>
                    </span>
                `;
                this.elements.wrongList.appendChild(div);
            });
        }

        this.elements.wrongOverlay.classList.remove('hidden');
    },

    hideWrongAnswers() {
        this.elements.wrongOverlay.classList.add('hidden');
    },

    clearWrongAnswers() {
        Storage.clearWrongAnswers();
        this.updateWrongBadge();
        this.showWrongAnswers();
    },

    updateWrongBadge() {
        const count = Storage.getWrongCount();
        this.elements.wrongCount.textContent = count;
        this.elements.wrongCount.style.display = count > 0 ? 'inline' : 'none';
    },

    showScreen(name) {
        ['menuScreen', 'gameScreen', 'resultsScreen'].forEach(id => {
            this.elements[id].classList.add('hidden');
        });
        this.elements[name].classList.remove('hidden');
    },

    updateTimer(timeLeft, maxTime) {
        const percent = (timeLeft / maxTime) * 100;
        this.elements.timerFill.style.width = percent + '%';
        this.elements.timerText.textContent = timeLeft.toFixed(1);

        this.elements.timerFill.classList.remove('warning', 'danger');
        this.elements.timerText.classList.remove('urgent');

        if (percent < 25) {
            this.elements.timerFill.classList.add('danger');
            this.elements.timerText.classList.add('urgent');
        } else if (percent < 50) {
            this.elements.timerFill.classList.add('warning');
        }

        this.elements.expression.textContent = Game.currentExpression.text + ' = ?';
    },

    updateStats(score, correct, wrong, streak) {
        this.elements.scoreValue.textContent = score;
        this.elements.correctValue.textContent = correct;
        this.elements.wrongValue.textContent = wrong;
        this.elements.streakValue.textContent = streak;
        this.updateWrongBadge();
    },

    showAnswerFeedback(isCorrect) {
        this.elements.expression.classList.remove('correct', 'wrong');
        void this.elements.expression.offsetHeight; // reflow
        this.elements.expression.classList.add(isCorrect ? 'correct' : 'wrong');
    },

    clearAnswerFeedback() {
        this.elements.expression.classList.remove('correct', 'wrong');
    },

    showResults(score, correct, wrong, maxStreak) {
        this.elements.finalScore.textContent = score;
        this.elements.finalCorrect.textContent = correct;
        this.elements.finalWrong.textContent = wrong;
        this.elements.finalStreak.textContent = maxStreak;

        const total = correct + wrong;
        const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

        this.elements.accuracyFill.style.width = accuracy + '%';
        this.elements.accuracyText.textContent = `Точність: ${accuracy}%`;

        this.showScreen('resultsScreen');
    }
};