document.addEventListener("DOMContentLoaded", function() {

    // --- 1. ЕДИНЫЙ НАБЛЮДАТЕЛЬ (Observer) ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const counters = entry.target.querySelectorAll('.counter');

            if (entry.isIntersecting) {
                entry.target.classList.add('active'); // Разъехались / Появились
                
                // ЗАПУСК ЦИФР: Если в блоке есть цифры, запускаем анимацию
                if (counters.length > 0) {
                    animateCounters(counters);
                }
            } else {
                entry.target.classList.remove('active'); // Схлопнулись
                
                // СБРОС ЦИФР: Чтобы они могли сработать снова при скролле
                counters.forEach(counter => {
                    counter.innerText = '0';
                });
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));


    // --- 2. ФУНКЦИЯ АНИМАЦИИ ЦИФР ---
    function animateCounters(counters) {
        const speed = 4000; // Оптимально 4 секунды (6 было слишком медленно)

        counters.forEach(counter => {
            // Проверка: если уже анимируется или завершено, не пускать дубли
            if (counter.getAttribute('data-animating') === 'true') return;
            
            const target = +counter.getAttribute('data-target');
            if (isNaN(target)) return;

            counter.setAttribute('data-animating', 'true');
            counter.innerText = '0'; // Начинаем точно с нуля

            const updateCount = () => {
                const count = +counter.innerText;
                const inc = target / (speed / 16); 

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 16);
                } else {
                    counter.innerText = target;
                    counter.removeAttribute('data-animating');
                }
            };
            updateCount();
        });
    }


    // --- 3. ПЛАВНЫЙ СКРОЛЛ ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

});


document.addEventListener("DOMContentLoaded", function() {
    
    // --- 1. ГЕНЕРАЦИЯ ВОЛНИСТОЙ ЛИНИИ ---
    const stepsContainer = document.getElementById('process-steps-container');
    const trackPath = document.getElementById('wavy-track');
    const fillPath = document.getElementById('wavy-fill');
    
    function drawWave() {
        if (!stepsContainer || !trackPath) return;

        // Высота контейнера с шагами
        const height = stepsContainer.offsetHeight; 
        const width = 40; // Ширина области волны
        const waveHeight = 150; // Расстояние между изгибами (чем больше, тем плавнее)
        
        let d = `M ${width/2} 0`; // Старт сверху по центру
        
        // Рисуем кривые Безье вниз до конца высоты
        for (let y = 0; y < height; y += waveHeight) {
            // Чередуем изгиб влево и вправо
            const direction = (y % (waveHeight * 2)) === 0 ? 1 : -1; 
            
            d += ` Q ${width/2 + (20 * direction)} ${y + waveHeight/2}, ${width/2} ${y + waveHeight}`;
        }
        
        // Применяем путь к обоим линиям
        trackPath.setAttribute('d', d);
        fillPath.setAttribute('d', d);
        
        // Настройка анимации заполнения
        const totalLength = fillPath.getTotalLength();
        fillPath.style.strokeDasharray = totalLength;
        fillPath.style.strokeDashoffset = totalLength; // Скрываем линию полностью
    }

    // Рисуем волну при загрузке и при ресайзе окна
    drawWave();
    window.addEventListener('resize', drawWave);


    // --- 2. АНИМАЦИЯ СКРОЛЛА ---
    const processSection = document.getElementById('process');
    const processItems = document.querySelectorAll('.process-item');

    window.addEventListener('scroll', () => {
        if (!processSection || !fillPath) return;

        const rect = processSection.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        // Начало анимации: когда секция входит на экран
        const start = windowHeight * 0.8; 
        // Конец анимации: когда низ секции уходит
        const end = -rect.height + windowHeight * 0.5;

        // Вычисляем процент прокрутки внутри секции
        let progress = (start - rect.top) / (start - end);
        
        // Ограничиваем от 0 до 1
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;

        // Двигаем синюю линию
        const totalLength = fillPath.getTotalLength();
        fillPath.style.strokeDashoffset = totalLength - (totalLength * progress);

        // --- 3. ПОДСВЕТКА ШАГОВ ---
        processItems.forEach(item => {
            const itemRect = item.getBoundingClientRect();
            // Если элемент в активной зоне (середина экрана)
            if (itemRect.top < windowHeight * 0.7 && itemRect.bottom > windowHeight * 0.3) {
                item.classList.add('active-step');
            } else {
                item.classList.remove('active-step');
            }
        });
    });
});

