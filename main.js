document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('canvas');
  const btnStart = document.getElementById('btn-start');
  const btnClear = document.getElementById('btn-clear');
  
  const audioEngine = new AudioEngine();
  const engine = new Engine(canvas, audioEngine);
  
  engine.start();

  btnStart.addEventListener('click', async () => {
    btnStart.innerText = "Initializing Audio...";
    await audioEngine.initialize();
    btnStart.innerText = "Audio Ready!";
    btnStart.disabled = true;
    btnStart.style.background = "linear-gradient(135deg, #2ecc71, #27ae60)";
    btnStart.style.boxShadow = "none";
    btnClear.disabled = false;
  });

  btnClear.addEventListener('click', () => {
    engine.clear();
  });

  // Input Handling
  let isDragging = false;
  let dragStartThreshold = 5; // px movement before considering it a drag
  let startX = 0;
  let startY = 0;
  let hasMoved = false;

  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    hasMoved = false;
    startX = e.clientX;
    startY = e.clientY;
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    if (!hasMoved) {
      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (dist > dragStartThreshold) {
        hasMoved = true;
        engine.startString(startX, startY);
      }
    }
    
    if (hasMoved) {
      engine.updateString(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    
    if (hasMoved) {
      engine.endString(e.clientX, e.clientY);
    } else {
      // It was a click -> create Pulsar
      engine.addPulsar(e.clientX, e.clientY);
    }
  });

  // Touch support for mobiles/tablets
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault(); // prevent scrolling
    const touch = e.touches[0];
    isDragging = true;
    hasMoved = false;
    startX = touch.clientX;
    startY = touch.clientY;
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDragging) return;
    const touch = e.touches[0];
    
    if (!hasMoved) {
      const dist = Math.hypot(touch.clientX - startX, touch.clientY - startY);
      if (dist > dragStartThreshold) {
        hasMoved = true;
        engine.startString(startX, startY);
      }
    }
    
    if (hasMoved) {
      engine.updateString(touch.clientX, touch.clientY);
    }
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!isDragging) return;
    isDragging = false;
    
    if (hasMoved) {
      const touch = e.changedTouches[0];
      engine.endString(touch.clientX, touch.clientY);
    } else {
      engine.addPulsar(startX, startY);
    }
  }, { passive: false });
});
