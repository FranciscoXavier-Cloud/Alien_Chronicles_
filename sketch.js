// ==========================================
// 1. ESTADO Y VARIABLES GLOBALES
// ==========================================
let estadoActual = 'PORTADA'; // 'PORTADA', 'EXPLORANDO', 'COMBATE', 'GAME_OVER'

// Inventario del Jugador
let inventario = {
    arma: false,
    escudo: false
};

// Base de Datos de Lugares y Eventos
let imagenesLugares = [];
let imagenPortada;
let avatarAmigo;
let avatarEnemigo;

let lugarSeleccionado = 0;
let descripcionTexto = "";
let mensajeResultado = "";

// ==========================================
// 2. CICLO P5.JS (PRELOAD, SETUP, DRAW)
// ==========================================
function preload() {
    // NOTA: Reemplaza estas rutas con tus imágenes reales en el proyecto
    // p5.js cargará las imágenes antes de iniciar la lógica
    imagenPortada = loadImage('portada1_V1.png'); // O la de portada
    avatarAmigo = loadImage('imagenes/chica5_v1.png');
    avatarEnemigo = loadImage('imagenes/enemigo1_V1.png');
    
    // Asumiendo que tienes 5 imágenes de lugares provisionales
    imagenesLugares[0] = loadImage('imagenes/Lugar1_V1.png');
    imagenesLugares[1] = loadImage('imagenes/Lugar2_V1.png');
    imagenesLugares[2] = loadImage('imagenes/Lugar3_V1.png');
    imagenesLugares[3] = loadImage('imagenes/Lugar4_V1.png');
    imagenesLugares[4] = loadImage('imagenes/Lugar5_v1.png');
}

function setup() {
    // Crear el canvas y montarlo dentro de <div id="canvas-holder">
    let canvas = createCanvas(500, 500);
    canvas.parent('canvas-holder');
    
    // Conectar eventos de los botones HTML con funciones de JavaScript
    document.getElementById('btn-start').addEventListener('click', iniciarJuego);
    document.getElementById('btn-viajar').addEventListener('click', viajarANuevoLugar);
    document.getElementById('btn-atacar').addEventListener('click', pelearConDados);
    document.getElementById('btn-huir').addEventListener('click', huirConEscudo);
}

function draw() {
    background(18); // Color oscuro constante #121212
    
    if (estadoActual === 'PORTADA') {
        dibujarEfectosPortada();
    } else if (estadoActual === 'EXPLORANDO' || estadoActual === 'COMBATE') {
        dibujarEscenarioActual();
    }
}

// --- DIBUJO EN CANVAS ---

function dibujarEfectosPortada() {
    // Dibujar imagen central de la portada
    if (imagenPortada) {
        imageMode(CENTER);
        image(imagenPortada, width / 2, height / 2, 250, 320);
    }

    // EFECTO P5: Líneas móviles desde el centro (Idea MAQUETAindex.png)
    stroke(126, 87, 194, 150); // Color púrpura con transparencia
    strokeWeight(2);
    
    let tiempo = frameCount * 0.02;
    for (let i = 0; i < 8; i++) {
        let angulo = (TWO_PI / 8) * i + sin(tiempo) * 0.1;
        let x2 = width / 2 + cos(angulo) * 220;
        let y2 = height / 2 + sin(angulo) * 220;
        line(width / 2, height / 2, x2, y2);
    }

    // Puntos flotantes / Estrellas retro
    noStroke();
    fill(126, 87, 194, 200);
    for (let i = 0; i < 15; i++) {
        let px = (noise(i, frameCount * 0.01) * width);
        let py = (noise(i + 10, frameCount * 0.01) * height);
        rect(px, py, 3, 3); // Cuadritos estilo pixel
    }
}

function dibujarEscenarioActual() {
    // Dibujar el fondo del lugar actual
    if (imagenesLugares[lugarSeleccionado]) {
        imageMode(CORNER);
        image(imagenesLugares[lugarSeleccionado], 0, 0, width, height);
    }
    
    // Si hay un Enemigo o Amigo en combate, dibujamos la superposición del avatar
    if (estadoActual === 'COMBATE' && avatarEnemigo) {
        image(avatarEnemigo, 20, 20, 120, 120); // Posición como en MAQUETALUGARAMIGOENEMIGO.png
    }
}

// ==========================================
// 3. MOTOR DE LÓGICA Y ALEATORIEDAD
// ==========================================

function iniciarJuego() {
    estadoActual = 'EXPLORANDO';
    
    // Cambiar pantallas en HTML
    document.getElementById('screen-portada').classList.add('screen-hidden');
    document.getElementById('screen-gameplay').classList.remove('screen-hidden');
    
    actualizarInventarioUI();
    viajarANuevoLugar();
}

