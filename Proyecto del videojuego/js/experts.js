/**
 * =====================================================
 * EXPERTS.JS — Sistema de Expertos IA Simulada
 * =====================================================
 * Controla la personalidad, respuestas y comportamiento
 * de los 3 expertos: Dr. Vega, Luna y Orion.
 */

// ============================================
// CONFIGURACIÓN DE EXPERTOS
// ============================================
const EXPERTS_CONFIG = [
    {
        id: 'vega',
        name: 'Dr. Vega',
        emoji: '🔵',
        color: '#60a5fa',
        personality: 'lógico',
        // Frases características
        phrases: {
            greeting: 'Dr. Vega en línea. Procedamos con el protocolo estándar.',
            confident: 'Los datos son claros.',
            uncertain: 'Los registros son... incompletos.',
            wrong: 'Revisaré mi base de datos.',
            urgent: 'El tiempo se agota. Actúa ahora.',
            doubt: 'Déjame verificar...',
            correction: 'Corrección:',
        }
    },
    {
        id: 'luna',
        name: 'Luna',
        emoji: '🟣',
        color: '#c084fc',
        personality: 'impulsiva',
        phrases: {
            greeting: '¡Hola! ¡Vamos a hacerlo rápido! 💜',
            confident: '¡Estoy segurísima!',
            uncertain: 'Hmm... creo que...',
            wrong: '¡Ups! Me equivoqué...',
            urgent: '¡DALE DALE DALE! ¡SE ACABA EL TIEMPO!',
            doubt: 'Espera, espera...',
            correction: '¡Ah no, mejor así!',
        }
    },
    {
        id: 'orion',
        name: 'Orion',
        emoji: '🟡',
        color: '#fbbf24',
        personality: 'analítico',
        phrases: {
            greeting: 'Orion conectado. Analizando situación...',
            confident: 'Mi análisis indica que...',
            uncertain: 'Hay múltiples variables...',
            wrong: 'Error de cálculo detectado.',
            urgent: 'Las probabilidades disminuyen rápidamente...',
            doubt: 'Necesito más datos para estar seguro.',
            correction: 'Recalculando...',
        }
    }
];

