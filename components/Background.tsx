
import React, { useEffect, useRef } from 'react';

export const Background: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId: number;
    
    // Increased particle count for a denser background look as requested
    const particleCount = Math.min(Math.floor((width * height) / 2500), 600);
    const connectionDistance = 100;
    const mouseDistance = 200;
    const glowRadius = 300; 

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      baseSize: number; 
      color: string;
      baseX: number; 
      baseY: number;
    }

    let particles: Particle[] = [];
    const colors = ['#f97316', '#fb923c', '#fdba74', '#ffffff']; 

    const init = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            const size = Math.random() * 1 + 0.5;
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: size,
                baseSize: size,
                color: colors[Math.floor(Math.random() * colors.length)],
                baseX: Math.random() * width,
                baseY: Math.random() * height
            });
        }
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      const mouseX = mouseRef.current.x;
      const mouseY = mouseRef.current.y;

      ctx.save();
      const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, glowRadius);
      gradient.addColorStop(0, 'rgba(236, 72, 153, 0.15)'); 
      gradient.addColorStop(0.5, 'rgba(249, 115, 22, 0.05)'); 
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouseDistance) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouseDistance - distance) / mouseDistance;
            
            const directionX = forceDirectionX * force * 2;
            const directionY = forceDirectionY * force * 2;

            p.x -= directionX;
            p.y -= directionY;
        }

        if (distance < glowRadius) {
            const intensity = 1 - (distance / glowRadius);
            p.size = p.baseSize + (intensity * 1); 
            ctx.fillStyle = `rgba(255, 255, 255, ${0.8 + intensity * 0.2})`; 
        } else {
            p.size = p.baseSize;
            ctx.fillStyle = p.color;
        }

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx2 = p.x - p2.x;
            const dy2 = p.y - p2.y;
            const dist = Math.sqrt(dx2 * dx2 + dy2 * dy2);

            if (dist < connectionDistance) {
                ctx.beginPath();
                const p1InGlow = distance < glowRadius;
                
                let opacity = 0.15 * (1 - dist / connectionDistance);
                if (p1InGlow) {
                    opacity += 0.1; 
                }

                ctx.strokeStyle = `rgba(251, 146, 60, ${opacity})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
        
        if (distance < mouseDistance) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 * (1 - distance / mouseDistance)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouseX, mouseY);
            ctx.stroke();
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    const handleResize = () => init();
    const handleMouseMove = (e: MouseEvent) => {
        mouseRef.current.x = e.clientX;
        mouseRef.current.y = e.clientY;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full bg-[#0f0f0f]"
        style={{ zIndex: 0 }}
    />
  );
};