document.addEventListener("DOMContentLoaded", function() {

    // --- УМНАЯ ЗМЕЙКА (ПРИВЯЗАНА К БЛОКАМ) ---
    const stepsContainer = document.getElementById('process-steps-container');
    const trackPath = document.getElementById('snake-track');
    const fillPath = document.getElementById('snake-fill');
    
    function drawSnake() {
        if (!stepsContainer || !trackPath) return;

        const timelineItems = document.querySelectorAll('.timeline-item');
        const svgWidth = 140; // Должно совпадать с CSS width
        const centerX = svgWidth / 2;
        const amplitude = 50; // Насколько сильно изгибается (50px вбок)
        
        // Начальная точка: Верх по центру
        let d = `M ${centerX} 0`; 
        
        let prevX = centerX;
        let prevY = 0;

        // Проходим по каждому блоку текста
        timelineItems.forEach((item, index) => {
            // 1. Вычисляем центр текущего блока относительно контейнера
            const itemTop = item.offsetTop;
            const itemHeight = item.offsetHeight;
            const itemCenterY = itemTop + (itemHeight / 2);
            
            // 2. Определяем, куда гнуть линию (к блоку)
            // Если класс .step-right -> гнем вправо (+), иначе влево (-)
            const isRight = item.classList.contains('step-right');
            const targetX = isRight ? (centerX + amplitude) : (centerX - amplitude);
            const targetY = itemCenterY;

            // 3. Рисуем кривую от предыдущей точки к этой
            // Используем контрольные точки для плавного S-изгиба
            // cp1 (контрольная точка 1) - вертикально вниз от предыдущей
            // cp2 (контрольная точка 2) - вертикально вверх от текущей
            
            // Рассчитываем середину по Y для перегиба
            const cp1y = prevY + (targetY - prevY) / 2;
            const cp2y = targetY - (targetY - prevY) / 2;

            d += ` C ${prevX} ${cp1y}, ${targetX} ${cp2y}, ${targetX} ${targetY}`;

            // Запоминаем эту точку как старт для следующего шага
            prevX = targetX;
            prevY = targetY;
        });

        // 4. Финальный штрих: возвращаем линию в центр в самом низу
        const totalHeight = stepsContainer.offsetHeight;
        const lastCpY = prevY + (totalHeight - prevY) / 2;
        
        d += ` C ${prevX} ${lastCpY}, ${centerX} ${lastCpY}, ${centerX} ${totalHeight}`;
        
        // Применяем путь
        trackPath.setAttribute('d', d);
        fillPath.setAttribute('d', d);
        
        // Скрываем синюю линию для анимации
        const totalLength = fillPath.getTotalLength();
        fillPath.style.strokeDasharray = totalLength;
        fillPath.style.strokeDashoffset = totalLength;
    }

    // Запускаем отрисовку (с задержкой, чтобы шрифты и отступы прогрузились)
    setTimeout(drawSnake, 300);
    window.addEventListener('resize', drawSnake);


    // --- АНИМАЦИЯ ПРИ СКРОЛЛЕ ---
    const processSection = document.getElementById('process');
    const timelineItems = document.querySelectorAll('.timeline-item');

    window.addEventListener('scroll', () => {
        if (!processSection || !fillPath) return;

        const rect = processSection.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        // Зона анимации
        const start = windowHeight * 0.6; 
        const end = -rect.height + windowHeight * 0.5;

        let progress = (start - rect.top) / (start - end);
        if (progress < 0) progress = 0;
        if (progress > 1) progress = 1;

        const totalLength = fillPath.getTotalLength();
        fillPath.style.strokeDashoffset = totalLength - (totalLength * progress);

        // Подсветка активных шагов
        timelineItems.forEach(item => {
            const itemRect = item.getBoundingClientRect();
            // Подсвечиваем, когда блок посередине экрана
            if (itemRect.top < windowHeight * 0.6 && itemRect.bottom > windowHeight * 0.4) {
                item.classList.add('active-step');
            } else {
                item.classList.remove('active-step');
            }
        });
    });
});


document.addEventListener("DOMContentLoaded", function() {
    
    // --- FAQ ACCORDION LOGIC ---
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        question.addEventListener('click', () => {
            
            // Проверяем, открыт ли этот вопрос сейчас
            const isOpen = item.classList.contains('active');

            // (Опционально) Закрываем другие вопросы, чтобы был открыт только один
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.maxHeight = null;
                }
            });

            // Переключаем состояние текущего
            if (isOpen) {
                // Закрываем
                item.classList.remove('active');
                answer.style.maxHeight = null;
            } else {
                // Открываем
                item.classList.add('active');
                // scrollHeight — это реальная высота спрятанного текста
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });

});


document.querySelectorAll('.service-item-expandable').forEach(item => {
    item.querySelector('.service-header').addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        document.querySelectorAll('.service-item-expandable').forEach(el => {
            el.classList.remove('active');
            el.querySelector('.service-body').style.maxHeight = null;
        });
        if (!isOpen) {
            item.classList.add('active');
            item.querySelector('.service-body').style.maxHeight = item.querySelector('.service-body').scrollHeight + "px";
        }
    });
});


document.addEventListener("DOMContentLoaded", function() {
    const typewriterElements = document.querySelectorAll('.tagline');

    const observerOptions = {
        threshold: 0.5 // Сработает, когда 50% элемента видно
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const fullText = el.innerText;
                el.innerText = ''; // Очищаем текст
                el.style.opacity = '1'; // Делаем видимым
                
                let i = 0;
                const speed = 100; // Скорость печати (мс)

                function type() {
                    if (i < fullText.length) {
                        el.innerHTML += fullText.charAt(i);
                        i++;
                        setTimeout(type, speed);
                    }
                }
                
                type();
                observer.unobserve(el); // Отключаем наблюдение после выполнения
            }
        });
    }, observerOptions);

    typewriterElements.forEach(el => {
        el.style.opacity = '0'; // Скрываем до начала анимации
        observer.observe(el);
    });
});