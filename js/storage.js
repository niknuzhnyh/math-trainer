const Storage = {
    WRONG_KEY: 'math_trainer_wrong',

    getWrongAnswers() {
        try {
            const data = localStorage.getItem(this.WRONG_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    saveWrongAnswer(expression, userAnswer, correctAnswer) {
        const wrong = this.getWrongAnswers();
        wrong.unshift({
            expression,
            userAnswer,
            correctAnswer,
            date: new Date().toISOString()
        });
        // Зберігаємо максимум 100 записів
        if (wrong.length > 100) wrong.length = 100;
        localStorage.setItem(this.WRONG_KEY, JSON.stringify(wrong));
    },

    clearWrongAnswers() {
        localStorage.removeItem(this.WRONG_KEY);
    },

    getWrongCount() {
        return this.getWrongAnswers().length;
    }
};