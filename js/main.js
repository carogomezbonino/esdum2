/**
 * ENCUENTRO SINCRÓNICO ESDU - MAIN JAVASCRIPT
 * Todas las funcionalidades interactivas del sitio
 */

// ==================== INICIALIZACIÓN ====================
document.addEventListener('DOMContentLoaded', function() {
    initTimers();
    initSidebar();
    initCarousel();
    initFlipCards();
    initAccordions();
    initCollapsibles();
    initTabs();
    initWizard();
    initModal();
    initWordCounter();
    initScrollSpy();
    initSmoothScroll();
    loadFromLocalStorage();
    
    console.log('✅ Sitio web del encuentro sincrónico cargado correctamente');
});

// ==================== CRONÓMETROS ====================
let timers = [];

function initTimers() {
    const timerElements = document.querySelectorAll('.timer');
    
    timerElements.forEach(timerEl => {
        const duration = parseInt(timerEl.dataset.duration);
        const timer = {
            element: timerEl,
            duration: duration,
            remaining: duration,
            interval: null,
            isRunning: false
        };
        
        const startBtn = timerEl.querySelector('[data-action="start"]');
        const pauseBtn = timerEl.querySelector('[data-action="pause"]');
        const resetBtn = timerEl.querySelector('[data-action="reset"]');
        
        startBtn.addEventListener('click', () => startTimer(timer));
        pauseBtn.addEventListener('click', () => pauseTimer(timer));
        resetBtn.addEventListener('click', () => resetTimer(timer));
        
        timers.push(timer);
        updateTimerDisplay(timer);
    });
}

function startTimer(timer) {
    if (timer.isRunning) return;
    
    timer.isRunning = true;
    const startBtn = timer.element.querySelector('[data-action="start"]');
    const pauseBtn = timer.element.querySelector('[data-action="pause"]');
    
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    timer.interval = setInterval(() => {
        timer.remaining--;
        updateTimerDisplay(timer);
        checkTimerWarnings(timer);
        
        if (timer.remaining <= 0) {
            completeTimer(timer);
        }
    }, 1000);
}

function pauseTimer(timer) {
    if (!timer.isRunning) return;
    
    timer.isRunning = false;
    const startBtn = timer.element.querySelector('[data-action="start"]');
    const pauseBtn = timer.element.querySelector('[data-action="pause"]');
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    clearInterval(timer.interval);
}

function resetTimer(timer) {
    pauseTimer(timer);
    timer.remaining = timer.duration;
    updateTimerDisplay(timer);
    timer.element.classList.remove('warning', 'danger');
    
    const startBtn = timer.element.querySelector('[data-action="start"]');
    startBtn.disabled = false;
}

function completeTimer(timer) {
    pauseTimer(timer);
    alert('⏰ ¡Tiempo completado!');
}

function updateTimerDisplay(timer) {
    const display = timer.element.querySelector('.timer-display');
    const minutes = Math.floor(timer.remaining / 60);
    const seconds = timer.remaining % 60;
    display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function checkTimerWarnings(timer) {
    const percentage = (timer.remaining / timer.duration) * 100;
    
    timer.element.classList.remove('warning', 'danger');
    
    if (percentage <= 10) {
        timer.element.classList.add('danger');
    } else if (percentage <= 25) {
        timer.element.classList.add('warning');
    }
}

// ==================== SIDEBAR Y NAVEGACIÓN ====================
function initSidebar() {
    const hamburger = document.getElementById('hamburger');
    const sidebar = document.getElementById('sidebar');
    
    if (hamburger && sidebar) {
        hamburger.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            hamburger.classList.toggle('open');
        });
        
        // Cerrar sidebar al hacer clic en un enlace (móvil)
        const navLinks = sidebar.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    sidebar.classList.remove('open');
                    hamburger.classList.remove('open');
                }
            });
        });
    }
}

function initScrollSpy() {
    const sections = document.querySelectorAll('.section-moment, .hero');
    const navLinks = document.querySelectorAll('.nav-moments a');
    
    window.addEventListener('scroll', () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.parentElement.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.parentElement.classList.add('active');
            }
        });
        
        // Actualizar barra de progreso
        updateProgressBar();
    });
}

