// particles.js - Enhanced Dark Mode Antigravity Animation
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('antigravity-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let width, height;
    
    // Arrays for different particle types
    let dots = [];
    let lines = [];
    let starburstDashes = [];
    
    let mouse = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        targetX: window.innerWidth / 2,
        targetY: window.innerHeight / 2
    };

    window.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;
    });

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticles();
    }

    function initParticles() {
        dots = [];
        lines = [];
        starburstDashes = [];
        
        // 1. Static/Floating Background Dots
        const numDots = Math.floor((width * height) / 3000);
        for (let i = 0; i < numDots; i++) {
            dots.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                size: Math.random() * 2 + 0.5,
                color: ['rgba(110,231,247,', 'rgba(167,139,250,', 'rgba(244,114,182,'][Math.floor(Math.random()*3)],
                alpha: Math.random() * 0.3 + 0.1,
                maxLife: Math.random() * 400 + 200,
                life: 0
            });
        }

        // 2. Geometric Connecting Lines
        for (let i = 0; i < 25; i++) {
            const x1 = Math.random() * width;
            const y1 = Math.random() * height;
            const angle = Math.random() * Math.PI * 2;
            const len = Math.random() * 100 + 50;
            lines.push({
                x1: x1, y1: y1,
                x2: x1 + Math.cos(angle) * len,
                y2: y1 + Math.sin(angle) * len,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                alpha: Math.random() * 0.1 + 0.05,
                color: ['rgba(110,231,247,', 'rgba(167,139,250,'][Math.floor(Math.random()*2)]
            });
        }

        // 3. Antigravity Starburst (Google style)
        for (let i = 0; i < 150; i++) {
            starburstDashes.push(createDash(true));
        }
    }

    function createDash(randomZ = false) {
        const angle = Math.random() * Math.PI * 2;
        return {
            x: Math.cos(angle),
            y: Math.sin(angle),
            z: randomZ ? Math.random() * 1000 : 1000,
            color: ['#6ee7f7', '#a78bfa', '#f472b6', '#fbbf24'][Math.floor(Math.random() * 4)],
            speed: Math.random() * 4 + 2,
            length: Math.random() * 80 + 40,
            baseWidth: Math.random() * 2 + 1
        };
    }

    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, width, height);
        
        // Pursuit logic for center
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        // 1. Draw Lines
        lines.forEach(l => {
            l.x1 += l.vx; l.y1 += l.vy; l.x2 += l.vx; l.y2 += l.vy;
            if (l.x1 < 0 || l.x1 > width) l.vx *= -1;
            if (l.y1 < 0 || l.y1 > height) l.vy *= -1;
            
            ctx.beginPath();
            ctx.moveTo(l.x1, l.y1);
            ctx.lineTo(l.x2, l.y2);
            ctx.strokeStyle = l.color + l.alpha + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
        });

        // 2. Draw Dots
        dots.forEach(d => {
            d.x += d.vx; d.y += d.vy; d.life++;
            if (d.life > d.maxLife) {
                d.x = Math.random() * width;
                d.y = Math.random() * height;
                d.life = 0;
            }
            const a = d.life < 50 ? (d.life/50)*d.alpha : d.life > d.maxLife-50 ? ((d.maxLife-d.life)/50)*d.alpha : d.alpha;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
            ctx.fillStyle = d.color + a + ')';
            ctx.fill();
        });

        // 3. Draw Starburst
        const fov = 300;
        starburstDashes.forEach((p, i) => {
            p.z -= p.speed;
            if (p.z <= 0) {
                starburstDashes[i] = createDash();
                return;
            }
            
            const scale = fov / p.z;
            const x2d = mouse.x + (p.x * 1000) * scale;
            const y2d = mouse.y + (p.y * 1000) * scale;
            
            const tailZ = p.z + p.length;
            const tailScale = fov / tailZ;
            const tailX2d = mouse.x + (p.x * 1000) * tailScale;
            const tailY2d = mouse.y + (p.y * 1000) * tailScale;
            
            let alpha = 1.0;
            if (p.z > 800) alpha = 1 - ((p.z - 800) / 200);
            if (p.z < 150) alpha = p.z / 150;
            
            ctx.beginPath();
            ctx.moveTo(tailX2d, tailY2d);
            ctx.lineTo(x2d, y2d);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha * 0.6));
            ctx.lineWidth = p.baseWidth * scale;
            ctx.lineCap = 'round';
            ctx.stroke();
        });
        ctx.globalAlpha = 1.0;
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
});
