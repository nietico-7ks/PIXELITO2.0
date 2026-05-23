/**
 * Módulo Pixelito - Con sistema de mini-juegos, logros, frases, ciclo día/noche
 * @author Anerix Software
 * @version 4.0
 */
const Pixelito = (() => {
    // ==========================================
    // CONSTANTES DE CONFIGURACIÓN
    // ==========================================
    const CONFIG = {
        VALOR_MAXIMO: 100,
        VALOR_MINIMO: 0,
        INCREMENTO_DIVERSION: 25,
        INCREMENTO_CARINO: 20,
        DECREMENTO_HAMBRE_POR_JUEGO: 10,
        DECREMENTO_SALUD_POR_JUEGO: 5,
        DECAIMIENTO_HAMBRE: 5,
        DECAIMIENTO_DIVERSION: 3,
        DECAIMIENTO_CARINO: 2,
        DECAIMIENTO_SALUD: 1,
        INTERVALO_DECAIMIENTO: 5000,
        UMBRAL_CRITICO: 30,
        UMBRAL_MUERTE: 0,
        DURACION_ANIMACION: 200,
        DURACION_REDBULL: 5000,
        DURACION_JUEGO: 8000,
        CLAVE_GUARDADO: 'pixelito_save',
        INTERVALO_AUTO_GUARDADO: 10000,
        INTERVALO_FRASE: 18000,
        DURACION_FRASE: 5000
    };

    // ==========================================
    // FRASES ALEATORIAS POR ESTADO
    // ==========================================
    const FRASES = {
        feliz: [
            '¡Estoy feliz! 😄',
            '¡Esto es vida! ✨',
            '¡Qué buen día! 🌟',
            '¡Me siento genial! 🎉',
            '¡Gracias por cuidarme! 💖'
        ],
        hambriento: [
            '¡Me muero de hambre! 🍽️',
            '¿Hay algo para comer? 👀',
            '¡Mi estómago gruñe! 😤',
            'Necesito comida, ¡ya! 🙏'
        ],
        aburrido: [
            '¿Jugamos algo? 🎮',
            '¡Estoy aburrido! 😒',
            '¿Me llevas a jugar fútbol? ⚽',
            'Quiero hacer algo divertido...'
        ],
        triste: [
            '¿Me das un abrazo? 🥺',
            'Me siento solito... 💔',
            '¡Necesito cariño! 😢',
            '¿Me acarician? 🐾'
        ],
        enfermo: [
            'No me siento bien 🤒',
            'Creo que tengo fiebre... 🌡️',
            '¡Necesito un médico! 😷',
            'Ay, me duele todo... 😣'
        ],
        enojado: [
            '¡Estoy enojado! 😠',
            '¡No me han cuidado bien! 😤',
            '¡Estoy furioso! 🔥',
            'Hmmm... 😒'
        ]
    };

    // ==========================================
    // SISTEMA DE LOGROS
    // ==========================================
    const LOGROS_DEF = [
        { id: 'primer_abrazo',    emoji: '🤗', nombre: 'Primer abrazo',      desc: 'Acaricia a Pixelito 1 vez',         check: (s) => s.vecesAcariciado >= 1 },
        { id: 'chef_estrella',    emoji: '👨‍🍳', nombre: 'Chef estrella',      desc: 'Alimenta a Pixelito 10 veces',       check: (s) => s.vecesAlimentado >= 10 },
        { id: 'campeon',          emoji: '🏆', nombre: 'Campeón',             desc: 'Juega fútbol 5 veces',               check: (s) => s.partidosFutbol >= 5 },
        { id: 'gamer',            emoji: '🎮', nombre: 'Gamer',               desc: 'Juega Xbox 5 veces',                 check: (s) => s.partidosXbox >= 5 },
        { id: 'melomano',         emoji: '🎵', nombre: 'Melómano',            desc: 'Escucha música 3 veces',             check: (s) => s.sesionesMusica >= 3 },
        { id: 'superviviente',    emoji: '💪', nombre: 'Superviviente',       desc: 'Cuida a Pixelito 10 minutos',        check: (s) => s.tiempoVivo >= 600 },
        { id: 'renacimiento',     emoji: '🌱', nombre: 'Renacimiento',        desc: 'Reinicia a Pixelito 1 vez',          check: (s) => s.vecesReiniciado >= 1 },
        { id: 'cuidador_experto', emoji: '⭐', nombre: 'Cuidador experto',    desc: 'Alimenta 25 veces',                  check: (s) => s.vecesAlimentado >= 25 },
        { id: 'carinos_infinitos',emoji: '💖', nombre: 'Cariños infinitos',   desc: 'Acaricia 20 veces',                  check: (s) => s.vecesAcariciado >= 20 }
    ];

    // ==========================================
    // MINI-JUEGOS
    // ==========================================
    const MINI_JUEGOS = {
        futbol: {
            nombre: '⚽ Fútbol', icono: 'Imagenes/icono-futbol.png',
            imagen: 'Imagenes/Pixelito futbol.png', diversion: 35,
            hambre: -15, salud: -8,
            mensaje: '¡Pixelito está jugando fútbol! ⚽🏃',
            descripcion: 'Juega un partido con Pixelito'
        },
        xbox: {
            nombre: '🎮 Xbox', icono: 'Imagenes/icono-xbox.png',
            imagen: 'Imagenes/Pixelito xbox.png', diversion: 40,
            hambre: -5, salud: -3,
            mensaje: '¡Pixelito está jugando Xbox! 🎮✨',
            descripcion: 'Sesión de videojuegos'
        },
        musica: {
            nombre: '🎵 Música', icono: 'Imagenes/icono-musica.png',
            imagen: 'Imagenes/Pixelito musica.png', diversion: 30,
            hambre: -8, salud: 5, carino: 10,
            mensaje: '¡Pixelito está escuchando música! 🎵🎧',
            descripcion: 'Relájate con música'
        }
    };

    // ==========================================
    // ALIMENTOS
    // ==========================================
    const ALIMENTOS = {
        carne:    { nombre: 'Filete de Carne',    imagen: 'Imagenes/carne.png',    hambre: 25, salud: 10,  diversion: 0  },
        cereal:   { nombre: 'Cereal',             imagen: 'Imagenes/cereal.png',   hambre: 10, salud: -5,  diversion: 0  },
        verduras: { nombre: 'Verduras',            imagen: 'Imagenes/verduras.png', hambre: 10, salud: 30,  diversion: 0  },
        yogurt:   { nombre: 'Yogurt',             imagen: 'Imagenes/yogurt.png',   hambre: 5,  salud: -10, diversion: 0  },
        caramelo: { nombre: 'Bastón de Caramelo', imagen: 'Imagenes/caramelo.png', hambre: 2,  salud: -20, diversion: 15 },
        agua:     { nombre: 'Agua',               imagen: 'Imagenes/agua.png',     hambre: 10, salud: 0,   diversion: -20},
        redbull:  { nombre: 'RedBull',            imagen: 'Imagenes/redbull.png',  hambre: 10, salud: -25, diversion: 20, especial: 'alas' }
    };

    // ==========================================
    // ESTADOS
    // ==========================================
    const ESTADOS = {
        ENFERMO:    { nombre: 'enfermo',    imagen: 'Imagenes/Pixelito Enfermo.png',    mensaje: 'Pixelito está enfermo 🤒',       condicion: (s) => s.salud <= CONFIG.UMBRAL_CRITICO },
        ENOJADO:    { nombre: 'enojado',    imagen: 'Imagenes/Pixelito enojado.png',    mensaje: 'Pixelito está enojado 😠',       condicion: (s) => s.hambre <= CONFIG.UMBRAL_CRITICO && s.diversion <= CONFIG.UMBRAL_CRITICO },
        TRISTE:     { nombre: 'triste',     imagen: 'Imagenes/Pixelito triste.png',     mensaje: 'Pixelito está triste 💔',        condicion: (s) => s.carino <= CONFIG.UMBRAL_CRITICO },
        HAMBRIENTO: { nombre: 'hambriento', imagen: 'Imagenes/Pixelito Hambiento.png',  mensaje: 'Pixelito tiene hambre 🍽️',       condicion: (s) => s.hambre <= CONFIG.UMBRAL_CRITICO },
        ABURRIDO:   { nombre: 'aburrido',   imagen: 'Imagenes/Pixelito Aburrido.png',   mensaje: 'Pixelito está aburrido 😒',      condicion: (s) => s.diversion <= CONFIG.UMBRAL_CRITICO },
        FELIZ:      { nombre: 'feliz',      imagen: 'Imagenes/pixelito feliz.png',       mensaje: 'Pixelito está feliz 😄',         condicion: () => true },
        MUERTO:     { nombre: 'muerto',     imagen: 'Imagenes/Pixelito Muerto.png',      mensaje: 'Pixelito ha muerto 💀',          condicion: null }
    };

    // ==========================================
    // ESTADO INTERNO
    // ==========================================
    let estadisticas = { hambre: 100, diversion: 100, carino: 100, salud: 100 };
    let vivo = true;
    let intervaloDecaimiento = null;
    let intervaloAutoGuardado = null;
    let intervaloFrases = null;
    let menuAlimentosAbierto = false;
    let menuJuegosAbierto = false;
    let jugandoMiniJuego = false;
    let imagenOriginalPixelito = 'Imagenes/pixelito feliz.png';
    let burbujaTimeout = null;
    let logrosDesbloqueados = new Set();

    let estadisticasJuego = {
        tiempoVivo: 0,
        vecesAlimentado: 0,
        vecesJugado: 0,
        vecesAcariciado: 0,
        vecesReiniciado: 0,
        partidosFutbol: 0,
        partidosXbox: 0,
        sesionesMusica: 0,
        fechaCreacion: new Date().toISOString(),
        ultimaVisita: new Date().toISOString()
    };

    // ==========================================
    // REFERENCIAS AL DOM
    // ==========================================
    const elementos = {
        pixelito: document.getElementById('pixelito'),
        estado: document.getElementById('estadoPixelito'),
        body: document.body,
        barras: {
            hambre: document.getElementById('hambreBar'),
            diversion: document.getElementById('diversionBar'),
            carino: document.getElementById('carinoBar'),
            salud: document.getElementById('saludBar')
        },
        textos: {
            hambre: document.getElementById('hambreText'),
            diversion: document.getElementById('diversionText'),
            carino: document.getElementById('carinoText'),
            salud: document.getElementById('saludText')
        },
        botones: document.querySelectorAll('.botones button'),
        menuAlimentos: null,
        menuJuegos: null,
        statsModal: null
    };

    // ==========================================
    // MODO OSCURO
    // ==========================================
    const toggleDarkMode = () => {
        elementos.body.classList.toggle('dark-mode');
        const isDark = elementos.body.classList.contains('dark-mode');
        localStorage.setItem('pixelito_darkmode', isDark ? '1' : '0');
        const btn = document.getElementById('btnDarkMode');
        if (btn) btn.textContent = isDark ? '☀️ Claro' : '🌙 Oscuro';
    };

    const cargarDarkMode = () => {
        const saved = localStorage.getItem('pixelito_darkmode');
        if (saved === '1') {
            elementos.body.classList.add('dark-mode');
            const btn = document.getElementById('btnDarkMode');
            if (btn) btn.textContent = '☀️ Claro';
        }
    };

    // ==========================================
    // NAV STICKY SCROLLED
    // ==========================================
    const iniciarNavScroll = () => {
        const nav = document.querySelector('nav');
        if (!nav) return;
        window.addEventListener('scroll', () => {
            nav.classList.toggle('scrolled', window.scrollY > 10);
        }, { passive: true });
    };

    // ==========================================
    // SISTEMA DE FRASES
    // ==========================================
    const mostrarBurbuja = (texto) => {
        const container = document.querySelector('.pixelito-container');
        if (!container) return;

        let burbuja = document.getElementById('burbujaDialogo');
        if (burbuja) burbuja.remove();
        if (burbujaTimeout) clearTimeout(burbujaTimeout);

        burbuja = document.createElement('div');
        burbuja.id = 'burbujaDialogo';
        burbuja.className = 'burbuja-dialogo';
        burbuja.textContent = texto;
        container.appendChild(burbuja);

        burbujaTimeout = setTimeout(() => {
            if (burbuja && burbuja.parentNode) burbuja.remove();
        }, CONFIG.DURACION_FRASE);
    };

    const obtenerFraseAleatoria = () => {
        if (!vivo) return null;
        const estado = determinarEstado();
        let pool = FRASES.feliz;
        if (estado === ESTADOS.HAMBRIENTO) pool = FRASES.hambriento;
        else if (estado === ESTADOS.ABURRIDO) pool = FRASES.aburrido;
        else if (estado === ESTADOS.TRISTE) pool = FRASES.triste;
        else if (estado === ESTADOS.ENFERMO) pool = FRASES.enfermo;
        else if (estado === ESTADOS.ENOJADO) pool = FRASES.enojado;
        return pool[Math.floor(Math.random() * pool.length)];
    };

    const iniciarFrases = () => {
        intervaloFrases = setInterval(() => {
            if (!vivo || jugandoMiniJuego) return;
            const frase = obtenerFraseAleatoria();
            if (frase) mostrarBurbuja(frase);
        }, CONFIG.INTERVALO_FRASE);
    };

    // ==========================================
    // CICLO DÍA/NOCHE
    // ==========================================
    const aplicarCicloDiaNoche = () => {
        const hora = new Date().getHours();
        // Noche: 20-7 → hambre más lenta, cariño decae más rápido
        // Día: 7-20 → hambre decae más rápido
        if (hora >= 20 || hora < 7) {
            CONFIG.DECAIMIENTO_HAMBRE = 3;
            CONFIG.DECAIMIENTO_CARINO = 3;
        } else {
            CONFIG.DECAIMIENTO_HAMBRE = 5;
            CONFIG.DECAIMIENTO_CARINO = 2;
        }
    };

    // ==========================================
    // SISTEMA DE LOGROS
    // ==========================================
    const mostrarLogroNotif = (logro) => {
        const notif = document.createElement('div');
        notif.className = 'logro-notif';
        notif.innerHTML = `🏆 ¡Logro desbloqueado!<br><strong>${logro.emoji} ${logro.nombre}</strong><br><small>${logro.desc}</small>`;
        document.body.appendChild(notif);
        setTimeout(() => notif.classList.add('show'), 30);
        setTimeout(() => {
            notif.classList.remove('show');
            setTimeout(() => notif.remove(), 400);
        }, 3500);
    };

    const verificarLogros = () => {
        LOGROS_DEF.forEach(logro => {
            if (!logrosDesbloqueados.has(logro.id) && logro.check(estadisticasJuego)) {
                logrosDesbloqueados.add(logro.id);
                mostrarLogroNotif(logro);
            }
        });
    };

    // ==========================================
    // MODAL DE HISTORIAL
    // ==========================================
    const formatearTiempo = (segundos) => {
        const m = Math.floor(segundos / 60);
        const h = Math.floor(m / 60);
        if (h > 0) return `${h}h ${m % 60}m`;
        return `${m}m ${Math.floor(segundos % 60)}s`;
    };

    const abrirModalHistorial = () => {
        if (elementos.statsModal) { elementos.statsModal.classList.add('visible'); return; }

        const overlay = document.createElement('div');
        overlay.className = 'stats-modal-overlay';
        overlay.id = 'statsModalOverlay';

        const modal = document.createElement('div');
        modal.className = 'stats-modal';

        const logrosHtml = LOGROS_DEF.map(l => {
            const desbloqueado = logrosDesbloqueados.has(l.id);
            return `<span class="logro-badge${desbloqueado ? '' : ' bloqueado'}">${l.emoji} ${l.nombre}</span>`;
        }).join('');

        modal.innerHTML = `
            <h2>📊 Mi historial con Pixelito</h2>
            <div class="stats-modal-grid">
                <div class="stat-modal-card">
                    <span class="s-num">${formatearTiempo(estadisticasJuego.tiempoVivo)}</span>
                    <span class="s-label">⏱️ Tiempo cuidando</span>
                </div>
                <div class="stat-modal-card">
                    <span class="s-num">${estadisticasJuego.vecesAlimentado}</span>
                    <span class="s-label">🍽️ Veces alimentado</span>
                </div>
                <div class="stat-modal-card">
                    <span class="s-num">${estadisticasJuego.vecesAcariciado}</span>
                    <span class="s-label">💖 Veces acariciado</span>
                </div>
                <div class="stat-modal-card">
                    <span class="s-num">${estadisticasJuego.vecesJugado}</span>
                    <span class="s-label">🎮 Partidas jugadas</span>
                </div>
                <div class="stat-modal-card">
                    <span class="s-num">${estadisticasJuego.partidosFutbol}</span>
                    <span class="s-label">⚽ Partidos fútbol</span>
                </div>
                <div class="stat-modal-card">
                    <span class="s-num">${estadisticasJuego.vecesReiniciado}</span>
                    <span class="s-label">🔄 Reinicios</span>
                </div>
            </div>
            <p style="font-weight:bold; color: var(--color-primary); margin: 0 0 10px 0;">🏆 Logros (${logrosDesbloqueados.size}/${LOGROS_DEF.length})</p>
            <div class="logros-lista">${logrosHtml}</div>
            <button class="btn-cerrar" onclick="Pixelito.cerrarModalHistorial()">✕ Cerrar</button>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        elementos.statsModal = overlay;

        overlay.addEventListener('click', (e) => { if (e.target === overlay) cerrarModalHistorial(); });
        setTimeout(() => overlay.classList.add('visible'), 10);
    };

    const cerrarModalHistorial = () => {
        if (elementos.statsModal) elementos.statsModal.classList.remove('visible');
    };

    // ==========================================
    // GUARDADO
    // ==========================================
    const guardarProgreso = () => {
        try {
            localStorage.setItem(CONFIG.CLAVE_GUARDADO, JSON.stringify({
                estadisticas,
                vivo,
                estadisticasJuego,
                logrosDesbloqueados: [...logrosDesbloqueados],
                version: '4.0'
            }));
        } catch (e) { console.error('Error al guardar:', e); }
    };

    const cargarProgreso = () => {
        try {
            const raw = localStorage.getItem(CONFIG.CLAVE_GUARDADO);
            if (!raw) return false;
            const datos = JSON.parse(raw);
            estadisticas = datos.estadisticas || estadisticas;
            vivo = datos.vivo !== undefined ? datos.vivo : true;
            estadisticasJuego = datos.estadisticasJuego || estadisticasJuego;
            estadisticasJuego.ultimaVisita = new Date().toISOString();
            if (datos.logrosDesbloqueados) logrosDesbloqueados = new Set(datos.logrosDesbloqueados);
            mostrarNotificacion('¡Bienvenido de vuelta! 🎮', 'success');
            return true;
        } catch (e) { console.error('Error al cargar:', e); return false; }
    };

    const borrarProgreso = () => {
        if (confirm('¿Estás seguro de que quieres borrar todo el progreso?')) {
            localStorage.removeItem(CONFIG.CLAVE_GUARDADO);
            mostrarNotificacion('Progreso eliminado. Recarga la página.', 'warning');
        }
    };

    const iniciarAutoGuardado = () => {
        intervaloAutoGuardado = setInterval(() => {
            if (vivo) estadisticasJuego.tiempoVivo += CONFIG.INTERVALO_AUTO_GUARDADO / 1000;
            aplicarCicloDiaNoche();
            guardarProgreso();
        }, CONFIG.INTERVALO_AUTO_GUARDADO);
    };

    const exportarProgreso = () => {
        const datos = localStorage.getItem(CONFIG.CLAVE_GUARDADO);
        if (!datos) { alert('No hay progreso para exportar'); return; }
        const blob = new Blob([datos], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pixelito_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        mostrarNotificacion('Backup descargado', 'success');
    };

    // ==========================================
    // UTILITARIAS
    // ==========================================
    const limitarValor = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

    const animarPixelito = () => {
        elementos.pixelito.classList.add('animar');
        setTimeout(() => elementos.pixelito.classList.remove('animar'), CONFIG.DURACION_ANIMACION);
    };

    const flashStatSubiendo = (key) => {
        const contenedor = elementos.textos[key]?.parentElement?.parentElement;
        if (!contenedor) return;
        contenedor.classList.add('stat-subiendo');
        setTimeout(() => contenedor.classList.remove('stat-subiendo'), 600);
    };

    const determinarEstado = () => {
        if (estadisticas.salud <= CONFIG.UMBRAL_MUERTE ||
            (estadisticas.hambre <= CONFIG.UMBRAL_MUERTE &&
             estadisticas.diversion <= CONFIG.UMBRAL_MUERTE &&
             estadisticas.carino <= CONFIG.UMBRAL_MUERTE)) return ESTADOS.MUERTO;
        for (const estado of Object.values(ESTADOS)) {
            if (estado.condicion && estado.condicion(estadisticas)) return estado;
        }
        return ESTADOS.FELIZ;
    };

    // ==========================================
    // EFECTOS ESPECIALES
    // ==========================================
    const efectoRedBull = () => {
        imagenOriginalPixelito = elementos.pixelito.src;
        elementos.pixelito.src = 'Imagenes/Pixelito con alas.png';
        elementos.pixelito.classList.add('con-alas');
        elementos.estado.textContent = '¡RedBull le da alas! 🪽✨';
        setTimeout(() => {
            elementos.pixelito.classList.remove('con-alas');
            actualizarEstado();
        }, CONFIG.DURACION_REDBULL);
    };

    const mostrarNotificacion = (mensaje, tipo = 'info') => {
        const notif = document.createElement('div');
        notif.className = `notificacion notif-${tipo}`;
        notif.textContent = mensaje;
        document.body.appendChild(notif);
        setTimeout(() => notif.classList.add('show'), 10);
        setTimeout(() => {
            notif.classList.remove('show');
            setTimeout(() => notif.remove(), 300);
        }, 2500);
    };

    // ==========================================
    // MINI-JUEGOS
    // ==========================================
    const crearMenuJuegos = () => {
        if (elementos.menuJuegos) return;
        const menu = document.createElement('div');
        menu.id = 'menuJuegos';
        menu.className = 'menu-alimentos oculto';
        let html = '<div class="menu-contenido"><h3>🎮 ¿A qué quieres jugar con Pixelito?</h3><div class="grid-alimentos">';
        for (const [key, juego] of Object.entries(MINI_JUEGOS)) {
            html += `<button class="item-alimento" onclick="Pixelito.jugarMiniJuego('${key}')">
                <img src="${juego.icono}" alt="${juego.nombre}" class="imagen-alimento">
                <span class="nombre-alimento">${juego.nombre}</span>
                <p class="descripcion-juego">${juego.descripcion}</p>
                <div class="stats-alimento">
                    <span class="positivo">🎮 +${juego.diversion}</span>
                    ${juego.hambre !== 0 ? `<span class="negativo">🍽️ ${juego.hambre}</span>` : ''}
                    ${juego.salud !== 0 ? `<span class="${juego.salud > 0 ? 'positivo' : 'negativo'}">❤️ ${juego.salud > 0 ? '+' : ''}${juego.salud}</span>` : ''}
                </div>
            </button>`;
        }
        html += '</div><button class="btn-cerrar" onclick="Pixelito.cerrarMenuJuegos()">❌ Cerrar</button></div>';
        menu.innerHTML = html;
        document.body.appendChild(menu);
        elementos.menuJuegos = menu;
    };

    const abrirMenuJuegos = () => {
        if (!vivo || jugandoMiniJuego) return;
        crearMenuJuegos();
        elementos.menuJuegos.classList.remove('oculto');
        menuJuegosAbierto = true;
    };

    const cerrarMenuJuegos = () => {
        if (elementos.menuJuegos) elementos.menuJuegos.classList.add('oculto');
        menuJuegosAbierto = false;
    };

    const jugarMiniJuego = (tipoJuego) => {
        if (!vivo || jugandoMiniJuego) return;
        const juego = MINI_JUEGOS[tipoJuego];
        if (!juego) return;
        jugandoMiniJuego = true;
        cerrarMenuJuegos();
        imagenOriginalPixelito = elementos.pixelito.src;
        elementos.pixelito.src = juego.imagen;
        elementos.pixelito.classList.add('jugando-minijuego');
        elementos.estado.textContent = juego.mensaje;
        mostrarNotificacion(`¡A jugar ${juego.nombre}!`, 'info');
        setTimeout(() => {
            estadisticas.diversion = limitarValor(estadisticas.diversion + juego.diversion);
            estadisticas.hambre = limitarValor(estadisticas.hambre + juego.hambre);
            estadisticas.salud = limitarValor(estadisticas.salud + juego.salud);
            if (juego.carino) estadisticas.carino = limitarValor(estadisticas.carino + juego.carino);
            estadisticasJuego.vecesJugado++;
            if (tipoJuego === 'futbol') estadisticasJuego.partidosFutbol++;
            if (tipoJuego === 'xbox') estadisticasJuego.partidosXbox++;
            if (tipoJuego === 'musica') estadisticasJuego.sesionesMusica++;
            elementos.pixelito.classList.remove('jugando-minijuego');
            jugandoMiniJuego = false;
            actualizarEstado();
            verificarLogros();
            guardarProgreso();
            mostrarNotificacion('¡Juego terminado! 🎉', 'success');
        }, CONFIG.DURACION_JUEGO);
    };

    // ==========================================
    // ALIMENTACIÓN
    // ==========================================
    const crearMenuAlimentos = () => {
        if (elementos.menuAlimentos) return;
        const menu = document.createElement('div');
        menu.id = 'menuAlimentos';
        menu.className = 'menu-alimentos oculto';
        let html = '<div class="menu-contenido"><h3>🍽️ Elige qué darle a Pixelito</h3><div class="grid-alimentos">';
        for (const [key, alimento] of Object.entries(ALIMENTOS)) {
            html += `<button class="item-alimento" onclick="Pixelito.darAlimento('${key}')">
                <img src="${alimento.imagen}" alt="${alimento.nombre}" class="imagen-alimento">
                <span class="nombre-alimento">${alimento.nombre}</span>
                <div class="stats-alimento">
                    ${alimento.hambre !== 0 ? `<span class="${alimento.hambre > 0 ? 'positivo' : 'negativo'}">🍽️ ${alimento.hambre > 0 ? '+' : ''}${alimento.hambre}</span>` : ''}
                    ${alimento.salud !== 0 ? `<span class="${alimento.salud > 0 ? 'positivo' : 'negativo'}">❤️ ${alimento.salud > 0 ? '+' : ''}${alimento.salud}</span>` : ''}
                    ${alimento.diversion !== 0 ? `<span class="${alimento.diversion > 0 ? 'positivo' : 'negativo'}">🎮 ${alimento.diversion > 0 ? '+' : ''}${alimento.diversion}</span>` : ''}
                </div>
            </button>`;
        }
        html += '</div><button class="btn-cerrar" onclick="Pixelito.cerrarMenuAlimentos()">❌ Cerrar</button></div>';
        menu.innerHTML = html;
        document.body.appendChild(menu);
        elementos.menuAlimentos = menu;
    };

    const abrirMenuAlimentos = () => {
        if (!vivo) return;
        crearMenuAlimentos();
        elementos.menuAlimentos.classList.remove('oculto');
        menuAlimentosAbierto = true;
    };

    const cerrarMenuAlimentos = () => {
        if (elementos.menuAlimentos) elementos.menuAlimentos.classList.add('oculto');
        menuAlimentosAbierto = false;
    };

    const darAlimento = (tipoAlimento) => {
        if (!vivo) return;
        const alimento = ALIMENTOS[tipoAlimento];
        if (!alimento) return;
        animarPixelito();
        const antesHambre = estadisticas.hambre;
        const antesSalud = estadisticas.salud;
        estadisticas.hambre = limitarValor(estadisticas.hambre + alimento.hambre);
        estadisticas.salud = limitarValor(estadisticas.salud + alimento.salud);
        estadisticas.diversion = limitarValor(estadisticas.diversion + alimento.diversion);
        if (estadisticas.hambre > antesHambre) flashStatSubiendo('hambre');
        if (estadisticas.salud > antesSalud) flashStatSubiendo('salud');
        estadisticasJuego.vecesAlimentado++;
        if (alimento.especial === 'alas') {
            efectoRedBull();
        } else {
            actualizarEstado();
        }
        let mensaje = `Pixelito comió ${alimento.nombre}`;
        let tipo = 'info';
        if (alimento.salud < -15) { tipo = 'warning'; mensaje += ' ¡Cuidado!'; }
        else if (alimento.salud > 15) { tipo = 'success'; mensaje += ' ¡Saludable!'; }
        mostrarNotificacion(mensaje, tipo);
        cerrarMenuAlimentos();
        verificarLogros();
        guardarProgreso();
    };

    // ==========================================
    // ACTUALIZACIÓN DE INTERFAZ
    // ==========================================
    const actualizarBarrasEstadisticas = () => {
        for (const [key, valor] of Object.entries(estadisticas)) {
            if (!elementos.barras[key]) continue;
            elementos.barras[key].value = valor;
            elementos.textos[key].textContent = `${Math.round(valor)}%`;
            const contenedor = elementos.textos[key].parentElement.parentElement;
            if (valor <= CONFIG.UMBRAL_CRITICO) contenedor.classList.add('stat-critica');
            else contenedor.classList.remove('stat-critica');
        }
    };

    const actualizarApariencia = (estado) => {
        elementos.pixelito.src = estado.imagen;
        elementos.estado.textContent = estado.mensaje;
        elementos.body.dataset.estado = estado.nombre;
    };

    const actualizarEstado = () => {
        actualizarBarrasEstadisticas();
        if (!vivo) return;
        const estadoActual = determinarEstado();
        if (estadoActual === ESTADOS.MUERTO) { morir(); return; }
        actualizarApariencia(estadoActual);
    };

    // ==========================================
    // ACCIONES DEL JUGADOR
    // ==========================================
    const alimentar = () => abrirMenuAlimentos();
    const jugar = () => abrirMenuJuegos();

    const acariciar = () => {
        if (!vivo) return;
        animarPixelito();
        const antes = estadisticas.carino;
        estadisticas.carino = limitarValor(estadisticas.carino + CONFIG.INCREMENTO_CARINO);
        if (estadisticas.carino > antes) flashStatSubiendo('carino');
        estadisticasJuego.vecesAcariciado++;
        mostrarBurbuja('¡Que rico! 💖');
        actualizarEstado();
        verificarLogros();
        guardarProgreso();
    };

    const reiniciar = () => {
        if (!confirm('¿Estás seguro de que quieres reiniciar a Pixelito?')) return;
        estadisticas = { hambre: 100, diversion: 100, carino: 100, salud: 100 };
        vivo = true;
        estadisticasJuego.vecesReiniciado++;
        estadisticasJuego.tiempoVivo = 0;
        elementos.botones.forEach(b => b.disabled = false);
        elementos.pixelito.classList.remove('con-alas');
        actualizarApariencia(ESTADOS.FELIZ);
        elementos.estado.textContent = 'Pixelito ha renacido 🌱';
        mostrarBurbuja('¡Renací! 🌱✨');
        actualizarEstado();
        if (!intervaloDecaimiento) iniciarDecaimiento();
        verificarLogros();
        guardarProgreso();
    };

    // ==========================================
    // MUERTE
    // ==========================================
    const morir = () => {
        vivo = false;
        actualizarApariencia(ESTADOS.MUERTO);
        elementos.botones.forEach(b => { if (!b.textContent.includes('Reiniciar')) b.disabled = true; });
        if (intervaloDecaimiento) { clearInterval(intervaloDecaimiento); intervaloDecaimiento = null; }
        cerrarMenuAlimentos();
        cerrarMenuJuegos();
        guardarProgreso();
    };

    // ==========================================
    // DECAIMIENTO
    // ==========================================
    const aplicarDecaimiento = () => {
        if (!vivo || jugandoMiniJuego) return;
        estadisticas.hambre = limitarValor(estadisticas.hambre - CONFIG.DECAIMIENTO_HAMBRE);
        estadisticas.diversion = limitarValor(estadisticas.diversion - CONFIG.DECAIMIENTO_DIVERSION);
        estadisticas.carino = limitarValor(estadisticas.carino - CONFIG.DECAIMIENTO_CARINO);
        estadisticas.salud = limitarValor(estadisticas.salud - CONFIG.DECAIMIENTO_SALUD);
        actualizarEstado();
    };

    const iniciarDecaimiento = () => {
        intervaloDecaimiento = setInterval(aplicarDecaimiento, CONFIG.INTERVALO_DECAIMIENTO);
    };

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================
    const inicializar = () => {
        cargarProgreso();
        cargarDarkMode();
        aplicarCicloDiaNoche();
        actualizarEstado();
        iniciarDecaimiento();
        iniciarAutoGuardado();
        iniciarFrases();
        iniciarNavScroll();

        // Primera frase de bienvenida
        setTimeout(() => { if (vivo) mostrarBurbuja('¡Hola! 👋 ¿Cómo estás?'); }, 2000);

        window.addEventListener('beforeunload', guardarProgreso);
        console.log('🎮 Pixelito v4.0 iniciado');
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', inicializar);
    } else {
        inicializar();
    }

    // ==========================================
    // API PÚBLICA
    // ==========================================
    return {
        alimentar, jugar, acariciar, reiniciar,
        darAlimento, jugarMiniJuego,
        abrirMenuAlimentos, cerrarMenuAlimentos,
        abrirMenuJuegos, cerrarMenuJuegos,
        guardarProgreso, borrarProgreso, exportarProgreso,
        toggleDarkMode,
        abrirModalHistorial,
        cerrarModalHistorial,
        getEstadisticas: () => ({ ...estadisticas }),
        getEstadisticasJuego: () => ({ ...estadisticasJuego }),
        getVivo: () => vivo
    };
})();