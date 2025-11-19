import React, { useEffect, useRef } from 'react';
import p5 from 'p5';
import { Reed } from '../types';

const Visualizer: React.FC = () => {
  const renderRef = useRef<HTMLDivElement>(null);
  const p5Instance = useRef<p5 | null>(null);

  useEffect(() => {
    if (!renderRef.current) return;

    const sketch = (p: p5) => {
      const reeds: Reed[] = [];
      const numReeds = 180;
      let mistOffset = 0;
      
      // Fireflies/Dew particles
      const particles: {x: number, y: number, alpha: number, size: number, t: number}[] = [];

      p.setup = () => {
        p.createCanvas(p.windowWidth, p.windowHeight);
        p.colorMode(p.HSB, 360, 100, 100, 100);
        
        // Initialize Reeds
        for (let i = 0; i < numReeds; i++) {
          reeds.push({
            baseX: p.map(i, 0, numReeds, -50, p.width + 50),
            height: p.random(p.height * 0.2, p.height * 0.5),
            thickness: p.random(1, 3),
            colorOffset: p.random(-10, 10),
            draw: function(p: p5, wind: number) {
              const tipX = this.baseX + wind * (this.height * 0.05);
              
              // Color: Deep blue-green to desaturated grey-blue
              // HSB: Hue ~190-210 (Blue/Cyan), Sat ~20-40, Bri ~30-60
              const hue = 200 + this.colorOffset;
              const sat = p.map(this.height, p.height * 0.2, p.height * 0.5, 40, 15);
              const bri = p.map(this.height, p.height * 0.2, p.height * 0.5, 30, 60);
              
              p.noFill();
              p.stroke(hue, sat, bri, 90);
              p.strokeWeight(this.thickness);
              
              // Draw reed stem with bezier for curvature
              p.bezier(
                this.baseX, p.height,
                this.baseX, p.height - this.height * 0.3,
                tipX - wind * 10, p.height - this.height * 0.8,
                tipX, p.height - this.height
              );

              // Draw the "flower" or fuzzy top
              p.stroke(hue, sat * 0.5, bri + 20, 80);
              p.strokeWeight(this.thickness * 2);
              p.line(tipX, p.height - this.height, tipX + wind * 5, p.height - this.height - 20);
            }
          });
        }

        // Initialize Particles (White Dew)
        for (let i = 0; i < 50; i++) {
          particles.push({
            x: p.random(p.width),
            y: p.random(p.height * 0.6, p.height),
            alpha: p.random(0, 100),
            size: p.random(1, 3),
            t: p.random(1000)
          });
        }
      };

      p.draw = () => {
        // Background: Twilight Gradient
        setGradient(p, 0, 0, p.width, p.height, p.color(220, 60, 10), p.color(210, 40, 30));
        
        // Draw Moon/Light source (The "Person" far away)
        p.noStroke();
        // Reflection on water
        p.fill(200, 10, 90, 10);
        p.ellipse(p.width * 0.7, p.height * 0.4, 150, 150);
        p.fill(200, 10, 100, 20);
        p.ellipse(p.width * 0.7, p.height * 0.4, 80, 80);

        // Global Wind calculation based on time and Perlin noise
        const time = p.millis() * 0.001;
        const globalWind = (p.noise(time * 0.5) - 0.5) * 100 + (p.mouseX - p.width/2) * 0.1;

        // Water surface (subtle sine waves)
        p.noStroke();
        for (let y = p.height * 0.6; y < p.height; y += 5) {
          p.fill(210, 40, 20, p.map(y, p.height*0.6, p.height, 5, 30));
          const xOffset = p.sin(y * 0.01 + time) * 20;
          p.rect(0, y, p.width, 5);
        }

        // Draw Reeds (Back layer)
        reeds.forEach((reed, i) => {
          if (i % 2 === 0) reed.draw(p, globalWind * 0.5);
        });

        // Mist/Fog Layer
        mistOffset += 0.002;
        p.noStroke();
        for (let i = 0; i < 5; i++) {
          p.fill(200, 5, 90, 5);
          const noiseVal = p.noise(i * 100 + mistOffset);
          const mistY = p.height * 0.5 + noiseVal * 200;
          p.rect(0, mistY, p.width, 100);
        }

        // Draw Reeds (Front layer)
        reeds.forEach((reed, i) => {
          if (i % 2 !== 0) reed.draw(p, globalWind);
        });

        // Draw White Dew (Particles)
        particles.forEach(pt => {
          pt.t += 0.01;
          pt.y -= 0.1; // slowly float up
          if (pt.y < p.height * 0.5) pt.y = p.height; // reset
          
          const currentAlpha = (p.sin(pt.t) + 1) * 40; // Twinkle
          p.fill(0, 0, 100, currentAlpha);
          p.noStroke();
          p.ellipse(pt.x + p.sin(pt.t * 2) * 10, pt.y, pt.size, pt.size);
        });
      };

      function setGradient(p: p5, x: number, y: number, w: number, h: number, c1: p5.Color, c2: p5.Color) {
        p.noFill();
        for (let i = y; i <= y + h; i++) {
          const inter = p.map(i, y, y + h, 0, 1);
          const c = p.lerpColor(c1, c2, inter);
          p.stroke(c);
          p.line(x, i, x + w, i);
        }
      }

      p.windowResized = () => {
        p.resizeCanvas(p.windowWidth, p.windowHeight);
        // Re-init logic could go here if strictly needed, but resize handles most
      };
    };

    // Create P5 instance
    p5Instance.current = new p5(sketch, renderRef.current);

    // Cleanup
    return () => {
      if (p5Instance.current) {
        p5Instance.current.remove();
      }
    };
  }, []);

  return <div ref={renderRef} className="absolute inset-0 z-0" />;
};

export default Visualizer;