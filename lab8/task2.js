const createSlider = (containerId, userConfig) => {
    const defaultConfig = {
        slides: [],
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

    const getNextIndex = (index, total) => (index + 1) % total;
    const getPrevIndex = (index, total) => (index - 1 + total) % total;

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

    const initEvents = () => {
        window.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') moveToIndex(getNextIndex(currentIndex, config.slides.length));
            if (e.key === 'ArrowLeft') moveToIndex(getPrevIndex(currentIndex, config.slides.length));
        });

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

    renderSlides();
    addControls();
    initEvents();
    updateDots();
    startAutoplay();
};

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