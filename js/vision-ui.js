/* ==========================================================================
   VISION CORP — RENDERIZADOR UNIFICADO DE PERSONAJES, BIOMAS Y HUD
   ========================================================================== */
window.VisionUI = (() => {
  // Mapeo de avatar elegido en el lobby a rasgos visuales del modelo estilizado
  const SPECIES_TRAITS = {
    "🤖": { type: "robot", skin: "#94a3b8", hair: "#38bdf8", ear: "antenna", eyeColor: "#38bdf8" },
    "🦁": { type: "lion",  skin: "#f59e0b", hair: "#92400e", ear: "round",   eyeColor: "#fef08a" },
    "🐯": { type: "tiger", skin: "#fb923c", hair: "#1e293b", ear: "round",   eyeColor: "#fde047" },
    "🐼": { type: "bear",  skin: "#f8fafc", hair: "#0f172a", ear: "bear",    eyeColor: "#0f172a" },
    "🐻": { type: "bear",  skin: "#92400e", hair: "#451a03", ear: "bear",    eyeColor: "#fef08a" },
    "🦊": { type: "fox",   skin: "#ea580c", hair: "#fff7ed", ear: "pointed", eyeColor: "#38bdf8" },
    "🐸": { type: "frog",  skin: "#22c55e", hair: "#15803d", ear: "frog",    eyeColor: "#fef08a" },
    "🐵": { type: "monkey",skin: "#d97706", hair: "#78350f", ear: "round",   eyeColor: "#ffffff" },
    "👾": { type: "alien", skin: "#a855f7", hair: "#f43f5e", ear: "horns",   eyeColor: "#4ade80" }
  };

  function vibrate(pattern = 25) {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  // ==================== 1. MODELO DE PERSONAJE ESTILIZADO (IMG 1) ====================
  function drawCharacter(ctx, {
    x, y,
    color = "#ef4444",
    avatar = "🦊",
    name = "",
    scale = 1,
    facing = 1,
    walkPhase = 0,
    moving = false,
    hasShield = false,
    invuln = false,
    now = performance.now()
  }) {
    if (invuln && Math.floor(now / 80) % 2 === 0) return;

    const spec = SPECIES_TRAITS[avatar] || SPECIES_TRAITS["🦊"];
    const stride = moving ? Math.sin(walkPhase * 13) : 0;
    const bob = moving ? Math.abs(Math.cos(walkPhase * 13)) * 3.5 : Math.sin(now * 0.005) * 1.5;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Aura de escudo si aplica
    if (hasShield) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -28, 44 + Math.sin(now * 0.01) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Sombra ovalada en el suelo (como en la imagen 1)
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 22, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // Piernas y botas estilizadas
    const leftLegY = 12 - stride * 4;
    const rightLegY = 12 + stride * 4;

    // Pierna izquierda
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 2.4;
    ctx.fillRect(-12, 2, 9, leftLegY - 2);
    ctx.strokeRect(-12, 2, 9, leftLegY - 2);
    // Bota izquierda
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-14, leftLegY, 12, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Pierna derecha
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(3, 2, 9, rightLegY - 2);
    ctx.strokeRect(3, 2, 9, rightLegY - 2);
    // Bota derecha
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(2, rightLegY, 12, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Torso atlético / chaleco de combate (estilo Imagen 1)
    ctx.fillStyle = spec.type === "robot" ? "#475569" : "#1e293b";
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.lineTo(16, -24);
    ctx.lineTo(13, 4);
    ctx.lineTo(-13, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Franja/Peto del color del jugador + escote estilizado
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-15, -24);
    ctx.lineTo(-5, -24);
    ctx.lineTo(0, -11);
    ctx.lineTo(5, -24);
    ctx.lineTo(15, -24);
    ctx.lineTo(12, 0);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cinturón con hebilla dorada (#facc15)
    ctx.fillStyle = "#090d16";
    ctx.fillRect(-13, -2, 26, 6);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-5, -3, 10, 8);
    ctx.strokeRect(-5, -3, 10, 8);

    // Brazos musculosos y guantes asimétricos (uno dorado y uno oscuro como en Imagen 1)
    const armSwing = stride * 4;
    // Brazo izquierdo
    ctx.fillStyle = spec.skin;
    ctx.beginPath();
    ctx.roundRect(-22, -22 + armSwing, 8, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#facc15"; // Guante dorado
    ctx.beginPath();
    ctx.roundRect(-22, -8 + armSwing, 8, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Brazo derecho
    ctx.fillStyle = spec.skin;
    ctx.beginPath();
    ctx.roundRect(14, -22 - armSwing, 8, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0f172a"; // Guante táctico oscuro
    ctx.beginPath();
    ctx.roundRect(14, -8 - armSwing, 8, 8, 3);
    ctx.fill();
    ctx.stroke();

    // ==================== CABEZA SEGÚN PERSONAJE ELEGIDO ====================
    ctx.save();
    ctx.translate(0, -37);

    // Orejas / Antenas / Melena trasera según especie
    if (spec.type === "lion") {
      ctx.fillStyle = spec.hair;
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (spec.ear === "pointed") {
      // Orejas de zorro
      ctx.fillStyle = spec.skin;
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-15, -8); ctx.lineTo(-19, -24); ctx.lineTo(-5, -13); ctx.closePath();
      ctx.moveTo(15, -8);  ctx.lineTo(19, -24);  ctx.lineTo(5, -13);  ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (spec.ear === "bear" || spec.ear === "round") {
      ctx.fillStyle = spec.hair;
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-14, -14, 6.5, 0, Math.PI * 2);
      ctx.arc(14, -14, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (spec.ear === "antenna") {
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -15); ctx.lineTo(0, -24);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, -25, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (spec.ear === "horns") {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -12); ctx.lineTo(-17, -23); ctx.lineTo(-6, -15);
      ctx.moveTo(12, -12);  ctx.lineTo(17, -23);  ctx.lineTo(6, -15);
      ctx.fill();
      ctx.stroke();
    }

    // Rostro / Casco angular (estilo pixel-chibi limpio de Imagen 1)
    ctx.fillStyle = spec.skin;
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-15, -15, 30, 26, 7);
    ctx.fill();
    ctx.stroke();

    // Flequillo / Visor superior con el color del jugador
    ctx.fillStyle = spec.type === "robot" ? "#1e293b" : spec.hair;
    ctx.beginPath();
    ctx.roundRect(-16, -17, 32, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Bandana / Cinta del color del jugador
    ctx.fillStyle = color;
    ctx.fillRect(-15, -11, 30, 3.5);

    // Manchas de Panda o Rayas de Tigre
    if (avatar === "🐼") {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.ellipse(-7, -2, 4.5, 3.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(7, -2, 4.5, 3.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (avatar === "🐯") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-15, -5, 4, 2.5);
      ctx.fillRect(11, -5, 4, 2.5);
    }

    // Ojos determinados (estilo Imagen 1)
    const lookShift = facing >= 0 ? 1.5 : -1.5;
    ctx.fillStyle = spec.eyeColor;
    ctx.fillRect(-9 + lookShift, -4, 5, 4);
    ctx.fillRect(4 + lookShift, -4, 5, 4);
    ctx.fillStyle = "#090d16";
    ctx.fillRect(-7 + lookShift, -3, 2.5, 3);
    ctx.fillRect(6 + lookShift, -3, 2.5, 3);

    // Hocico / Boca firme
    ctx.fillStyle = "#090d16";
    ctx.fillRect(-4 + lookShift, 5, 8, 2.5);

    ctx.restore();

    // Etiqueta superior con avatar y apodo
    if (name) {
      ctx.fillStyle = "rgba(9, 13, 22, 0.88)";
      ctx.beginPath();
      ctx.roundRect(-42, -76, 84, 19, 7);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${avatar} ${name.slice(0, 6)}`, 0, -66.5);
    }

    ctx.restore();
  }

  // ==================== 2. AMBIENTACIÓN DE ESCENARIOS (IMÁGENES 2, 3 Y 4) ====================
  function drawBiomeBackground(ctx, biome, W, H, now = performance.now()) {
    ctx.save();
    if (biome === "space") {
      // Imagen 4: Espacio índigo-cian con planetas, agujas de magma y estación espacial
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#110d2e");
      grad.addColorStop(0.55, "#1b2856");
      grad.addColorStop(1, "#0d4a6b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Planeta gigante anillado al fondo
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.beginPath();
      ctx.arc(W * 0.68, H * 0.24, 110, 0, Math.PI * 2);
      ctx.fill();

      // Estación espacial con domos cian (estilo Imagen 4)
      ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.52, 85, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(W * 0.36, H * 0.52, W * 0.28, 8);

      // Agujas rocosas oscuras con grietas de magma naranja
      const spires = [
        [90, H, 130, H * 0.22, 185, H],
        [W - 190, H, W - 125, H * 0.26, W - 70, H],
        [260, H, 300, H * 0.45, 345, H],
        [W - 350, H, W - 305, H * 0.42, W - 260, H]
      ];
      spires.forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();

        // Grieta de lava naranja
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x2, y2 + 40);
        ctx.lineTo(x2 - 8, (y1 + y2) * 0.55);
        ctx.lineTo(x2 + 6, y1 - 30);
        ctx.stroke();
      });
    } else if (biome === "desert") {
      // Imagen 3: Cañón desértico terracota con oasis turquesa
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#1e1624");
      grad.addColorStop(0.5, "#5c2d26");
      grad.addColorStop(1, "#2a1414");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Mesetas facetadas naranja/terracota
      ctx.fillStyle = "#9a3412";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.68);
      ctx.lineTo(W * 0.25, H * 0.52);
      ctx.lineTo(W * 0.48, H * 0.64);
      ctx.lineTo(W * 0.76, H * 0.48);
      ctx.lineTo(W, H * 0.62);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Reflejo de oasis turquesa
      ctx.fillStyle = "rgba(45, 212, 191, 0.28)";
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.76, 260, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (biome === "ice") {
      // Imagen 2: Glaciar cristalino azul celeste
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0b192c");
      grad.addColorStop(0.55, "#163a5f");
      grad.addColorStop(1, "#0d253f");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Cristales de hielo gigantes al fondo
      drawBiomeProp(ctx, "ice", "crystal", 160, H * 0.68, 1.3);
      drawBiomeProp(ctx, "ice", "crystal", W - 170, H * 0.66, 1.4);
    } else {
      // Imagen 2 y 3 ("forest"): Pradera verde luminosa sobre acantilados violeta/marrón
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#101c33");
      grad.addColorStop(0.52, "#1f3a52");
      grad.addColorStop(1, "#13222e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Colinas verdes facetadas
      ctx.fillStyle = "#3f6212";
      ctx.beginPath();
      ctx.moveTo(0, H * 0.65);
      ctx.lineTo(W * 0.3, H * 0.55);
      ctx.lineTo(W * 0.65, H * 0.62);
      ctx.lineTo(W, H * 0.52);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Objetos y plataformas facetadas de las imágenes 2, 3 y 4
  function drawBiomeProp(ctx, biome, type, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (type === "island") {
      // Islote flotante con base rocosa facetada y césped superior (Img 2 y 3)
      ctx.fillStyle = biome === "desert" ? "#c2410c" : "#57392a";
      ctx.beginPath();
      ctx.moveTo(-65, 0);
      ctx.lineTo(65, 0);
      ctx.lineTo(35, 36);
      ctx.lineTo(-10, 48);
      ctx.lineTo(-45, 28);
      ctx.closePath();
      ctx.fill();

      // Capa superior (césped verde o nieve)
      ctx.fillStyle = biome === "ice" ? "#bae6fd" : biome === "desert" ? "#fb923c" : "#84cc16";
      ctx.beginPath();
      ctx.roundRect(-68, -10, 136, 14, 6);
      ctx.fill();
    } else if (type === "crystal") {
      // Cristal facetado (verde o azul hielo como en Img 2 y 3)
      const mainCol = biome === "ice" ? "#38bdf8" : "#84cc16";
      const lightCol = biome === "ice" ? "#e0f2fe" : "#bef264";
      ctx.fillStyle = mainCol;
      ctx.beginPath();
      ctx.moveTo(-26, 20); ctx.lineTo(-14, -36); ctx.lineTo(4, 20);
      ctx.moveTo(-4, 20);  ctx.lineTo(14, -52);  ctx.lineTo(30, 20);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = lightCol;
      ctx.beginPath();
      ctx.moveTo(14, -52); ctx.lineTo(22, 20); ctx.lineTo(30, 20);
      ctx.closePath();
      ctx.fill();
    } else if (type === "tree") {
      // Árbol redondeado frondoso (Img 2)
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-7, -10, 14, 34);
      ctx.fillStyle = "#65a30d";
      ctx.beginPath();
      ctx.arc(0, -28, 28, 0, Math.PI * 2);
      ctx.arc(-18, -18, 20, 0, Math.PI * 2);
      ctx.arc(18, -18, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#84cc16";
      ctx.beginPath();
      ctx.arc(-6, -32, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==================== 3. BARRA SUPERIOR Y PODIO ESTANDARIZADOS ====================
  function renderTopBar({ containerId, timerText, players, onBack, statFormatter }) {
    const root = document.getElementById(containerId);
    if (!root) return;
    root.className = "vision-top-bar";
    root.innerHTML = `
      <div class="vision-top-left">
        <button class="btn-hub-back" id="${containerId}_back">⬅ VOLVER AL INICIO</button>
        <div class="vision-timer-pill">${timerText}</div>
      </div>
      <div class="vision-hud-cluster">
        ${players.map((p) => `
          <div class="vision-player-card ${p.alive === false ? "eliminated" : ""}" style="border-color:${p.color};">
            <div class="vision-avatar-badge" style="border-color:${p.color};">${p.avatar}</div>
            <div>
              <div style="font-size:0.78rem; font-weight:900; color:#cbd5e1;">${p.name}</div>
              <div style="font-size:0.85rem; font-weight:900; color:#facc15;">${statFormatter(p)}</div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
    const backBtn = document.getElementById(`${containerId}_back`);
    if (backBtn && onBack) backBtn.onclick = onBack;
  }

  function renderPodium({ overlayId, title, sortedPlayers, scoreFormatter, onReplay, onHub }) {
    const overlay = document.getElementById(overlayId);
    if (!overlay) return;
    overlay.className = "vision-overlay";
    overlay.style.display = "flex";
    overlay.innerHTML = `
      <div class="brand-tag">VISION CORP // RESULTADOS OFICIALES</div>
      <h1 class="vision-title-hero" style="color:#facc15;">🏆 ${title}</h1>
      <div class="podium-list">
        ${sortedPlayers.map((p, idx) => `
          <div class="podium-row ${idx === 0 ? "first-place" : ""}" style="border-left-color:${p.color};">
            <span>#${idx + 1} ${p.avatar} ${p.name}</span>
            <span style="color:${idx === 0 ? "#facc15" : "#38bdf8"};">${scoreFormatter(p)}</span>
          </div>
        `).join("")}
      </div>
      <div style="display:flex; gap:14px; max-width:540px; width:100%;">
        <button class="btn-start" id="${overlayId}_replay">🔄 REVANCHA</button>
        <button class="btn-secondary-cyan" id="${overlayId}_hub">🏠 VOLVER AL INICIO</button>
      </div>
    `;
    document.getElementById(`${overlayId}_replay`).onclick = onReplay;
    document.getElementById(`${overlayId}_hub`).onclick = onHub;
  }

  function runCountdown(bannerId, onComplete) {
    const el = document.getElementById(bannerId);
    if (!el) { onComplete(); return; }
    el.className = "vision-countdown";
    el.style.display = "block";
    const steps = ["3", "2", "1", "¡YA!"];
    let idx = 0;
    el.textContent = steps[0];

    const iv = setInterval(() => {
      idx++;
      if (idx < steps.length) {
        el.textContent = steps[idx];
      } else {
        el.style.display = "none";
        clearInterval(iv);
        onComplete();
      }
    }, 650);
  }

  return {
    drawCharacter,
    drawBiomeBackground,
    drawBiomeProp,
    renderTopBar,
    renderPodium,
    runCountdown,
    vibrate
  };
})();
