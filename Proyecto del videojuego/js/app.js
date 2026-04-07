/**
 * =====================================================
 * APP.JS — Controlador Principal del Juego
 * =====================================================
 * Orquesta todos los sistemas: bomba, expertos, chat,
 * temporizador, sonidos, modos educativo y pantallas.
 */

// ============================================
// SISTEMA DE AUDIO (Web Audio API)
// ============================================
class AudioManager {
    constructor() {
        this.ctx = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.initialized = true;
    }

    /**
     * Genera un sonido de tic-tac
     */
    playTick() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.frequency.value = 800;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.05);
    }

    /**
     * Sonido de cable cortado
     */
    playCut() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.15);
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.15);
    }

    /**
     * Sonido de error
     */
    playError() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.frequency.setValueAtTime(300, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 0.3);
        osc.type = 'square';
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.3);
    }

    /**
     * Sonido de explosión
     */
    playExplosion() {
        if (!this.ctx) return;

        // Ruido blanco para explosión
        const bufferSize = this.ctx.sampleRate * 1.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 1.5);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        source.start(this.ctx.currentTime);
    }

    /**
     * Sonido de éxito
     */
    playSuccess() {
        if (!this.ctx) return;

        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.frequency.value = freq;
            osc.type = 'sine';

            const startTime = this.ctx.currentTime + i * 0.15;
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.12, startTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

            osc.start(startTime);
            osc.stop(startTime + 0.4);
        });
    }

    /**
     * Sonido de click UI
     */
    playClick() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.frequency.value = 600;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.08);
    }
}

// ============================================
// BASE DE DATOS EDUCATIVA
// ============================================
const EDUCATIONAL_DATA = {
    questions: [
        {
            situation: 'María siente que no puede decidir entre aceptar un trabajo bien pagado o seguir su pasión por el arte. Pasa noches sin dormir pensando en ello.',
            answer: 'intrapersonal',
            explanation: 'Conflicto INTRAPERSONAL: Ocurre dentro de una misma persona. María debate internamente entre dos deseos contradictorios.'
        },
        {
            situation: 'Carlos y Ana son compañeros de proyecto y discuten constantemente sobre quién debe liderar la presentación final.',
            answer: 'interpersonal',
            explanation: 'Conflicto INTERPERSONAL: Ocurre entre dos personas. Carlos y Ana tienen un desacuerdo directo entre ellos.'
        },
        {
            situation: 'En un equipo de desarrollo, la mitad del grupo quiere usar React y la otra mitad prefiere Angular. La discusión divide al equipo.',
            answer: 'intragrupal',
            explanation: 'Conflicto INTRAGRUPAL: Ocurre dentro de un mismo grupo. El equipo de desarrollo está dividido internamente.'
        },
        {
            situation: 'El departamento de Marketing y el de Ventas compiten por el mismo presupuesto anual. Cada equipo defiende sus intereses.',
            answer: 'intergrupal',
            explanation: 'Conflicto INTERGRUPAL: Ocurre entre dos grupos diferentes. Marketing vs Ventas compiten por recursos.'
        },
        {
            situation: 'Juan quiere estudiar medicina pero su familia espera que sea ingeniero. Siente que traicionará a uno u otro.',
            answer: 'intrapersonal',
            explanation: 'Conflicto INTRAPERSONAL: Juan experimenta un conflicto interno entre sus deseos personales y las expectativas familiares.'
        },
        {
            situation: 'Dos vecinos discuten acaloradamente por los límites de sus propiedades y terminan en juicio.',
            answer: 'interpersonal',
            explanation: 'Conflicto INTERPERSONAL: Dos individuos (vecinos) tienen un desacuerdo directo entre ellos.'
        },
        {
            situation: 'En una junta directiva, tres miembros quieren expandir la empresa y dos quieren mantener el status quo. La votación está empatada.',
            answer: 'intragrupal',
            explanation: 'Conflicto INTRAGRUPAL: Dentro de la junta directiva hay facciones con opiniones opuestas.'
        },
        {
            situation: 'La selección nacional de fútbol y la federación deportiva tienen un enfrentamiento público por las condiciones de entrenamiento.',
            answer: 'intergrupal',
            explanation: 'Conflicto INTERGRUPAL: Dos organizaciones (selección y federación) están en conflicto.'
        },
        {
            situation: 'Laura no sabe si confesar un error que cometió en el trabajo o guardarlo para sí. Le genera mucha ansiedad.',
            answer: 'intrapersonal',
            explanation: 'Conflicto INTRAPERSONAL: Laura lucha internamente entre la honestidad y el miedo a las consecuencias.'
        },
        {
            situation: 'Dos bandas de rock de la misma ciudad compiten por ser la telonera del concierto principal. Sus fans incluso se enfrentan.',
            answer: 'intergrupal',
            explanation: 'Conflicto INTERGRUPAL: Dos grupos (bandas y sus fans) están en competencia y conflicto.'
        }
    ],

    conflictTypes: {
        intrapersonal: {
            label: '🧠 Intrapersonal',
            description: 'Conflicto interno dentro de una persona (dilemas, dudas, contradicciones)'
        },
        interpersonal: {
            label: '👥 Interpersonal',
            description: 'Conflicto entre dos personas (discusiones, desacuerdos directos)'
        },
        intragrupal: {
            label: '🏠 Intragrupal',
            description: 'Conflicto dentro de un mismo grupo (facciones, divisiones internas)'
        },
        intergrupal: {
            label: '⚔️ Intergrupal',
            description: 'Conflicto entre dos o más grupos (competencia, rivalidad entre grupos)'
        }
    }
};

