class Pulsar {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.ripples = [];
    this.lastPulse = 0;
    this.pulseInterval = 2000; // ms
    this.color = `hsl(${Math.random() * 360}, 80%, 70%)`;
  }

  update(delta, time) {
    // Spawn ripple
    if (time - this.lastPulse > this.pulseInterval) {
      this.ripples.push(new Ripple(this.x, this.y, this.color));
      this.lastPulse = time;
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      let r = this.ripples[i];
      r.update(delta);
      if (r.life <= 0) {
        this.ripples.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    // Draw center dot
    ctx.beginPath();
    ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    // Draw ripples
    for (let r of this.ripples) {
      r.draw(ctx);
    }
    ctx.shadowBlur = 0;
  }
}

class Ripple {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.radius = 0;
    this.color = color;
    this.speed = 100; // px per second
    this.maxLife = 4.5; // seconds
    this.life = this.maxLife;
    this.pluckedStrings = new Set(); // To ensure we only pluck a string once per ripple
  }

  update(delta) {
    const dtSeconds = delta / 1000;
    this.radius += this.speed * dtSeconds;
    this.life -= dtSeconds;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    // Fade out as life decreases
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }
}

class StringLine {
  constructor(x1, y1, x2, y2) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.isPlucked = false;
    this.pluckTimer = 0;
    
    this.length = Math.hypot(x2 - x1, y2 - y1);
    this.midY = (y1 + y2) / 2;
  }

  triggerPluck() {
    this.isPlucked = true;
    this.pluckTimer = 0.5; // seconds of glow
  }

  update(delta) {
    if (this.isPlucked) {
      this.pluckTimer -= delta / 1000;
      if (this.pluckTimer <= 0) {
        this.isPlucked = false;
      }
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    
    if (this.isPlucked) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ffffff';
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
}

class Engine {
  constructor(canvas, audioEngine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audioEngine = audioEngine;
    
    this.pulsars = [];
    this.strings = [];
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    
    // Interaction state
    this.isDrawing = false;
    this.drawStartX = 0;
    this.drawStartY = 0;
    this.currentMouseX = 0;
    this.currentMouseY = 0;
  }
  
  clear() {
    this.pulsars = [];
    this.strings = [];
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame(this.animate);
  }

  addPulsar(x, y) {
    this.pulsars.push(new Pulsar(x, y));
  }

  startString(x, y) {
    this.isDrawing = true;
    this.drawStartX = x;
    this.drawStartY = y;
    this.currentMouseX = x;
    this.currentMouseY = y;
  }

  updateString(x, y) {
    this.currentMouseX = x;
    this.currentMouseY = y;
  }

  endString(x, y) {
    if (this.isDrawing) {
      this.isDrawing = false;
      // Ensure minimum length
      if (Math.hypot(x - this.drawStartX, y - this.drawStartY) > 20) {
        this.strings.push(new StringLine(this.drawStartX, this.drawStartY, x, y));
      }
    }
  }

  animate(time) {
    requestAnimationFrame(this.animate);
    
    const delta = time - this.lastTime;
    this.lastTime = time;

    // Clear background
    this.ctx.fillStyle = 'rgba(5, 5, 10, 0.3)'; // Trail effect
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Update & Draw strings
    for (const string of this.strings) {
      string.update(delta);
    }
    
    // Update pulsars and detect collisions
    for (const pulsar of this.pulsars) {
      pulsar.update(delta, time);
      
      for (const ripple of pulsar.ripples) {
        for (const string of this.strings) {
          if (!ripple.pluckedStrings.has(string)) {
            // Check collision with outer edge of ripple
            const collisionPoint = lineCircleCollision(
              string.x1, string.y1, string.x2, string.y2, 
              ripple.x, ripple.y, ripple.radius
            );
            
            if (collisionPoint) {
              ripple.pluckedStrings.add(string);
              string.triggerPluck();
              
              if (this.audioEngine.isReady) {
                const normalizedY = string.midY / this.height;
                this.audioEngine.playNote(normalizedY, 0.8);
              }
            }
          }
        }
      }
      
      pulsar.draw(this.ctx);
    }

    // Draw strings after pulsars so they appear on top
    for (const string of this.strings) {
      string.draw(this.ctx);
    }

    // Draw active string
    if (this.isDrawing) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.drawStartX, this.drawStartY);
      this.ctx.lineTo(this.currentMouseX, this.currentMouseY);
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.setLineDash([5, 5]);
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
      this.ctx.setLineDash([]);
    }
  }
}
