const Game = {
    difficulty: 'easy',
    timer: null,
    timeLeft: 0,
    maxTime: 8,
    score: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    maxStreak: 0,
    currentExpression: null,
    isPaused: false,
    isRunning: false,

    DIFFICULTY_CONFIG: {
        easy: { time: 8, label: 'Легкий' },
        medium: { time: 14, label: 'Середній' },
        hard: { time: 20, label: 'Складний' }
    },

    setDifficulty(diff) {
        this.difficulty = diff;
        this.maxTime = this.DIFFICULTY_CONFIG[diff].time;
    },

    generateExpression() {
        const diff = this.difficulty;
        let expr, answer;

        switch (diff) {
            case 'easy':
                [expr, answer] = this._generateEasy();
                break;
            case 'medium':
                [expr, answer] = this._generateMedium();
                break;
            case 'hard':
                [expr, answer] = this._generateHard();
                break;
        }

        this.currentExpression = { text: expr, answer };
        return { text: expr, answer };
    },

    _rand(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    _generateEasy() {
        const ops = ['+', '-'];
        const op = ops[this._rand(0, 1)];
        let a, b, answer, expr;

        if (op === '+') {
            a = this._rand(1, 50);
            b = this._rand(1, 50);
            answer = a + b;
            expr = `${a} + ${b}`;
        } else {
            a = this._rand(10, 50);
            b = this._rand(1, a);
            answer = a - b;
            expr = `${a} − ${b}`;
        }

        return [expr, answer];
    },

    _generateMedium() {
        const type = this._rand(0, 3);
        let a, b, answer, expr;

        switch (type) {
            case 0: // Додавання
                a = this._rand(20, 100);
                b = this._rand(20, 100);
                answer = a + b;
                expr = `${a} + ${b}`;
                break;
            case 1: // Віднімання
                a = this._rand(30, 100);
                b = this._rand(10, a);
                answer = a - b;
                expr = `${a} − ${b}`;
                break;
            case 2: // Множення
                a = this._rand(2, 15);
                b = this._rand(2, 12);
                answer = a * b;
                expr = `${a} × ${b}`;
                break;
            case 3: // Ділення
                b = this._rand(2, 12);
                answer = this._rand(2, 15);
                a = b * answer;
                expr = `${a} ÷ ${b}`;
                break;
        }

        return [expr, answer];
    },

    _generateHard() {
        const type = this._rand(0, 4);
        let a, b, c, answer, expr;

        switch (type) {
            case 0: // (a + b) * c
                a = this._rand(5, 30);
                b = this._rand(5, 30);
                c = this._rand(2, 9);
                answer = (a + b) * c;
                expr = `(${a} + ${b}) × ${c}`;
                break;
            case 1: // a * b + c
                a = this._rand(3, 15);
                b = this._rand(3, 12);
                c = this._rand(10, 50);
                answer = a * b + c;
                expr = `${a} × ${b} + ${c}`;
                break;
            case 2: // (a - b) * c
                a = this._rand(20, 50);
                b = this._rand(5, a - 5);
                c = this._rand(2, 8);
                answer = (a - b) * c;
                expr = `(${a} − ${b}) × ${c}`;
                break;
            case 3: // a * b - c
                a = this._rand(5, 15);
                b = this._rand(5, 15);
                c = this._rand(10, a * b - 1);
                answer = a * b - c;
                expr = `${a} × ${b} − ${c}`;
                break;
            case 4: // a + b * c
                a = this._rand(10, 50);
                b = this._rand(3, 12);
                c = this._rand(3, 12);
                answer = a + b * c;
                expr = `${a} + ${b} × ${c}`;
                break;
        }

        return [expr, answer];
    },

    start() {
        this.score = 0;
        this.correct = 0;
        this.wrong = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.isRunning = true;
        this.isPaused = false;
        this.nextQuestion();
    },

    nextQuestion() {
        this.generateExpression();
        this.resetTimer();
        this.startTimer();
    },

    startTimer() {
        this.timeLeft = this.maxTime;
        const startTime = Date.now();
        const totalTime = this.maxTime * 1000;

        this.timer = setInterval(() => {
            if (this.isPaused) return;

            const elapsed = Date.now() - startTime;
            this.timeLeft = Math.max(0, (totalTime - elapsed) / 1000);

            UI.updateTimer(this.timeLeft, this.maxTime);

            if (this.timeLeft <= 0) {
                this.onTimeout();
            }
        }, 50);
    },

    resetTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    },

    stopTimer() {
        this.resetTimer();
    },

    pause() {
        this.isPaused = true;
    },

    resume() {
        this.isPaused = false;
        // Перезапускаємо таймер з урахуванням залишку часу
        const remainingTime = this.timeLeft;
        this.resetTimer();

        const startTime = Date.now();
        const totalTime = remainingTime * 1000;

        this.timer = setInterval(() => {
            if (this.isPaused) return;

            const elapsed = Date.now() - startTime;
            this.timeLeft = Math.max(0, (totalTime - elapsed) / 1000);

            UI.updateTimer(this.timeLeft, this.timeLeft + elapsed / 1000);

            if (this.timeLeft <= 0) {
                this.onTimeout();
            }
        }, 50);
    },

    checkAnswer(userAnswer) {
        if (!this.currentExpression || this.isPaused) return;

        const isCorrect = parseFloat(userAnswer) === this.currentExpression.answer;

        if (isCorrect) {
            this.onCorrect();
        } else {
            this.onWrong(userAnswer);
        }

        UI.showAnswerFeedback(isCorrect);

        setTimeout(() => {
            UI.clearAnswerFeedback();
            this.nextQuestion();
        }, 500);
    },

    onCorrect() {
        this.correct++;
        this.streak++;
        if (this.streak > this.maxStreak) this.maxStreak = this.streak;

        // Бонус за серію
        const streakBonus = Math.min(this.streak, 10);
        const timeBonus = Math.round(this.timeLeft * 2);
        const points = 10 + streakBonus + timeBonus;
        this.score += points;

        UI.updateStats(this.score, this.correct, this.wrong, this.streak);
    },

    onWrong(userAnswer) {
        this.wrong++;
        this.streak = 0;

        Storage.saveWrongAnswer(
            this.currentExpression.text,
            userAnswer,
            this.currentExpression.answer
        );

        UI.updateStats(this.score, this.correct, this.wrong, this.streak);
    },

    onTimeout() {
        this.wrong++;
        this.streak = 0;

        Storage.saveWrongAnswer(
            this.currentExpression.text,
            'час вийшов',
            this.currentExpression.answer
        );

        UI.updateStats(this.score, this.correct, this.wrong, this.streak);
        UI.showAnswerFeedback(false);

        setTimeout(() => {
            UI.clearAnswerFeedback();
            this.nextQuestion();
        }, 500);
    },

    end() {
        this.isRunning = false;
        this.stopTimer();
        UI.showResults(this.score, this.correct, this.wrong, this.maxStreak);
    }
};