function updateProgressBar() {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollPercent = (scrollTop / (documentHeight - windowHeight)) * 100;
    
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
        progressFill.style.width = `${scrollPercent}%`;
    }
}

function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ==================== CAROUSEL ====================
let currentSlide = 0;

function initCarousel() {
    const carousel = document.getElementById('carousel-afirmaciones');
    if (!carousel) return;
    
    const items = carousel.querySelectorAll('.carousel-item');
    const prevBtn = carousel.querySelector('.prev');
    const nextBtn = carousel.querySelector('.next');
    const indicatorsContainer = carousel.querySelector('.carousel-indicators');
    
    // Crear indicadores
    items.forEach((_, index) => {
        const indicator = document.createElement('div');
        indicator.classList.add('carousel-indicator');
        if (index === 0) indicator.classList.add('active');
        indicator.addEventListener('click', () => goToSlide(index));
        indicatorsContainer.appendChild(indicator);
    });
    
    prevBtn.addEventListener('click', () => changeSlide(-1));
    nextBtn.addEventListener('click', () => changeSlide(1));
    
    // Auto-avance opcional (comentado por defecto)
    // setInterval(() => changeSlide(1), 5000);
}

function changeSlide(direction) {
    const carousel = document.getElementById('carousel-afirmaciones');
    const items = carousel.querySelectorAll('.carousel-item');
    const indicators = carousel.querySelectorAll('.carousel-indicator');
    
    items[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = (currentSlide + direction + items.length) % items.length;
    
    items[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
}

function goToSlide(index) {
    const carousel = document.getElementById('carousel-afirmaciones');
    const items = carousel.querySelectorAll('.carousel-item');
    const indicators = carousel.querySelectorAll('.carousel-indicator');
    
    items[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = index;
    
    items[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
}

// ==================== FLIP CARDS ====================
function initFlipCards() {
    const flipCards = document.querySelectorAll('.flip-card');
    
    flipCards.forEach(card => {
        card.addEventListener('click', () => {
            card.classList.toggle('flipped');
        });
        
        // Accesibilidad: permitir flip con Enter
        card.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                card.classList.toggle('flipped');
            }
        });
    });
}

// ==================== ACORDEONES ====================
function initAccordions() {
    const accordionTriggers = document.querySelectorAll('.accordion-trigger');
    
    accordionTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const accordionItem = trigger.parentElement;
            const isOpen = accordionItem.classList.contains('open');
            
            // Cerrar todos los acordeones del mismo grupo
            const accordion = accordionItem.closest('.accordion');
            const allItems = accordion.querySelectorAll('.accordion-item');
            allItems.forEach(item => {
                item.classList.remove('open');
            });
            
            // Abrir el acordeón clickeado si estaba cerrado
            if (!isOpen) {
                accordionItem.classList.add('open');
            }
        });
    });
}

// ==================== COLLAPSIBLES ====================
function initCollapsibles() {
    const collapsibleTriggers = document.querySelectorAll('.collapsible-trigger');
    
    collapsibleTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const collapsible = trigger.closest('.collapsible');
            const content = collapsible.querySelector('.collapsible-content');
            
            collapsible.classList.toggle('open');
            
            if (collapsible.classList.contains('open')) {
                content.classList.add('open');
            } else {
                content.classList.remove('open');
            }
        });
    });
}

// ==================== TABS ====================
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.dataset.tab;
            const tabsContainer = button.closest('.tabs');
            
            // Desactivar todos los botones y contenidos
            tabsContainer.querySelectorAll('.tab-button').forEach(btn => {
                btn.classList.remove('active');
            });
            tabsContainer.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Activar el botón y contenido seleccionado
            button.classList.add('active');
            tabsContainer.querySelector(`[data-tab-content="${tabName}"]`).classList.add('active');
        });
    });
}

// ==================== WIZARD ====================
let currentWizardStep = 1;

function initWizard() {
    // El wizard se controla con las funciones nextStep y prevStep
    // que se llaman desde los botones en el HTML
}

