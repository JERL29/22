document.addEventListener('DOMContentLoaded', function() {
    // Inicializar el flipbook
    const flipBookElement = document.getElementById('flipbook');
    
    // Configuración para que el libro sea responsivo
    let bookWidth = 500;
    let bookHeight = 700;

    // Ajustar dimensiones en pantallas pequeñas
    if (window.innerWidth < 1100) {
        bookWidth = 400;
        bookHeight = 600;
    }
    if (window.innerWidth < 850) {
        bookWidth = 300;
        bookHeight = 500;
    }
    
    const pageFlip = new St.PageFlip(flipBookElement, {
        width: bookWidth, // Ancho de una sola página
        height: bookHeight, // Alto de la página
        size: "fixed",
        minWidth: 300,
        maxWidth: 500,
        minHeight: 400,
        maxHeight: 700,
        maxShadowOpacity: 0.5,
        showCover: true, // Indica que tiene portada (la primera y última página se comportan como tapas gruesas)
        mobileScrollSupport: false // Deshabilita el scroll por defecto para poder deslizar las páginas en móvil
    });

    // Cargar las páginas desde el HTML
    pageFlip.loadFromHTML(document.querySelectorAll('.page'));

    // Mostrar el libro suavemente
    flipBookElement.style.display = 'block';
    
    // Iniciar la música de fondo
    const bgMusic = new Audio('rio.aac');
    bgMusic.loop = true;
    bgMusic.volume = 0.25; // Bajamos el volumen de fondo al 25%
    let musicStarted = false;

    // Los navegadores modernos bloquean el audio automático hasta que el usuario interactúa.
    // Usaremos el evento click en cualquier lugar de la página para iniciarla.
    document.addEventListener('click', function() {
        if (!musicStarted) {
            bgMusic.play().then(() => {
                musicStarted = true;
                console.log("Música iniciada correctamente.");
            }).catch(e => {
                console.log("El navegador previno el inicio del audio.", e);
            });
        }
    }, { once: true }); // once: true asegura que este evento se ejecute solo una vez

    // Sonido de pasar la página
    const flipSound = new Audio('https://actions.google.com/sounds/v1/office/paper_flip.ogg');

    // Evento al pasar la página
    pageFlip.on('flip', (e) => {
        // Iniciar música si no ha iniciado
        if (!musicStarted && bgMusic.paused) {
            bgMusic.play().then(() => {
                musicStarted = true;
            }).catch(err => console.log("Audio prevent by browser on flip"));
        }

        // Reproducir sonido de hoja de papel
        flipSound.currentTime = 0;
        flipSound.play().catch(err => console.log("Flip sound prevented"));

        // Lluvia de confeti al llegar a la contraportada (última página)
        // Usamos getPageCount() - 1 porque los índices empiezan en 0
        if (e.data === pageFlip.getPageCount() - 1) {
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#ff0000', '#ffc0cb', '#ffd700', '#00ff00'],
                zIndex: 2000
            });
        }
    });

    // Lógica del Visor de Fotos (Lightbox)
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const polaroidImages = document.querySelectorAll('.page-image, .img-part');

    polaroidImages.forEach(img => {
        img.addEventListener('click', function(e) {
            e.stopPropagation(); // Evita que se cambie la página al hacer clic
            const bg = this.style.backgroundImage;
            if (bg && bg !== 'none') {
                // Extraer la URL de background-image: url('...');
                const url = bg.slice(4, -1).replace(/["']/g, "");
                lightboxImg.src = url;
                lightbox.style.display = 'flex';
            }
        });
    });

    // Cerrar Lightbox
    document.querySelector('.lightbox-close').addEventListener('click', () => {
        lightbox.style.display = 'none';
    });
    lightbox.addEventListener('click', () => {
        lightbox.style.display = 'none';
    });

    // Estela de Pétalos con el Mouse
    document.addEventListener('mousemove', function(e) {
        // No crear un pétalo en cada movimiento para no saturar, sino aleatoriamente
        if (Math.random() > 0.85) {
            const petal = document.createElement('div');
            petal.className = 'mouse-petal';
            petal.style.left = e.pageX + 'px';
            petal.style.top = e.pageY + 'px';
            
            // Elegimos un emoji al azar de flores románticas
            const petals = ['🌸', '💮', '🌺', '💖', '✨'];
            petal.innerText = petals[Math.floor(Math.random() * petals.length)];
            
            document.body.appendChild(petal);
            
            // Eliminar el elemento del DOM después de que termine la animación
            setTimeout(() => { petal.remove(); }, 1500);
        }
    });

    // Contador en Vivo
    const startDate = new Date('2024-08-16T00:00:00');
    const counterElement = document.getElementById('live-counter');
    
    function updateCounter() {
        if (!counterElement) return;
        const now = new Date();
        const diff = now - startDate; // milisegundos
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        
        counterElement.innerHTML = `
            <span class="counter-title">Llevamos amándonos:</span><br>
            <strong>${days}</strong> días, <strong>${hours}</strong> horas, <strong>${minutes}</strong> minutos y <strong>${seconds}</strong> segundos
        `;
    }
    
    // Iniciar y actualizar cada segundo
    if (counterElement) {
        updateCounter();
        setInterval(updateCounter, 1000);
    }
});