function viajarANuevoLugar() {
    // 1. Elegir lugar aleatorio usando p5.js
    lugarSeleccionado = floor(random(0, imagenesLugares.length)); // 0 a 4
    
    // 2. Determinar evento aleatorio (0 a 100)
    let probabilidad = random(0, 100);
    
    // Ocultar botones de combate por defecto
    document.getElementById('combat-btns').classList.add('combat-btns-hidden');
    document.getElementById('btn-viajar').style.display = 'inline-block';
    
    if (probabilidad < 30) { 
        // 30% Probabilidad: Encuentras un Amigo / Ítem
        estadoActual = 'EXPLORANDO';
        darItemAleatorio();
    } 
    else if (probabilidad < 70) { 
        // 40% Probabilidad: Aparece un Enemigo
        estadoActual = 'COMBATE';
        prepararEncuentroEnemigo();
    } 
    else if (probabilidad < 95) { 
        // 25% Probabilidad: Lugar pacífico
        estadoActual = 'EXPLORANDO';
        descripcionTexto = "Description: Un silencio sepulcral envuelve este sector. No hay rastro de vida alienígena por ahora.";
    } 
    else { 
        // 5% Probabilidad: ¡Encontraste la Nave de Salida! (Victoria)
        estadoActual = 'GAME_OVER';
        descripcionTexto = "¡VICTORIA! Has encontrado la cápsula de rescate intacta. Logras despegar y escapar del planeta.";
        document.getElementById('btn-viajar').style.display = 'none';
    }
    
    actualizarInterfazHTML();
}

// --- SUB-SISTEMAS DE EVENTOS ---

function darItemAleatorio() {
    // Amigo te da arma o escudo (o ambos si no los tienes, pero 1 de cada uno max)
    let darArma = random() > 0.5;
    
    if (darArma && !inventario.arma) {
        inventario.arma = true;
        descripcionTexto = "Description: Un aliante nómada se te acerca en silencio y te entrega un [ 🗡️ Arma ].";
    } else if (!inventario.escudo) {
        inventario.escudo = true;
        descripcionTexto = "Description: Encuentras los restos de una nave y rescatas un [ 🛡️ Escudo ] funcional.";
    } else {
        descripcionTexto = "Description: Te cruzas con un aliado, pero ya llevas el equipo máximo (Arma y Escudo).";
    }
    
    actualizarInventarioUI();
}

function prepararEncuentroEnemigo() {
    descripcionTexto = "Description: ¡PELIGRO! Una criatura hostil bloquea tu paso.";
    
    // Mostrar botones de combate en el HTML
    document.getElementById('combat-btns').classList.remove('combat-btns-hidden');
    document.getElementById('btn-viajar').style.display = 'none';
}

// --- COMBATE CON DADOS ---

function pelearConDados() {
    if (!inventario.arma) {
        // Regla: Si no tienes arma ni escudo, mueres
        if (!inventario.escudo) {
            resolverMuerte("Intentaste pelear con las manos desnudas. El enemigo te sobrepasó.");
            return;
        } else {
            alert("¡No tienes un arma! Intenta huir usando tu escudo.");
            return;
        }
    }

    // Tirada de dados usando random
    let dadoJugador = floor(random(1, 7)); // Dado de 1 a 6
    let dadoEnemigo = floor(random(1, 7));
    
    if (dadoJugador >= dadoEnemigo) {
        // Ganas la ronda
        descripcionTexto = `Description: ¡Victoria en combate! Tiraste un [${dadoJugador}] vs Enemigo [${dadoEnemigo}]. La criatura huye.`;
        resolverVictoriaCombate();
    } else {
        // Pierdes
        resolverMuerte(`Tiraste un [${dadoJugador}] vs Enemigo [${dadoEnemigo}]. El ataque enemigo fue fatal.`);
    }
    
    actualizarInterfazHTML();
}

function huirConEscudo() {
    if (!inventario.escudo) {
        alert("¡No tienes un escudo para cubrir tu retirada!");
        return;
    }
    
    // Dado de evasión
    let dadoEscape = floor(random(1, 7));
    
    if (dadoEscape > 2) { // 66% probabilidad de escapar con éxito
        descripcionTexto = `Description: Usaste tu escudo (Dado: ${dadoEscape}) y lograste bloquear el impacto mientras escapabas.`;
        resolverVictoriaCombate();
    } else {
        resolverMuerte(`Intentaste huir (Dado: ${dadoEscape}), pero el escudo cedió bajo el impacto del alienígena.`);
    }
    
    actualizarInterfazHTML();
}

// --- AUXILIARES ---

function resolverVictoriaCombate() {
    estadoActual = 'EXPLORANDO';
    document.getElementById('combat-btns').classList.add('combat-btns-hidden');
    document.getElementById('btn-viajar').style.display = 'inline-block';
}

function resolverMuerte(motivo) {
    estadoActual = 'GAME_OVER';
    descripcionTexto = `GAME OVER: ${motivo} Presiona Reintentar para reiniciar la bitácora.`;
    
    document.getElementById('combat-btns').classList.add('combat-btns-hidden');
    
    // Convertir el botón de viajar en botón de reinicio
    let btnViajar = document.getElementById('btn-viajar');
    btnViajar.innerText = "[ Reiniciar Bitácora ]";
    btnViajar.style.display = 'inline-block';
    
    // Listener temporal para reiniciar
    btnViajar.onclick = function() {
        location.reload(); // Recarga la página para reiniciar el juego
    };
}

function actualizarInventarioUI() {
    let elArma = document.getElementById('inv-arma');
    let elEscudo = document.getElementById('inv-escudo');
    
    if (inventario.arma) {
        elArma.classList.remove('missing');
    } else {
        elArma.classList.add('missing');
    }
    
    if (inventario.escudo) {
        elEscudo.classList.remove('missing');
    } else {
        elEscudo.classList.add('missing');
    }
}

function actualizarInterfazHTML() {
    document.getElementById('lugar-desc').innerText = descripcionTexto;
}