// ============================================
// BASE DE DATOS DE RESPUESTAS
// ============================================
// Cada tipo de pregunta tiene respuestas posibles por experto
const QUESTION_RESPONSES = {
    cables: {
        question: '¿Qué cable debo cortar?',
        answers: {
            vega: [
                { text: 'Según el manual, el cable rojo es el más probable. Pero verifica el patrón.', correct: true, type: 'partial' },
                { text: 'El cable azul parece seguro. Corta el azul con confianza.', correct: true, type: 'partial' },
                { text: 'No cortes el amarillo. Busca otro patrón.', correct: true, type: 'partial' },
                { text: 'El protocolo indica: si hay más de 3 cables, corta el verde.', correct: false, type: 'wrong' },
                { text: 'Los datos sugieren el cable blanco, pero no estoy al 100%.', correct: true, type: 'partial' },
            ],
            luna: [
                { text: '¡Corta el ROJO! ¡Siempre es el rojo en las películas! 🎬', correct: false, type: 'wrong' },
                { text: 'El verde se ve bien. ¡Vamos, corto el verde! ✂️', correct: true, type: 'partial' },
                { text: '¡Hmm! Creo que el azul... o quizás el amarillo... ¡no sé! 😰', correct: false, type: 'ambiguous' },
                { text: '¡El negro! Estoy segura... bueno, bastante segura.', correct: true, type: 'partial' },
                { text: '¡RÁPIDO! ¡El que tenga menos conexión! No esperes.', correct: false, type: 'wrong' },
            ],
            orion: [
                { text: 'Analicé las conexiones. El cable con el patrón más simple suele ser el correcto.', correct: true, type: 'partial' },
                { text: 'Hay 3 factores a considerar: color, posición y grosor. El azul cumple 2 de 3.', correct: true, type: 'partial' },
                { text: 'Podría ser el rojo o el verde. Necesito más información para decidir.', correct: false, type: 'ambiguous' },
                { text: 'Mi modelo probabilístico sugiere el amarillo con 73% de confianza.', correct: false, type: 'wrong' },
                { text: 'Si el número de cables es par, el primero es seguro. Si es impar, el último.', correct: true, type: 'partial' },
            ]
        }
    },

    buttons: {
        question: '¿Qué hago con el botón?',
        answers: {
            vega: [
                { text: 'Presiona y mantén. Suelta cuando el timer muestre un dígito específico.', correct: true, type: 'partial' },
                { text: 'El manual dice: botón azul → mantener 4 segundos.', correct: true, type: 'partial' },
                { text: 'Si el botón es rojo, presiónalo una vez y retira inmediatamente.', correct: false, type: 'wrong' },
            ],
            luna: [
                { text: '¡Dale click y ya! ¿Para qué complicarse? 😅', correct: false, type: 'wrong' },
                { text: 'Espera... creo que hay que mantenerlo presionado. ¡Sí, eso!', correct: true, type: 'partial' },
                { text: '¡No lo toques! O sí... ¡ay, no recuerdo! 😱', correct: false, type: 'ambiguous' },
            ],
            orion: [
                { text: 'La acción depende del color del botón y del indicador cercano. ¿De qué color es?', correct: true, type: 'partial' },
                { text: 'Presionar sin más tiene 40% de probabilidad de error. Necesito el color.', correct: true, type: 'partial' },
                { text: 'Mantén presionado. Si la luz parpadea, suelta.', correct: false, type: 'ambiguous' },
            ]
        }
    },

    symbols: {
        question: '¿Qué hago con el panel de símbolos?',
        answers: {
            vega: [
                { text: 'Los símbolos deben presionarse en orden alfabético según su forma.', correct: true, type: 'partial' },
                { text: 'El símbolo del rayo va primero, luego el de la estrella.', correct: false, type: 'wrong' },
                { text: 'Identifica los 6 símbolos. El orden está en la página 4 del manual.', correct: true, type: 'partial' },
            ],
            luna: [
                { text: '¡Presiona el que se vea más bonito! 😂 Es broma... creo.', correct: false, type: 'wrong' },
                { text: 'El triángulo primero, luego el círculo. ¡Eso me suena bien!', correct: true, type: 'partial' },
                { text: '¿Hay muchos? ¡Qué confusión! Dale al que brille más. ✨', correct: false, type: 'ambiguous' },
            ],
            orion: [
                { text: 'Cada símbolo tiene un valor numérico oculto. Ordénalos de menor a mayor.', correct: true, type: 'partial' },
                { text: 'Los símbolos se relacionan con los cables cortados. ¿Cuántos has cortado?', correct: true, type: 'partial' },
                { text: 'No tengo datos suficientes. Describe los símbolos que ves.', correct: false, type: 'ambiguous' },
            ]
        }
    },

    general: {
        question: '¿Hay algo más que deba saber?',
        answers: {
            vega: [
                { text: 'Verifica que no haya módulos adicionales. Cada módulo tiene su propio protocolo.', correct: true, type: 'partial' },
                { text: 'Recuerda: 3 errores consecutivos = fallo crítico. Procedamos con cuidado.', correct: true, type: 'partial' },
                { text: 'Todo está bajo control. Sigue el procedimiento.', correct: true, type: 'partial' },
            ],
            luna: [
                { text: '¡Tranqui! Todo va a salir bien... ¿verdad? 😅', correct: true, type: 'partial' },
                { text: '¡Ojo! Si cortas el cable equivocado, ¡puff! 💥', correct: true, type: 'partial' },
                { text: '¡Ah! ¡Se me olvidaba! Hay un módulo que no te mencioné... ¡broma! 😜', correct: false, type: 'wrong' },
            ],
            orion: [
                { text: 'Recomiendo documentar cada paso. Si algo falla, podremos retroceder.', correct: true, type: 'partial' },
                { text: 'La probabilidad de éxito disminuye un 15% por cada error.', correct: true, type: 'partial' },
                { text: 'Estoy procesando datos adicionales. Pueden tardar unos segundos...', correct: false, type: 'ambiguous' },
            ]
        }
    },

    hint: {
        question: 'Necesito una pista',
        answers: {
            vega: [
                { text: 'Observa el patrón de colores. Hay una secuencia lógica que sigue.', correct: true, type: 'partial' },
                { text: 'Los cables más gruesos suelen ser los correctos. Verifica el grosor.', correct: true, type: 'partial' },
            ],
            luna: [
                { text: '¡El que se ve más sospechoso! Ya sabes, como en las pelis 🍿', correct: false, type: 'ambiguous' },
                { text: '¡El rojo siempre es trampa! Ve por otro color.', correct: true, type: 'partial' },
            ],
            orion: [
                { text: 'Si cuentas las conexiones de cada cable, el que tiene conexiones impares es el correcto.', correct: true, type: 'partial' },
                { text: 'La pista está en el panel de símbolos. ¿Qué símbolo aparece dos veces?', correct: true, type: 'partial' },
            ]
        }
    }
};

