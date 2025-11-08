document.addEventListener('DOMContentLoaded', () => {

    // --- REFERENCIAS A ELEMENTOS DEL DOM ---
    const gameWorld = document.getElementById('game-world');
    const gameContainer = document.getElementById('game-container');
    const objectiveDisplay = document.getElementById('objective-display');
    const feedbackMessage = document.getElementById('feedback-message');
    const flashEffect = document.getElementById('flash-effect');
    
    // --- ESTADO Y FÍSICAS DEL JUEGO ---
    let worldX = 0, worldY = 0;
    const cameraSpeed = 25;
    const worldWidth = 3000, worldHeight = 2000;
    let activeCharacters = []; // Array para todos los personajes en pantalla
    const GRAVITY = 0.5;
    const JUMP_POWER = -15;

    // --- DATOS Y TEXTOS DEL JUEGO ---
    const SPEECH_BUBBLE_MESSAGES = [
        "¡Qué buen día en la Ciudad Letras!",
        "Asegúrate de capturar mi lado bueno.",
        "¿Crees que soy la palabra que buscas?",
        "¡Me encanta saltar por aquí!",
        "Espero salir bien en la foto.",
        "El clima hoy está perfecto para una sesión de fotos.",
        "¡Hola, fotógrafo!",
        "¿Buscas sinónimos? ¡Este es el lugar correcto!",
    ];

    const puzzles = [
        { prompt: "Fotografía el sinónimo de 'grande'", answer: "Gigante", decoys: ["Pequeño", "Rápido", "Alto", "Bajo"] },
        { prompt: "Fotografía el sinónimo de 'rápido'", answer: "Veloz", decoys: ["Lento", "Fuerte", "Feliz", "Triste"] },
        { prompt: "Fotografía el antónimo de 'frío'", answer: "Caliente", decoys: ["Gélido", "Helado", "Templado", "Tibio"] },
        { prompt: "Fotografía el sinónimo de 'feliz'", answer: "Contento", decoys: ["Enojado", "Aburrido", "Cansado", "Solo"] },
        { prompt: "Fotografía el antónimo de 'luz'", answer: "Oscuridad", decoys: ["Sombra", "Sol", "Claridad", "Brillo"] },
    ];
    let currentPuzzle, correctAnswer = '';

    // --- FUNCIONES DE CONSTRUCCIÓN DEL MUNDO ---

    /**
     * Genera un campo de estrellas parpadeantes en el fondo.
     */
    function createStarfield() {
        const starCount = 300;
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = `${Math.random() * worldWidth}px`;
            star.style.top = `${Math.random() * worldHeight}px`;
            const size = Math.random() * 3 + 1;
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.animationDelay = `-${Math.random() * 5}s`;
            gameWorld.appendChild(star);
        }
    }
    
    /**
     * Genera los edificios del fondo con la paleta de colores rojos.
     */
    function createCityscape() {
        const buildingCount = 60;
        const buildingColors = ['#852d3a', '#6a232d'];
        for (let i = 0; i < buildingCount; i++) {
            const building = document.createElement('div');
            building.className = 'city-building';
            const width = Math.random() * 100 + 50; 
            const height = Math.random() * 500 + 100;
            const left = Math.random() * (worldWidth - width);
            building.style.width = `${width}px`;
            building.style.height = `${height}px`;
            building.style.left = `${left}px`;
            building.style.backgroundColor = buildingColors[Math.floor(Math.random() * buildingColors.length)];
            gameWorld.appendChild(building);
        }
    }

    /**
     * Crea un personaje hexagonal invertido, con colores vibrantes y estado inicial.
     * @param {string} text - La palabra a mostrar.
     */
    function createTargetHexagon(text) {
        const container = document.createElement('div');
        container.className = 'target-hexagon';
        container.dataset.word = text;
        
        const characterColors = ['#8e44ad', '#2980b9', '#27ae60', '#f1c40f', '#e67e22', '#c0392b'];
        const randomColor = characterColors[Math.floor(Math.random() * characterColors.length)];

        const speechBubble = document.createElement('div');
        speechBubble.className = 'speech-bubble';
        const speechText = document.createElement('span');
        speechBubble.appendChild(speechText);
        container.appendChild(speechBubble);

        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute('viewBox', '0 0 150 150');

        const hexagon = document.createElementNS(svgNS, 'polygon');
        hexagon.setAttribute('points', '75,10 140,45 140,105 75,140 10,105 10,45');
        hexagon.setAttribute('fill', randomColor);
        
        const scleraLeft = document.createElementNS(svgNS, 'circle');
        scleraLeft.setAttribute('cx', '60'); scleraLeft.setAttribute('cy', '65');
        scleraLeft.setAttribute('r', '12'); scleraLeft.setAttribute('fill', 'white');
        const pupilLeft = document.createElementNS(svgNS, 'circle');
        pupilLeft.setAttribute('cx', '60'); pupilLeft.setAttribute('cy', '65');
        pupilLeft.setAttribute('r', '8'); pupilLeft.setAttribute('fill', '#2c3e50');
        const scleraRight = document.createElementNS(svgNS, 'circle');
        scleraRight.setAttribute('cx', '90'); scleraRight.setAttribute('cy', '65');
        scleraRight.setAttribute('r', '12'); scleraRight.setAttribute('fill', 'white');
        const pupilRight = document.createElementNS(svgNS, 'circle');
        pupilRight.setAttribute('cx', '90'); pupilRight.setAttribute('cy', '65');
        pupilRight.setAttribute('r', '8'); pupilRight.setAttribute('fill', '#2c3e50');
        const wordText = document.createElementNS(svgNS, 'text');
        wordText.setAttribute('x', '75'); wordText.setAttribute('y', '118');
        wordText.setAttribute('font-family', 'Quicksand, sans-serif');
        wordText.setAttribute('font-size', '20'); wordText.setAttribute('font-weight', 'bold');
        wordText.setAttribute('fill', 'white');
        wordText.setAttribute('text-anchor', 'middle');
        wordText.textContent = text;
        
        svg.appendChild(hexagon);
        svg.appendChild(scleraLeft); svg.appendChild(pupilLeft);
        svg.appendChild(scleraRight); svg.appendChild(pupilRight);
        svg.appendChild(wordText);
        container.appendChild(svg);
        gameWorld.appendChild(container);

        const initialX = Math.random() * (worldWidth - 150);
        const initialY = Math.random() * (worldHeight - 800);
        const characterState = {
            element: container, speechBubble: speechBubble, isBeingWatched: false,
            x: initialX, y: initialY, groundY: initialY,
            velocityX: 0, velocityY: 0, isJumping: false, waitTimer: Math.random() * 200 + 50
        };
        activeCharacters.push(characterState);
    }
    
    // --- LÓGICA DEL JUEGO Y ACTUALIZACIONES ---

    /**
     * Configura un nuevo nivel, limpiando el anterior y creando nuevos personajes.
     */
    function setupLevel() {
        gameWorld.querySelectorAll('.target-hexagon').forEach(el => el.remove());
        activeCharacters = [];
        feedbackMessage.textContent = '';
        currentPuzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
        correctAnswer = currentPuzzle.answer;

        // Anima el texto del objetivo en la interfaz
        objectiveDisplay.textContent = currentPuzzle.prompt;
        objectiveDisplay.classList.remove('animate');
        void objectiveDisplay.offsetWidth; // Truco para forzar el reinicio de la animación
        objectiveDisplay.classList.add('animate');

        const allWords = [currentPuzzle.answer, ...currentPuzzle.decoys];
        shuffleArray(allWords);
        allWords.forEach(word => createTargetHexagon(word));
        worldX = (gameContainer.offsetWidth - worldWidth) / 2;
        worldY = (gameContainer.offsetHeight - worldHeight) / 2;
        updateWorldPosition();
    }
    
    /**
     * Comprueba si algún personaje está en el centro del visor para mostrar su diálogo.
     */
    function checkViewfinderFocus() {
        const containerRect = gameContainer.getBoundingClientRect();
        const viewfinderX = containerRect.left + containerRect.width / 2;
        const viewfinderY = containerRect.top + containerRect.height / 2;
        activeCharacters.forEach(char => {
            const hexRect = char.element.getBoundingClientRect();
            const isInViewfinder = (viewfinderX > hexRect.left && viewfinderX < hexRect.right &&
                                    viewfinderY > hexRect.top && viewfinderY < hexRect.bottom);
            if (isInViewfinder && !char.isBeingWatched) {
                // El personaje acaba de entrar en la mira
                char.isBeingWatched = true;
                const randomMessage = SPEECH_BUBBLE_MESSAGES[Math.floor(Math.random() * SPEECH_BUBBLE_MESSAGES.length)];
                char.speechBubble.querySelector('span').textContent = randomMessage;
                char.speechBubble.classList.add('visible');
            } else if (!isInViewfinder && char.isBeingWatched) {
                // El personaje acaba de salir de la mira
                char.isBeingWatched = false;
                char.speechBubble.classList.remove('visible');
            }
        });
    }

    /**
     * El bucle principal del juego. Se ejecuta en cada fotograma.
     */
    function gameLoop() {
        activeCharacters.forEach(updateCharacter);
        checkViewfinderFocus();
        requestAnimationFrame(gameLoop);
    }

    /**
     * Actualiza la posición y estado de un solo personaje (físicas de salto).
     * @param {object} char - El objeto de estado del personaje.
     */
    function updateCharacter(char) {
        if (char.isJumping) {
            char.velocityY += GRAVITY;
            char.x += char.velocityX;
            char.y += char.velocityY;
            if (char.x < 0 || char.x > worldWidth - 150) char.velocityX *= -1;
            if (char.y >= char.groundY) {
                char.y = char.groundY;
                char.isJumping = false;
                char.velocityX = 0;
                char.waitTimer = Math.random() * 200 + 100;
            }
        } else {
            char.waitTimer--;
            if (char.waitTimer <= 0) {
                char.isJumping = true;
                char.velocityY = JUMP_POWER + (Math.random() * -5);
                char.velocityX = (Math.random() - 0.5) * 15;
            }
        }
        char.element.style.transform = `translate(${char.x}px, ${char.y}px)`;
    }
    
    // --- FUNCIONES DE INTERACCIÓN Y UTILIDAD ---

     function updateWorldPosition() {
        const margin = 200; // margen extra para permitir ver más allá del borde
        const minX = gameContainer.offsetWidth - worldWidth - margin;
        const minY = gameContainer.offsetHeight - worldHeight - margin;
        const maxX = margin;
        const maxY = margin;

        worldX = Math.max(minX, Math.min(maxX, worldX));
        worldY = Math.max(minY, Math.min(maxY, worldY));
        gameWorld.style.transform = `translate(${worldX}px, ${worldY}px)`;
    }


    function takePhoto() {
        flashEffect.classList.add('flash');
        setTimeout(() => flashEffect.classList.remove('flash'), 200);
        const containerRect = gameContainer.getBoundingClientRect();
        const viewfinderX = containerRect.left + containerRect.width / 2;
        const viewfinderY = containerRect.top + containerRect.height / 2;
        let photoTaken = false;
        activeCharacters.forEach(char => {
            const hexRect = char.element.getBoundingClientRect();
            if (viewfinderX > hexRect.left && viewfinderX < hexRect.right &&
                viewfinderY > hexRect.top && viewfinderY < hexRect.bottom) {
                photoTaken = true;
                checkAnswer(char.element.dataset.word);
            }
        });
        if (!photoTaken) showFeedback('¡No hay nada en el objetivo!', 'red');
    }

    function checkAnswer(photographedText) {
        if (photographedText === correctAnswer) {
            showFeedback('¡Correcto! ¡Excelente foto!', 'green');
            setTimeout(setupLevel, 2000);
        } else {
            showFeedback('Ese no es el objetivo. ¡Sigue buscando!', 'red');
        }
    }

    function showFeedback(message, color) {
        feedbackMessage.textContent = message;
        feedbackMessage.style.color = color;
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    // --- MANEJADOR DE EVENTOS (CONTROLES) ---
    window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
        switch (e.key) {
            case 'ArrowUp': worldY += cameraSpeed; break;
            case 'ArrowDown': worldY -= cameraSpeed; break;
            case 'ArrowLeft': worldX += cameraSpeed; break;
            case 'ArrowRight': worldX -= cameraSpeed; break;
            case ' ': takePhoto(); break;
        }
        updateWorldPosition();
    });

    // --- INICIAR EL JUEGO ---
    createStarfield();
    createCityscape();
    setupLevel();
    gameLoop();
});