// ============================================
// CLASE PRINCIPAL DEL JUEGO
// ============================================
class Game {
    constructor() {
        // Estado del juego
        this.state = {
            timeLeft: 600, // 10 minutos en segundos
            errors: 0,
            errorStreak: 0,
            totalErrors: 0,
            wiresCut: 0,
            buttonsPressed: 0,
            symbolsCompleted: false,
            isRunning: false,
            isPaused: false,
            questionsAsked: 0,
            maxQuestions: 8
        };

        // Sistemas
        this.audio = new AudioManager();
        this.expertsManager = new ExpertsManager();
        this.bomb = null;
        this.timerInterval = null;
        this.tickInterval = null;
        this.urgentInterval = null;
        this.currentQuestionIndex = 0;

        // Educativo
        this.eduState = {
            currentIndex: 0,
            score: 0,
            answers: []
        };

        // DOM Elements
        this.elements = {};

        // Bindings
        this.handleExpertMessage = this.handleExpertMessage.bind(this);
        this.handleWireCut = this.handleWireCut.bind(this);
        this.handleButtonPress = this.handleButtonPress.bind(this);
        this.handleSymbolsComplete = this.handleSymbolsComplete.bind(this);
        this.handleSymbolError = this.handleSymbolError.bind(this);
    }

    // ============================================
    // INICIALIZACIÓN
    // ============================================
    init() {
        this.cacheElements();
        this.bindEvents();
        this.expertsManager.onExpertMessage = this.handleExpertMessage;
    }

