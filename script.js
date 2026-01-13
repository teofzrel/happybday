// ===== FUOCHI D'ARTIFICIO =====
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Particelle dei fuochi d'artificio
class Particle {
    constructor(x, y, color, velocity, gravity = 0.05) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocity = velocity;
        this.alpha = 1;
        this.gravity = gravity;
        this.friction = 0.99;
        this.decay = Math.random() * 0.015 + 0.015;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        this.velocity.y += this.gravity;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= this.decay;
    }
}

// Razzo che sale
class Rocket {
    constructor(x, targetY) {
        this.x = x;
        this.y = canvas.height;
        this.targetY = targetY;
        this.velocity = { x: 0, y: -12 };
        this.color = '#fff';
        this.trail = [];
        this.exploded = false;
    }

    draw() {
        // Scia del razzo
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Scia luminosa
        this.trail.forEach((pos, i) => {
            ctx.save();
            ctx.globalAlpha = i / this.trail.length * 0.5;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ffa500';
            ctx.fill();
            ctx.restore();
        });
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 10) this.trail.shift();

        this.y += this.velocity.y;
        this.velocity.y += 0.15;

        if (this.y <= this.targetY || this.velocity.y >= 0) {
            this.exploded = true;
        }
    }
}

let particles = [];
let rockets = [];

// Colori vivaci per i fuochi
const colors = [
    '#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd',
    '#00d2d3', '#ff9f43', '#ee5a24', '#c8d6e5', '#ffeaa7'
];

function createExplosion(x, y) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    const particleCount = 80 + Math.random() * 40;

    for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 / particleCount) * i;
        const speed = Math.random() * 6 + 2;
        particles.push(new Particle(x, y, color, {
            x: Math.cos(angle) * speed,
            y: Math.sin(angle) * speed
        }));
    }
}

function launchRocket() {
    const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
    const targetY = Math.random() * canvas.height * 0.4 + canvas.height * 0.1;
    rockets.push(new Rocket(x, targetY));
}

function animate() {
    ctx.fillStyle = 'rgba(26, 26, 46, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Aggiorna razzi
    rockets = rockets.filter(rocket => {
        rocket.update();
        rocket.draw();
        if (rocket.exploded) {
            createExplosion(rocket.x, rocket.y);
            return false;
        }
        return true;
    });

    // Aggiorna particelle
    particles = particles.filter(particle => {
        particle.update();
        particle.draw();
        return particle.alpha > 0;
    });

    requestAnimationFrame(animate);
}

// Lancia fuochi periodicamente
function autoLaunch() {
    launchRocket();
    setTimeout(autoLaunch, Math.random() * 2000 + 1000);
}

// Inizia l'animazione
animate();
setTimeout(autoLaunch, 500);

// ===== SCROLL REVEAL =====
const revealItems = document.querySelectorAll('.reveal-item');
const finalMessage = document.querySelector('.final-message');

const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.3
};

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');

            // Effetto extra quando appare la card mystery
            if (entry.target.classList.contains('final')) {
                setTimeout(() => {
                    for (let i = 0; i < 5; i++) {
                        setTimeout(() => launchRocket(), i * 200);
                    }
                }, 300);
            }
        }
    });
}, observerOptions);

revealItems.forEach(item => revealObserver.observe(item));

// Observer per messaggio finale
const finalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.5 });

if (finalMessage) finalObserver.observe(finalMessage);

// ===== GIFT BOX CLICK =====
const giftBox = document.getElementById('giftBox');
let giftOpened = false;

giftBox.addEventListener('click', () => {
    if (!giftOpened) {
        giftOpened = true;
        createConfetti();

        // Lancia fuochi extra
        for (let i = 0; i < 8; i++) {
            setTimeout(() => launchRocket(), i * 150);
        }

        // Smooth scroll alle cards
        setTimeout(() => {
            document.querySelector('.reveal-container').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 800);
    }
});

// ===== CONFETTI =====
function createConfetti() {
    const colors = ['#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3'];
    const rect = giftBox.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = centerX + 'px';
        confetti.style.top = centerY + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.transform = `translate(${(Math.random() - 0.5) * 300}px, ${(Math.random() - 0.5) * 300}px)`;

        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 3000);
    }
}

// ===== SPARKLE EFFECT AL TOCCO =====
document.addEventListener('click', (e) => {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.left = (e.clientX + (Math.random() - 0.5) * 40) + 'px';
            sparkle.style.top = (e.clientY + (Math.random() - 0.5) * 40) + 'px';
            document.body.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 1000);
        }, i * 50);
    }
});

// ===== TOUCH SUPPORT PER MOBILE =====
document.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.left = (touch.clientX + (Math.random() - 0.5) * 30) + 'px';
            sparkle.style.top = (touch.clientY + (Math.random() - 0.5) * 30) + 'px';
            document.body.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 1000);
        }, i * 50);
    }
});

// ===== PARALLAX LEGGERO =====
let ticking = false;
window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            const scrolled = window.pageYOffset;
            const hero = document.querySelector('.hero-content');
            if (hero && scrolled < window.innerHeight) {
                hero.style.transform = `translateY(${scrolled * 0.3}px)`;
                hero.style.opacity = 1 - (scrolled / window.innerHeight);
            }
            ticking = false;
        });
        ticking = true;
    }
});
