const createSlider = (containerId, userConfig) => {
    // 1. Дефолтні параметри
    const defaultConfig = {
        slides: [], // масив об'єктів {type: 'text'/'img', content: '...'}
        duration: 500,
        autoplay: false,
        autoplaySpeed: 3000,
        showArrows: true,
        showDots: true
    };

    const config = { ...defaultConfig, ...userConfig };
    const container = document.getElementById(containerId);
    const track = container.querySelector('.slider-track');

    let currentIndex = 0;
    let autoplayInterval = null;

    // --- Pure Logic Functions ---
    const getNextIndex = (index, total) => (index + 1) % total;
    const getPrevIndex = (index, total) => (index - 1 + total) % total;

    // --- Render Functions ---
    const renderSlides = () => {
        track.innerHTML = config.slides.map(slide => `
            <div class="slide">
                ${slide.type === 'img' ? `<img src="${slide.content}" alt="slide">` : `<div>${slide.content}</div>`}
            </div>
        `).join('');
        track.style.transitionDuration = `${config.duration}ms`;
    };

    const moveToIndex = (index) => {
        currentIndex = index;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateDots();
    };

    const updateDots = () => {
        if (!config.showDots) return;
        container.querySelectorAll('.dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    };

    // --- UI Helpers ---
    const addControls = () => {
        if (config.showArrows) {
            const nextBtn = document.createElement('button');
            nextBtn.className = 'slider-arrow next-btn';
            nextBtn.innerHTML = '&#10095;';
            nextBtn.onclick = () => moveToIndex(getNextIndex(currentIndex, config.slides.length));

            const prevBtn = document.createElement('button');
            prevBtn.className = 'slider-arrow prev-btn';
            prevBtn.innerHTML = '&#10094;';
            prevBtn.onclick = () => moveToIndex(getPrevIndex(currentIndex, config.slides.length));

            container.appendChild(prevBtn);
            container.appendChild(nextBtn);
        }

        if (config.showDots) {
            const dotsContainer = document.createElement('div');
            dotsContainer.className = 'slider-dots';
            config.slides.forEach((_, i) => {
                const dot = document.createElement('span');
                dot.className = 'dot';
                dot.onclick = () => moveToIndex(i);
                dotsContainer.appendChild(dot);
            });
            container.appendChild(dotsContainer);
        }
    };

    // --- Event Listeners ---
    const initEvents = () => {
        // Клавіатура
        window.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') moveToIndex(getNextIndex(currentIndex, config.slides.length));
            if (e.key === 'ArrowLeft') moveToIndex(getPrevIndex(currentIndex, config.slides.length));
        });

        // Пауза при наведенні
        if (config.autoplay) {
            container.addEventListener('mouseenter', stopAutoplay);
            container.addEventListener('mouseleave', startAutoplay);
        }
    };

    const startAutoplay = () => {
        if (!config.autoplay) return;
        autoplayInterval = setInterval(() => {
            moveToIndex(getNextIndex(currentIndex, config.slides.length));
        }, config.autoplaySpeed);
    };

    const stopAutoplay = () => clearInterval(autoplayInterval);

    // --- Initialization ---
    renderSlides();
    addControls();
    initEvents();
    updateDots();
    startAutoplay();
};

// Використання
createSlider('my-slider', {
    slides: [
        { type: 'text', content: '<h2>Slide 1</h2><p>Ласкаво просимо!</p>' },
        { type: 'img', content: 'https://xtravel.nyc3.cdn.digitaloceanspaces.com/uploads-new/ala-archa2.webp' },
        { type: 'text', content: '<h3>Slide 3</h3><p>Функціональний стиль - це круто.</p>' }
    ],
    autoplay: true,
    duration: 600,
    showDots: true
});