    cacheElements() {
        this.elements = {
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            explodeScreen: document.getElementById('explode-screen'),
            winScreen: document.getElementById('win-screen'),
            eduScreen: document.getElementById('edu-screen'),
            endScreen: document.getElementById('end-screen'),
            timer: document.getElementById('timer'),
            errors: document.getElementById('errors'),
            streak: document.getElementById('streak'),
            cutCount: document.getElementById('cut-count'),
            bombContainer: document.getElementById('bomb-container'),
            chatMessages: document.getElementById('chat-messages'),
            questionOptions: document.getElementById('question-options'),
            hintBox: document.getElementById('bomb-hint'),
            hintText: document.getElementById('hint-text'),
            fxCanvas: document.getElementById('fx-canvas'),
            // Educativo
            eduSituation: document.getElementById('edu-situation'),
            eduOptions: document.getElementById('edu-options'),
            eduCurrent: document.getElementById('edu-current'),
            eduTotal: document.getElementById('edu-total'),
            eduFeedback: document.getElementById('edu-feedback'),
            eduScore: document.getElementById('edu-score'),
            eduExplanations: document.getElementById('edu-explanations'),
            // Explosión
            explodeReason: document.getElementById('explode-reason'),
            explodeStats: document.getElementById('explode-stats'),
            winStats: document.getElementById('win-stats')
        };

        this.elements.eduTotal.textContent = EDUCATIONAL_DATA.questions.length;
    }

    bindEvents() {
        document.getElementById('btn-start').addEventListener('click', () => this.startGame());
        document.getElementById('btn-retry').addEventListener('click', () => this.retry());
        document.getElementById('btn-edu').addEventListener('click', () => this.startEduMode());
        document.getElementById('btn-restart').addEventListener('click', () => this.restart());
    }

