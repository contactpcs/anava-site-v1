;(function () {
  'use strict';

  var CONTAINER_ID = 'brainwave-bg';
  var USE_ANAVA_THEME = true;
  var THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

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

    container.style.filter = USE_ANAVA_THEME ? 'blur(0.6px)' : 'blur(1.5px)';

    var width = container.clientWidth || window.innerWidth;
    var height = container.clientHeight || 550;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 500);
    camera.position.set(0, 6, 50);
    camera.lookAt(0, -4, 0);

    var renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: USE_ANAVA_THEME
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    if (USE_ANAVA_THEME) {
      renderer.setClearColor(0x000000, 0);
    } else {
      renderer.setClearColor(0x081627, 1);
    }

    container.appendChild(renderer.domElement);

    var vertexShader = [
      'uniform float uTime;',
      'uniform float uSpeed;',
      'uniform float uAmp;',
      'uniform float uFreq;',
      'uniform float uPhase;',
      'uniform vec4 uTextRect;',
      'varying float vGlow;',
      'varying float vDepth;',
      'varying float vTextFade;',
      'void main() {',
      '  vec3 pos = position;',
      '  float wave1 = sin(pos.x * uFreq + uTime * uSpeed + uPhase) * uAmp;',
      '  float wave2 = sin(pos.x * uFreq * 0.6 + pos.z * 0.04 + uTime * uSpeed * 0.7 + uPhase * 1.3) * uAmp * 0.6;',
      '  float wave3 = cos(pos.x * uFreq * 1.4 + uTime * uSpeed * 0.5) * uAmp * 0.3;',
      '  float elevation = (wave1 + wave2 + wave3);',
      '  pos.y += elevation * 2.0;',
      '  vGlow = smoothstep(-uAmp * 0.3, uAmp * 1.5, elevation);',
      '  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);',
      '  vDepth = -mvPos.z;',
      '  vec4 clipPos = projectionMatrix * mvPos;',
      '  vec2 screenUv = clipPos.xy / clipPos.w * 0.5 + 0.5;',
      '  screenUv.y = 1.0 - screenUv.y;',
      '  vec2 outsideText = max(max(uTextRect.xy - screenUv, vec2(0.0)), screenUv - uTextRect.zw);',
      '  float textDistance = length(outsideText);',
      '  vTextFade = mix(0.08, 1.0, smoothstep(0.0, 0.06, textDistance));',
      '  float baseSize = 1.8 + vGlow * 1.2;',
      '  gl_PointSize = baseSize * (100.0 / max(vDepth, 1.0));',
      '  gl_Position = clipPos;',
      '}'
    ].join('\n');

    var fragmentShader = USE_ANAVA_THEME
      ? [
          'varying float vGlow;',
          'varying float vDepth;',
          'varying float vTextFade;',
          'void main() {',
          '  float d = length(gl_PointCoord - 0.5);',
          '  if (d > 0.5) discard;',
          '  float core = smoothstep(0.5, 0.0, d);',
          '  float bloom = smoothstep(0.5, 0.1, d);',
          '  float fog = smoothstep(160.0, 20.0, vDepth);',
          '  vec3 valleyColor = vec3(0.122, 0.231, 0.204);',
          '  vec3 peakColor   = vec3(0.478, 0.608, 0.541);',
          '  vec3 brightColor = vec3(0.773, 0.420, 0.310);',
          '  vec3 color = mix(valleyColor, peakColor, vGlow);',
          '  color = mix(color, brightColor, smoothstep(0.72, 1.0, vGlow) * bloom * 0.48);',
          '  float alpha = (core * 0.7 + bloom * 0.3) * fog * (0.28 + vGlow * 0.48) * vTextFade;',
          '  gl_FragColor = vec4(color, alpha);',
          '}'
        ].join('\n')
      : [
          'varying float vGlow;',
          'varying float vDepth;',
          'varying float vTextFade;',
          'void main() {',
          '  float d = length(gl_PointCoord - 0.5);',
          '  if (d > 0.5) discard;',
          '  float core = smoothstep(0.5, 0.0, d);',
          '  float bloom = smoothstep(0.5, 0.1, d);',
          '  float fog = smoothstep(160.0, 20.0, vDepth);',
          '  vec3 valleyColor = vec3(0.01, 0.10, 0.38);',
          '  vec3 peakColor   = vec3(0.05, 0.45, 0.98);',
          '  vec3 brightColor = vec3(0.35, 0.75, 1.0);',
          '  vec3 color = mix(valleyColor, peakColor, vGlow);',
          '  color = mix(color, brightColor, smoothstep(0.5, 1.0, vGlow) * bloom);',
          '  float alpha = (core * 0.7 + bloom * 0.3) * fog * (0.4 + vGlow * 0.6) * vTextFade;',
          '  gl_FragColor = vec4(color, alpha);',
          '}'
        ].join('\n');

    var layerConfigs = [
      { segW: 250, segD: 60, width: 160, depth: 35, speed: 0.35, amp: 2.0, freq: 0.055, yOffset: 0.0, phase: 0 },
      { segW: 200, segD: 50, width: 150, depth: 30, speed: 0.28, amp: 1.6, freq: 0.065, yOffset: -1.0, phase: 2 },
      { segW: 180, segD: 45, width: 140, depth: 25, speed: 0.42, amp: 1.3, freq: 0.075, yOffset: 0.8, phase: 4 }
    ];

    var layers = [];
    var blendingMode = USE_ANAVA_THEME ? THREE.NormalBlending : THREE.AdditiveBlending;

    for (var i = 0; i < layerConfigs.length; i++) {
      var cfg = layerConfigs[i];
      var geo = new THREE.PlaneGeometry(cfg.width, cfg.depth, cfg.segW, cfg.segD);
      geo.rotateX(-Math.PI * 0.5);

      var posArr = geo.attributes.position.array;
      for (var j = 1; j < posArr.length; j += 3) {
        posArr[j] += cfg.yOffset;
      }
      geo.attributes.position.needsUpdate = true;

      var mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: blendingMode,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: cfg.speed },
          uAmp: { value: cfg.amp },
          uFreq: { value: cfg.freq },
          uPhase: { value: cfg.phase },
          uTextRect: { value: new THREE.Vector4(2, 2, 2, 2) }
        },
        vertexShader: vertexShader,
        fragmentShader: fragmentShader
      });

      var points = new THREE.Points(geo, mat);
      scene.add(points);
      layers.push({ points: points, geo: geo, mat: mat });
    }

    var glowCanvas = document.createElement('canvas');
    glowCanvas.width = 512;
    glowCanvas.height = 512;
    var gCtx = glowCanvas.getContext('2d');
    var grad = gCtx.createRadialGradient(256, 256, 0, 256, 256, 256);

    if (USE_ANAVA_THEME) {
      grad.addColorStop(0, 'rgba(31, 59, 52, 0.16)');
      grad.addColorStop(0.25, 'rgba(122, 155, 138, 0.09)');
      grad.addColorStop(0.55, 'rgba(197, 107, 79, 0.025)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      grad.addColorStop(0, 'rgba(30, 120, 255, 0.45)');
      grad.addColorStop(0.2, 'rgba(15, 80, 220, 0.18)');
      grad.addColorStop(0.5, 'rgba(8, 40, 150, 0.05)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }

    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 512, 512);

    var glowTex = new THREE.CanvasTexture(glowCanvas);
    var sprite1 = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: blendingMode,
        depthWrite: false
      })
    );
    sprite1.scale.set(90, 90, 1);
    sprite1.position.set(20, 22, -15);
    scene.add(sprite1);

    var sprite2 = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: blendingMode,
        depthWrite: false,
        opacity: 0.35
      })
    );
    sprite2.scale.set(120, 30, 1);
    sprite2.position.set(0, 3, 10);
    scene.add(sprite2);

    var mouse = { x: 0, y: 0 };
    window.addEventListener('mousemove', function (e) {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    });

    function updateTextFade() {
      var textNodes = container.parentElement.querySelectorAll('.hero__headline, .hero__subheadline');
      if (!textNodes.length) return;

      var containerBounds = container.getBoundingClientRect();
      if (!containerBounds.width || !containerBounds.height) return;

      var left = Infinity;
      var top = Infinity;
      var right = -Infinity;
      var bottom = -Infinity;
      for (var i = 0; i < textNodes.length; i++) {
        var bounds = textNodes[i].getBoundingClientRect();
        left = Math.min(left, bounds.left);
        top = Math.min(top, bounds.top);
        right = Math.max(right, bounds.right);
        bottom = Math.max(bottom, bounds.bottom);
      }

      var paddingX = 28;
      var paddingY = 24;
      var safeRect = new THREE.Vector4(
        Math.max(0, (left - containerBounds.left - paddingX) / containerBounds.width),
        Math.max(0, (top - containerBounds.top - paddingY) / containerBounds.height),
        Math.min(1, (right - containerBounds.left + paddingX) / containerBounds.width),
        Math.min(1, (bottom - containerBounds.top + paddingY) / containerBounds.height)
      );
      for (var j = 0; j < layers.length; j++) {
        layers[j].mat.uniforms.uTextRect.value.copy(safeRect);
      }
    }

    updateTextFade();
    window.setTimeout(updateTextFade, 750);

    window.addEventListener('resize', function () {
      if (!container) return;
      var w = container.clientWidth || window.innerWidth;
      var h = container.clientHeight || 550;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateTextFade();
    });

    var clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      var elapsed = clock.getElapsedTime();

      for (var k = 0; k < layers.length; k++) {
        layers[k].mat.uniforms.uTime.value = elapsed;
      }

      sprite1.material.opacity = 0.85 + Math.sin(elapsed * 0.4) * 0.1;
      camera.position.x += (mouse.x * 3 - camera.position.x) * 0.012;
      camera.position.y += (6 + mouse.y * 2 - camera.position.y) * 0.012;
      camera.lookAt(0, -4, 0);

      renderer.render(scene, camera);
    }

    animate();
  }

  function boot() {
    if (typeof window.THREE !== 'undefined') {
      initWave();
      return;
    }
    var script = document.createElement('script');
    script.src = THREE_CDN;
    script.onload = initWave;
    script.onerror = function () {
      console.error('[anava-brainwave] Failed to load Three.js from CDN.');
    };
    document.head.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();