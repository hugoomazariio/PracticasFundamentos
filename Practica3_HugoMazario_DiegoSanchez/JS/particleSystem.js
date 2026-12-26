// particleSystem.js
// Autores: Hugo Mazarío Ros y Diego Sánchez Álvarez

// Efectos visuales que no afectan a la jugabilidad:
//   - burst: explosión de cuadraditos del color del ladrillo al romperlo.
//   - sparks: chispas pequeñas (golpe a ladrillo duro, rebote en la pala).
//   - trail: estela que deja la bola al moverse.
//   - floatText: textos que suben y se desvanecen ("VIDA EXTRA", nombre del power-up...).

class ParticleSystem {
    static MAX_PARTICLES = 400; // Límite para que nunca afecte al rendimiento

    /** Crea el sistema vacío. */
    constructor() {
        this.particles = [];
        this.texts = [];
    }

    /**
     * Añade una partícula individual respetando el límite máximo.
     * @param {object} p - Datos de la partícula.
     */
    add(p) {
        p.maxLife = p.life;
        if (this.particles.length >= ParticleSystem.MAX_PARTICLES) this.particles.shift();
        this.particles.push(p);
    }

    /**
     * Explosión de partículas que salen disparadas en todas direcciones y caen.
     * @param {number} x - Centro horizontal de la explosión.
     * @param {number} y - Centro vertical de la explosión.
     * @param {string} color - Color de las partículas.
     * @param {number} count - Cuántas partículas se crean.
     */
    burst(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 30 + Math.random() * 110;
            this.add({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 30, // Un poco hacia arriba
                gravity: 350,
                life: 0.4 + Math.random() * 0.4, // Segundos de vida
                size: 2 + Math.floor(Math.random() * 2),
                color
            });
        }
    }

    /**
     * Pocas chispas rápidas, para golpes que no destruyen nada.
     * @param {number} x - Posición horizontal.
     * @param {number} y - Posición vertical.
     * @param {string} color - Color de las chispas.
     * @param {number} count - Cuántas chispas se crean.
     */
    sparks(x, y, color, count = 4) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 40 + Math.random() * 60;
            this.add({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                gravity: 0,
                life: 0.15 + Math.random() * 0.15,
                size: 1,
                color
            });
        }
    }

    /**
     * Deja un punto de estela que se desvanece rápido (se llama cada frame).
     * @param {number} x - Posición horizontal de la bola.
     * @param {number} y - Posición vertical de la bola.
     */
    trail(x, y) {
        this.add({ x, y, vx: 0, vy: 0, gravity: 0, life: 0.22, size: 2, color: '#9be7ff' });
    }

    /**
     * Crea un texto que sube mientras se desvanece.
     * @param {number} x - Centro horizontal del texto.
     * @param {number} y - Posición vertical inicial.
     * @param {string} text - Texto a mostrar.
     * @param {string} color - Color del texto.
     * @param {number} life - Segundos que permanece visible.
     */
    floatText(x, y, text, color = '#fff', life = 1.1) {
        this.texts.push({ x, y, text, color, life, maxLife: life });
    }

    /**
     * Mueve las partículas y textos y elimina los que han terminado.
     * @param {number} dt - Tiempo transcurrido desde el último frame.
     */
    update(dt) {
        for (const p of this.particles) {
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
        }
        this.particles = this.particles.filter((p) => p.life > 0);

        for (const t of this.texts) {
            t.y -= 22 * dt; // El texto va subiendo
            t.life -= dt;
        }
        this.texts = this.texts.filter((t) => t.life > 0);
    }

    /**
     * Dibuja partículas y textos. Se desvanecen según les queda de vida.
     * @param {CanvasRenderingContext2D} context - Contexto de dibujo del canvas.
     */
    draw(context) {
        context.save();
        for (const p of this.particles) {
            context.globalAlpha = Math.max(0, p.life / p.maxLife);
            context.fillStyle = p.color;
            context.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }

        context.font = 'bold 11px "Courier New", monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        for (const t of this.texts) {
            context.globalAlpha = Math.min(1, t.life / (t.maxLife * 0.4));
            context.fillStyle = '#000'; // Sombra para que se lea sobre cualquier fondo
            context.fillText(t.text, t.x + 1, t.y + 1);
            context.fillStyle = t.color;
            context.fillText(t.text, t.x, t.y);
        }
        context.restore();
    }

    /** Elimina todo (al cambiar de nivel). */
    clear() {
        this.particles = [];
        this.texts = [];
    }
}