    // ============================================
    // PANTALLAS
    // ============================================
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const screen = document.getElementById(screenName);
        if (screen) screen.classList.add('active');
    }

    // ============================================
    // INICIAR JUEGO
    // ============================================
    startGame() {
        this.audio.init();
        this.audio.playClick();

        // Reset state
        this.state = {
            timeLeft: 600,
            errors: 0,
            errorStreak: 0,
            totalErrors: 0,
            wiresCut: 0,
            buttonsPressed: 0,
            symbolsCompleted: false,
            isRunning: true,
            isPaused: false,
            questionsAsked: 0,
            maxQuestions: 8
        };

        this.showScreen('game-screen');

        // Crear bomba 3D
        if (this.bomb) this.bomb.dispose();
        this.bomb = new Bomb3D(this.elements.bombContainer, {
            onWireCut: this.handleWireCut,
            onButtonPress: this.handleButtonPress,
            onSymbolsComplete: this.handleSymbolsComplete,
            onSymbolError: this.handleSymbolError
        });

        // Limpiar chat
        this.elements.chatMessages.innerHTML = '';
        this.addSystemMessage('🔴 BOMBA ACTIVADA — Tienes 10 minutos');
        this.addSystemMessage('Haz preguntas a los expertos para desactivarla');

        // Greetings de expertos
        setTimeout(() => {
            this.expertsManager.sendGreetings();
        }, 500);

        // Generar preguntas
        this.generateQuestions();

        // Iniciar timer
        this.startTimer();

        // Actualizar UI
        this.updateUI();
    }

    // ============================================
    // TEMPORIZADOR
    // ============================================
    startTimer() {
        // Actualizar cada segundo
        this.timerInterval = setInterval(() => {
            if (!this.state.isRunning || this.state.isPaused) return;

            this.state.timeLeft--;
            this.updateTimerDisplay();
            this.updateUI();

            // Sonido de tick
            if (this.state.timeLeft <= 60) {
                this.audio.playTick();
            } else if (this.state.timeLeft % 5 === 0) {
                this.audio.playTick();
            }

            // Mensajes de urgencia
            if (this.state.timeLeft === 300 || this.state.timeLeft === 180 || this.state.timeLeft === 60) {
                this.expertsManager.sendUrgentMessages(this.state.timeLeft);
            }

            // Tiempo agotado
            if (this.state.timeLeft <= 0) {
                this.gameOver('Tiempo agotado. La bomba explotó.');
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const mins = Math.floor(this.state.timeLeft / 60);
        const secs = this.state.timeLeft % 60;
        this.elements.timer.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

        // Estilo de urgencia
        if (this.state.timeLeft <= 60) {
            this.elements.timer.classList.add('timer-warning');
            this.elements.timer.classList.add('danger');
        } else if (this.state.timeLeft <= 180) {
            this.elements.timer.classList.add('timer-warning');
            this.elements.timer.classList.remove('danger');
        } else {
            this.elements.timer.classList.remove('timer-warning', 'danger');
        }

        // Actualizar display de la bomba
        if (this.bomb) {
            this.bomb.updateTimerDisplay(this.state.timeLeft);
        }
    }

    // ============================================
    // SISTEMA DE PREGUNTAS
    // ============================================
    generateQuestions() {
        const questions = [
            { id: 'cables', text: '🔌 ¿Qué cable debo cortar?' },
            { id: 'buttons', text: '🔴 ¿Qué hago con el botón?' },
            { id: 'symbols', text: '🔣 ¿Qué hago con el panel de símbolos?' },
            { id: 'hint', text: '💡 Necesito una pista' },
            { id: 'general', text: '📋 ¿Hay algo más que deba saber?' },
            { id: 'cables', text: '🔌 ¿Confirmas qué cable cortar?' },
            { id: 'buttons', text: '🔴 ¿Estás seguro del botón?' },
            { id: 'general', text: '📋 ¿Alguna recomendación final?' },
        ];

        this.elements.questionOptions.innerHTML = '';

        questions.forEach((q, i) => {
            const btn = document.createElement('button');
            btn.className = 'question-btn';
            btn.textContent = q.text;
            btn.addEventListener('click', () => {
                this.askQuestion(q.id, btn);
            });
            this.elements.questionOptions.appendChild(btn);
        });
    }

    askQuestion(questionType, btnElement) {
        if (!this.state.isRunning) return;
        if (this.state.questionsAsked >= this.state.maxQuestions) {
            this.addSystemMessage('⚠️ Has alcanzado el máximo de preguntas');
            return;
        }

        this.audio.playClick();
        this.state.questionsAsked++;

        // Solo deshabilitar el botón clickeado brevemente
        if (btnElement) {
            btnElement.disabled = true;
            setTimeout(() => {
                btnElement.disabled = false;
            }, 500);
        }

        // Mostrar pregunta del jugador
        const questionTexts = {
            cables: '¿Qué cable debo cortar?',
            buttons: '¿Qué hago con el botón?',
            symbols: '¿Qué hago con el panel de símbolos?',
            general: '¿Hay algo más que deba saber?',
            hint: 'Necesito una pista'
        };

        this.addPlayerMessage(questionTexts[questionType] || 'Pregunta');

        // Enviar a expertos
        this.expertsManager.askQuestion(questionType);
    }

    // ============================================
    // SISTEMA DE CHAT
    // ============================================
    handleExpertMessage(expertId, data) {
        if (!this.state.isRunning) return;

        const expert = this.expertsManager.getExperts().find(e => e.id === expertId);
        if (!expert) return;

        // Mostrar typing
        if (data === 'typing') {
            this.showTyping(expertId);
            return;
        }

        // Ocultar typing
        this.hideTyping(expertId);

        // Agregar mensaje
        this.addExpertMessage(expert, data);

        // Efectos según tipo
        if (data.type === 'error') {
            this.flashScreen();
        }

        // Modo presión cuando queda poco tiempo
        if (this.state.timeLeft < 120) {
            document.getElementById('chat-panel').classList.add('pressure-mode');
        }
    }

    addExpertMessage(expert, data) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-msg ${expert.id}`;

        // Emoji según tipo
        let emoji = '';
        if (data.type === 'success') emoji = '✅ ';
        if (data.type === 'error') emoji = '❌ ';
        if (data.type === 'urgent') emoji = '🚨 ';
        if (data.type === 'greeting') emoji = '📡 ';

        msgDiv.innerHTML = `
      <div class="msg-author ${expert.id}">${expert.emoji} ${expert.name}</div>
      <div class="msg-text">${emoji}${data.text}</div>
    `;

        this.elements.chatMessages.appendChild(msgDiv);
        this.scrollToBottom();
    }

    addPlayerMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-msg player';
        msgDiv.innerHTML = `
      <div class="msg-author player">🎮 Tú (Desactivador)</div>
      <div class="msg-text">${text}</div>
    `;
        this.elements.chatMessages.appendChild(msgDiv);
        this.scrollToBottom();
    }

    addSystemMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-msg system';
        msgDiv.innerHTML = `
      <div class="msg-text">${text}</div>
    `;
        this.elements.chatMessages.appendChild(msgDiv);
        this.scrollToBottom();
    }

    showTyping(expertId) {
        // Eliminar typing anterior del mismo experto
        this.hideTyping(expertId);

        const typingDiv = document.createElement('div');
        typingDiv.id = `typing-${expertId}`;
        typingDiv.className = 'typing-indicator';
        typingDiv.innerHTML = `<span class="typing-dots">Escribiendo</span>`;
        this.elements.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTyping(expertId) {
        const typing = document.getElementById(`typing-${expertId}`);
        if (typing) typing.remove();
    }

    scrollToBottom() {
        this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
    }

    // ============================================
    // MANEJO DE INTERACCIONES CON LA BOMBA
    // ============================================
    handleWireCut(color, index, isCorrect) {
        this.audio.playCut();
        this.state.wiresCut++;
        this.elements.cutCount.textContent = this.state.wiresCut;

        this.addSystemMessage(`✂️ Cable ${color} cortado`);

        if (isCorrect) {
            this.expertsManager.reactToSuccess();
            this.state.modulesCompleted = (this.state.modulesCompleted || 0) + 1;
            this.showHint('¡Cable correcto! Ahora presiona el botón y completa los símbolos.');
        } else {
            this.registerError(`Cable ${color} incorrecto`);
            this.expertsManager.reactToError();
        }

        this.checkWinCondition();
    }

    handleButtonPress(color, pressed) {
        this.audio.playClick();
        this.state.buttonsPressed++;

        this.addSystemMessage(`🔴 Botón presionado`);

        // El botón siempre cuenta como progreso
        this.state.modulesCompleted = (this.state.modulesCompleted || 0) + 1;
        this.expertsManager.reactToSuccess();

        this.showHint('Botón presionado. Ahora completa los símbolos en orden.');

        this.checkWinCondition();
    }

    handleSymbolsComplete() {
        this.audio.playClick();
        this.state.symbolsCompleted = true;
        this.state.modulesCompleted = (this.state.modulesCompleted || 0) + 1;

        this.addSystemMessage('🔣 ¡Panel de símbolos completado!');
        this.expertsManager.reactToSuccess();

        this.showHint('¡Símbolos listos! Verifica que todo esté correcto.');

        this.checkWinCondition();
    }

    handleSymbolError(symbol) {
        this.audio.playError();
        this.registerError(`Símbolo ${symbol} en orden incorrecto`);
        this.expertsManager.reactToError();
    }

    // ============================================
    // ERRORES
    // ============================================
    registerError(reason) {
        this.state.errors++;
        this.state.errorStreak++;
        this.state.totalErrors++;
        this.state.timeLeft = Math.max(0, this.state.timeLeft - 60); // -1 minuto

        this.addSystemMessage(`❌ ERROR: ${reason} (-1 minuto)`);

        // Shake visual
        document.getElementById('game-screen').classList.add('shake');
        setTimeout(() => {
            document.getElementById('game-screen').classList.remove('shake');
        }, 600);

        // Flash rojo
        this.flashScreen();

        // Sonido
        this.audio.playError();

        // Verificar 3 errores seguidos
        if (this.state.errorStreak >= 3) {
            this.gameOver('3 errores consecutivos. Fallo crítico.');
            return;
        }

        this.updateUI();
    }

    flashScreen() {
        document.body.classList.add('screen-flash');
        setTimeout(() => {
            document.body.classList.remove('screen-flash');
        }, 800);
    }

    // ============================================
    // CONDICIONES DE VICTORIA / DERROTA
    // ============================================
    checkWinCondition() {
        if (this.bomb && this.bomb.checkDefused()) {
            this.gameWin();
        }
    }

    gameWin() {
        this.state.isRunning = false;
        clearInterval(this.timerInterval);

        this.audio.playSuccess();

        if (this.bomb) {
            this.bomb.triggerSuccess();
        }

        setTimeout(() => {
            this.elements.winStats.textContent =
                `Tiempo restante: ${Math.floor(this.state.timeLeft / 60)}:${(this.state.timeLeft % 60).toString().padStart(2, '0')} | Errores: ${this.state.totalErrors} | Preguntas: ${this.state.questionsAsked}`;
            this.showScreen('win-screen');
        }, 2000);
    }

    gameOver(reason) {
        this.state.isRunning = false;
        clearInterval(this.timerInterval);

        this.audio.playExplosion();

        if (this.bomb) {
            this.bomb.triggerExplosion();
        }

        // Efecto de explosión en canvas
        this.renderExplosion();

        setTimeout(() => {
            this.elements.explodeReason.textContent = reason;
            this.elements.explodeStats.textContent =
                `Cables cortados: ${this.state.wiresCut} | Botones: ${this.state.buttonsPressed} | Errores: ${this.state.totalErrors}`;
            this.showScreen('explode-screen');
        }, 2500);
    }

    // ============================================
    // EFECTO DE EXPLOSIÓN (Canvas 2D)
    // ============================================
    renderExplosion() {
        const canvas = this.elements.fxCanvas;
        canvas.classList.remove('hidden');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const ctx = canvas.getContext('2d');

        let particles = [];
        // Crear partículas
        for (let i = 0; i < 200; i++) {
            particles.push({
                x: canvas.width / 2,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() - 0.5) * 20,
                radius: Math.random() * 8 + 2,
                color: ['#ef4444', '#f97316', '#eab308', '#ffffff'][Math.floor(Math.random() * 4)],
                life: 1
            });
        }

        let frame = 0;
        const maxFrames = 120;

        const animate = () => {
            if (frame >= maxFrames) {
                canvas.classList.add('hidden');
                return;
            }

            ctx.fillStyle = `rgba(10, 14, 23, 0.15)`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.3; // gravedad
                p.life -= 0.008;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = p.life;
                ctx.fill();
                ctx.globalAlpha = 1;
            });

            // Flash blanco inicial
            if (frame < 5) {
                ctx.fillStyle = `rgba(255, 255, 255, ${1 - frame / 5})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            frame++;
            requestAnimationFrame(animate);
        };

        animate();
    }

    // ============================================
    // UI UPDATES
    // ============================================
    updateUI() {
        this.elements.timer.textContent =
            `${Math.floor(this.state.timeLeft / 60)}:${(this.state.timeLeft % 60).toString().padStart(2, '0')}`;
        this.elements.errors.textContent = `${this.state.errors} / 3`;
        this.elements.streak.textContent = this.state.errorStreak;

        // Streak warning
        if (this.state.errorStreak >= 2) {
            this.elements.streak.classList.add('danger');
        } else {
            this.elements.streak.classList.remove('danger');
        }
    }

    showHint(text) {
        this.elements.hintText.textContent = text;
        this.elements.hintBox.classList.remove('hidden');
        setTimeout(() => {
            this.elements.hintBox.classList.add('hidden');
        }, 5000);
    }

    // ============================================
    // RETRY / RESTART
    // ============================================
    retry() {
        this.audio.playClick();
        this.showScreen('start-screen');
    }

    restart() {
        this.audio.playClick();
        this.showScreen('start-screen');
    }

    // ============================================
    // MODO EDUCATIVO
    // ============================================
    startEduMode() {
        this.audio.playClick();

        this.eduState = {
            currentIndex: 0,
            score: 0,
            answers: []
        };

        // Mezclar preguntas
        EDUCATIONAL_DATA.questions.sort(() => Math.random() - 0.5);

        this.showScreen('edu-screen');
        this.showEduQuestion();
    }

    showEduQuestion() {
        const { currentIndex } = this.eduState;
        const questions = EDUCATIONAL_DATA.questions;

        if (currentIndex >= questions.length) {
            this.endEduMode();
            return;
        }

        const q = questions[currentIndex];

        this.elements.eduSituation.textContent = `"${q.situation}"`;
        this.elements.eduCurrent.textContent = currentIndex + 1;
        this.elements.eduFeedback.textContent = '';
        this.elements.eduFeedback.className = '';

        // Generar opciones
        this.elements.eduOptions.innerHTML = '';

        const types = ['intrapersonal', 'interpersonal', 'intragrupal', 'intergrupal'];

        types.forEach(type => {
            const btn = document.createElement('button');
            btn.className = 'edu-option';
            btn.textContent = EDUCATIONAL_DATA.conflictTypes[type].label;
            btn.addEventListener('click', () => {
                this.answerEduQuestion(type, btn);
            });
            this.elements.eduOptions.appendChild(btn);
        });
    }

    answerEduQuestion(selected, btnElement) {
        const questions = EDUCATIONAL_DATA.questions;
        const q = questions[this.eduState.currentIndex];
        const isCorrect = selected === q.answer;

        // Deshabilitar todas las opciones
        document.querySelectorAll('.edu-option').forEach(b => {
            b.disabled = true;
            if (b.textContent.toLowerCase().includes(q.answer)) {
                b.classList.add('correct');
            }
        });

        if (isCorrect) {
            this.eduState.score++;
            btnElement.classList.add('correct');
            this.elements.eduFeedback.className = 'correct';
            this.elements.eduFeedback.textContent = `✅ ¡Correcto! ${q.explanation}`;
        } else {
            btnElement.classList.add('incorrect');
            this.elements.eduFeedback.className = 'incorrect';
            this.elements.eduFeedback.textContent = `❌ Incorrecto. ${q.explanation}`;
        }

        // Guardar respuesta
        this.eduState.answers.push({
            situation: q.situation,
            correct: q.answer,
            selected: selected,
            isCorrect: isCorrect,
            explanation: q.explanation
        });

        // Siguiente pregunta después de delay
        setTimeout(() => {
            this.eduState.currentIndex++;
            this.showEduQuestion();
        }, 3500);
    }

    endEduMode() {
        const total = EDUCATIONAL_DATA.questions.length;
        const score = this.eduState.score;
        const percentage = Math.round((score / total) * 100);

        let grade = '';
        if (percentage >= 90) grade = '🏆 ¡Excelente! Dominas los niveles de conflicto.';
        else if (percentage >= 70) grade = '👍 ¡Muy bien! Tienes buen entendimiento.';
        else if (percentage >= 50) grade = '📖 Regular. Repasa los conceptos.';
        else grade = '📚 Necesitas estudiar más sobre conflictos.';

        this.elements.eduScore.innerHTML =
            `<strong>${score}/${total}</strong> correctas (${percentage}%)<br>${grade}`;

        // Explicaciones
        this.elements.eduExplanations.innerHTML = '';
        this.eduState.answers.forEach((a, i) => {
            const div = document.createElement('div');
            div.className = `explanation-item ${a.isCorrect ? 'exp-correct' : 'exp-incorrect'}`;
            div.innerHTML = `
        <h4>${a.isCorrect ? '✅' : '❌'} Situación ${i + 1}</h4>
        <p>${a.explanation}</p>
      `;
            this.elements.eduExplanations.appendChild(div);
        });

        this.showScreen('end-screen');
    }
}

// ============================================
// INICIALIZACIÓN
// ============================================
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.init();
});