function nextStep(step) {
    const wizard = document.querySelector('.wizard');
    if (!wizard) return;
    
    // Ocultar paso actual
    wizard.querySelector(`[data-content="${currentWizardStep}"]`).classList.remove('active');
    wizard.querySelector(`[data-step="${currentWizardStep}"]`).classList.remove('active');
    
    // Mostrar siguiente paso
    currentWizardStep = step;
    wizard.querySelector(`[data-content="${currentWizardStep}"]`).classList.add('active');
    wizard.querySelector(`[data-step="${currentWizardStep}"]`).classList.add('active');
    
    // Scroll al inicio del wizard
    wizard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function prevStep(step) {
    nextStep(step);
}

// ==================== MODAL ====================
function initModal() {
    const btnConceptos = document.getElementById('btn-conceptos');
    if (btnConceptos) {
        btnConceptos.addEventListener('click', () => {
            openModal('modal-conceptos');
        });
    }
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto';
    }
}

// Cerrar modal al hacer clic fuera
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            closeModal(modal.id);
        }
    }
});

// Cerrar modal con tecla Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal[aria-hidden="false"]');
        modals.forEach(modal => closeModal(modal.id));
    }
});

// ==================== CONTADOR DE PALABRAS ====================
function initWordCounter() {
    const textarea = document.getElementById('guion-textarea');
    const wordCount = document.getElementById('word-count');
    
    if (textarea && wordCount) {
        textarea.addEventListener('input', () => {
            const text = textarea.value.trim();
            const words = text ? text.split(/\s+/).length : 0;
            wordCount.textContent = words;
            
            // Advertencia si supera 150 palabras
            const counter = wordCount.parentElement;
            if (words > 150) {
                counter.style.color = 'var(--color-danger)';
            } else if (words > 130) {
                counter.style.color = 'var(--color-warning)';
            } else {
                counter.style.color = 'var(--color-dark)';
            }
        });
    }
}

// ==================== GUARDAR DATOS (LocalStorage) ====================
function saveGuion() {
    const textarea = document.getElementById('guion-textarea');
    if (textarea) {
        localStorage.setItem('guion-avatar', textarea.value);
        alert('✅ Guion guardado correctamente');
    }
}

function saveReflection() {
    const form = document.getElementById('reflection-form');
    if (form) {
        const data = {
            iterations: document.getElementById('iterations').value,
            decisions: document.getElementById('decisions').value,
            worked: document.getElementById('worked').value,
            roles: document.getElementById('roles').value,
            learned: document.getElementById('learned').value
        };
        
        localStorage.setItem('reflection-avatar', JSON.stringify(data));
        alert('✅ Reflexión guardada correctamente');
    }
}

function loadFromLocalStorage() {
    // Cargar guion
    const guionTextarea = document.getElementById('guion-textarea');
    if (guionTextarea) {
        const savedGuion = localStorage.getItem('guion-avatar');
        if (savedGuion) {
            guionTextarea.value = savedGuion;
            // Actualizar contador de palabras
            const event = new Event('input');
            guionTextarea.dispatchEvent(event);
        }
    }
    
    // Cargar reflexión
    const reflectionForm = document.getElementById('reflection-form');
    if (reflectionForm) {
        const savedReflection = localStorage.getItem('reflection-avatar');
        if (savedReflection) {
            const data = JSON.parse(savedReflection);
            document.getElementById('iterations').value = data.iterations || '';
            document.getElementById('decisions').value = data.decisions || '';
            document.getElementById('worked').value = data.worked || '';
            document.getElementById('roles').value = data.roles || '';
            document.getElementById('learned').value = data.learned || '';
        }
    }
}

// ==================== UTILIDADES ====================
// Función para copiar texto al portapapeles
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('✅ Texto copiado al portapapeles');
    }).catch(err => {
        console.error('Error al copiar:', err);
    });
}

// Función para descargar texto como archivo
function downloadText(filename, text) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Exponer funciones globales necesarias
window.nextStep = nextStep;
window.prevStep = prevStep;
window.saveGuion = saveGuion;
window.saveReflection = saveReflection;
window.openModal = openModal;
window.closeModal = closeModal;
window.copyToClipboard = copyToClipboard;
window.downloadText = downloadText;

console.log('🎉 Todas las funcionalidades cargadas correctamente');

