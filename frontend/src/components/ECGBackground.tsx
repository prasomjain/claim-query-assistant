import { useEffect, useRef } from 'react';

export const ECGBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let time = 0;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', resize);
        resize();

        // Perspective projection helper
        const project = (x: number, y: number, z: number) => {
            const scale = 1000 / (1000 + z);
            const x2d = (x - canvas.width / 2) * scale + canvas.width / 2;
            const y2d = (y - canvas.height / 2) * scale + canvas.height / 2;
            return { x: x2d, y: y2d, scale };
        };

        const drawGrid = (t: number) => {
            ctx.fillStyle = '#020617'; // Very dark slate/blue
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.lineWidth = 1;

            const gridSize = 50;
            const numLines = 40;
            const speed = 2;

            // Vertical lines (moving)
            for (let i = -numLines; i <= numLines; i++) {
                const x = i * gridSize;
                const zOffset = (t * speed) % gridSize;

                ctx.beginPath();
                for (let z = 0; z < 1000; z += 50) {
                    const p = project(x + canvas.width / 2, canvas.height / 2 + 100, z - zOffset);
                    if (z === 0) ctx.moveTo(p.x, p.y);
                    else ctx.lineTo(p.x, p.y);
                }
                ctx.strokeStyle = `rgba(14, 165, 233, ${0.1 - Math.abs(i) / 100})`; // Fade out at edges
                ctx.stroke();
            }

            // Horizontal lines (static relative to Z)
            for (let z = 0; z < 1000; z += gridSize) {
                const actualZ = z - (t * speed) % gridSize;
                if (actualZ < 0) continue;

                const p1 = project(0, canvas.height / 2 + 100, actualZ);
                const p2 = project(canvas.width, canvas.height / 2 + 100, actualZ);

                ctx.beginPath();
                // Draw a line across
                ctx.moveTo(0, p1.y);
                ctx.lineTo(canvas.width, p1.y); // Simplified horizontal line for grid effect

                ctx.strokeStyle = `rgba(14, 165, 233, ${0.1 - actualZ / 2000})`;
                ctx.stroke();
            }
        };

        const drawHeartbeat = (t: number) => {
            const points = [];
            const width = canvas.width;
            const centerY = canvas.height / 2;

            ctx.beginPath();
            ctx.strokeStyle = '#0ea5e9'; // Sky blue
            ctx.lineWidth = 3;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#0ea5e9';

            for (let x = 0; x < width; x += 5) {
                // Moving wave
                const offset = (x - t * 4) % width;

                let y = centerY;

                // Heartbeat pattern
                // We want the heartbeat to be fixed on screen or moving? 
                // Let's make it travel across the screen

                // Normalized position for the pulse
                const pulseX = (t * 4) % width;
                const dist = Math.abs(x - pulseX);

                if (dist < 100) {
                    // QRS complex approximation
                    if (dist < 10) y -= 60 * (1 - dist / 10); // R wave
                    else if (dist < 20) y += 20; // S wave
                    else if (dist < 40) y -= 10; // P/T wave
                }

                // Add some noise
                y += Math.random() * 2;

                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
        };

        const draw3DWave = (t: number) => {
            ctx.beginPath();
            ctx.strokeStyle = '#06b6d4'; // Cyan
            ctx.lineWidth = 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#06b6d4';

            const numPoints = 100;
            const spacing = 20;

            for (let i = 0; i < numPoints; i++) {
                const x = (i - numPoints / 2) * spacing + canvas.width / 2;
                const z = 0; // Flat plane

                // Wave calculation
                const waveX = (t * 0.1 + i * 0.2);
                let y = Math.sin(waveX) * 20;

                // Spike
                const cycle = (t * 2 + i) % 100;
                if (cycle > 40 && cycle < 50) {
                    y -= 100 * Math.sin((cycle - 40) / 10 * Math.PI);
                }

                // Project
                // We want it to look like it's on a floor or wall?
                // Let's make it float in middle
                const p = project(x, canvas.height / 2 + y, z);

                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        const render = () => {
            time += 1;

            // Clear
            ctx.fillStyle = '#020617';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw Grid (Floor)
            // drawGrid(time); 

            // Draw 3D-ish Sine Wave / ECG
            // Let's draw multiple lines for depth

            for (let z = 200; z > -200; z -= 50) {
                ctx.beginPath();
                const opacity = 1 - Math.abs(z) / 300;
                ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`;
                ctx.lineWidth = z === 0 ? 3 : 1;
                if (z === 0) {
                    ctx.shadowBlur = 20;
                    ctx.shadowColor = '#06b6d4';
                } else {
                    ctx.shadowBlur = 0;
                }

                for (let x = 0; x < canvas.width; x += 10) {
                    // Wave logic
                    const waveSpeed = 5;
                    const freq = 0.01;
                    const phase = time * waveSpeed + x;

                    let y = Math.sin(x * freq + time * 0.05) * 30;

                    // Heartbeat spike
                    const spikeFreq = 300; // pixels between spikes
                    const spikePos = (x - time * waveSpeed) % spikeFreq;

                    if (Math.abs(spikePos) < 30) {
                        y -= 150 * Math.cos(spikePos / 30 * Math.PI / 2) * (1 - Math.abs(z) / 300);
                    }

                    // Project to 3D
                    // x is screen x, y is height, z is depth
                    const p = project(x, canvas.height / 2 + y + 100, z);

                    if (x === 0) ctx.moveTo(p.x, p.y);
                    else ctx.lineTo(p.x, p.y);
                }
                ctx.stroke();
            }

            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
        />
    );
};
