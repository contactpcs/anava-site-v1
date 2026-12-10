;(function () {
  'use strict';

  var CONTAINER_ID = 'brainwave-bg';
  var USE_ANAVA_THEME = true;

  function getViewportTier(w) {
    if (w < 768) return 'mobile';
    if (w < 1200) return 'tablet';
    return 'desktop';
  }

  function initWave() {
    var container = document.getElementById(CONTAINER_ID);

    if (!container) {
      var oldCanvas = document.getElementById('eeg-canvas');
      if (oldCanvas && oldCanvas.parentElement) {
        container = document.createElement('div');
        container.id = CONTAINER_ID;
        container.style.position = 'absolute';
        container.style.inset = '0';
        container.style.zIndex = '0';
        container.style.pointerEvents = 'none';
        oldCanvas.parentElement.insertBefore(container, oldCanvas);
        oldCanvas.remove();
      } else {
        console.warn('[anava-brainwave] Could not find #' + CONTAINER_ID + ' container.');
        return;
      }
    }

    var canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var dpr = 1;
    var currentTier = getViewportTier(window.innerWidth || container.clientWidth || 1200);
    var mouse = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    var zones = {
      headline: null,
      subheadline: null,
      safeBottomY: 420,
      mobileTopEdgeY: 0.24,
      mobileBottomEdgeY: 0.38
    };

    var TIER_SETTINGS = {
      desktop: { sizeBoost: 1.0, alphaBoost: 1.0, segScale: 1.0 },
      tablet:  { sizeBoost: 1.15, alphaBoost: 1.15, segScale: 1.0 },
      mobile:  { sizeBoost: 1.0, alphaBoost: 1.0, segScale: 0.75 }
    };

    var palette = USE_ANAVA_THEME
      ? {
          choirA: ['#1C4459', '#2E6B84', '#4A91AD', '#68B4CC', '#2E6B84', '#1C4459'],
          choirB: ['#334670', '#546A99', '#8A84B0', '#A695B3', '#546A99', '#334670'],
          choirC: ['#3A7578', '#5B989C', '#8ABBC2', '#B4C6D4', '#5B989C', '#3A7578'],
          fillA: 'rgba(54, 122, 148, 0.085)',
          fillACore: 'rgba(104, 180, 204, 0.065)',
          fillB: 'rgba(138, 132, 176, 0.075)',
          fillC: 'rgba(108, 166, 172, 0.055)',
          sheenColor: '#7CCCE0'
        }
      : {
          choirA: ['#0B3D91', '#1D74F5', '#5AC2FF', '#1D74F5', '#0B3D91'],
          choirB: ['#144BA8', '#3B96FF', '#8CE0FF', '#3B96FF', '#144BA8'],
          choirC: ['#1E64C8', '#63B3FF', '#B3EAFF', '#63B3FF', '#1E64C8'],
          fillA: 'rgba(29, 116, 245, 0.10)',
          fillACore: 'rgba(90, 194, 255, 0.08)',
          fillB: 'rgba(59, 150, 255, 0.08)',
          fillC: 'rgba(99, 179, 255, 0.06)',
          sheenColor: '#99E6FF'
        };

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isVisible = true;

    function getTextBounds(el) {
      if (!el) return null;
      var left = Infinity;
      var top = Infinity;
      var right = -Infinity;
      var bottom = -Infinity;
      var found = false;

      if (document.createRange && document.createTreeWalker) {
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
        var node;
        var range = document.createRange();
        while ((node = walker.nextNode())) {
          if (!node.nodeValue || !node.nodeValue.trim()) continue;
          range.selectNodeContents(node);
          var rects = range.getClientRects();
          for (var r = 0; r < rects.length; r++) {
            var rect = rects[r];
            if (rect.width <= 0 || rect.height <= 0) continue;
            left = Math.min(left, rect.left);
            top = Math.min(top, rect.top);
            right = Math.max(right, rect.right);
            bottom = Math.max(bottom, rect.bottom);
            found = true;
          }
        }
      }

      return found ? { left: left, top: top, right: right, bottom: bottom } : el.getBoundingClientRect();
    }

    function measureZone(el, containerBounds, padX, padY) {
      if (!el) return null;
      var b = getTextBounds(el);
      var w = b.right - b.left;
      var h = b.bottom - b.top;
      if (w <= 0 || h <= 0) return null;
      return {
        cx: (b.left + b.right) * 0.5 - containerBounds.left,
        cy: (b.top + b.bottom) * 0.5 - containerBounds.top,
        rx: w * 0.5 + padX,
        ry: h * 0.5 + padY
      };
    }

    function updateSpatialZones() {
      var containerBounds = container.getBoundingClientRect();
      if (!containerBounds.width || !containerBounds.height) return;

      var headlineEl = container.parentElement.querySelector('.hero__headline');
      var subEl = container.parentElement.querySelector('.hero__subheadline');

      zones.headline = measureZone(headlineEl, containerBounds, 24, 18);
      zones.subheadline = measureZone(subEl, containerBounds, 28, 18);

      if (headlineEl) {
        var hRect = headlineEl.getBoundingClientRect();
        zones.mobileTopEdgeY = Math.max(0.08, (hRect.bottom - containerBounds.top) / containerBounds.height);
      }
      if (subEl) {
        var sRect = subEl.getBoundingClientRect();
        zones.mobileBottomEdgeY = Math.max(zones.mobileTopEdgeY + 0.04, Math.min(0.85, (sRect.top - containerBounds.top) / containerBounds.height));
      }

      var actionsEl = container.parentElement.querySelector('.hero__actions');
      zones.safeBottomY = height * 0.72;
      if (actionsEl) {
        var actionsBounds = actionsEl.getBoundingClientRect();
        zones.safeBottomY = Math.max(height * 0.28, actionsBounds.top - containerBounds.top - 14);
      }
    }

    function resize() {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 550;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      currentTier = getViewportTier(window.innerWidth || width);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateSpatialZones();
    }

    function buildHorizontalGradient(colors, elapsed, withSheen) {
      var grad = ctx.createLinearGradient(0, 0, width, 0);
      if (withSheen) {
        var pulsePos = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(elapsed * 0.45));
        grad.addColorStop(0, colors[0]);
        grad.addColorStop(Math.max(0.05, pulsePos - 0.18), colors[1]);
        grad.addColorStop(pulsePos, palette.sheenColor);
        grad.addColorStop(Math.min(0.95, pulsePos + 0.18), colors[2]);
        grad.addColorStop(1, colors[colors.length - 1]);
        return grad;
      }
      var last = colors.length - 1;
      for (var i = 0; i < colors.length; i++) {
        grad.addColorStop(last > 0 ? i / last : 0, colors[i]);
      }
      return grad;
    }

    function eraseEllipticalZone(zone, strength) {
      if (!zone) return;
      var radius = Math.max(zone.rx, zone.ry);
      if (radius <= 0) return;

      ctx.save();
      ctx.translate(zone.cx, zone.cy);
      ctx.scale(zone.rx / radius, zone.ry / radius);

      var grad = ctx.createRadialGradient(0, 0, radius * 0.78, 0, 0, radius * 1.24);
      grad.addColorStop(0, 'rgba(0, 0, 0, ' + strength + ')');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, ' + (strength * 0.55).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function applySpatialMasks() {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';

      var edgeGrad = ctx.createLinearGradient(0, 0, width, 0);
      edgeGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      edgeGrad.addColorStop(0.09, 'rgba(0, 0, 0, 0)');
      edgeGrad.addColorStop(0.91, 'rgba(0, 0, 0, 0)');
      edgeGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, width, height);

      if (currentTier === 'mobile') {
        // Keep full wave unclipped between headline and supporting paragraph
      } else {
        eraseEllipticalZone(zones.headline, 0.88);
        eraseEllipticalZone(zones.subheadline, 0.90);

        var guardTop = Math.max(0, zones.safeBottomY - 26);
        var bottomGrad = ctx.createLinearGradient(0, guardTop, 0, zones.safeBottomY + 12);
        bottomGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        bottomGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, guardTop, width, height - guardTop);
      }

      ctx.restore();
    }

    function traceSmoothCurve(pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var j = 1; j < pts.length - 1; j++) {
        var xc = (pts[j].x + pts[j + 1].x) * 0.5;
        var yc = (pts[j].y + pts[j + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[j].x, pts[j].y, xc, yc);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    }

    function fillSilkRibbon(topPts, botPts, fillStyle) {
      ctx.save();
      ctx.fillStyle = fillStyle;
      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (var a = 1; a < topPts.length - 1; a++) {
        var xca = (topPts[a].x + topPts[a + 1].x) * 0.5;
        var yca = (topPts[a].y + topPts[a + 1].y) * 0.5;
        ctx.quadraticCurveTo(topPts[a].x, topPts[a].y, xca, yca);
      }
      ctx.lineTo(topPts[topPts.length - 1].x, topPts[topPts.length - 1].y);
      for (var b = botPts.length - 1; b > 0; b--) {
        var xcb = (botPts[b].x + botPts[b - 1].x) * 0.5;
        var ycb = (botPts[b].y + botPts[b - 1].y) * 0.5;
        ctx.quadraticCurveTo(botPts[b].x, botPts[b].y, xcb, ycb);
      }
      ctx.lineTo(botPts[0].x, botPts[0].y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function evalChoirA(u, p, t, centerY, ampBase) {
      var env = Math.pow(Math.sin(Math.PI * u), 1.15);
      var phaseShift = (p - 0.5) * 1.55;
      var spread = (p - 0.5) * 24 * (0.28 + 0.72 * env);

      var w1 = Math.sin(u * Math.PI * 2.35 - t * 0.62 + phaseShift) * 0.54;
      var w2 = Math.sin(u * Math.PI * 4.10 + t * 0.44 - phaseShift * 0.75) * 0.28;
      var w3 = Math.cos(u * Math.PI * 1.45 + t * 0.30 + p * 2.0) * 0.24;

      return centerY + spread + (w1 + w2 + w3) * ampBase * env;
    }

    function evalChoirB(u, q, t, centerY, ampBase) {
      var env = Math.pow(Math.sin(Math.PI * u), 1.2);
      var phaseShift = (q - 0.5) * 1.75;
      var spread = (q - 0.5) * 20 * (0.25 + 0.75 * env);

      var w1 = Math.sin(u * Math.PI * 2.75 + t * 0.52 + phaseShift + 1.2) * 0.48;
      var w2 = Math.cos(u * Math.PI * 4.65 - t * 0.38 + phaseShift * 0.65) * 0.26;
      var w3 = Math.sin(u * Math.PI * 1.70 - t * 0.26 + q * 2.4) * 0.22;

      return centerY - 6 + spread + (w1 + w2 + w3) * ampBase * 0.88 * env;
    }

    function evalChoirC(u, r, t, centerY, ampBase) {
      var env = Math.pow(Math.sin(Math.PI * u), 1.25);
      var phaseShift = (r - 0.5) * 1.95;
      var spread = (r - 0.5) * 18 * (0.22 + 0.78 * env);

      var w1 = Math.cos(u * Math.PI * 1.95 - t * 0.46 + phaseShift + 2.1) * 0.46;
      var w2 = Math.sin(u * Math.PI * 3.45 + t * 0.58 - phaseShift * 0.7) * 0.28;
      var w3 = Math.cos(u * Math.PI * 5.20 - t * 0.34 + r * 2.2) * 0.16;

      return centerY + 8 + spread + (w1 + w2 + w3) * ampBase * 0.82 * env;
    }

    function renderFrame(elapsed) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      mouse.smoothX += (mouse.x - mouse.smoothX) * 0.04;
      mouse.smoothY += (mouse.y - mouse.smoothY) * 0.04;

      var tierCfg = TIER_SETTINGS[currentTier] || TIER_SETTINGS.desktop;
      var sizeBoost = tierCfg.sizeBoost;
      var alphaBoost = tierCfg.alphaBoost;

      var safeHeight = Math.max(220, zones.safeBottomY);
      var centerY;
      var ampBase;

      if (currentTier === 'mobile') {
        var gapPx = Math.max(40, (zones.mobileBottomEdgeY - zones.mobileTopEdgeY) * height);
        centerY = ((zones.mobileTopEdgeY + zones.mobileBottomEdgeY) * 0.5) * height + mouse.smoothY * 2.5;
        ampBase = Math.min(Math.max(gapPx * 0.36, 20), 34);
      } else if (currentTier === 'tablet') {
        centerY = Math.min(height * 0.44, safeHeight - 78) + mouse.smoothY * 7;
        ampBase = Math.min(Math.max(height * 0.115, 42), Math.min(86, (safeHeight - 36) * 0.46));
      } else {
        // Desktop (1200px+) — untouched
        centerY = Math.min(height * 0.42, safeHeight - 74) + mouse.smoothY * 7;
        ampBase = Math.min(Math.max(height * 0.105, 34), Math.min(70, (safeHeight - 36) * 0.44));
      }

      var baseSegments = Math.max(100, Math.min(180, Math.round(width / 8)));
      var segments = Math.max(56, Math.round(baseSegments * tierCfg.segScale));
      var t = elapsed + mouse.smoothX * 0.4;

      var countA = 14;
      var countB = 10;
      var countC = 8;
      var pathsA = [];
      var pathsB = [];
      var pathsC = [];

      for (var ka = 0; ka < countA; ka++) {
        var pa = ka / (countA - 1);
        var ptsA = [];
        for (var i = 0; i <= segments; i++) {
          var u = i / segments;
          ptsA.push({ x: u * width, y: evalChoirA(u, pa, t, centerY, ampBase) });
        }
        pathsA.push(ptsA);
      }

      for (var kb = 0; kb < countB; kb++) {
        var qb = kb / (countB - 1);
        var ptsB = [];
        for (var j = 0; j <= segments; j++) {
          var ub = j / segments;
          ptsB.push({ x: ub * width, y: evalChoirB(ub, qb, t, centerY, ampBase) });
        }
        pathsB.push(ptsB);
      }

      for (var kc = 0; kc < countC; kc++) {
        var rc = kc / (countC - 1);
        var ptsC = [];
        for (var m = 0; m <= segments; m++) {
          var uc = m / segments;
          ptsC.push({ x: uc * width, y: evalChoirC(uc, rc, t, centerY, ampBase) });
        }
        pathsC.push(ptsC);
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1.0, alphaBoost);
      fillSilkRibbon(pathsC[0], pathsC[countC - 1], palette.fillC);
      fillSilkRibbon(pathsB[0], pathsB[countB - 1], palette.fillB);
      fillSilkRibbon(pathsA[0], pathsA[countA - 1], palette.fillA);
      fillSilkRibbon(pathsA[4], pathsA[9], palette.fillACore);
      ctx.restore();

      var gradC = buildHorizontalGradient(palette.choirC, elapsed, false);
      var gradB = buildHorizontalGradient(palette.choirB, elapsed, false);
      var gradA = buildHorizontalGradient(palette.choirA, elapsed, false);
      var sheenGrad = buildHorizontalGradient(palette.choirA, elapsed, true);

      for (var sc = 0; sc < countC; sc++) {
        var rcNorm = sc / (countC - 1);
        var focusC = 1.0 - Math.abs(rcNorm - 0.5) * 2.0;
        var isHeroC = sc === 3;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = gradC;
        ctx.lineWidth = (isHeroC ? 1.35 : 0.65 + focusC * 0.48) * sizeBoost;
        ctx.globalAlpha = Math.min(0.95, (isHeroC ? 0.46 : 0.14 + focusC * 0.22) * alphaBoost);
        traceSmoothCurve(pathsC[sc]);
        ctx.stroke();
        ctx.restore();
      }

      for (var sb = 0; sb < countB; sb++) {
        var qbNorm = sb / (countB - 1);
        var focusB = 1.0 - Math.abs(qbNorm - 0.5) * 2.0;
        var isHeroB = sb === 4;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = gradB;
        ctx.lineWidth = (isHeroB ? 1.65 : 0.72 + focusB * 0.58) * sizeBoost;
        ctx.globalAlpha = Math.min(0.95, (isHeroB ? 0.58 : 0.16 + focusB * 0.28) * alphaBoost);
        traceSmoothCurve(pathsB[sb]);
        ctx.stroke();
        ctx.restore();
      }

      for (var sa = 0; sa < countA; sa++) {
        var paNorm = sa / (countA - 1);
        var focusA = 1.0 - Math.abs(paNorm - 0.5) * 2.0;
        var isHeroA = sa === 6 || sa === 7;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = isHeroA ? sheenGrad : gradA;

        if (isHeroA) {
          ctx.globalAlpha = Math.min(0.95, 0.18 * alphaBoost);
          ctx.lineWidth = 4.2 * sizeBoost;
          traceSmoothCurve(pathsA[sa]);
          ctx.stroke();
        }

        ctx.globalAlpha = Math.min(0.95, (sa === 6 ? 0.78 : sa === 7 ? 0.64 : 0.18 + focusA * 0.36) * alphaBoost);
        ctx.lineWidth = (sa === 6 ? 1.95 : sa === 7 ? 1.55 : 0.75 + focusA * 0.75) * sizeBoost;
        if (!isHeroA) traceSmoothCurve(pathsA[sa]);
        ctx.stroke();
        ctx.restore();
      }

      applySpatialMasks();
    }

    if (!prefersReducedMotion) {
      window.addEventListener('mousemove', function (e) {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
      });
    }

    resize();
    window.setTimeout(updateSpatialZones, 750);

    window.addEventListener('resize', function () {
      resize();
      if (prefersReducedMotion) {
        renderFrame(2.4);
      }
    });

    if (prefersReducedMotion) {
      renderFrame(2.4);
      return;
    }

    var lastTime = performance.now();
    var elapsed = 0;
    var rafId = null;

    function animate(now) {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(animate);
      var dt = Math.min((now - lastTime) * 0.001, 0.1);
      lastTime = now;
      elapsed += dt;
      renderFrame(elapsed);
    }

    function startLoop() {
      if (rafId === null && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        startLoop();
      }
    });

    if (typeof window.IntersectionObserver === 'function') {
      var observer = new IntersectionObserver(
        function (entries) {
          isVisible = entries[0] ? entries[0].isIntersecting : true;
          if (isVisible) {
            startLoop();
          }
        },
        { threshold: 0.01 }
      );
      observer.observe(container);
    }

    startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWave);
  } else {
    initWave();
  }
})();
