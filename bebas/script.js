/* ============================
   MathBlitz - Game Logic
   ============================ */

(() => {
    'use strict';

    // ============ STATE ============
    const state = {
        mode: 'addition',
        difficulty: 'easy',
        score: 0,
        currentQuestion: 0,
        totalQuestions: 20,
        streak: 0,
        bestStreak: 0,
        correct: 0,
        wrong: 0,
        combo: 1,
        timeLeft: 30,
        totalTime: 30,
        timerInterval: null,
        gameStartTime: null,
        isAnswering: true,
        currentAnswer: null,
    };

    // ============ CONFIG ============
    const CONFIG = {
        easy: {
            addition: { min: 1, max: 20 },
            subtraction: { min: 1, max: 20 },
            multiplication: { min: 1, max: 10 },
            division: { min: 1, max: 10 },
            time: 45,
            questions: 15,
            baseScore: 10,
        },
        medium: {
            addition: { min: 10, max: 100 },
            subtraction: { min: 10, max: 100 },
            multiplication: { min: 2, max: 15 },
            division: { min: 2, max: 15 },
            time: 35,
            questions: 20,
            baseScore: 15,
        },
        hard: {
            addition: { min: 50, max: 500 },
            subtraction: { min: 50, max: 500 },
            multiplication: { min: 5, max: 25 },
            division: { min: 3, max: 20 },
            time: 25,
            questions: 25,
            baseScore: 25,
        },
        speed: {
            time: 10,
            questions: 30,
            baseScore: 20,
        }
    };

    const MODE_LABELS = {
        addition: 'Penjumlahan',
        subtraction: 'Pengurangan',
        multiplication: 'Perkalian',
        division: 'Pembagian',
        mixed: 'Campuran',
        speed: 'Speed Run',
    };

    const OPERATOR_SYMBOLS = {
        addition: '+',
        subtraction: '−',
        multiplication: '×',
        division: '÷',
    };

    // ============ DOM ELEMENTS ============
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const el = {
        // Screens
        screenHome: $('#screenHome'),
        screenGame: $('#screenGame'),
        screenResults: $('#screenResults'),

        // Home
        homeHighScore: $('#homeHighScore'),
        homeBestStreak: $('#homeBestStreak'),
        homeTotalGames: $('#homeTotalGames'),
        btnStart: $('#btnStart'),

        // Game
        gameModeLabel: $('#gameModeLabel'),
        gameScore: $('#gameScore'),
        streakBadge: $('#streakBadge'),
        streakCount: $('#streakCount'),
        comboBadge: $('#comboBadge'),
        comboMultiplier: $('#comboMultiplier'),
        timerBar: $('#timerBar'),
        timerText: $('#timerText'),
        questionProgress: $('#questionProgress'),
        questionCard: $('#questionCard'),
        questionNum: $('#questionNum'),
        operandA: $('#operandA'),
        operator: $('#operator'),
        operandB: $('#operandB'),
        answerInput: $('#answerInput'),
        btnSubmit: $('#btnSubmit'),
        btnBack: $('#btnBack'),
        feedbackOverlay: $('#feedbackOverlay'),
        feedbackIcon: $('#feedbackIcon'),
        feedbackText: $('#feedbackText'),
        feedbackPoints: $('#feedbackPoints'),
        answerHint: $('#answerHint'),

        // Results
        resultsEmoji: $('#resultsEmoji'),
        resultsTitle: $('#resultsTitle'),
        resultsSubtitle: $('#resultsSubtitle'),
        scoreRingFill: $('#scoreRingFill'),
        scorePercent: $('#scorePercent'),
        resultScore: $('#resultScore'),
        resultCorrect: $('#resultCorrect'),
        resultWrong: $('#resultWrong'),
        resultStreak: $('#resultStreak'),
        resultTime: $('#resultTime'),
        resultAvgTime: $('#resultAvgTime'),
        newHighscore: $('#newHighscore'),
        btnPlayAgain: $('#btnPlayAgain'),
        btnHome: $('#btnHome'),

        // Canvas
        confettiCanvas: $('#confettiCanvas'),
        bgAnimation: $('#bgAnimation'),
    };

    // ============ LOCAL STORAGE ============
    function loadStats() {
        try {
            const data = JSON.parse(localStorage.getItem('mathblitz_stats') || '{}');
            return {
                highScore: data.highScore || 0,
                bestStreak: data.bestStreak || 0,
                totalGames: data.totalGames || 0,
            };
        } catch {
            return { highScore: 0, bestStreak: 0, totalGames: 0 };
        }
    }

    function saveStats(stats) {
        localStorage.setItem('mathblitz_stats', JSON.stringify(stats));
    }

    function updateHomeStats() {
        const stats = loadStats();
        el.homeHighScore.textContent = stats.highScore.toLocaleString();
        el.homeBestStreak.textContent = stats.bestStreak;
        el.homeTotalGames.textContent = stats.totalGames;
    }

    // ============ SCREEN MANAGEMENT ============
    function showScreen(screenEl) {
        $$('.screen').forEach(s => s.classList.remove('active'));
        screenEl.classList.add('active');
        // Re-trigger animation
        screenEl.style.animation = 'none';
        screenEl.offsetHeight; // force reflow
        screenEl.style.animation = '';
    }

    // ============ FLOATING SYMBOLS ============
    function createFloatingSymbols() {
        const symbols = ['+', '−', '×', '÷', '=', '∑', 'π', '∞', '%', '√', '²', '³'];
        const container = el.bgAnimation;

        for (let i = 0; i < 15; i++) {
            const sym = document.createElement('div');
            sym.className = 'floating-symbol';
            sym.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            sym.style.left = Math.random() * 100 + '%';
            sym.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
            sym.style.animationDuration = (15 + Math.random() * 20) + 's';
            sym.style.animationDelay = (-Math.random() * 20) + 's';
            container.appendChild(sym);
        }
    }

    // ============ SVG GRADIENT ============
    function addSVGGradient() {
        const svg = document.querySelector('.score-ring');
        if (!svg) return;
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        gradient.setAttribute('id', 'ringGradient');
        gradient.setAttribute('x1', '0%');
        gradient.setAttribute('y1', '0%');
        gradient.setAttribute('x2', '100%');
        gradient.setAttribute('y2', '100%');

        const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop1.setAttribute('offset', '0%');
        stop1.setAttribute('stop-color', '#7c5cfc');

        const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop2.setAttribute('offset', '100%');
        stop2.setAttribute('stop-color', '#00d4ff');

        gradient.appendChild(stop1);
        gradient.appendChild(stop2);
        defs.appendChild(gradient);
        svg.insertBefore(defs, svg.firstChild);
    }

    // ============ QUESTION GENERATION ============
    function getOperationType() {
        if (state.mode === 'mixed' || state.mode === 'speed') {
            const ops = ['addition', 'subtraction', 'multiplication', 'division'];
            return ops[Math.floor(Math.random() * ops.length)];
        }
        return state.mode;
    }

    function generateQuestion() {
        const opType = getOperationType();
        const diffConfig = state.mode === 'speed'
            ? CONFIG.medium
            : CONFIG[state.difficulty];
        const range = diffConfig[opType] || diffConfig.addition;

        let a, b, answer;
        const { min, max } = range;

        switch (opType) {
            case 'addition':
                a = randInt(min, max);
                b = randInt(min, max);
                answer = a + b;
                break;
            case 'subtraction':
                a = randInt(min, max);
                b = randInt(min, Math.min(a, max));
                answer = a - b;
                break;
            case 'multiplication':
                a = randInt(min, max);
                b = randInt(min, max);
                answer = a * b;
                break;
            case 'division':
                b = randInt(Math.max(min, 2), max);
                answer = randInt(1, max);
                a = b * answer;
                break;
        }

        state.currentAnswer = answer;

        el.operandA.textContent = a;
        el.operator.textContent = OPERATOR_SYMBOLS[opType];
        el.operandB.textContent = b;
        el.questionNum.textContent = `Soal ${state.currentQuestion + 1}`;
        el.questionProgress.textContent = `${state.currentQuestion + 1} / ${state.totalQuestions}`;
    }

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // ============ TIMER ============
    function startTimer() {
        clearInterval(state.timerInterval);
        const config = CONFIG[state.mode === 'speed' ? 'speed' : state.difficulty];
        state.timeLeft = config.time;
        state.totalTime = config.time;
        updateTimerDisplay();

        state.timerInterval = setInterval(() => {
            state.timeLeft -= 0.1;
            if (state.timeLeft <= 0) {
                state.timeLeft = 0;
                clearInterval(state.timerInterval);
                handleTimeUp();
            }
            updateTimerDisplay();
        }, 100);
    }

    function updateTimerDisplay() {
        const percent = (state.timeLeft / state.totalTime) * 100;
        el.timerBar.style.width = percent + '%';
        el.timerText.textContent = Math.ceil(state.timeLeft);

        el.timerBar.classList.remove('warning', 'danger');
        if (percent <= 20) {
            el.timerBar.classList.add('danger');
        } else if (percent <= 40) {
            el.timerBar.classList.add('warning');
        }
    }

    function resetTimer() {
        clearInterval(state.timerInterval);
        startTimer();
    }

    function handleTimeUp() {
        // Treat as wrong answer
        state.isAnswering = false;
        showFeedback(false, 0);
        state.wrong++;
        state.streak = 0;
        state.combo = 1;
        updateStreakDisplay();

        setTimeout(() => {
            nextQuestion();
        }, 800);
    }

    // ============ GAME FLOW ============
    function startGame() {
        const config = CONFIG[state.mode === 'speed' ? 'speed' : state.difficulty];

        state.score = 0;
        state.currentQuestion = 0;
        state.totalQuestions = config.questions;
        state.streak = 0;
        state.bestStreak = 0;
        state.correct = 0;
        state.wrong = 0;
        state.combo = 1;
        state.isAnswering = true;
        state.gameStartTime = Date.now();

        el.gameScore.textContent = '0';
        el.gameModeLabel.textContent = MODE_LABELS[state.mode];
        updateStreakDisplay();
        el.comboBadge.classList.add('hidden');

        showScreen(el.screenGame);
        generateQuestion();
        startTimer();
        el.answerInput.value = '';
        el.answerInput.focus();

        el.questionCard.classList.remove('correct', 'wrong');
        el.feedbackOverlay.classList.add('hidden');
    }

    function submitAnswer() {
        if (!state.isAnswering) return;

        const userAnswer = parseInt(el.answerInput.value, 10);
        if (isNaN(userAnswer)) return;

        state.isAnswering = false;
        clearInterval(state.timerInterval);

        const isCorrect = userAnswer === state.currentAnswer;
        const config = CONFIG[state.mode === 'speed' ? 'speed' : state.difficulty];

        if (isCorrect) {
            state.correct++;
            state.streak++;
            if (state.streak > state.bestStreak) {
                state.bestStreak = state.streak;
            }

            // Combo system
            if (state.streak >= 10) state.combo = 4;
            else if (state.streak >= 7) state.combo = 3;
            else if (state.streak >= 4) state.combo = 2;
            else state.combo = 1;

            // Time bonus
            const timeBonus = Math.floor(state.timeLeft);
            const points = (config.baseScore + timeBonus) * state.combo;
            state.score += points;

            showFeedback(true, points);
            el.questionCard.classList.add('correct');
        } else {
            state.wrong++;
            state.streak = 0;
            state.combo = 1;

            showFeedback(false, state.currentAnswer);
            el.questionCard.classList.add('wrong');
        }

        updateScoreDisplay();
        updateStreakDisplay();
        updateComboDisplay();

        setTimeout(() => {
            nextQuestion();
        }, 900);
    }

    function nextQuestion() {
        state.currentQuestion++;
        el.feedbackOverlay.classList.add('hidden');
        el.questionCard.classList.remove('correct', 'wrong');

        if (state.currentQuestion >= state.totalQuestions) {
            endGame();
            return;
        }

        state.isAnswering = true;
        el.answerInput.value = '';
        el.answerInput.focus();
        generateQuestion();
        resetTimer();
    }

    function endGame() {
        clearInterval(state.timerInterval);
        const stats = loadStats();
        stats.totalGames++;

        let isNewHighscore = false;
        if (state.score > stats.highScore) {
            stats.highScore = state.score;
            isNewHighscore = true;
        }
        if (state.bestStreak > stats.bestStreak) {
            stats.bestStreak = state.bestStreak;
        }
        saveStats(stats);

        showResults(isNewHighscore);
    }

    // ============ DISPLAY UPDATES ============
    function showFeedback(isCorrect, value) {
        el.feedbackOverlay.classList.remove('hidden');

        if (isCorrect) {
            el.feedbackIcon.textContent = '✅';
            el.feedbackText.textContent = getCorrectPhrase();
            el.feedbackPoints.textContent = '+' + value;
            el.feedbackPoints.className = 'feedback-points positive';
        } else {
            el.feedbackIcon.textContent = '❌';
            el.feedbackText.textContent = `Jawaban: ${value}`;
            el.feedbackPoints.textContent = '+0';
            el.feedbackPoints.className = 'feedback-points negative';
        }
    }

    function getCorrectPhrase() {
        const phrases = ['Benar!', 'Hebat!', 'Mantap!', 'Keren!', 'Pintar!', 'Bagus!', 'Tepat!', 'Joss!', 'Sip!'];
        return phrases[Math.floor(Math.random() * phrases.length)];
    }

    function updateScoreDisplay() {
        el.gameScore.textContent = state.score.toLocaleString();
        // Animate score pop
        el.gameScore.style.transform = 'scale(1.3)';
        setTimeout(() => {
            el.gameScore.style.transform = 'scale(1)';
        }, 200);
    }

    function updateStreakDisplay() {
        el.streakCount.textContent = state.streak;
        if (state.streak >= 3) {
            el.streakBadge.classList.add('on-fire');
        } else {
            el.streakBadge.classList.remove('on-fire');
        }
    }

    function updateComboDisplay() {
        if (state.combo > 1) {
            el.comboBadge.classList.remove('hidden');
            el.comboMultiplier.textContent = state.combo;
            // Re-trigger animation
            el.comboBadge.style.animation = 'none';
            el.comboBadge.offsetHeight;
            el.comboBadge.style.animation = '';
        } else {
            el.comboBadge.classList.add('hidden');
        }
    }

    // ============ RESULTS ============
    function showResults(isNewHighscore) {
        showScreen(el.screenResults);

        const totalTime = Math.round((Date.now() - state.gameStartTime) / 1000);
        const accuracy = state.totalQuestions > 0
            ? Math.round((state.correct / state.totalQuestions) * 100)
            : 0;
        const avgTime = state.totalQuestions > 0
            ? (totalTime / state.totalQuestions).toFixed(1)
            : 0;

        // Set emoji and title based on accuracy
        if (accuracy >= 90) {
            el.resultsEmoji.textContent = '🏆';
            el.resultsTitle.textContent = 'Luar Biasa!';
            el.resultsSubtitle.textContent = 'Kamu jenius matematika!';
        } else if (accuracy >= 70) {
            el.resultsEmoji.textContent = '🎉';
            el.resultsTitle.textContent = 'Bagus Sekali!';
            el.resultsSubtitle.textContent = 'Terus latihan ya!';
        } else if (accuracy >= 50) {
            el.resultsEmoji.textContent = '💪';
            el.resultsTitle.textContent = 'Lumayan!';
            el.resultsSubtitle.textContent = 'Kamu bisa lebih baik lagi!';
        } else {
            el.resultsEmoji.textContent = '📚';
            el.resultsTitle.textContent = 'Terus Belajar!';
            el.resultsSubtitle.textContent = 'Jangan menyerah, coba lagi!';
        }

        // Animate stats
        animateCounter(el.resultScore, state.score, 1000);
        el.resultCorrect.textContent = state.correct;
        el.resultWrong.textContent = state.wrong;
        el.resultStreak.textContent = state.bestStreak;
        el.resultTime.textContent = totalTime + 's';
        el.resultAvgTime.textContent = avgTime + 's';

        // Animate ring
        setTimeout(() => {
            const circumference = 2 * Math.PI * 70; // r = 70
            const offset = circumference - (accuracy / 100) * circumference;
            el.scoreRingFill.style.strokeDashoffset = offset;
        }, 100);

        animateCounter(el.scorePercent, accuracy, 1200, '%');

        // High score
        if (isNewHighscore) {
            el.newHighscore.classList.remove('hidden');
        } else {
            el.newHighscore.classList.add('hidden');
        }

        // Confetti for good scores
        if (accuracy >= 70) {
            launchConfetti();
        }
    }

    function animateCounter(element, target, duration, suffix = '') {
        let start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);

            element.textContent = current.toLocaleString() + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    }

    // ============ CONFETTI ============
    function launchConfetti() {
        const canvas = el.confettiCanvas;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#7c5cfc', '#00d4ff', '#ff6bca', '#00e87b', '#ff9f43', '#ffd32a'];

        for (let i = 0; i < 150; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                w: Math.random() * 10 + 5,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 3 + 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1,
            });
        }

        let frame = 0;
        const maxFrames = 180;

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            frame++;

            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.05;
                p.rotation += p.rotationSpeed;

                if (frame > maxFrames - 60) {
                    p.opacity -= 0.02;
                }

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.globalAlpha = Math.max(0, p.opacity);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });

            if (frame < maxFrames) {
                requestAnimationFrame(animate);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
        animate();
    }

    // ============ EVENT LISTENERS ============
    function initEvents() {
        // Mode selection
        $$('.mode-card').forEach(card => {
            card.addEventListener('click', () => {
                $$('.mode-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                state.mode = card.dataset.mode;
            });
        });

        // Difficulty selection
        $$('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.diff-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                state.difficulty = btn.dataset.difficulty;
            });
        });

        // Start game
        el.btnStart.addEventListener('click', startGame);

        // Submit answer
        el.btnSubmit.addEventListener('click', submitAnswer);

        el.answerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                submitAnswer();
            }
        });

        // Number pad
        $$('.numpad-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = btn.dataset.num;
                if (num === 'del') {
                    el.answerInput.value = el.answerInput.value.slice(0, -1);
                } else if (num === '-') {
                    if (!el.answerInput.value.includes('-')) {
                        el.answerInput.value = '-' + el.answerInput.value;
                    } else {
                        el.answerInput.value = el.answerInput.value.replace('-', '');
                    }
                } else {
                    el.answerInput.value += num;
                }
                el.answerInput.focus();
            });
        });

        // Back button
        el.btnBack.addEventListener('click', () => {
            clearInterval(state.timerInterval);
            showScreen(el.screenHome);
            updateHomeStats();
        });

        // Play again
        el.btnPlayAgain.addEventListener('click', () => {
            // Reset score ring
            el.scoreRingFill.style.strokeDashoffset = 439.82;
            startGame();
        });

        // Home from results
        el.btnHome.addEventListener('click', () => {
            el.scoreRingFill.style.strokeDashoffset = 439.82;
            showScreen(el.screenHome);
            updateHomeStats();
        });

        // Resize confetti canvas
        window.addEventListener('resize', () => {
            el.confettiCanvas.width = window.innerWidth;
            el.confettiCanvas.height = window.innerHeight;
        });
    }

    // ============ INIT ============
    function init() {
        createFloatingSymbols();
        addSVGGradient();
        updateHomeStats();
        initEvents();
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
