import React, { useEffect, useRef } from 'react';

interface ConstellationBackgroundProps {
  theme: 'light' | 'dark';
}

export const ConstellationBackground: React.FC<ConstellationBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);

  // Keep themeRef synced to avoid restarting the canvas animation loop on theme toggle
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    interface StarNode {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
    }

    const nodes: StarNode[] = [];
    const nodeCount = Math.min(80, Math.floor((width * height) / 20000));
    const connectionDist = 120;

    // Initialize nodes
    const initNodes = () => {
      nodes.length = 0;
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          radius: Math.random() * 2 + 1,
        });
      }
    };

    initNodes();

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === 'dark';

      // 1. Draw connections
      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          const dx = n1.x - n2.x;
          const dy = n1.y - n2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDist) {
            const alpha = (1 - dist / connectionDist) * (isDark ? 0.06 : 0.08);
            ctx.strokeStyle = isDark ? `rgba(255, 255, 255, ${alpha})` : `rgba(11, 37, 69, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
            ctx.stroke();
          }
        }
      }

      // 2. Draw nodes
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        // Base node
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(11, 37, 69, 0.25)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();

        // Highlight
        ctx.fillStyle = isDark ? 'rgba(245, 158, 11, 0.4)' : 'rgba(194, 65, 12, 0.25)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initNodes();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Background gradients changing based on theme */}
      <div 
        className={`absolute inset-0 transition-all duration-700 ${
          theme === 'dark'
            ? 'bg-gradient-to-tr from-[#05040b] via-[#090815] to-[#0c091f]'
            : 'bg-gradient-to-tr from-[#fafafc] via-[#f7f8fa] to-[#f3f4f7]'
        }`} 
      />
      
      {/* Floating nebula blurs */}
      <div 
        className={`absolute top-[-15%] left-[-15%] w-[70vw] h-[70vw] rounded-full blur-[120px] animate-nebula transition-all duration-700 ${
          theme === 'dark' ? 'bg-indigo-950/20' : 'bg-slate-200/20'
        }`} 
      />
      <div 
        className={`absolute bottom-[-15%] right-[-15%] w-[60vw] h-[60vw] rounded-full blur-[120px] animate-nebula transition-all duration-700 ${
          theme === 'dark' ? 'bg-purple-950/15' : 'bg-indigo-50/25'
        }`}
        style={{ animationDelay: '-4s' }} 
      />
      <div 
        className={`absolute top-[25%] right-[5%] w-[45vw] h-[45vw] rounded-full blur-[100px] animate-nebula transition-all duration-700 ${
          theme === 'dark' ? 'bg-blue-950/10' : 'bg-blue-50/15'
        }`}
        style={{ animationDelay: '-8s' }} 
      />

      {/* Grid overlay */}
      <div 
        className="absolute inset-0 bg-dream-grid transition-opacity duration-700" 
        style={{ opacity: theme === 'dark' ? 0.35 : 0.8 }}
      />

      {/* Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block" />
    </div>
  );
};
export default ConstellationBackground;