// ============================================
// CLASE EXPERTO
// ============================================
class Expert {
    constructor(config) {
        this.id = config.id;
        this.name = config.name;
        this.emoji = config.emoji;
        this.color = config.color;
        this.personality = config.personality;
        this.phrases = config.phrases;
        this.isTyping = false;
        this.lastResponse = null;
        // Historial de respuestas para variar
        this.responseHistory = [];
    }

    /**
     * Genera una respuesta para un tipo de pregunta
     * @param {string} questionType - Tipo de pregunta (cables, buttons, etc.)
     * @returns {Object} - Respuesta con texto, correctness y type
     */
    getAnswer(questionType) {
        const responses = QUESTION_RESPONSES[questionType];
        if (!responses) return null;

        const answers = responses.answers[this.id];
        if (!answers || answers.length === 0) return null;

        // Seleccionar respuesta aleatoria, evitando repetir la última
        let available = answers.filter(a => a !== this.lastResponse);
        if (available.length === 0) available = answers;

        const answer = available[Math.floor(Math.random() * available.length)];
        this.lastResponse = answer;
        this.responseHistory.push(answer);

        // Aplicar probabilidad: 70% parcial, 20% ambiguo, 10% incorrecto
        return this.applyProbability(answer);
    }

    /**
     * Aplica la probabilidad de acierto según configuración
     */
    applyProbability(answer) {
        const roll = Math.random() * 100;

        // Modificar según personalidad
        if (this.personality === 'luna') {
            // Luna: más propensa a errores (60% parcial, 25% ambiguo, 15% wrong)
            if (roll < 60) return { ...answer, type: 'partial' };
            if (roll < 85) return { ...answer, type: 'ambiguous' };
            return { ...answer, type: 'wrong' };
        }

        if (this.personality === 'orion') {
            // Orion: analítico pero duda (75% parcial, 20% ambiguo, 5% wrong)
            if (roll < 75) return { ...answer, type: 'partial' };
            if (roll < 95) return { ...answer, type: 'ambiguous' };
            return { ...answer, type: 'wrong' };
        }

        // Vega: lógico y preciso (80% parcial, 15% ambiguo, 5% wrong)
        if (roll < 80) return { ...answer, type: 'partial' };
        if (roll < 95) return { ...answer, type: 'ambiguous' };
        return { ...answer, type: 'wrong' };
    }

    /**
     * Genera un mensaje de urgencia cuando el tiempo es bajo
     */
    getUrgentMessage(timeLeft) {
        if (this.personality === 'luna') {
            if (timeLeft < 120) return '¡¡¡RÁPIDO RÁPIDO RÁPIDO!!! 😱😱😱';
            if (timeLeft < 300) return '¡Oye! ¡Queda poco tiempo! ¡Apúrate! ⏰';
        }
        if (this.personality === 'vega') {
            if (timeLeft < 120) return 'ADVERTENCIA: Tiempo crítico. Proceda con máxima eficiencia.';
            if (timeLeft < 300) return `Tiempo restante: ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}. Optimice sus acciones.`;
        }
        if (this.personality === 'orion') {
            if (timeLeft < 120) return 'Probabilidad de éxito cayendo drásticamente. Necesitamos actuar YA.';
            if (timeLeft < 300) return `Estimación: ${Math.floor(timeLeft / 60)} minutos. Sugiero priorizar los módulos críticos.`;
        }
        return '';
    }

    /**
     * Genera un mensaje de error cuando el jugador se equivoca
     */
    getErrorMessage() {
        if (this.personality === 'luna') return '¡¡¡NOOOO!! ¡Ese no era! 😭😭';
        if (this.personality === 'vega') return 'Error detectado. Reevaluando protocolo.';
        if (this.personality === 'orion') return 'Confirmado: acción incorrecta. Reanalizando variables.';
        return '';
    }

    /**
     * Genera un mensaje de acierto
     */
    getSuccessMessage() {
        if (this.personality === 'luna') return '¡¡¡SÍÍÍÍ!! ¡Lo logramos! 🎉🎉';
        if (this.personality === 'vega') return 'Correcto. Proceda con el siguiente módulo.';
        if (this.personality === 'orion') return 'Análisis confirmado. Acción exitosa. Probabilidad de éxito incrementada.';
        return '';
    }
}

// ============================================
// GESTOR DE EXPERTOS (Singleton)
// ============================================
class ExpertsManager {
    constructor() {
        this.experts = EXPERTS_CONFIG.map(cfg => new Expert(cfg));
        this.onExpertMessage = null; // Callback para enviar mensajes al chat
        this.responseDelay = 1500; // ms base para "escribir"
    }

    /**
     * Envía una pregunta a todos los expertos y procesa respuestas
     * @param {string} questionType - Tipo de pregunta
     */
    askQuestion(questionType) {
        this.experts.forEach((expert, index) => {
            // Simular "escribiendo" con delay escalonado
            const delay = this.responseDelay + (index * 800);

            setTimeout(() => {
                if (this.onExpertMessage) {
                    this.onExpertMessage(expert.id, 'typing');
                }
            }, 300);

            setTimeout(() => {
                const answer = expert.getAnswer(questionType);
                if (answer && this.onExpertMessage) {
                    this.onExpertMessage(expert.id, answer);
                }
            }, delay + 500);
        });
    }

    /**
     * Mensaje urgente de todos los expertos
     */
    sendUrgentMessages(timeLeft) {
        this.experts.forEach((expert, index) => {
            const msg = expert.getUrgentMessage(timeLeft);
            if (msg && this.onExpertMessage) {
                setTimeout(() => {
                    this.onExpertMessage(expert.id, { text: msg, type: 'urgent', correct: null });
                }, index * 400);
            }
        });
    }

    /**
     * Reacción a error del jugador
     */
    reactToError() {
        this.experts.forEach((expert, index) => {
            setTimeout(() => {
                if (this.onExpertMessage) {
                    this.onExpertMessage(expert.id, {
                        text: expert.getErrorMessage(),
                        type: 'error',
                        correct: false
                    });
                }
            }, index * 600);
        });
    }

    /**
     * Reacción a acierto del jugador
     */
    reactToSuccess() {
        this.experts.forEach((expert, index) => {
            setTimeout(() => {
                if (this.onExpertMessage) {
                    this.onExpertMessage(expert.id, {
                        text: expert.getSuccessMessage(),
                        type: 'success',
                        correct: true
                    });
                }
            }, index * 500);
        });
    }

    /**
     * Mensaje inicial de todos los expertos
     */
    sendGreetings() {
        this.experts.forEach((expert, index) => {
            setTimeout(() => {
                if (this.onExpertMessage) {
                    this.onExpertMessage(expert.id, {
                        text: expert.phrases.greeting,
                        type: 'greeting',
                        correct: null
                    });
                }
            }, index * 1000 + 500);
        });
    }

    /**
     * Obtener expertos
     */
    getExperts() {
        return this.experts;
    }
}