/**
 * Wah Yan College, Hong Kong — MMCSS 2026/27 Holiday Winning-Papers Web App
 * Interactive Three.js 3D Stage with Graceful 2D Canvas Fallback
 * Classic IIFE exposing window.WYHK_STAGE3D (zero ES modules, zero external URLs)
 */
(function (global) {
  'use strict';

  /* -------------------------------------------------------------------------
   * Strict Wah Yan College Palette (ONLY these 14 approved hex values)
   * ---------------------------------------------------------------------- */
  var HEX = {
    NAVY_DEEP: '#102442',
    NAVY: '#1B365D',
    NAVY_MID: '#2B4C7E',
    SLATE_700: '#334155',
    SLATE_600: '#475569',
    SLATE_500: '#64748B',
    SLATE_400: '#94A3B8',
    SLATE_300: '#CBD5E1',
    ICE: '#EFF6FF',
    WHITE: '#FFFFFF',
    CRIMSON: '#B91C1C',
    CRIMSON_DARK: '#991B1B',
    CRIMSON_BRIGHT: '#DC2626',
    CRIMSON_SOFT: '#FCA5A5'
  };

  var COL = {
    NAVY_DEEP: 0x102442,
    NAVY: 0x1B365D,
    NAVY_MID: 0x2B4C7E,
    SLATE_700: 0x334155,
    SLATE_600: 0x475569,
    SLATE_500: 0x64748B,
    SLATE_400: 0x94A3B8,
    SLATE_300: 0xCBD5E1,
    ICE: 0xEFF6FF,
    WHITE: 0xFFFFFF,
    CRIMSON: 0xB91C1C,
    CRIMSON_DARK: 0x991B1B,
    CRIMSON_BRIGHT: 0xDC2626,
    CRIMSON_SOFT: 0xFCA5A5
  };

  function rgba(hexNum, alpha) {
    var r = (hexNum >> 16) & 255;
    var g = (hexNum >> 8) & 255;
    var b = hexNum & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  /* -------------------------------------------------------------------------
   * Shared Domain Constants & Math Helpers
   * ---------------------------------------------------------------------- */
  var STATION_IDS = ['overview', 'warmup', 'pair1', 'pair2', 'pair3', 'judge', 'badge'];
  var STEP_LABELS = ['Analyze', 'Formulate', 'Solve', 'Interpret', 'Evaluate'];
  var RADAR_AXES = ['Space', 'Time', 'Budget', 'Noise', 'Care'];
  var RADAR_HOUSEHOLD = [0.76, 0.64, 0.80, 0.58, 0.72];
  var RADAR_PRESETS = [
    { name: 'Dog', values: [0.92, 0.90, 0.78, 0.84, 0.82], height: 0.72 },
    { name: 'Cat', values: [0.54, 0.48, 0.62, 0.34, 0.52], height: 0.56 },
    { name: 'Parrot', values: [0.42, 0.76, 0.56, 0.94, 0.86], height: 0.68 }
  ];

  // Deterministic 7x7 wildlife reserve threat terrain (3 high-threat hotspot clusters)
  var THREAT_GRID = [
    [0.14, 0.22, 0.31, 0.28, 0.19, 0.16, 0.12],
    [0.18, 0.36, 0.52, 0.44, 0.34, 0.58, 0.32],
    [0.24, 0.48, 0.38, 0.30, 0.66, 0.94, 0.56],
    [0.29, 0.68, 0.88, 0.46, 0.48, 0.72, 0.38],
    [0.22, 0.54, 0.64, 0.39, 0.28, 0.34, 0.20],
    [0.16, 0.30, 0.34, 0.58, 0.82, 0.52, 0.24],
    [0.12, 0.18, 0.24, 0.42, 0.56, 0.32, 0.14]
  ];

  // Coverage domes centered on the 3 peak hotspot cells (row, col, baseRadius)
  var THREAT_DOMES = [
    { row: 2, col: 5, radius: 0.82, primary: true },
    { row: 3, col: 2, radius: 0.78, primary: false },
    { row: 5, col: 4, radius: 0.70, primary: false }
  ];

  // 4 regional k-Means flight pods on the globe (latDeg, lonDeg)
  var GLOBE_PODS = [
    {
      name: 'East Asia',
      lat: 26, lon: 116,
      members: [[22, 114], [37, 127], [35, 139], [31, 121]]
    },
    {
      name: 'Europe',
      lat: 48, lon: 11,
      members: [[51, 0], [48, 2], [52, 13], [42, 12]]
    },
    {
      name: 'Americas',
      lat: 35, lon: -94,
      members: [[40, -74], [41, -87], [34, -118], [29, -95]]
    },
    {
      name: 'Oceania',
      lat: -34, lon: 158,
      members: [[-36, 174], [-33, 151], [-37, 144], [-41, 172]]
    }
  ];

  var GLOBE_LINKS = [
    [0, 1, 0.36, true],
    [1, 2, 0.38, true],
    [0, 3, 0.28, true],
    [2, 3, 0.48, false],
    [0, 2, 0.52, false],
    [1, 3, 0.46, false]
  ];

  var PILLAR_HEIGHTS = [1.14, 1.50, 1.76, 1.34];
  var PILLAR_NUMERALS = ['I', 'II', 'III', 'IV'];

  var CAMERA_PRESETS = {
    overview: { pos: [0.0, 1.62, 5.35], look: [0.0, 0.06, 0.0], miniScale: 0.90 },
    warmup:   { pos: [0.05, 1.52, 5.20], look: [0.02, 0.18, 0.0], miniScale: 0.90 },
    pair1:    { pos: [0.0, 2.48, 4.25], look: [0.0, 0.02, 0.0], miniScale: 0.90 },
    pair2:    { pos: [0.0, 0.86, 4.45], look: [0.0, 0.0, 0.0], miniScale: 0.88 },
    pair3:    { pos: [3.15, 2.95, 3.55], look: [0.0, 0.48, 0.0], miniScale: 0.90 },
    judge:    { pos: [0.95, 1.68, 5.15], look: [0.0, 0.88, 0.0], miniScale: 0.90 },
    badge:    { pos: [0.0, 0.48, 4.45], look: [0.0, 0.0, 0.0], miniScale: 0.88 }
  };

  function normalizeStation(id) {
    if (typeof id !== 'string') return 'overview';
    var key = id.trim().toLowerCase();
    if (key === 'quiz') return 'judge';
    for (var i = 0; i < STATION_IDS.length; i++) {
      if (STATION_IDS[i] === key) return key;
    }
    return 'overview';
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function damp(current, target, lambda, dt) {
    return current + (target - current) * (1 - Math.exp(-lambda * dt));
  }

  function easeOutCubic(t) {
    var inv = 1 - clamp(t, 0, 1);
    return 1 - inv * inv * inv;
  }

  function prefersReducedMotion() {
    try {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_e) {
      return false;
    }
  }

  function latLonToXYZ(latDeg, lonDeg, r) {
    var phi = (90 - latDeg) * (Math.PI / 180);
    var theta = (lonDeg + 180) * (Math.PI / 180);
    return [
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    ];
  }

  function threatBarHeight(baseVal, deltaPct) {
    var d = deltaPct / 100; // -0.20 .. +0.20
    var scale;
    if (baseVal >= 0.62) {
      scale = 1 + d * 1.65; // strong live shift on hotspots
    } else if (baseVal >= 0.36) {
      scale = 1 + d * 0.65;
    } else {
      scale = 1 - d * 0.25;
    }
    return clamp(baseVal * 1.48 * scale + 0.08, 0.08, 2.05);
  }

  function createNoopController(initialPaused) {
    var paused = !!initialPaused;
    return {
      setStation: function () {},
      setPaused: function (b) { paused = !!b; },
      isPaused: function () { return paused; },
      setRadarPreset: function () {},
      setSensitivity: function () {},
      resize: function () {},
      destroy: function () {}
    };
  }

  function getContainerSize(canvasEl, isMini) {
    var rect = canvasEl.getBoundingClientRect ? canvasEl.getBoundingClientRect() : null;
    var w = rect && rect.width > 10 ? rect.width : (canvasEl.clientWidth || (canvasEl.parentElement && canvasEl.parentElement.clientWidth) || (isMini ? 340 : 480));
    var h = rect && rect.height > 10 ? rect.height : (canvasEl.clientHeight || (canvasEl.parentElement && canvasEl.parentElement.clientHeight) || (isMini ? 185 : 340));
    return { width: Math.max(64, Math.round(w)), height: Math.max(64, Math.round(h)) };
  }

  function safeInvokeAction(onAction, payload) {
    if (typeof onAction !== 'function') return;
    try {
      onAction(payload);
    } catch (_err) {
      // Never allow external callback errors to break the animation loop
    }
  }

  function isLightBackground(canvasEl) {
    try {
      var el = canvasEl;
      while (el && el.nodeType === 1) {
        var bg = global.getComputedStyle(el).backgroundColor;
        if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') {
          var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (m) {
            var a = m[4] !== undefined ? parseFloat(m[4]) : 1;
            if (a > 0.35) {
              var lum = (0.299 * parseInt(m[1], 10) + 0.587 * parseInt(m[2], 10) + 0.114 * parseInt(m[3], 10)) / 255;
              return lum > 0.62;
            }
          }
        }
        el = el.parentElement;
      }
    } catch (_e) {
      // Default to dark-Navy container assumptions
    }
    return false;
  }

  /* -------------------------------------------------------------------------
   * 3D WebGL Backend (Three.js r150–r187 compatible)
   * ---------------------------------------------------------------------- */
  function createWebGLStage(THREE, canvasEl, opts) {
    var mode = opts && opts.mode === 'mini' ? 'mini' : 'hero';
    var isMini = mode === 'mini';
    var onAction = opts && typeof opts.onAction === 'function' ? opts.onAction : null;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        powerPreference: 'default',
        preserveDrawingBuffer: false
      });
    } catch (_err) {
      return null;
    }

    if (!renderer || !renderer.getContext()) {
      try { if (renderer) renderer.dispose(); } catch (_e) {}
      return null;
    }

    if (THREE.SRGBColorSpace && 'outputColorSpace' in renderer) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    if ('toneMapping' in renderer && typeof THREE.NoToneMapping !== 'undefined') {
      renderer.toneMapping = THREE.NoToneMapping;
    }
    renderer.setClearColor(COL.NAVY_DEEP, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1.5, 0.1, 80);

    // Balanced academic architectural lighting rig (high readability on dark Navy & light Slate)
    var hemi = new THREE.HemisphereLight(COL.ICE, COL.NAVY_DEEP, 1.35);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(COL.WHITE, 1.85);
    keyLight.position.set(5.2, 8.0, 6.2);
    scene.add(keyLight);

    var rimLight = new THREE.DirectionalLight(COL.SLATE_300, 1.15);
    rimLight.position.set(-6.0, 3.2, -4.5);
    scene.add(rimLight);

    var warmUnderRim = new THREE.DirectionalLight(COL.CRIMSON_SOFT, 0.28);
    warmUnderRim.position.set(2.5, -4.5, -5.0);
    scene.add(warmUnderRim);

    var ambient = new THREE.AmbientLight(COL.ICE, 0.24);
    scene.add(ambient);

    // Shared helpers
    function addEdges(mesh, colorHex, opacity, threshold) {
      var eg = new THREE.EdgesGeometry(mesh.geometry, threshold || 18);
      var em = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: opacity < 1,
        opacity: opacity
      });
      var lines = new THREE.LineSegments(eg, em);
      lines.raycast = function () {};
      mesh.add(lines);
      return lines;
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function createPillSprite(text, options) {
      var o = options || {};
      var active = !!o.active;
      var compact = !!o.compact;
      var doc = global.document;
      if (!doc) return null;

      var c = doc.createElement('canvas');
      var ctx = c.getContext('2d');
      if (!ctx) return null;

      var fontSize = compact ? 24 : 26;
      var padX = compact ? 18 : 22;
      var padY = compact ? 10 : 12;
      ctx.font = '600 ' + fontSize + 'px "Segoe UI", system-ui, -apple-system, sans-serif';
      var tw = ctx.measureText(text).width;
      var cw = Math.ceil(tw + padX * 2 + 8);
      var ch = Math.ceil(fontSize + padY * 2 + 6);
      c.width = cw;
      c.height = ch;

      function paint(isActive) {
        ctx.clearRect(0, 0, cw, ch);
        drawRoundRect(ctx, 3, 3, cw - 6, ch - 6, (ch - 6) / 2);
        ctx.fillStyle = isActive ? rgba(COL.CRIMSON_DARK, 0.94) : rgba(COL.NAVY_DEEP, 0.90);
        ctx.fill();
        ctx.lineWidth = isActive ? 2.5 : 1.8;
        ctx.strokeStyle = isActive ? rgba(COL.CRIMSON_SOFT, 0.96) : rgba(COL.SLATE_300, 0.78);
        ctx.stroke();

        ctx.font = '600 ' + fontSize + 'px "Segoe UI", system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isActive ? HEX.WHITE : HEX.ICE;
        ctx.fillText(text, cw / 2, ch / 2 + 1);
      }

      paint(active);
      var tex = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace && 'colorSpace' in tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;

      var mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: false,
        depthWrite: false
      });
      var sprite = new THREE.Sprite(mat);
      var worldH = o.worldH || (compact ? 0.28 : 0.34);
      sprite.scale.set(worldH * (cw / ch), worldH, 1);
      sprite.renderOrder = 10;
      sprite.userData.setPillActive = function (nextActive) {
        paint(!!nextActive);
        tex.needsUpdate = true;
      };
      return sprite;
    }

    function createCircleLine(radius, segments, colorHex, opacity, plane) {
      var pts = [];
      for (var i = 0; i < segments; i++) {
        var a = (i / segments) * Math.PI * 2;
        var ca = Math.cos(a) * radius;
        var sa = Math.sin(a) * radius;
        if (plane === 'xy') pts.push(new THREE.Vector3(ca, sa, 0));
        else if (plane === 'yz') pts.push(new THREE.Vector3(0, ca, sa));
        else pts.push(new THREE.Vector3(ca, 0, sa));
      }
      var geo = new THREE.BufferGeometry().setFromPoints(pts);
      var mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: opacity < 1, opacity: opacity });
      return new THREE.LineLoop(geo, mat);
    }

    // Dynamic 5-sided extruded radar prism builder (zero per-frame allocations)
    function createRadarPrism(colorHex, edgeColorHex, opacity, yBot, yTop, emissiveHex) {
      var g = new THREE.Group();

      // 5 sides (2 tris = 6 verts each -> 30) + top fan (5 tris -> 15) + bot fan (5 tris -> 15) = 60 verts
      var positions = new Float32Array(60 * 3);
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      var matOpts = {
        color: colorHex,
        transparent: true,
        opacity: opacity,
        roughness: 0.30,
        metalness: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
        flatShading: true
      };
      if (emissiveHex) {
        matOpts.emissive = emissiveHex;
        matOpts.emissiveIntensity = 0.28;
      }
      var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matOpts));
      g.add(mesh);

      // 15 edges (5 top + 5 bottom + 5 vertical) -> 30 line vertices
      var edgePos = new Float32Array(30 * 3);
      var edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePos, 3));
      var edgeMat = new THREE.LineBasicMaterial({
        color: edgeColorHex,
        transparent: true,
        opacity: 0.92
      });
      var edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
      g.add(edgeLines);

      // 5 vertex marker beads along top rim
      var beads = [];
      var beadGeo = new THREE.SphereGeometry(0.055, 10, 10);
      var beadMat = new THREE.MeshStandardMaterial({
        color: edgeColorHex,
        emissive: emissiveHex || COL.NAVY_MID,
        emissiveIntensity: emissiveHex ? 0.45 : 0.25,
        roughness: 0.25,
        metalness: 0.2
      });
      for (var b = 0; b < 5; b++) {
        var bm = new THREE.Mesh(beadGeo, beadMat);
        g.add(bm);
        beads.push(bm);
      }

      function update(radii, botY, topY) {
        var yb = botY !== undefined ? botY : yBot;
        var yt = topY !== undefined ? topY : yTop;
        var vx = [0, 0, 0, 0, 0];
        var vz = [0, 0, 0, 0, 0];
        for (var i = 0; i < 5; i++) {
          var a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          vx[i] = Math.cos(a) * radii[i];
          vz[i] = Math.sin(a) * radii[i];
          beads[i].position.set(vx[i], yt, vz[i]);
        }

        var p = positions;
        var o = 0;
        function put(x, y, z) { p[o++] = x; p[o++] = y; p[o++] = z; }

        for (var k = 0; k < 5; k++) {
          var n = (k + 1) % 5;
          // Side quad (2 tris)
          put(vx[k], yb, vz[k]); put(vx[n], yb, vz[n]); put(vx[n], yt, vz[n]);
          put(vx[k], yb, vz[k]); put(vx[n], yt, vz[n]); put(vx[k], yt, vz[k]);
          // Top fan
          put(0, yt, 0); put(vx[n], yt, vz[n]); put(vx[k], yt, vz[k]);
          // Bottom fan
          put(0, yb, 0); put(vx[k], yb, vz[k]); put(vx[n], yb, vz[n]);
        }
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();

        var ep = edgePos;
        var eo = 0;
        function eput(x, y, z) { ep[eo++] = x; ep[eo++] = y; ep[eo++] = z; }
        for (var j = 0; j < 5; j++) {
          var m = (j + 1) % 5;
          // Top
          eput(vx[j], yt, vz[j]); eput(vx[m], yt, vz[m]);
          // Bottom
          eput(vx[j], yb, vz[j]); eput(vx[m], yb, vz[m]);
          // Vertical
          eput(vx[j], yb, vz[j]); eput(vx[j], yt, vz[j]);
        }
        edgeGeo.attributes.position.needsUpdate = true;
      }

      return { group: g, update: update, mesh: mesh };
    }

    // Root wrapper that receives smooth user drag-to-orbit rotation
    var orbitRoot = new THREE.Group();
    scene.add(orbitRoot);

    var stations = {};
    var weights = {};

    function registerStation(id) {
      var g = new THREE.Group();
      g.visible = false;
      orbitRoot.add(g);
      stations[id] = g;
      weights[id] = 0;
      return g;
    }

    /* =====================================================================
     * STATION 1: 'overview' — 5-Step Iterative Modelling Ring
     * =================================================================== */
    var overviewGroup = registerStation('overview');
    var overviewTilt = new THREE.Group();
    overviewTilt.rotation.x = 0.24;
    overviewGroup.add(overviewTilt);

    var overviewRingR = 1.62;
    var mainTorus = new THREE.Mesh(
      new THREE.TorusGeometry(overviewRingR, 0.082, 18, 72),
      new THREE.MeshStandardMaterial({
        color: COL.NAVY_MID,
        roughness: 0.34,
        metalness: 0.30
      })
    );
    mainTorus.rotation.x = Math.PI / 2;
    overviewTilt.add(mainTorus);

    // Subtle concentric drafting wireframe rings
    var outerWireRing = createCircleLine(1.98, 72, COL.SLATE_300, 0.34, 'xz');
    overviewTilt.add(outerWireRing);
    var innerWireRing = createCircleLine(1.24, 60, COL.SLATE_400, 0.28, 'xz');
    overviewTilt.add(innerWireRing);
    var tiltedHaloRing = createCircleLine(2.14, 72, COL.SLATE_400, 0.16, 'xz');
    tiltedHaloRing.rotation.z = 0.14;
    overviewTilt.add(tiltedHaloRing);

    // Radial compass ticks around outer wire ring
    var tickPts = [];
    for (var tk = 0; tk < 25; tk++) {
      var ta = (tk / 25) * Math.PI * 2;
      var len = tk % 5 === 0 ? 0.12 : 0.055;
      tickPts.push(new THREE.Vector3(Math.cos(ta) * 1.98, 0, Math.sin(ta) * 1.98));
      tickPts.push(new THREE.Vector3(Math.cos(ta) * (1.98 + len), 0, Math.sin(ta) * (1.98 + len)));
    }
    overviewTilt.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(tickPts),
      new THREE.LineBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.40 })
    ));

    // Inner chord pentagon connecting the 5 steps
    var chordPts = [];
    for (var cp = 0; cp < 5; cp++) {
      var ca = (cp / 5) * Math.PI * 2 - Math.PI / 2;
      chordPts.push(new THREE.Vector3(Math.cos(ca) * overviewRingR, 0, Math.sin(ca) * overviewRingR));
    }
    overviewTilt.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(chordPts),
      new THREE.LineBasicMaterial({ color: COL.ICE, transparent: true, opacity: 0.22 })
    ));

    // Subtle iterative feedback arc (Evaluate -> Formulate)
    var fbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos((4 / 5) * Math.PI * 2 - Math.PI / 2) * 1.24, 0.04, Math.sin((4 / 5) * Math.PI * 2 - Math.PI / 2) * 1.24),
      new THREE.Vector3(0, 0.34, -0.35),
      new THREE.Vector3(Math.cos((1 / 5) * Math.PI * 2 - Math.PI / 2) * 1.24, 0.04, Math.sin((1 / 5) * Math.PI * 2 - Math.PI / 2) * 1.24)
    ]);
    overviewTilt.add(new THREE.Mesh(
      new THREE.TubeGeometry(fbCurve, 28, 0.015, 8, false),
      new THREE.MeshStandardMaterial({
        color: COL.CRIMSON_SOFT,
        transparent: true,
        opacity: 0.55,
        roughness: 0.4
      })
    ));

    // Central architectural spindle + 5 micro sensitivity bars
    var hubBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.54, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: COL.NAVY, roughness: 0.42, metalness: 0.28, flatShading: true })
    );
    addEdges(hubBase, COL.SLATE_300, 0.65, 15);
    overviewTilt.add(hubBase);

    var hubCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.20, 0),
      new THREE.MeshStandardMaterial({ color: COL.NAVY_MID, roughness: 0.25, metalness: 0.38, flatShading: true })
    );
    hubCore.position.y = 0.28;
    addEdges(hubCore, COL.ICE, 0.78, 12);
    overviewTilt.add(hubCore);

    var overviewSensBars = [];
    var sbGeo = new THREE.BoxGeometry(0.085, 1, 0.085);
    sbGeo.translate(0, 0.5, 0);
    var sbBaseHeights = [0.22, 0.30, 0.38, 0.28, 0.34];
    for (var sb = 0; sb < 5; sb++) {
      var sba = (sb / 5) * Math.PI * 2 - Math.PI / 2;
      var sbm = new THREE.Mesh(
        sbGeo,
        new THREE.MeshStandardMaterial({
          color: sb === 2 ? COL.CRIMSON : COL.SLATE_400,
          roughness: 0.38,
          metalness: 0.22
        })
      );
      sbm.position.set(Math.cos(sba) * 0.31, 0.06, Math.sin(sba) * 0.31);
      sbm.scale.y = sbBaseHeights[sb];
      addEdges(sbm, sb === 2 ? COL.CRIMSON_SOFT : COL.ICE, 0.55, 18);
      overviewTilt.add(sbm);
      overviewSensBars.push(sbm);
    }

    // 5 Clickable Step Nodes
    var overviewNodes = [];
    var overviewHitMeshes = [];
    var selectedStepIdx = 0;
    var hoveredStepIdx = -1;

    for (var si = 0; si < 5; si++) {
      var angle = (si / 5) * Math.PI * 2 - Math.PI / 2;
      var nx = Math.cos(angle) * overviewRingR;
      var nz = Math.sin(angle) * overviewRingR;

      var nGrp = new THREE.Group();
      nGrp.position.set(nx, 0, nz);

      var pedMat = new THREE.MeshStandardMaterial({
        color: COL.NAVY,
        roughness: 0.34,
        metalness: 0.30,
        flatShading: true
      });
      var ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.18, 6), pedMat);
      addEdges(ped, COL.ICE, 0.80, 15);
      nGrp.add(ped);

      var capMat = new THREE.MeshStandardMaterial({
        color: si === 0 ? COL.CRIMSON_BRIGHT : COL.ICE,
        emissive: si === 0 ? COL.CRIMSON_DARK : COL.NAVY_MID,
        emissiveIntensity: si === 0 ? 0.55 : 0.15,
        roughness: 0.26,
        metalness: 0.20
      });
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 6), capMat);
      cap.position.y = 0.11;
      nGrp.add(cap);

      var haloMat = new THREE.MeshBasicMaterial({
        color: si === 0 ? COL.CRIMSON_SOFT : COL.SLATE_300,
        transparent: true,
        opacity: si === 0 ? 0.92 : 0.45
      });
      var halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.013, 8, 32), haloMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.01;
      nGrp.add(halo);

      // Forgiving invisible hit sphere for raycaster clicking
      var hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.44, 10, 10),
        new THREE.MeshBasicMaterial({ color: COL.WHITE, transparent: true, opacity: 0, depthWrite: false })
      );
      hitMesh.userData = { actionType: 'step', index: si, label: STEP_LABELS[si] };
      nGrp.add(hitMesh);
      overviewHitMeshes.push(hitMesh);

      var labelText = isMini ? String(si + 1) : STEP_LABELS[si];
      var pill = createPillSprite(labelText, {
        active: si === 0,
        compact: isMini,
        worldH: isMini ? 0.28 : 0.34
      });
      if (pill) {
        pill.position.set(0, isMini ? 0.40 : 0.48, 0);
        nGrp.add(pill);
      }

      overviewTilt.add(nGrp);
      overviewNodes.push({
        group: nGrp,
        capMat: capMat,
        halo: halo,
        haloMat: haloMat,
        pill: pill,
        angle: angle,
        pulse: si === 0 ? 1 : 0
      });
    }

    function refreshOverviewNodeStyles() {
      for (var i = 0; i < overviewNodes.length; i++) {
        var nd = overviewNodes[i];
        var isSel = i === selectedStepIdx;
        var isHov = i === hoveredStepIdx;
        nd.capMat.color.setHex(isSel ? COL.CRIMSON_BRIGHT : (isHov ? COL.CRIMSON_SOFT : COL.ICE));
        nd.capMat.emissive.setHex(isSel ? COL.CRIMSON_DARK : (isHov ? COL.CRIMSON : COL.NAVY_MID));
        nd.capMat.emissiveIntensity = isSel ? 0.58 : (isHov ? 0.36 : 0.14);
        nd.haloMat.color.setHex(isSel || isHov ? COL.CRIMSON_SOFT : COL.SLATE_300);
        nd.haloMat.opacity = isSel ? 0.95 : (isHov ? 0.80 : 0.42);
        if (nd.pill && nd.pill.userData.setPillActive) {
          nd.pill.userData.setPillActive(isSel);
        }
      }
    }

    // Crimson active-iteration orb + fading bead trail
    var orbGroup = new THREE.Group();
    var orbCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 18, 18),
      new THREE.MeshStandardMaterial({
        color: COL.CRIMSON_BRIGHT,
        emissive: COL.CRIMSON_DARK,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.18
      })
    );
    orbGroup.add(orbCore);
    var orbRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.205, 0.014, 8, 28),
      new THREE.MeshBasicMaterial({ color: COL.CRIMSON_SOFT, transparent: true, opacity: 0.88 })
    );
    orbRing.rotation.x = Math.PI / 3;
    orbGroup.add(orbRing);
    overviewTilt.add(orbGroup);

    var orbTrail = [];
    for (var tr = 0; tr < 6; tr++) {
      var tm = new THREE.Mesh(
        new THREE.SphereGeometry(0.068 * (1 - tr * 0.12), 10, 10),
        new THREE.MeshBasicMaterial({
          color: tr < 2 ? COL.CRIMSON_BRIGHT : COL.CRIMSON_SOFT,
          transparent: true,
          opacity: 0.62 * (1 - tr / 6.6)
        })
      );
      overviewTilt.add(tm);
      orbTrail.push(tm);
    }
    var orbAngle = -Math.PI / 2;

    /* =====================================================================
     * STATION 2: 'warmup' — Multi-Task Evolution (2024 -> 2025-26)
     * =================================================================== */
    var warmupGroup = registerStation('warmup');

    // Architectural drafting grid base
    var wGridPts = [];
    var gxMin = -2.35, gxMax = 2.35, gzMin = -1.28, gzMax = 1.28;
    for (var gxi = 0; gxi <= 10; gxi++) {
      var xPos = gxMin + (gxi / 10) * (gxMax - gxMin);
      wGridPts.push(new THREE.Vector3(xPos, -0.58, gzMin), new THREE.Vector3(xPos, -0.58, gzMax));
    }
    for (var gzi = 0; gzi <= 6; gzi++) {
      var zPos = gzMin + (gzi / 6) * (gzMax - gzMin);
      wGridPts.push(new THREE.Vector3(gxMin, -0.58, zPos), new THREE.Vector3(gxMax, -0.58, zPos));
    }
    warmupGroup.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(wGridPts),
      new THREE.LineBasicMaterial({ color: COL.SLATE_400, transparent: true, opacity: 0.22 })
    ));

    // Left: Single Navy block (2024 Forecast)
    var wLeftBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.14, 1.06),
      new THREE.MeshStandardMaterial({ color: COL.SLATE_700, roughness: 0.48, metalness: 0.22 })
    );
    wLeftBase.position.set(-1.42, -0.50, 0);
    addEdges(wLeftBase, COL.SLATE_300, 0.58, 15);
    warmupGroup.add(wLeftBase);

    var wLeftBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 1.02, 0.82),
      new THREE.MeshStandardMaterial({ color: COL.NAVY_MID, roughness: 0.34, metalness: 0.26 })
    );
    wLeftBlock.position.set(-1.42, 0.08, 0);
    addEdges(wLeftBlock, COL.ICE, 0.82, 15);
    warmupGroup.add(wLeftBlock);

    var wLeftBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.09, 0.86),
      new THREE.MeshStandardMaterial({ color: COL.NAVY, roughness: 0.4, metalness: 0.3 })
    );
    wLeftBand.position.set(-1.42, 0.46, 0);
    addEdges(wLeftBand, COL.SLATE_300, 0.6, 15);
    warmupGroup.add(wLeftBand);

    var wLeftCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.09, 0.46),
      new THREE.MeshStandardMaterial({ color: COL.SLATE_300, roughness: 0.28, metalness: 0.2 })
    );
    wLeftCap.position.set(-1.42, 0.64, 0);
    warmupGroup.add(wLeftCap);

    var wLblLeft = createPillSprite(isMini ? '2024' : '2024 Forecast', { compact: isMini, worldH: isMini ? 0.26 : 0.30 });
    if (wLblLeft) {
      wLblLeft.position.set(-1.42, 1.06, 0);
      warmupGroup.add(wLblLeft);
    }

    // Right: 3-node linked cluster (Forecast + Policy + Network)
    var wClusterRing = createCircleLine(1.06, 48, COL.SLATE_300, 0.34, 'xz');
    wClusterRing.position.set(1.18, -0.54, 0.06);
    warmupGroup.add(wClusterRing);

    var wNodeCoords = [
      new THREE.Vector3(1.05, 0.46, -0.58), // Forecast
      new THREE.Vector3(1.74, 0.14, 0.28),  // Policy
      new THREE.Vector3(0.76, 0.04, 0.66)   // Network
    ];
    var wNodeNames = ['Forecast', 'Policy', 'Network'];
    var wClusterMeshes = [];

    // Node 0: Tall Forecast prism
    var wn0 = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 1.10, 0.56),
      new THREE.MeshStandardMaterial({ color: COL.NAVY_MID, roughness: 0.32, metalness: 0.28 })
    );
    wn0.position.set(wNodeCoords[0].x, -0.02, wNodeCoords[0].z);
    addEdges(wn0, COL.ICE, 0.85, 15);
    var wn0Cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.59, 0.09, 0.59),
      new THREE.MeshStandardMaterial({ color: COL.CRIMSON_BRIGHT, emissive: COL.CRIMSON_DARK, emissiveIntensity: 0.32, roughness: 0.28 })
    );
    wn0Cap.position.y = 0.58;
    addEdges(wn0Cap, COL.CRIMSON_SOFT, 0.85, 15);
    wn0.add(wn0Cap);
    warmupGroup.add(wn0);
    wClusterMeshes.push(wn0);

    // Node 1: Octagonal Policy column
    var wn1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.35, 0.84, 8),
      new THREE.MeshStandardMaterial({ color: COL.NAVY, roughness: 0.34, metalness: 0.30, flatShading: true })
    );
    wn1.position.set(wNodeCoords[1].x, -0.15, wNodeCoords[1].z);
    addEdges(wn1, COL.ICE, 0.80, 15);
    var wn1Cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: COL.CRIMSON, emissive: COL.CRIMSON_DARK, emissiveIntensity: 0.32, roughness: 0.28, flatShading: true })
    );
    wn1Cap.position.y = 0.45;
    addEdges(wn1Cap, COL.CRIMSON_SOFT, 0.85, 15);
    wn1.add(wn1Cap);
    warmupGroup.add(wn1);
    wClusterMeshes.push(wn1);

    // Node 2: Faceted Network core on pedestal
    var wn2Group = new THREE.Group();
    wn2Group.position.set(wNodeCoords[2].x, -0.22, wNodeCoords[2].z);
    var wn2Ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.32, 6),
      new THREE.MeshStandardMaterial({ color: COL.SLATE_700, roughness: 0.42, metalness: 0.26, flatShading: true })
    );
    wn2Ped.position.y = -0.18;
    addEdges(wn2Ped, COL.SLATE_300, 0.72, 15);
    wn2Group.add(wn2Ped);
    var wn2Core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: COL.NAVY_MID, roughness: 0.26, metalness: 0.34, flatShading: true })
    );
    wn2Core.position.y = 0.28;
    addEdges(wn2Core, COL.ICE, 0.86, 12);
    wn2Group.add(wn2Core);
    var wn2Ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.37, 0.018, 8, 28),
      new THREE.MeshStandardMaterial({ color: COL.CRIMSON_BRIGHT, emissive: COL.CRIMSON_DARK, emissiveIntensity: 0.35 })
    );
    wn2Ring.position.y = 0.28;
    wn2Ring.rotation.x = Math.PI / 2.6;
    wn2Group.add(wn2Ring);
    warmupGroup.add(wn2Group);
    wClusterMeshes.push(wn2Core);

    // Inter-node triangular coupling struts
    for (var wi = 0; wi < 3; wi++) {
      var wj = (wi + 1) % 3;
      var strutCurve = new THREE.LineCurve3(wNodeCoords[wi], wNodeCoords[wj]);
      var strut = new THREE.Mesh(
        new THREE.TubeGeometry(strutCurve, 4, 0.022, 8, false),
        new THREE.MeshStandardMaterial({ color: COL.SLATE_300, roughness: 0.3, metalness: 0.25 })
      );
      warmupGroup.add(strut);
    }

    // Translucent triangular coupling plane
    var triGeo = new THREE.BufferGeometry().setFromPoints([wNodeCoords[0], wNodeCoords[1], wNodeCoords[2]]);
    triGeo.computeVertexNormals();
    warmupGroup.add(new THREE.Mesh(
      triGeo,
      new THREE.MeshBasicMaterial({ color: COL.ICE, transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false })
    ));

    // Primary Crimson connector tube + 2 subtle slate branching arcs
    var wMainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.00, 0.26, 0.0),
      new THREE.Vector3(-0.18, 0.72, -0.08),
      new THREE.Vector3(0.45, 0.64, -0.34),
      wNodeCoords[0].clone().add(new THREE.Vector3(-0.22, 0.04, 0.06))
    ]);
    warmupGroup.add(new THREE.Mesh(
      new THREE.TubeGeometry(wMainCurve, 36, 0.046, 12, false),
      new THREE.MeshStandardMaterial({
        color: COL.CRIMSON_BRIGHT,
        emissive: COL.CRIMSON_DARK,
        emissiveIntensity: 0.36,
        roughness: 0.26,
        metalness: 0.18
      })
    ));

    var wBranchCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.00, 0.12, 0.14),
      new THREE.Vector3(0.18, 0.56, 0.24),
      wNodeCoords[1].clone().add(new THREE.Vector3(-0.22, 0.08, 0))
    ]);
    var wBranchCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.00, 0.02, 0.24),
      new THREE.Vector3(-0.18, 0.30, 0.58),
      wNodeCoords[2].clone().add(new THREE.Vector3(-0.20, 0.04, 0))
    ]);
    var wBranchMat = new THREE.MeshStandardMaterial({
      color: COL.SLATE_300,
      transparent: true,
      opacity: 0.68,
      roughness: 0.35
    });
    warmupGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wBranchCurve1, 28, 0.017, 8, false), wBranchMat));
    warmupGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wBranchCurve2, 28, 0.017, 8, false), wBranchMat));

    var warmupPulses = [
      { curve: wMainCurve, offset: 0.0, speed: 0.38, mesh: new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 12), new THREE.MeshBasicMaterial({ color: COL.CRIMSON_SOFT })) },
      { curve: wBranchCurve1, offset: 0.35, speed: 0.32, mesh: new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), new THREE.MeshBasicMaterial({ color: COL.ICE })) },
      { curve: wBranchCurve2, offset: 0.70, speed: 0.34, mesh: new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), new THREE.MeshBasicMaterial({ color: COL.ICE })) }
    ];
    for (var wp = 0; wp < warmupPulses.length; wp++) {
      warmupGroup.add(warmupPulses[wp].mesh);
    }

    if (isMini) {
      var wLblRightMini = createPillSprite('2025–26', { compact: true, active: true, worldH: 0.26 });
      if (wLblRightMini) {
        wLblRightMini.position.set(1.18, 1.06, 0);
        warmupGroup.add(wLblRightMini);
      }
    } else {
      var lblOffsets = [0.64, 0.56, 0.56];
      for (var wl = 0; wl < 3; wl++) {
        var sp = createPillSprite(wNodeNames[wl], { compact: true, worldH: 0.27 });
        if (sp) {
          sp.position.set(wNodeCoords[wl].x, wNodeCoords[wl].y + lblOffsets[wl], wNodeCoords[wl].z);
          warmupGroup.add(sp);
        }
      }
    }

    /* =====================================================================
     * STATION 3: 'pair1' — 3D 5-Axis Radar Prism Overlap (2024 Pet)
     * =================================================================== */
    var pair1Group = registerStation('pair1');
    var radarMaxR = 1.78;
    var radarBaseY = -0.34;

    // Circular spider-web rings
    for (var rr = 1; rr <= 4; rr++) {
      var ringR = (rr / 4) * radarMaxR;
      var cRing = createCircleLine(ringR, 64, rr === 4 ? COL.SLATE_300 : COL.SLATE_400, rr === 4 ? 0.48 : 0.26, 'xz');
      cRing.position.y = radarBaseY;
      pair1Group.add(cRing);
    }
    // Outer pentagonal guide
    var rPentPts = [];
    for (var rp = 0; rp < 5; rp++) {
      var rpa = (rp / 5) * Math.PI * 2 - Math.PI / 2;
      rPentPts.push(new THREE.Vector3(Math.cos(rpa) * radarMaxR, radarBaseY, Math.sin(rpa) * radarMaxR));
    }
    pair1Group.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(rPentPts),
      new THREE.LineBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.30 })
    ));

    // 5 radial axis spokes + vertical end ticks + labels
    var spokePts = [];
    for (var rs = 0; rs < 5; rs++) {
      var rsa = (rs / 5) * Math.PI * 2 - Math.PI / 2;
      var sx = Math.cos(rsa) * (radarMaxR + 0.14);
      var sz = Math.sin(rsa) * (radarMaxR + 0.14);
      spokePts.push(new THREE.Vector3(0, radarBaseY, 0), new THREE.Vector3(sx, radarBaseY, sz));
      spokePts.push(new THREE.Vector3(Math.cos(rsa) * radarMaxR, radarBaseY, Math.sin(rsa) * radarMaxR),
                    new THREE.Vector3(Math.cos(rsa) * radarMaxR, radarBaseY + 0.62, Math.sin(rsa) * radarMaxR));

      if (!isMini) {
        var rLbl = createPillSprite(RADAR_AXES[rs], { compact: true, worldH: 0.26 });
        if (rLbl) {
          rLbl.position.set(Math.cos(rsa) * (radarMaxR + 0.42), radarBaseY + 0.14, Math.sin(rsa) * (radarMaxR + 0.42));
          pair1Group.add(rLbl);
        }
      }
    }
    spokePts.push(new THREE.Vector3(0, radarBaseY, 0), new THREE.Vector3(0, radarBaseY + 0.96, 0));
    pair1Group.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(spokePts),
      new THREE.LineBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.46 })
    ));

    // Translucent base disk for subtle depth anchor
    var radarDisk = new THREE.Mesh(
      new THREE.CircleGeometry(radarMaxR, 60),
      new THREE.MeshBasicMaterial({ color: COL.NAVY, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
    );
    radarDisk.rotation.x = -Math.PI / 2;
    radarDisk.position.y = radarBaseY - 0.005;
    pair1Group.add(radarDisk);

    // Navy Household Prism (static reference)
    var householdRadii = RADAR_HOUSEHOLD.map(function (v) { return v * radarMaxR; });
    var householdPrism = createRadarPrism(COL.NAVY_MID, COL.ICE, 0.46, radarBaseY, radarBaseY + 0.56, 0);
    householdPrism.update(householdRadii);
    pair1Group.add(householdPrism.group);

    // Crimson Pet-Species Prism (morphs smoothly between presets 0=Dog, 1=Cat, 2=Parrot)
    var curRadarVals = RADAR_PRESETS[0].values.slice();
    var targetRadarPreset = 0;
    var curRadarHeight = RADAR_PRESETS[0].height;
    var petPrism = createRadarPrism(COL.CRIMSON_BRIGHT, COL.CRIMSON_SOFT, 0.42, radarBaseY + 0.02, radarBaseY + 0.02 + curRadarHeight, COL.CRIMSON_DARK);
    pair1Group.add(petPrism.group);

    // Dynamic feasible-overlap intersection polygon on the base plane
    var overlapPositions = new Float32Array(15 * 3);
    var overlapGeo = new THREE.BufferGeometry();
    overlapGeo.setAttribute('position', new THREE.BufferAttribute(overlapPositions, 3));
    var overlapMesh = new THREE.Mesh(
      overlapGeo,
      new THREE.MeshBasicMaterial({ color: COL.ICE, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
    pair1Group.add(overlapMesh);

    var overlapLinePos = new Float32Array(5 * 3);
    var overlapLineGeo = new THREE.BufferGeometry();
    overlapLineGeo.setAttribute('position', new THREE.BufferAttribute(overlapLinePos, 3));
    var overlapLine = new THREE.LineLoop(
      overlapLineGeo,
      new THREE.LineBasicMaterial({ color: COL.WHITE, transparent: true, opacity: 0.85 })
    );
    pair1Group.add(overlapLine);

    function syncRadarGeometry() {
      var petRadii = [];
      var ox = [0, 0, 0, 0, 0];
      var oz = [0, 0, 0, 0, 0];
      var oy = radarBaseY + 0.012;
      for (var i = 0; i < 5; i++) {
        petRadii.push(curRadarVals[i] * radarMaxR);
        var minR = Math.min(RADAR_HOUSEHOLD[i], curRadarVals[i]) * radarMaxR;
        var a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ox[i] = Math.cos(a) * minR;
        oz[i] = Math.sin(a) * minR;
        overlapLinePos[i * 3] = ox[i];
        overlapLinePos[i * 3 + 1] = oy + 0.005;
        overlapLinePos[i * 3 + 2] = oz[i];
      }
      petPrism.update(petRadii, radarBaseY + 0.02, radarBaseY + 0.02 + curRadarHeight);
      var k = 0;
      for (var t = 0; t < 5; t++) {
        var n = (t + 1) % 5;
        overlapPositions[k++] = 0; overlapPositions[k++] = oy; overlapPositions[k++] = 0;
        overlapPositions[k++] = ox[n]; overlapPositions[k++] = oy; overlapPositions[k++] = oz[n];
        overlapPositions[k++] = ox[t]; overlapPositions[k++] = oy; overlapPositions[k++] = oz[t];
      }
      overlapGeo.attributes.position.needsUpdate = true;
      overlapLineGeo.attributes.position.needsUpdate = true;
    }
    syncRadarGeometry();

    /* =====================================================================
     * STATION 4: 'pair2' — 3D Globe & Regional k-Means Flight Pods (2025)
     * =================================================================== */
    var pair2Group = registerStation('pair2');
    var globeTilt = new THREE.Group();
    globeTilt.rotation.z = 0.16;
    pair2Group.add(globeTilt);

    var globeSpin = new THREE.Group();
    globeTilt.add(globeSpin);

    var globeR = 1.34;
    var globeCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(globeR, 2),
      new THREE.MeshStandardMaterial({
        color: COL.NAVY,
        roughness: 0.50,
        metalness: 0.22,
        flatShading: true
      })
    );
    globeSpin.add(globeCore);

    var globeWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(globeR + 0.012, 2),
      new THREE.MeshBasicMaterial({
        color: COL.SLATE_400,
        wireframe: true,
        transparent: true,
        opacity: 0.25
      })
    );
    globeSpin.add(globeWire);

    // Latitude rings
    var lats = [-60, -30, 0, 30, 60];
    for (var li = 0; li < lats.length; li++) {
      var lRad = lats[li] * (Math.PI / 180);
      var rLat = Math.cos(lRad) * (globeR + 0.018);
      var yLat = Math.sin(lRad) * (globeR + 0.018);
      var latLoop = createCircleLine(rLat, 64, lats[li] === 0 ? COL.SLATE_300 : COL.SLATE_400, lats[li] === 0 ? 0.36 : 0.16, 'xz');
      latLoop.position.y = yLat;
      globeSpin.add(latLoop);
    }
    // Longitude meridians
    for (var lo = 0; lo < 6; lo++) {
      var mer = createCircleLine(globeR + 0.018, 64, COL.SLATE_400, 0.16, 'xy');
      mer.rotation.y = (lo / 6) * Math.PI;
      globeSpin.add(mer);
    }

    // Subtle outer orbital inclination ring (non-spinning frame)
    var globeOrbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(globeR + 0.42, 0.009, 6, 96),
      new THREE.MeshBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.24 })
    );
    globeOrbitRing.rotation.x = Math.PI / 2 - 0.32;
    globeTilt.add(globeOrbitRing);

    // Helper: great-circle lifted arc between two surface points
    function buildGreatCircleCurve(vA, vB, baseR, lift, segments) {
      var uA = vA.clone().normalize();
      var uB = vB.clone().normalize();
      var dot = clamp(uA.dot(uB), -1, 1);
      var omega = Math.acos(dot);
      var sinO = Math.sin(omega);
      var pts = [];
      for (var i = 0; i <= segments; i++) {
        var t = i / segments;
        var dir;
        if (sinO < 0.001) {
          dir = uA.clone().lerp(uB, t).normalize();
        } else {
          var sA = Math.sin((1 - t) * omega) / sinO;
          var sB = Math.sin(t * omega) / sinO;
          dir = uA.clone().multiplyScalar(sA).addScaledVector(uB, sB).normalize();
        }
        var alt = baseR + Math.sin(Math.PI * t) * lift;
        pts.push(dir.multiplyScalar(alt));
      }
      return new THREE.CatmullRomCurve3(pts);
    }

    // 4 regional k-Means pod clusters
    var podCentroids = [];
    var upVec = new THREE.Vector3(0, 1, 0);
    var beaconGeo = new THREE.CylinderGeometry(0.032, 0.048, 0.16, 6);
    beaconGeo.translate(0, 0.08, 0);
    var nodeGeo = new THREE.SphereGeometry(0.048, 10, 10);
    var podRingGeo = new THREE.TorusGeometry(0.28, 0.014, 8, 32);

    for (var pi = 0; pi < GLOBE_PODS.length; pi++) {
      var pod = GLOBE_PODS[pi];
      var cArr = latLonToXYZ(pod.lat, pod.lon, globeR + 0.02);
      var cVec = new THREE.Vector3(cArr[0], cArr[1], cArr[2]);
      var cNorm = cVec.clone().normalize();
      podCentroids.push(cVec);

      var quat = new THREE.Quaternion().setFromUnitVectors(upVec, cNorm);

      // Centroid beacon
      var beacon = new THREE.Mesh(
        beaconGeo,
        new THREE.MeshStandardMaterial({
          color: COL.CRIMSON_BRIGHT,
          emissive: COL.CRIMSON_DARK,
          emissiveIntensity: 0.50,
          roughness: 0.28
        })
      );
      beacon.position.copy(cVec);
      beacon.quaternion.copy(quat);
      globeSpin.add(beacon);

      // Tangential k-Means neighborhood ring
      var pRing = new THREE.Mesh(
        podRingGeo,
        new THREE.MeshBasicMaterial({ color: COL.CRIMSON_SOFT, transparent: true, opacity: 0.72 })
      );
      pRing.position.copy(cNorm.clone().multiplyScalar(globeR + 0.025));
      var ringQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), cNorm);
      pRing.quaternion.copy(ringQuat);
      globeSpin.add(pRing);

      // Member city nodes + tight intra-pod spokes
      for (var mi = 0; mi < pod.members.length; mi++) {
        var mArr = latLonToXYZ(pod.members[mi][0], pod.members[mi][1], globeR + 0.032);
        var mVec = new THREE.Vector3(mArr[0], mArr[1], mArr[2]);
        var mMesh = new THREE.Mesh(
          nodeGeo,
          new THREE.MeshStandardMaterial({ color: COL.ICE, roughness: 0.24, metalness: 0.20 })
        );
        mMesh.position.copy(mVec);
        globeSpin.add(mMesh);

        var intraCurve = buildGreatCircleCurve(cVec, mVec, globeR + 0.025, 0.06, 10);
        var intraLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(intraCurve.getPoints(10)),
          new THREE.LineBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.65 })
        );
        globeSpin.add(intraLine);
      }
    }

    // Curved Crimson great-circle flight arcs + orbiting pulse markers
    var globePulses = [];
    var pulseGeo = new THREE.SphereGeometry(0.044, 10, 10);
    for (var gi = 0; gi < GLOBE_LINKS.length; gi++) {
      var lk = GLOBE_LINKS[gi];
      var arcCurve = buildGreatCircleCurve(podCentroids[lk[0]], podCentroids[lk[1]], globeR + 0.03, lk[2], 24);
      var isPrimary = lk[3];
      var arcTube = new THREE.Mesh(
        new THREE.TubeGeometry(arcCurve, 32, isPrimary ? 0.019 : 0.012, 8, false),
        new THREE.MeshStandardMaterial({
          color: isPrimary ? COL.CRIMSON_BRIGHT : COL.CRIMSON,
          emissive: COL.CRIMSON_DARK,
          emissiveIntensity: isPrimary ? 0.46 : 0.26,
          transparent: !isPrimary,
          opacity: isPrimary ? 1.0 : 0.72,
          roughness: 0.25
        })
      );
      globeSpin.add(arcTube);

      var pm = new THREE.Mesh(
        pulseGeo,
        new THREE.MeshBasicMaterial({ color: isPrimary ? COL.WHITE : COL.CRIMSON_SOFT })
      );
      globeSpin.add(pm);
      globePulses.push({
        curve: arcCurve,
        mesh: pm,
        phase: (gi * 0.19) % 1,
        speed: isPrimary ? 0.28 : 0.20,
        dir: gi % 2 === 0 ? 1 : -1
      });
    }
    // Start globe oriented so East Asia, Oceania & Europe read immediately
    globeSpin.rotation.y = 2.35;

    /* =====================================================================
     * STATION 5: 'pair3' — 3D Spatial Threat-Grid Terrain (2026 Wildlife)
     * =================================================================== */
    var pair3Group = registerStation('pair3');
    var gridN = 7;
    var gridPitch = 0.43;
    var gridSpan = gridN * gridPitch;
    var gridHalf = (gridN - 1) * gridPitch * 0.5;

    // Stepped architectural plinth tray
    var trayLower = new THREE.Mesh(
      new THREE.BoxGeometry(gridSpan + 0.42, 0.12, gridSpan + 0.42),
      new THREE.MeshStandardMaterial({ color: COL.NAVY_DEEP, roughness: 0.52, metalness: 0.20 })
    );
    trayLower.position.y = -0.14;
    addEdges(trayLower, COL.SLATE_400, 0.55, 15);
    pair3Group.add(trayLower);

    var trayUpper = new THREE.Mesh(
      new THREE.BoxGeometry(gridSpan + 0.20, 0.08, gridSpan + 0.20),
      new THREE.MeshStandardMaterial({ color: COL.NAVY, roughness: 0.44, metalness: 0.24 })
    );
    trayUpper.position.y = -0.04;
    addEdges(trayUpper, COL.SLATE_300, 0.72, 15);
    pair3Group.add(trayUpper);

    // Engraved 7x7 surface grid hairlines
    var tGridPts = [];
    var tEdge = gridSpan * 0.5;
    for (var tgi = 0; tgi <= gridN; tgi++) {
      var off = -tEdge + tgi * gridPitch;
      tGridPts.push(new THREE.Vector3(off, 0.004, -tEdge), new THREE.Vector3(off, 0.004, tEdge));
      tGridPts.push(new THREE.Vector3(-tEdge, 0.004, off), new THREE.Vector3(tEdge, 0.004, off));
    }
    pair3Group.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(tGridPts),
      new THREE.LineBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.28 })
    ));

    // Unit-height bar geometry rooted flush at y = 0
    var barGeo = new THREE.BoxGeometry(0.35, 1, 0.35);
    barGeo.translate(0, 0.5, 0);

    var barMatLow = new THREE.MeshStandardMaterial({ color: COL.SLATE_600, roughness: 0.50, metalness: 0.16 });
    var barMatMidLow = new THREE.MeshStandardMaterial({ color: COL.SLATE_700, roughness: 0.45, metalness: 0.20 });
    var barMatMid = new THREE.MeshStandardMaterial({ color: COL.NAVY_MID, roughness: 0.36, metalness: 0.26 });
    var barMatHigh = new THREE.MeshStandardMaterial({ color: COL.CRIMSON, emissive: COL.CRIMSON_DARK, emissiveIntensity: 0.28, roughness: 0.30, metalness: 0.18 });
    var barMatPeak = new THREE.MeshStandardMaterial({ color: COL.CRIMSON_BRIGHT, emissive: COL.CRIMSON_DARK, emissiveIntensity: 0.45, roughness: 0.24, metalness: 0.18 });

    var threatBars = [];
    for (var row = 0; row < gridN; row++) {
      for (var col = 0; col < gridN; col++) {
        var val = THREAT_GRID[row][col];
        var bMat;
        var eCol;
        var eOp;
        if (val >= 0.80) { bMat = barMatPeak; eCol = COL.CRIMSON_SOFT; eOp = 0.92; }
        else if (val >= 0.62) { bMat = barMatHigh; eCol = COL.CRIMSON_SOFT; eOp = 0.78; }
        else if (val >= 0.36) { bMat = barMatMid; eCol = COL.SLATE_300; eOp = 0.62; }
        else if (val >= 0.24) { bMat = barMatMidLow; eCol = COL.SLATE_400; eOp = 0.48; }
        else { bMat = barMatLow; eCol = COL.SLATE_400; eOp = 0.36; }

        var bm = new THREE.Mesh(barGeo, bMat);
        bm.position.set(col * gridPitch - gridHalf, 0.0, row * gridPitch - gridHalf);
        var h0 = threatBarHeight(val, 0);
        bm.scale.y = h0;
        addEdges(bm, eCol, eOp, 18);
        pair3Group.add(bm);
        threatBars.push({ mesh: bm, baseVal: val });
      }
    }

    // Translucent wireframe ranger / UAV coverage domes over high-threat cells
    var coverageDomes = [];
    var uavOrbiter = null;
    for (var di = 0; di < THREAT_DOMES.length; di++) {
      var dCfg = THREAT_DOMES[di];
      var dx = dCfg.col * gridPitch - gridHalf;
      var dz = dCfg.row * gridPitch - gridHalf;

      var dGroup = new THREE.Group();
      dGroup.position.set(dx, 0.01, dz);

      var domeShell = new THREE.Mesh(
        new THREE.SphereGeometry(dCfg.radius, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({
          color: dCfg.primary ? COL.CRIMSON_SOFT : COL.ICE,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      dGroup.add(domeShell);

      var domeWire = new THREE.Mesh(
        new THREE.SphereGeometry(dCfg.radius, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({
          color: dCfg.primary ? COL.CRIMSON_SOFT : COL.ICE,
          wireframe: true,
          transparent: true,
          opacity: 0.38,
          depthWrite: false
        })
      );
      dGroup.add(domeWire);

      var footRing = new THREE.Mesh(
        new THREE.TorusGeometry(dCfg.radius, 0.017, 8, 48),
        new THREE.MeshBasicMaterial({
          color: dCfg.primary ? COL.CRIMSON_SOFT : COL.ICE,
          transparent: true,
          opacity: 0.85
        })
      );
      footRing.rotation.x = Math.PI / 2;
      footRing.position.y = 0.02;
      dGroup.add(footRing);

      pair3Group.add(dGroup);
      coverageDomes.push({ group: dGroup, baseRadius: dCfg.radius, row: dCfg.row, col: dCfg.col });

      if (dCfg.primary) {
        var droneGrp = new THREE.Group();
        var droneBody = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.068, 0),
          new THREE.MeshStandardMaterial({ color: COL.WHITE, emissive: COL.ICE, emissiveIntensity: 0.35, flatShading: true })
        );
        droneGrp.add(droneBody);
        var droneHalo = new THREE.Mesh(
          new THREE.TorusGeometry(0.11, 0.011, 6, 20),
          new THREE.MeshBasicMaterial({ color: COL.CRIMSON_SOFT })
        );
        droneHalo.rotation.x = Math.PI / 2;
        droneGrp.add(droneHalo);
        pair3Group.add(droneGrp);
        uavOrbiter = { group: droneGrp, cx: dx, cz: dz, baseR: dCfg.radius * 0.72 };
      }
    }

    var targetSensitivity = 0;
    var curSensitivity = 0;

    function syncSensitivityGeometry() {
      // pair3 bars & coverage domes
      for (var i = 0; i < threatBars.length; i++) {
        threatBars[i].mesh.scale.y = threatBarHeight(threatBars[i].baseVal, curSensitivity);
      }
      var domeScaleXZ = 1 + (curSensitivity / 100) * 0.90; // -18% .. +18%
      var domeScaleY = 1 + (curSensitivity / 100) * 1.15;
      for (var d = 0; d < coverageDomes.length; d++) {
        var cd = coverageDomes[d];
        var peakH = threatBarHeight(THREAT_GRID[cd.row][cd.col], curSensitivity);
        var minY = Math.max(0.75, (peakH + 0.14) / cd.baseRadius);
        cd.group.scale.set(domeScaleXZ, clamp(minY * (0.92 + 0.08 * domeScaleY), 0.75, 2.35), domeScaleXZ);
      }
      // overview central evaluation bars
      for (var s = 0; s < overviewSensBars.length; s++) {
        var mult = s === 2 ? (1 + (curSensitivity / 100) * 2.1) : (1 + (curSensitivity / 100) * (0.8 + (s % 2) * 0.5));
        overviewSensBars[s].scale.y = clamp(sbBaseHeights[s] * mult, 0.10, 0.72);
      }
    }
    syncSensitivityGeometry();

    /* =====================================================================
     * STATION 6: 'judge' — Four Official CUHK Criteria Pillars
     * =================================================================== */
    var judgeGroup = registerStation('judge');

    // Multi-tiered plinth
    var plinthBot = new THREE.Mesh(
      new THREE.BoxGeometry(4.10, 0.14, 1.84),
      new THREE.MeshStandardMaterial({ color: COL.NAVY_DEEP, roughness: 0.48, metalness: 0.22 })
    );
    plinthBot.position.y = -0.15;
    addEdges(plinthBot, COL.SLATE_400, 0.60, 15);
    judgeGroup.add(plinthBot);

    var plinthTop = new THREE.Mesh(
      new THREE.BoxGeometry(3.62, 0.13, 1.42),
      new THREE.MeshStandardMaterial({ color: COL.SLATE_700, roughness: 0.42, metalness: 0.24 })
    );
    plinthTop.position.y = -0.02;
    addEdges(plinthTop, COL.SLATE_300, 0.78, 15);
    judgeGroup.add(plinthTop);

    // Subtle recessed Crimson trim inlay along plinth edge
    var plinthTrim = new THREE.Mesh(
      new THREE.BoxGeometry(3.66, 0.028, 1.46),
      new THREE.MeshStandardMaterial({ color: COL.CRIMSON, emissive: COL.CRIMSON_DARK, emissiveIntensity: 0.30 })
    );
    plinthTrim.position.y = -0.075;
    judgeGroup.add(plinthTrim);

    // Architectural drafting elevation hairlines behind columns
    var elevPts = [];
    for (var eh = 1; eh <= 4; eh++) {
      var ey = eh * 0.46;
      elevPts.push(new THREE.Vector3(-1.75, ey, -0.56), new THREE.Vector3(1.75, ey, -0.56));
    }
    elevPts.push(new THREE.Vector3(-1.75, 0.05, -0.56), new THREE.Vector3(-1.75, 1.98, -0.56));
    elevPts.push(new THREE.Vector3(1.75, 0.05, -0.56), new THREE.Vector3(1.75, 1.98, -0.56));
    judgeGroup.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(elevPts),
      new THREE.LineBasicMaterial({ color: COL.SLATE_400, transparent: true, opacity: 0.24 })
    ));

    var judgeCaps = [];
    for (var ji = 0; ji < 4; ji++) {
      var px = -1.17 + ji * 0.78;
      var ph = PILLAR_HEIGHTS[ji];

      var colGroup = new THREE.Group();
      colGroup.position.set(px, 0.045, 0);

      // Base molding
      var baseMold = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.11, 0.58),
        new THREE.MeshStandardMaterial({ color: COL.SLATE_600, roughness: 0.42, metalness: 0.24 })
      );
      baseMold.position.y = 0.055;
      addEdges(baseMold, COL.SLATE_300, 0.70, 15);
      colGroup.add(baseMold);

      // Main stepped Navy shaft
      var shaft = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, ph, 0.46),
        new THREE.MeshStandardMaterial({
          color: ji % 2 === 0 ? COL.NAVY : COL.NAVY_MID,
          roughness: 0.34,
          metalness: 0.28
        })
      );
      shaft.position.y = 0.11 + ph * 0.5;
      addEdges(shaft, COL.ICE, 0.80, 15);
      colGroup.add(shaft);

      // Shoulder collar
      var collar = new THREE.Mesh(
        new THREE.BoxGeometry(0.53, 0.075, 0.53),
        new THREE.MeshStandardMaterial({ color: COL.SLATE_500, roughness: 0.36, metalness: 0.28 })
      );
      collar.position.y = 0.11 + ph + 0.038;
      addEdges(collar, COL.ICE, 0.70, 15);
      colGroup.add(collar);

      // Crimson cap accent
      var capMatJ = new THREE.MeshStandardMaterial({
        color: COL.CRIMSON_BRIGHT,
        emissive: COL.CRIMSON_DARK,
        emissiveIntensity: 0.32,
        roughness: 0.26,
        metalness: 0.20
      });
      var capJ = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.115, 0.50), capMatJ);
      capJ.position.y = 0.11 + ph + 0.132;
      addEdges(capJ, COL.CRIMSON_SOFT, 0.90, 15);
      colGroup.add(capJ);

      // Floating subtle square hairline frame above cap
      var fr = 0.26;
      var frY = 0.11 + ph + 0.27;
      var frameLoop = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-fr, 0, -fr),
          new THREE.Vector3(fr, 0, -fr),
          new THREE.Vector3(fr, 0, fr),
          new THREE.Vector3(-fr, 0, fr)
        ]),
        new THREE.LineBasicMaterial({ color: COL.ICE, transparent: true, opacity: 0.52 })
      );
      frameLoop.position.y = frY;
      colGroup.add(frameLoop);

      if (!isMini) {
        var jPill = createPillSprite(PILLAR_NUMERALS[ji], { compact: true, worldH: 0.24 });
        if (jPill) {
          jPill.position.set(0, frY + 0.26, 0);
          colGroup.add(jPill);
        }
      }

      judgeGroup.add(colGroup);
      judgeCaps.push({ capMat: capMatJ, frame: frameLoop, baseY: frY });
    }

    /* =====================================================================
     * STATION 7: 'badge' — Geometric Academic Emblem
     * =================================================================== */
    var badgeGroup = registerStation('badge');
    var emblemCore = new THREE.Group();
    badgeGroup.add(emblemCore);

    // Primary elongated Navy faceted octahedron
    var navyOct = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.98, 0),
      new THREE.MeshStandardMaterial({
        color: COL.NAVY_MID,
        roughness: 0.24,
        metalness: 0.38,
        flatShading: true
      })
    );
    navyOct.scale.set(1.0, 1.30, 1.0);
    addEdges(navyOct, COL.ICE, 0.92, 12);
    emblemCore.add(navyOct);

    // Interlocking rotated Crimson star-octahedron belt (crisp dihedral intersection, zero z-fighting)
    var crimsonOct = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.06, 0),
      new THREE.MeshStandardMaterial({
        color: COL.CRIMSON_BRIGHT,
        emissive: COL.CRIMSON_DARK,
        emissiveIntensity: 0.34,
        roughness: 0.26,
        metalness: 0.26,
        flatShading: true
      })
    );
    crimsonOct.rotation.y = Math.PI / 4;
    crimsonOct.scale.set(1.0, 0.44, 1.0);
    addEdges(crimsonOct, COL.CRIMSON_SOFT, 0.94, 12);
    emblemCore.add(crimsonOct);

    // Polar diamond finials
    var finialGeo = new THREE.OctahedronGeometry(0.10, 0);
    var finialMat = new THREE.MeshStandardMaterial({ color: COL.ICE, roughness: 0.20, metalness: 0.30, flatShading: true });
    var finialTop = new THREE.Mesh(finialGeo, finialMat);
    finialTop.position.y = 1.50;
    emblemCore.add(finialTop);
    var finialBot = new THREE.Mesh(finialGeo, finialMat);
    finialBot.position.y = -1.50;
    emblemCore.add(finialBot);

    // Outer orbital wire ring (counter-rotating clockwise)
    var ringOuterPivot = new THREE.Group();
    ringOuterPivot.rotation.set(0.48, 0.0, 0.34);
    badgeGroup.add(ringOuterPivot);

    var ringOuterSpin = new THREE.Group();
    ringOuterPivot.add(ringOuterSpin);
    ringOuterSpin.add(new THREE.Mesh(
      new THREE.TorusGeometry(1.64, 0.017, 10, 96),
      new THREE.MeshBasicMaterial({ color: COL.SLATE_300, transparent: true, opacity: 0.82 })
    ));
    ringOuterSpin.add(new THREE.Mesh(
      new THREE.TorusGeometry(1.73, 0.007, 6, 96),
      new THREE.MeshBasicMaterial({ color: COL.SLATE_400, transparent: true, opacity: 0.36 })
    ));
    var outerPip = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 12),
      new THREE.MeshBasicMaterial({ color: COL.CRIMSON_BRIGHT })
    );
    outerPip.position.set(1.64, 0, 0);
    ringOuterSpin.add(outerPip);

    // Inner orbital wire ring (counter-rotating counter-clockwise)
    var ringInnerPivot = new THREE.Group();
    ringInnerPivot.rotation.set(-0.58, 0.0, -0.44);
    badgeGroup.add(ringInnerPivot);

    var ringInnerSpin = new THREE.Group();
    ringInnerPivot.add(ringInnerSpin);
    ringInnerSpin.add(new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.014, 8, 84),
      new THREE.MeshBasicMaterial({ color: COL.CRIMSON_SOFT, transparent: true, opacity: 0.76 })
    ));
    var innerPipA = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), new THREE.MeshBasicMaterial({ color: COL.ICE }));
    innerPipA.position.set(1.36, 0, 0);
    ringInnerSpin.add(innerPipA);
    var innerPipB = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), new THREE.MeshBasicMaterial({ color: COL.ICE }));
    innerPipB.position.set(-1.36, 0, 0);
    ringInnerSpin.add(innerPipB);

    /* ---------------------------------------------------------------------
     * State, Camera Framing & Animation Loop
     * ------------------------------------------------------------------ */
    var activeStation = normalizeStation(opts && opts.initialStation);
    var paused = prefersReducedMotion();
    var destroyed = false;
    var contextLost = false;
    var rafId = 0;
    var singleFramePending = false;
    var lastTs = 0;
    var animTime = 0;
    var aspect = 1.5;

    var curCamPos = new THREE.Vector3();
    var curCamLook = new THREE.Vector3();
    var targetCamPos = new THREE.Vector3();
    var targetCamLook = new THREE.Vector3();

    var userRotX = 0;
    var userRotY = 0;
    var targetUserRotX = 0;
    var targetUserRotY = 0;

    function computeFramedTarget(stationId) {
      var preset = CAMERA_PRESETS[stationId] || CAMERA_PRESETS.overview;
      var distMult = isMini ? preset.miniScale : 1.0;
      if (aspect < 1.45) {
        distMult *= clamp(1.45 / Math.max(aspect, 0.55), 1.0, 1.95);
      }
      targetCamPos.set(preset.pos[0] * distMult, preset.pos[1] * distMult, preset.pos[2] * distMult);
      targetCamLook.set(preset.look[0], preset.look[1], preset.look[2]);
    }

    function snapStateToTargets() {
      for (var i = 0; i < STATION_IDS.length; i++) {
        var id = STATION_IDS[i];
        var w = id === activeStation ? 1 : 0;
        weights[id] = w;
        var grp = stations[id];
        grp.visible = w > 0.004;
        grp.scale.setScalar(1);
        grp.rotation.y = 0;
      }
      computeFramedTarget(activeStation);
      curCamPos.copy(targetCamPos);
      curCamLook.copy(targetCamLook);

      var p = RADAR_PRESETS[targetRadarPreset];
      for (var r = 0; r < 5; r++) curRadarVals[r] = p.values[r];
      curRadarHeight = p.height;
      syncRadarGeometry();

      curSensitivity = targetSensitivity;
      syncSensitivityGeometry();

      userRotX = targetUserRotX;
      userRotY = targetUserRotY;
      orbitRoot.rotation.set(userRotX, userRotY, 0);

      // Place orbs / pulses at clean deterministic static positions
      updateAmbientPoses(0);
    }

    function updateAmbientPoses(dt) {
      if (dt > 0) animTime += dt;

      // Overview
      if (stations.overview.visible) {
        orbAngle += dt * 0.56;
        var ox = Math.cos(orbAngle) * overviewRingR;
        var oz = Math.sin(orbAngle) * overviewRingR;
        orbGroup.position.set(ox, 0.02 + Math.sin(animTime * 2.6) * 0.03, oz);
        orbRing.rotation.z = animTime * 1.6;
        for (var tr = 0; tr < orbTrail.length; tr++) {
          var ta = orbAngle - (tr + 1) * 0.11;
          orbTrail[tr].position.set(Math.cos(ta) * overviewRingR, 0.02, Math.sin(ta) * overviewRingR);
        }
        overviewTilt.rotation.y = animTime * 0.07;
        hubCore.rotation.y = -animTime * 0.55;
        for (var ni = 0; ni < overviewNodes.length; ni++) {
          var nd = overviewNodes[ni];
          var targetScale = (ni === selectedStepIdx) ? 1.14 : (ni === hoveredStepIdx ? 1.08 : 1.0);
          var ns = dt > 0 ? damp(nd.group.scale.x, targetScale, 10, dt) : targetScale;
          nd.group.scale.setScalar(ns);
        }
      }

      // Warmup
      if (stations.warmup.visible) {
        for (var wp = 0; wp < warmupPulses.length; wp++) {
          var pulse = warmupPulses[wp];
          var u = (animTime * pulse.speed + pulse.offset) % 1;
          pulse.curve.getPointAt(u, pulse.mesh.position);
        }
        wClusterMeshes[2].rotation.y = animTime * 0.45;
        warmupGroup.position.y = Math.sin(animTime * 1.1) * 0.03;
      }

      // Pair 1 (Radar)
      if (stations.pair1.visible) {
        var preset = RADAR_PRESETS[targetRadarPreset];
        var changed = false;
        if (dt > 0) {
          for (var ri = 0; ri < 5; ri++) {
            var nextV = damp(curRadarVals[ri], preset.values[ri], 8.5, dt);
            if (Math.abs(nextV - curRadarVals[ri]) > 0.0002) changed = true;
            curRadarVals[ri] = nextV;
          }
          var nextH = damp(curRadarHeight, preset.height, 8.5, dt);
          if (Math.abs(nextH - curRadarHeight) > 0.0002) changed = true;
          curRadarHeight = nextH;
          if (changed) syncRadarGeometry();
        }
        pair1Group.rotation.y = animTime * 0.12 + (1 - weights.pair1) * 0.42;
      }

      // Pair 2 (Globe)
      if (stations.pair2.visible) {
        globeSpin.rotation.y += dt * 0.20;
        for (var gp = 0; gp < globePulses.length; gp++) {
          var gpl = globePulses[gp];
          var tVal = (animTime * gpl.speed + gpl.phase) % 1;
          if (gpl.dir < 0) tVal = 1 - tVal;
          gpl.curve.getPointAt(tVal, gpl.mesh.position);
        }
      }

      // Pair 3 (Threat Grid)
      if (stations.pair3.visible || stations.overview.visible) {
        if (dt > 0 && Math.abs(curSensitivity - targetSensitivity) > 0.005) {
          curSensitivity = damp(curSensitivity, targetSensitivity, 9.0, dt);
          syncSensitivityGeometry();
        }
      }
      if (stations.pair3.visible) {
        pair3Group.rotation.y = Math.sin(animTime * 0.24) * 0.16 + (1 - weights.pair3) * 0.42;
        if (uavOrbiter) {
          var ua = animTime * 0.95;
          var peak = threatBarHeight(THREAT_GRID[2][5], curSensitivity);
          uavOrbiter.group.position.set(
            uavOrbiter.cx + Math.cos(ua) * uavOrbiter.baseR * 0.55,
            peak + 0.34 + Math.sin(animTime * 2.4) * 0.04,
            uavOrbiter.cz + Math.sin(ua) * uavOrbiter.baseR * 0.55
          );
          uavOrbiter.group.rotation.y = -ua;
        }
      }

      // Judge (Pillars)
      if (stations.judge.visible) {
        judgeGroup.rotation.y = Math.sin(animTime * 0.30) * 0.14 + (1 - weights.judge) * 0.42;
        for (var jc = 0; jc < judgeCaps.length; jc++) {
          var wave = 0.5 + 0.5 * Math.sin(animTime * 1.9 - jc * 0.85);
          judgeCaps[jc].capMat.emissiveIntensity = 0.22 + wave * 0.36;
          judgeCaps[jc].frame.position.y = judgeCaps[jc].baseY + wave * 0.055;
        }
      }

      // Badge (Emblem)
      if (stations.badge.visible) {
        emblemCore.rotation.y = animTime * 0.42;
        emblemCore.position.y = Math.sin(animTime * 1.3) * 0.045;
        ringOuterSpin.rotation.z = animTime * 0.46;
        ringInnerSpin.rotation.z = -animTime * 0.62;
      }
    }

    function renderFrame() {
      if (destroyed || contextLost) return;
      camera.position.copy(curCamPos);
      camera.lookAt(curCamLook);
      renderer.render(scene, camera);
    }

    function requestSingleRender() {
      if (destroyed || contextLost || rafId || singleFramePending) return;
      if (typeof global.requestAnimationFrame !== 'function') {
        renderFrame();
        return;
      }
      singleFramePending = true;
      global.requestAnimationFrame(function () {
        singleFramePending = false;
        if (!destroyed && !contextLost) renderFrame();
      });
    }

    function stopLoop() {
      if (rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(rafId);
      }
      rafId = 0;
    }

    function tick(ts) {
      rafId = 0;
      if (destroyed || paused || contextLost || (global.document && global.document.hidden)) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      // Cross-scale station weights
      for (var i = 0; i < STATION_IDS.length; i++) {
        var id = STATION_IDS[i];
        var targetW = id === activeStation ? 1 : 0;
        var w = damp(weights[id], targetW, 7.5, dt);
        if (Math.abs(w - targetW) < 0.002) w = targetW;
        weights[id] = w;
        var grp = stations[id];
        grp.visible = w > 0.004;
        if (grp.visible) {
          var s = 0.72 + 0.28 * easeOutCubic(w);
          grp.scale.setScalar(s);
          grp.rotation.y = (1 - w) * 0.42;
        }
      }

      // Glide camera & user drag orbit
      curCamPos.x = damp(curCamPos.x, targetCamPos.x, 6.2, dt);
      curCamPos.y = damp(curCamPos.y, targetCamPos.y, 6.2, dt);
      curCamPos.z = damp(curCamPos.z, targetCamPos.z, 6.2, dt);
      curCamLook.x = damp(curCamLook.x, targetCamLook.x, 6.2, dt);
      curCamLook.y = damp(curCamLook.y, targetCamLook.y, 6.2, dt);
      curCamLook.z = damp(curCamLook.z, targetCamLook.z, 6.2, dt);

      userRotX = damp(userRotX, targetUserRotX, 11, dt);
      userRotY = damp(userRotY, targetUserRotY, 11, dt);
      orbitRoot.rotation.set(userRotX, userRotY, 0);

      updateAmbientPoses(dt);
      renderFrame();

      rafId = global.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (destroyed || paused || contextLost || rafId) return;
      if (typeof global.requestAnimationFrame !== 'function') return;
      if (global.document && global.document.hidden) return;
      lastTs = 0;
      rafId = global.requestAnimationFrame(tick);
    }

    /* ---------------------------------------------------------------------
     * ResizeObserver + Visibility Handler + Context Loss
     * ------------------------------------------------------------------ */
    function resize() {
      if (destroyed || contextLost) return;
      var sz = getContainerSize(canvasEl, isMini);
      var dpr = Math.min(2, global.devicePixelRatio || 1);
      aspect = sz.width / sz.height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(dpr);
      renderer.setSize(sz.width, sz.height, false);
      computeFramedTarget(activeStation);
      if (paused) {
        curCamPos.copy(targetCamPos);
        curCamLook.copy(targetCamLook);
        renderFrame();
      }
    }

    var resizeObserver = null;
    if (typeof global.ResizeObserver === 'function') {
      resizeObserver = new global.ResizeObserver(function () { resize(); });
      resizeObserver.observe(canvasEl.parentElement || canvasEl);
    } else if (global.addEventListener) {
      global.addEventListener('resize', resize);
    }

    function handleVisibility() {
      if (destroyed) return;
      if (global.document && global.document.hidden) {
        stopLoop();
      } else if (!paused) {
        startLoop();
      }
    }
    if (global.document && global.document.addEventListener) {
      global.document.addEventListener('visibilitychange', handleVisibility);
    }

    function handleContextLost(e) {
      if (e && e.preventDefault) e.preventDefault();
      contextLost = true;
      stopLoop();
    }
    function handleContextRestored() {
      contextLost = false;
      resize();
      if (paused) renderFrame();
      else startLoop();
    }
    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored, false);

    /* ---------------------------------------------------------------------
     * Pointer Drag-to-Orbit & Overview Node Raycaster
     * ------------------------------------------------------------------ */
    var prevTouchAction = canvasEl.style.touchAction;
    var prevCursor = canvasEl.style.cursor;
    canvasEl.style.touchAction = 'pan-y';
    canvasEl.style.cursor = 'grab';

    var raycaster = new THREE.Raycaster();
    var pointerNDC = new THREE.Vector2();
    var pointerState = {
      active: false,
      id: -1,
      type: 'mouse',
      dragging: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: 0
    };

    function pickOverviewStep(clientX, clientY) {
      if (activeStation !== 'overview' || !stations.overview.visible) return null;
      var rect = canvasEl.getBoundingClientRect();
      if (!rect || rect.width < 2 || rect.height < 2) return null;
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      var hits = raycaster.intersectObjects(overviewHitMeshes, false);
      if (hits && hits.length > 0 && hits[0].object && hits[0].object.userData) {
        return hits[0].object.userData;
      }
      return null;
    }

    function onPointerDown(e) {
      if (destroyed) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointerState.active = true;
      pointerState.id = e.pointerId;
      pointerState.type = e.pointerType || 'mouse';
      pointerState.dragging = false;
      pointerState.startX = e.clientX;
      pointerState.startY = e.clientY;
      pointerState.lastX = e.clientX;
      pointerState.lastY = e.clientY;
      pointerState.moved = 0;
    }

    function onPointerMove(e) {
      if (destroyed) return;

      if (!pointerState.active) {
        if (e.pointerType === 'mouse' && activeStation === 'overview') {
          var hit = pickOverviewStep(e.clientX, e.clientY);
          var nextHov = hit ? hit.index : -1;
          if (nextHov !== hoveredStepIdx) {
            hoveredStepIdx = nextHov;
            refreshOverviewNodeStyles();
            canvasEl.style.cursor = nextHov >= 0 ? 'pointer' : 'grab';
            if (paused) requestSingleRender();
          }
        }
        return;
      }

      if (e.pointerId !== pointerState.id) return;
      var dxTotal = e.clientX - pointerState.startX;
      var dyTotal = e.clientY - pointerState.startY;
      var dx = e.clientX - pointerState.lastX;
      var dy = e.clientY - pointerState.lastY;
      pointerState.lastX = e.clientX;
      pointerState.lastY = e.clientY;
      pointerState.moved = Math.max(pointerState.moved, Math.hypot(dxTotal, dyTotal));

      if (!pointerState.dragging) {
        if (pointerState.moved < 5) return;
        // Let vertical touch scrolling pass untouched to the browser
        if (pointerState.type === 'touch' && Math.abs(dyTotal) > Math.abs(dxTotal) * 1.15) {
          pointerState.active = false;
          return;
        }
        pointerState.dragging = true;
        canvasEl.style.cursor = 'grabbing';
        try {
          if (canvasEl.setPointerCapture) canvasEl.setPointerCapture(e.pointerId);
        } catch (_err) {}
      }

      targetUserRotY += dx * 0.0085;
      if (pointerState.type !== 'touch') {
        targetUserRotX = clamp(targetUserRotX + dy * 0.0065, -0.68, 0.68);
      } else {
        targetUserRotX = clamp(targetUserRotX + dy * 0.0030, -0.50, 0.50);
      }

      if (paused) {
        userRotX = targetUserRotX;
        userRotY = targetUserRotY;
        orbitRoot.rotation.set(userRotX, userRotY, 0);
        requestSingleRender();
      }
    }

    function finishPointer(e, allowClick) {
      if (!pointerState.active || e.pointerId !== pointerState.id) return;
      var wasDrag = pointerState.dragging;
      var dist = pointerState.moved;
      pointerState.active = false;
      pointerState.dragging = false;
      try {
        if (wasDrag && canvasEl.releasePointerCapture) canvasEl.releasePointerCapture(e.pointerId);
      } catch (_err) {}
      canvasEl.style.cursor = hoveredStepIdx >= 0 ? 'pointer' : 'grab';

      if (allowClick && !wasDrag && dist < 6 && activeStation === 'overview') {
        var hit = pickOverviewStep(e.clientX, e.clientY);
        if (hit) {
          selectedStepIdx = hit.index;
          orbAngle = overviewNodes[hit.index].angle;
          refreshOverviewNodeStyles();
          if (paused) {
            updateAmbientPoses(0);
            requestSingleRender();
          }
          safeInvokeAction(onAction, { type: 'step', index: hit.index, label: hit.label });
        }
      }
    }

    function onPointerUp(e) { finishPointer(e, true); }
    function onPointerCancel(e) { finishPointer(e, false); }
    function onPointerLeave() {
      if (hoveredStepIdx !== -1) {
        hoveredStepIdx = -1;
        refreshOverviewNodeStyles();
        if (!pointerState.dragging) canvasEl.style.cursor = 'grab';
        if (paused) requestSingleRender();
      }
    }
    function onDblClick() {
      if (destroyed) return;
      targetUserRotX = 0;
      targetUserRotY = 0;
      if (paused) {
        userRotX = 0;
        userRotY = 0;
        orbitRoot.rotation.set(0, 0, 0);
        requestSingleRender();
      }
    }

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointercancel', onPointerCancel);
    canvasEl.addEventListener('pointerleave', onPointerLeave);
    canvasEl.addEventListener('dblclick', onDblClick);

    // Initial sizing & crisp first frame
    resize();
    snapStateToTargets();
    renderFrame();
    if (!paused) startLoop();

    /* ---------------------------------------------------------------------
     * Public Controller
     * ------------------------------------------------------------------ */
    return {
      setStation: function (stationId, immediate) {
        if (destroyed) return;
        var next = normalizeStation(stationId);
        activeStation = next;
        hoveredStepIdx = -1;
        canvasEl.style.cursor = 'grab';
        targetUserRotX = 0;
        targetUserRotY = 0;
        computeFramedTarget(next);
        if (immediate || paused) {
          snapStateToTargets();
          renderFrame();
        }
      },
      setPaused: function (pausedBool) {
        if (destroyed) return;
        var next = !!pausedBool;
        if (next === paused) return;
        paused = next;
        if (paused) {
          stopLoop();
          renderFrame();
        } else {
          startLoop();
        }
      },
      isPaused: function () {
        return paused;
      },
      setRadarPreset: function (idx) {
        if (destroyed) return;
        var n = Math.round(Number(idx));
        if (!isFinite(n)) n = 0;
        targetRadarPreset = clamp(n, 0, RADAR_PRESETS.length - 1);
        if (paused) {
          var p = RADAR_PRESETS[targetRadarPreset];
          for (var i = 0; i < 5; i++) curRadarVals[i] = p.values[i];
          curRadarHeight = p.height;
          syncRadarGeometry();
          requestSingleRender();
        }
      },
      setSensitivity: function (deltaPct) {
        if (destroyed) return;
        var v = Number(deltaPct);
        if (!isFinite(v)) v = 0;
        targetSensitivity = clamp(v, -20, 20);
        if (paused) {
          curSensitivity = targetSensitivity;
          syncSensitivityGeometry();
          requestSingleRender();
        }
      },
      resize: resize,
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        stopLoop();
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        } else if (global.removeEventListener) {
          global.removeEventListener('resize', resize);
        }
        if (global.document && global.document.removeEventListener) {
          global.document.removeEventListener('visibilitychange', handleVisibility);
        }
        canvasEl.removeEventListener('webglcontextlost', handleContextLost, false);
        canvasEl.removeEventListener('webglcontextrestored', handleContextRestored, false);
        canvasEl.removeEventListener('pointerdown', onPointerDown);
        canvasEl.removeEventListener('pointermove', onPointerMove);
        canvasEl.removeEventListener('pointerup', onPointerUp);
        canvasEl.removeEventListener('pointercancel', onPointerCancel);
        canvasEl.removeEventListener('pointerleave', onPointerLeave);
        canvasEl.removeEventListener('dblclick', onDblClick);
        canvasEl.style.touchAction = prevTouchAction;
        canvasEl.style.cursor = prevCursor;

        var disposedGeos = [];
        var disposedMats = [];
        var disposedTex = [];
        scene.traverse(function (obj) {
          if (obj.geometry && disposedGeos.indexOf(obj.geometry) === -1) {
            disposedGeos.push(obj.geometry);
            try { obj.geometry.dispose(); } catch (_e) {}
          }
          if (obj.material) {
            var list = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (var m = 0; m < list.length; m++) {
              var mat = list[m];
              if (!mat || disposedMats.indexOf(mat) !== -1) continue;
              disposedMats.push(mat);
              if (mat.map && disposedTex.indexOf(mat.map) === -1) {
                disposedTex.push(mat.map);
                try { mat.map.dispose(); } catch (_e) {}
              }
              try { mat.dispose(); } catch (_e) {}
            }
          }
        });
        try { renderer.dispose(); } catch (_e) {}
      }
    };
  }

  /* -------------------------------------------------------------------------
   * Graceful 2D Canvas Geometric Fallback (identical controller contract)
   * ---------------------------------------------------------------------- */
  function create2DFallbackStage(canvasEl, opts) {
    var ctx = canvasEl.getContext ? canvasEl.getContext('2d') : null;
    var mode = opts && opts.mode === 'mini' ? 'mini' : 'hero';
    var isMini = mode === 'mini';
    var onAction = opts && typeof opts.onAction === 'function' ? opts.onAction : null;
    var paused = prefersReducedMotion();
    if (!ctx) return createNoopController(paused);

    var activeStation = normalizeStation(opts && opts.initialStation);
    var destroyed = false;
    var rafId = 0;
    var singlePending = false;
    var lastTs = 0;
    var animTime = 0;
    var width = 340;
    var height = 185;
    var lightBg = false;

    var userRotX = 0;
    var userRotY = 0;
    var targetRotX = 0;
    var targetRotY = 0;

    var selectedStep = 0;
    var overviewNodeScreen = [];
    var targetRadarPreset = 0;
    var curRadarVals = RADAR_PRESETS[0].values.slice();
    var targetSens = 0;
    var curSens = 0;

    function project(x, y, z, yaw, pitch, scale, cx, cy) {
      var cyw = Math.cos(yaw), syw = Math.sin(yaw);
      var x1 = x * cyw + z * syw;
      var z1 = -x * syw + z * cyw;
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var y2 = y * cp - z1 * sp;
      var z2 = y * sp + z1 * cp;
      var camD = 6.2;
      var f = (camD / (camD - z2)) * scale;
      return { x: cx + x1 * f, y: cy - y2 * f, z: z2, s: f };
    }

    function drawPill(x, y, text, active) {
      var fs = isMini ? 9 : 11;
      ctx.font = '600 ' + fs + 'px "Segoe UI", system-ui, -apple-system, sans-serif';
      var tw = ctx.measureText(text).width;
      var pw = tw + (isMini ? 10 : 14);
      var ph = fs + (isMini ? 7 : 9);
      var rx = x - pw / 2;
      var ry = y - ph / 2;
      var r = ph / 2;
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.lineTo(rx + pw - r, ry);
      ctx.quadraticCurveTo(rx + pw, ry, rx + pw, ry + r);
      ctx.lineTo(rx + pw, ry + ph - r);
      ctx.quadraticCurveTo(rx + pw, ry + ph, rx + pw - r, ry + ph);
      ctx.lineTo(rx + r, ry + ph);
      ctx.quadraticCurveTo(rx, ry + ph, rx, ry + ph - r);
      ctx.lineTo(rx, ry + r);
      ctx.quadraticCurveTo(rx, ry, rx + r, ry);
      ctx.closePath();
      ctx.fillStyle = active ? rgba(COL.CRIMSON_DARK, 0.94) : rgba(COL.NAVY_DEEP, 0.90);
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = active ? HEX.CRIMSON_SOFT : HEX.SLATE_300;
      ctx.stroke();
      ctx.fillStyle = active ? HEX.WHITE : HEX.ICE;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 0.5);
    }

    function drawIsoBox(cx, cy, sc, yaw, pitch, bx, by, bz, w, h, d, fillTop, fillSideA, fillSideB, strokeHex) {
      var hw = w / 2, hd = d / 2;
      var pts = [
        project(bx - hw, by, bz - hd, yaw, pitch, sc, cx, cy),
        project(bx + hw, by, bz - hd, yaw, pitch, sc, cx, cy),
        project(bx + hw, by, bz + hd, yaw, pitch, sc, cx, cy),
        project(bx - hw, by, bz + hd, yaw, pitch, sc, cx, cy),
        project(bx - hw, by + h, bz - hd, yaw, pitch, sc, cx, cy),
        project(bx + hw, by + h, bz - hd, yaw, pitch, sc, cx, cy),
        project(bx + hw, by + h, bz + hd, yaw, pitch, sc, cx, cy),
        project(bx - hw, by + h, bz + hd, yaw, pitch, sc, cx, cy)
      ];
      var faces = [
        { idx: [0, 1, 5, 4], fill: fillSideB },
        { idx: [1, 2, 6, 5], fill: fillSideA },
        { idx: [2, 3, 7, 6], fill: fillSideB },
        { idx: [3, 0, 4, 7], fill: fillSideA },
        { idx: [4, 5, 6, 7], fill: fillTop }
      ];
      faces.forEach(function (f) {
        f.z = (pts[f.idx[0]].z + pts[f.idx[1]].z + pts[f.idx[2]].z + pts[f.idx[3]].z) * 0.25;
      });
      faces.sort(function (a, b) { return a.z - b.z; });
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = strokeHex;
      for (var i = 0; i < faces.length; i++) {
        var fc = faces[i];
        if (i < 2) continue; // draw 3 front-most visible faces
        ctx.beginPath();
        ctx.moveTo(pts[fc.idx[0]].x, pts[fc.idx[0]].y);
        for (var k = 1; k < 4; k++) ctx.lineTo(pts[fc.idx[k]].x, pts[fc.idx[k]].y);
        ctx.closePath();
        ctx.fillStyle = fc.fill;
        ctx.fill();
        ctx.stroke();
      }
    }

    function drawOverview(cx, cy, sc) {
      var yaw = userRotY + animTime * 0.08;
      var pitch = 0.56 + userRotX;
      var r = 1.55;
      // Outer reference ring
      ctx.beginPath();
      for (var i = 0; i <= 60; i++) {
        var a = (i / 60) * Math.PI * 2;
        var p = project(Math.cos(a) * 1.92, 0, Math.sin(a) * 1.92, yaw, pitch, sc, cx, cy);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(lightBg ? COL.SLATE_500 : COL.SLATE_300, 0.32);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Main Navy torus ellipse path
      ctx.beginPath();
      for (var j = 0; j <= 64; j++) {
        var a2 = (j / 64) * Math.PI * 2;
        var p2 = project(Math.cos(a2) * r, 0, Math.sin(a2) * r, yaw, pitch, sc, cx, cy);
        if (j === 0) ctx.moveTo(p2.x, p2.y); else ctx.lineTo(p2.x, p2.y);
      }
      ctx.strokeStyle = HEX.NAVY_MID;
      ctx.lineWidth = Math.max(6, sc * 0.14);
      ctx.stroke();
      ctx.strokeStyle = rgba(COL.ICE, 0.35);
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Central hub sensitivity bars
      var sensH = [0.22, 0.30, 0.40, 0.28, 0.34];
      for (var sb = 0; sb < 5; sb++) {
        var sba = (sb / 5) * Math.PI * 2 - Math.PI / 2;
        var hMult = sb === 2 ? (1 + (curSens / 100) * 2.0) : (1 + (curSens / 100) * 0.9);
        drawIsoBox(cx, cy, sc, yaw, pitch, Math.cos(sba) * 0.30, 0, Math.sin(sba) * 0.30, 0.11, clamp(sensH[sb] * hMult, 0.10, 0.72), 0.11,
          sb === 2 ? HEX.CRIMSON_BRIGHT : HEX.SLATE_300,
          sb === 2 ? HEX.CRIMSON : HEX.SLATE_500,
          sb === 2 ? HEX.CRIMSON_DARK : HEX.SLATE_600,
          rgba(COL.ICE, 0.55));
      }

      // 5 step nodes (depth sorted)
      var items = [];
      overviewNodeScreen = [];
      for (var k = 0; k < 5; k++) {
        var na = (k / 5) * Math.PI * 2 - Math.PI / 2;
        var np = project(Math.cos(na) * r, 0.05, Math.sin(na) * r, yaw, pitch, sc, cx, cy);
        items.push({ idx: k, p: np, label: STEP_LABELS[k] });
        overviewNodeScreen.push({ idx: k, x: np.x, y: np.y, r: isMini ? 16 : 22, label: STEP_LABELS[k] });
      }
      items.sort(function (a, b) { return a.p.z - b.p.z; });
      for (var m = 0; m < items.length; m++) {
        var it = items[m];
        var isSel = it.idx === selectedStep;
        var rad = (isMini ? 8 : 11) * (isSel ? 1.18 : 1);
        ctx.beginPath();
        ctx.arc(it.p.x, it.p.y, rad + 4, 0, Math.PI * 2);
        ctx.strokeStyle = isSel ? rgba(COL.CRIMSON_SOFT, 0.9) : rgba(COL.SLATE_300, 0.45);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(it.p.x, it.p.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? HEX.CRIMSON_BRIGHT : HEX.NAVY;
        ctx.fill();
        ctx.strokeStyle = isSel ? HEX.CRIMSON_SOFT : HEX.ICE;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        drawPill(it.p.x, it.p.y - rad - (isMini ? 10 : 14), isMini ? String(it.idx + 1) : it.label, isSel);
      }

      // Active Crimson iteration orb
      var oa = -Math.PI / 2 + animTime * 0.56;
      var op = project(Math.cos(oa) * r, 0.06, Math.sin(oa) * r, yaw, pitch, sc, cx, cy);
      ctx.beginPath();
      ctx.arc(op.x, op.y, isMini ? 5.5 : 7.5, 0, Math.PI * 2);
      ctx.fillStyle = HEX.CRIMSON_BRIGHT;
      ctx.fill();
      ctx.strokeStyle = HEX.CRIMSON_SOFT;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    function drawWarmup(cx, cy, sc) {
      var yaw = userRotY - 0.12;
      var pitch = 0.40 + userRotX;
      drawIsoBox(cx, cy, sc, yaw, pitch, -1.35, -0.5, 0, 0.80, 1.0, 0.80, HEX.NAVY_MID, HEX.NAVY, HEX.NAVY_DEEP, HEX.ICE);
      var pL = project(-0.92, 0.25, 0, yaw, pitch, sc, cx, cy);
      var targets = [
        { x: 1.02, y: 0.45, z: -0.52, h: 1.04, name: 'Forecast' },
        { x: 1.62, y: 0.20, z: 0.25, h: 0.78, name: 'Policy' },
        { x: 0.74, y: 0.10, z: 0.62, h: 0.62, name: 'Network' }
      ];
      targets.forEach(function (t, idx) {
        var pT = project(t.x - 0.2, t.y, t.z, yaw, pitch, sc, cx, cy);
        var pM = project(0.05, idx === 0 ? 0.85 : 0.52, t.z * 0.5, yaw, pitch, sc, cx, cy);
        ctx.beginPath();
        ctx.moveTo(pL.x, pL.y);
        ctx.quadraticCurveTo(pM.x, pM.y, pT.x, pT.y);
        ctx.strokeStyle = idx === 0 ? HEX.CRIMSON_BRIGHT : rgba(COL.SLATE_300, 0.7);
        ctx.lineWidth = idx === 0 ? 4.2 : 1.6;
        ctx.stroke();
        drawIsoBox(cx, cy, sc, yaw, pitch, t.x, -0.5, t.z, 0.52, t.h, 0.52, HEX.CRIMSON_BRIGHT, HEX.NAVY_MID, HEX.NAVY, HEX.ICE);
      });
      var lblL = project(-1.35, 0.82, 0, yaw, pitch, sc, cx, cy);
      drawPill(lblL.x, lblL.y, isMini ? '2024' : '2024 Forecast', false);
      var lblR = project(1.12, 0.92, 0, yaw, pitch, sc, cx, cy);
      drawPill(lblR.x, lblR.y, '2025–26', true);
    }

    function drawPair1(cx, cy, sc) {
      var yaw = userRotY + animTime * 0.12;
      var pitch = 0.68 + userRotX;
      var maxR = 1.68;
      for (var rr = 1; rr <= 4; rr++) {
        var rad = (rr / 4) * maxR;
        ctx.beginPath();
        for (var i = 0; i <= 50; i++) {
          var a = (i / 50) * Math.PI * 2;
          var p = project(Math.cos(a) * rad, -0.25, Math.sin(a) * rad, yaw, pitch, sc, cx, cy);
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(lightBg ? COL.SLATE_500 : COL.SLATE_300, rr === 4 ? 0.5 : 0.25);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      function drawPoly(vals, yTop, fillCol, strokeCol) {
        var bot = [], top = [];
        for (var i = 0; i < 5; i++) {
          var a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          var r = vals[i] * maxR;
          bot.push(project(Math.cos(a) * r, -0.25, Math.sin(a) * r, yaw, pitch, sc, cx, cy));
          top.push(project(Math.cos(a) * r, yTop, Math.sin(a) * r, yaw, pitch, sc, cx, cy));
        }
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.3;
        for (var s = 0; s < 5; s++) {
          var n = (s + 1) % 5;
          ctx.beginPath();
          ctx.moveTo(bot[s].x, bot[s].y); ctx.lineTo(bot[n].x, bot[n].y);
          ctx.lineTo(top[n].x, top[n].y); ctx.lineTo(top[s].x, top[s].y);
          ctx.closePath();
          ctx.fillStyle = fillCol;
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        for (var t = 0; t < 5; t++) {
          if (t === 0) ctx.moveTo(top[t].x, top[t].y); else ctx.lineTo(top[t].x, top[t].y);
        }
        ctx.closePath();
        ctx.fillStyle = fillCol;
        ctx.fill();
        ctx.stroke();
      }
      drawPoly(RADAR_HOUSEHOLD, 0.28, rgba(COL.NAVY_MID, 0.36), HEX.ICE);
      drawPoly(curRadarVals, 0.40, rgba(COL.CRIMSON_BRIGHT, 0.32), HEX.CRIMSON_SOFT);
      if (!isMini) {
        for (var ax = 0; ax < 5; ax++) {
          var aa = (ax / 5) * Math.PI * 2 - Math.PI / 2;
          var lp = project(Math.cos(aa) * (maxR + 0.34), -0.1, Math.sin(aa) * (maxR + 0.34), yaw, pitch, sc, cx, cy);
          drawPill(lp.x, lp.y, RADAR_AXES[ax], false);
        }
      }
    }

    function drawPair2(cx, cy, sc) {
      var yaw = userRotY + 2.3 + animTime * 0.22;
      var pitch = 0.22 + userRotX;
      var gr = 1.34 * sc;
      var grad = ctx.createRadialGradient(cx - gr * 0.32, cy - gr * 0.32, gr * 0.12, cx, cy, gr);
      grad.addColorStop(0, HEX.NAVY_MID);
      grad.addColorStop(0.65, HEX.NAVY);
      grad.addColorStop(1, HEX.NAVY_DEEP);
      ctx.beginPath();
      ctx.arc(cx, cy, gr, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = rgba(COL.SLATE_300, 0.55);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Latitude rings
      [-35, 0, 35].forEach(function (lat) {
        var lr = lat * Math.PI / 180;
        var rl = Math.cos(lr) * 1.34;
        var yl = Math.sin(lr) * 1.34;
        ctx.beginPath();
        var started = false;
        for (var i = 0; i <= 48; i++) {
          var a = (i / 48) * Math.PI * 2;
          var p = project(Math.cos(a) * rl, yl, Math.sin(a) * rl, yaw, pitch, sc, cx, cy);
          if (p.z >= -0.1) {
            if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
          } else { started = false; }
        }
        ctx.strokeStyle = rgba(COL.SLATE_300, lat === 0 ? 0.38 : 0.20);
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      var cents = GLOBE_PODS.map(function (pod) {
        var v = latLonToXYZ(pod.lat, pod.lon, 1.36);
        return { v: v, p: project(v[0], v[1], v[2], yaw, pitch, sc, cx, cy) };
      });
      GLOBE_LINKS.forEach(function (lk, idx) {
        var a = cents[lk[0]].v, b = cents[lk[1]].v;
        ctx.beginPath();
        for (var s = 0; s <= 18; s++) {
          var t = s / 18;
          var mx = a[0] * (1 - t) + b[0] * t;
          var my = a[1] * (1 - t) + b[1] * t;
          var mz = a[2] * (1 - t) + b[2] * t;
          var len = Math.hypot(mx, my, mz) || 1;
          var alt = 1.36 + Math.sin(Math.PI * t) * lk[2];
          var pt = project((mx / len) * alt, (my / len) * alt, (mz / len) * alt, yaw, pitch, sc, cx, cy);
          if (s === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = lk[3] ? rgba(COL.CRIMSON_BRIGHT, 0.9) : rgba(COL.CRIMSON_SOFT, 0.45);
        ctx.lineWidth = lk[3] ? 2.2 : 1.2;
        ctx.stroke();

        var pu = (animTime * 0.26 + idx * 0.19) % 1;
        var px = a[0] * (1 - pu) + b[0] * pu;
        var py = a[1] * (1 - pu) + b[1] * pu;
        var pz = a[2] * (1 - pu) + b[2] * pu;
        var pl = Math.hypot(px, py, pz) || 1;
        var pa = 1.36 + Math.sin(Math.PI * pu) * lk[2];
        var pp = project((px / pl) * pa, (py / pl) * pa, (pz / pl) * pa, yaw, pitch, sc, cx, cy);
        if (pp.z > -0.3) {
          ctx.beginPath();
          ctx.arc(pp.x, pp.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = HEX.WHITE;
          ctx.fill();
        }
      });
      cents.forEach(function (c) {
        if (c.p.z < -0.25) return;
        ctx.beginPath();
        ctx.arc(c.p.x, c.p.y, 9, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(COL.CRIMSON_SOFT, 0.75);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(c.p.x, c.p.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = HEX.CRIMSON_BRIGHT;
        ctx.fill();
      });
    }

    function drawPair3(cx, cy, sc) {
      var yaw = userRotY + 0.72 + Math.sin(animTime * 0.24) * 0.12;
      var pitch = 0.62 + userRotX;
      var pitchStep = 0.40;
      var half = 3 * pitchStep;
      var bars = [];
      for (var r = 0; r < 7; r++) {
        for (var c = 0; c < 7; c++) {
          var bx = c * pitchStep - half;
          var bz = r * pitchStep - half;
          var depth = project(bx, 0, bz, yaw, pitch, sc, cx, cy).z;
          bars.push({ r: r, c: c, bx: bx, bz: bz, val: THREAT_GRID[r][c], z: depth });
        }
      }
      bars.sort(function (a, b) { return a.z - b.z; });
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        var h = threatBarHeight(b.val, curSens) * 0.88;
        var isHot = b.val >= 0.62;
        var isMid = b.val >= 0.36;
        drawIsoBox(cx, cy + sc * 0.22, sc * 0.90, yaw, pitch, b.bx, 0, b.bz, 0.33, h, 0.33,
          isHot ? HEX.CRIMSON_BRIGHT : (isMid ? HEX.NAVY_MID : HEX.SLATE_500),
          isHot ? HEX.CRIMSON : (isMid ? HEX.NAVY : HEX.SLATE_600),
          isHot ? HEX.CRIMSON_DARK : (isMid ? HEX.NAVY_DEEP : HEX.SLATE_700),
          isHot ? rgba(COL.CRIMSON_SOFT, 0.85) : rgba(COL.SLATE_300, 0.45));
      }
      var domeScale = 1 + (curSens / 100) * 0.9;
      ctx.setLineDash([4, 3]);
      THREAT_DOMES.forEach(function (d) {
        var dx = d.col * pitchStep - half;
        var dz = d.row * pitchStep - half;
        var rad = d.radius * domeScale * 0.88;
        ctx.beginPath();
        for (var s = 0; s <= 32; s++) {
          var a = (s / 32) * Math.PI * 2;
          var pt = project(dx + Math.cos(a) * rad, 0.04, dz + Math.sin(a) * rad, yaw, pitch, sc * 0.90, cx, cy + sc * 0.22);
          if (s === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = d.primary ? HEX.CRIMSON_SOFT : rgba(COL.ICE, 0.72);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    function drawJudge(cx, cy, sc) {
      var yaw = userRotY - 0.22 + Math.sin(animTime * 0.30) * 0.12;
      var pitch = 0.32 + userRotX;
      var by = cy + sc * 0.62;
      drawIsoBox(cx, by, sc * 0.92, yaw, pitch, 0, -0.22, 0, 3.6, 0.18, 1.35, HEX.SLATE_600, HEX.NAVY, HEX.NAVY_DEEP, HEX.SLATE_300);
      for (var i = 0; i < 4; i++) {
        var px = -1.14 + i * 0.76;
        var ph = PILLAR_HEIGHTS[i];
        drawIsoBox(cx, by, sc * 0.92, yaw, pitch, px, -0.04, 0, 0.48, ph, 0.48, HEX.NAVY_MID, HEX.NAVY, HEX.NAVY_DEEP, HEX.ICE);
        drawIsoBox(cx, by, sc * 0.92, yaw, pitch, px, -0.04 + ph, 0, 0.52, 0.14, 0.52, HEX.CRIMSON_BRIGHT, HEX.CRIMSON, HEX.CRIMSON_DARK, HEX.CRIMSON_SOFT);
        if (!isMini) {
          var lp = project(px, ph + 0.36, 0, yaw, pitch, sc * 0.92, cx, by);
          drawPill(lp.x, lp.y, PILLAR_NUMERALS[i], false);
        }
      }
    }

    function drawBadge(cx, cy, sc) {
      var yaw = userRotY + animTime * 0.42;
      var pitch = 0.16 + userRotX;
      // Orbital wire rings
      function drawOrbit(rad, tiltX, tiltZ, col) {
        ctx.beginPath();
        for (var i = 0; i <= 64; i++) {
          var a = (i / 64) * Math.PI * 2;
          var x = Math.cos(a) * rad, z = Math.sin(a) * rad, y = 0;
          var y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
          var z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
          var x2 = x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
          var y2 = x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
          var p = project(x2, y2, z1, userRotY, pitch, sc, cx, cy);
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      drawOrbit(1.62, 0.52, 0.34, rgba(COL.SLATE_300, 0.76));
      drawOrbit(1.36, -0.56, -0.44, rgba(COL.CRIMSON_SOFT, 0.72));

      // Faceted Navy octahedron
      var verts = [
        [0, 1.26, 0], [0, -1.26, 0],
        [0.95, 0, 0], [0, 0, 0.95], [-0.95, 0, 0], [0, 0, -0.95]
      ].map(function (v) { return project(v[0], v[1], v[2], yaw, pitch, sc, cx, cy); });
      var tris = [
        [0, 2, 3, HEX.NAVY_MID], [0, 3, 4, HEX.NAVY], [0, 4, 5, HEX.NAVY_DEEP], [0, 5, 2, HEX.NAVY_MID],
        [1, 3, 2, HEX.NAVY], [1, 4, 3, HEX.NAVY_DEEP], [1, 5, 4, HEX.NAVY], [1, 2, 5, HEX.NAVY_DEEP]
      ];
      tris.map(function (t) {
        return { t: t, z: (verts[t[0]].z + verts[t[1]].z + verts[t[2]].z) / 3 };
      }).sort(function (a, b) { return a.z - b.z; }).forEach(function (it) {
        var t = it.t;
        ctx.beginPath();
        ctx.moveTo(verts[t[0]].x, verts[t[0]].y);
        ctx.lineTo(verts[t[1]].x, verts[t[1]].y);
        ctx.lineTo(verts[t[2]].x, verts[t[2]].y);
        ctx.closePath();
        ctx.fillStyle = t[3];
        ctx.fill();
        ctx.strokeStyle = HEX.ICE;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Crimson equatorial star band
      ctx.beginPath();
      for (var k = 0; k < 4; k++) {
        var ka = (k / 4) * Math.PI * 2 + Math.PI / 4;
        var kp = project(Math.cos(ka) * 1.06, 0, Math.sin(ka) * 1.06, yaw, pitch, sc, cx, cy);
        if (k === 0) ctx.moveTo(kp.x, kp.y); else ctx.lineTo(kp.x, kp.y);
      }
      ctx.closePath();
      ctx.fillStyle = rgba(COL.CRIMSON_BRIGHT, 0.65);
      ctx.fill();
      ctx.strokeStyle = HEX.CRIMSON_SOFT;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    function render2D() {
      if (destroyed) return;
      ctx.clearRect(0, 0, width, height);
      var cx = width * 0.5;
      var cy = height * 0.52;
      var sc = Math.min(width, height) * (isMini ? 0.25 : 0.24);
      overviewNodeScreen = [];
      if (activeStation === 'overview') drawOverview(cx, cy, sc);
      else if (activeStation === 'warmup') drawWarmup(cx, cy, sc);
      else if (activeStation === 'pair1') drawPair1(cx, cy, sc);
      else if (activeStation === 'pair2') drawPair2(cx, cy, sc);
      else if (activeStation === 'pair3') drawPair3(cx, cy, sc);
      else if (activeStation === 'judge') drawJudge(cx, cy, sc);
      else drawBadge(cx, cy, sc);
    }

    function scheduleOnce() {
      if (destroyed || rafId || singlePending) return;
      if (typeof global.requestAnimationFrame !== 'function') {
        render2D();
        return;
      }
      singlePending = true;
      global.requestAnimationFrame(function () {
        singlePending = false;
        if (!destroyed) render2D();
      });
    }

    function stopLoop() {
      if (rafId && typeof global.cancelAnimationFrame === 'function') {
        global.cancelAnimationFrame(rafId);
      }
      rafId = 0;
    }

    function tick(ts) {
      rafId = 0;
      if (destroyed || paused || (global.document && global.document.hidden)) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      animTime += dt;
      userRotX = damp(userRotX, targetRotX, 10, dt);
      userRotY = damp(userRotY, targetRotY, 10, dt);
      var p = RADAR_PRESETS[targetRadarPreset];
      for (var i = 0; i < 5; i++) curRadarVals[i] = damp(curRadarVals[i], p.values[i], 8.5, dt);
      curSens = damp(curSens, targetSens, 9.0, dt);
      render2D();
      rafId = global.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (destroyed || paused || rafId) return;
      if (typeof global.requestAnimationFrame !== 'function') return;
      if (global.document && global.document.hidden) return;
      lastTs = 0;
      rafId = global.requestAnimationFrame(tick);
    }

    function resize() {
      if (destroyed) return;
      var sz = getContainerSize(canvasEl, isMini);
      var dpr = Math.min(2, global.devicePixelRatio || 1);
      width = sz.width;
      height = sz.height;
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lightBg = isLightBackground(canvasEl);
      render2D();
    }

    var ro = null;
    if (typeof global.ResizeObserver === 'function') {
      ro = new global.ResizeObserver(function () { resize(); });
      ro.observe(canvasEl.parentElement || canvasEl);
    } else if (global.addEventListener) {
      global.addEventListener('resize', resize);
    }

    function onVis() {
      if (destroyed) return;
      if (global.document && global.document.hidden) stopLoop();
      else if (!paused) startLoop();
    }
    if (global.document && global.document.addEventListener) {
      global.document.addEventListener('visibilitychange', onVis);
    }

    var prevTA = canvasEl.style.touchAction;
    var prevCur = canvasEl.style.cursor;
    canvasEl.style.touchAction = 'pan-y';
    canvasEl.style.cursor = 'grab';
    var drag = { active: false, id: -1, type: 'mouse', dragging: false, sx: 0, sy: 0, lx: 0, ly: 0, moved: 0 };

    function onDown(e) {
      if (destroyed || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag.active = true; drag.id = e.pointerId; drag.type = e.pointerType || 'mouse';
      drag.dragging = false; drag.sx = e.clientX; drag.sy = e.clientY;
      drag.lx = e.clientX; drag.ly = e.clientY; drag.moved = 0;
    }
    function onMove(e) {
      if (!drag.active || e.pointerId !== drag.id || destroyed) return;
      var dxt = e.clientX - drag.sx, dyt = e.clientY - drag.sy;
      var dx = e.clientX - drag.lx, dy = e.clientY - drag.ly;
      drag.lx = e.clientX; drag.ly = e.clientY;
      drag.moved = Math.max(drag.moved, Math.hypot(dxt, dyt));
      if (!drag.dragging) {
        if (drag.moved < 5) return;
        if (drag.type === 'touch' && Math.abs(dyt) > Math.abs(dxt) * 1.15) { drag.active = false; return; }
        drag.dragging = true;
        canvasEl.style.cursor = 'grabbing';
      }
      targetRotY += dx * 0.0085;
      targetRotX = clamp(targetRotX + dy * 0.0055, -0.55, 0.55);
      if (paused) { userRotX = targetRotX; userRotY = targetRotY; scheduleOnce(); }
    }
    function onUp(e) {
      if (!drag.active || e.pointerId !== drag.id) return;
      var wasDrag = drag.dragging;
      var mv = drag.moved;
      drag.active = false; drag.dragging = false;
      canvasEl.style.cursor = 'grab';
      if (!wasDrag && mv < 6 && activeStation === 'overview') {
        var rect = canvasEl.getBoundingClientRect();
        var mx = e.clientX - rect.left, my = e.clientY - rect.top;
        for (var i = 0; i < overviewNodeScreen.length; i++) {
          var nd = overviewNodeScreen[i];
          if (Math.hypot(mx - nd.x, my - nd.y) <= nd.r) {
            selectedStep = nd.idx;
            if (paused) scheduleOnce();
            safeInvokeAction(onAction, { type: 'step', index: nd.idx, label: nd.label });
            break;
          }
        }
      }
    }
    function onCancel() { drag.active = false; drag.dragging = false; canvasEl.style.cursor = 'grab'; }

    canvasEl.addEventListener('pointerdown', onDown);
    canvasEl.addEventListener('pointermove', onMove);
    canvasEl.addEventListener('pointerup', onUp);
    canvasEl.addEventListener('pointercancel', onCancel);

    resize();
    if (!paused) startLoop();

    return {
      setStation: function (stationId) {
        if (destroyed) return;
        activeStation = normalizeStation(stationId);
        targetRotX = 0; targetRotY = 0;
        userRotX = 0; userRotY = 0;
        render2D();
      },
      setPaused: function (b) {
        if (destroyed) return;
        var next = !!b;
        if (next === paused) return;
        paused = next;
        if (paused) { stopLoop(); render2D(); }
        else startLoop();
      },
      isPaused: function () { return paused; },
      setRadarPreset: function (idx) {
        if (destroyed) return;
        var n = Math.round(Number(idx));
        targetRadarPreset = clamp(isFinite(n) ? n : 0, 0, RADAR_PRESETS.length - 1);
        if (paused) { curRadarVals = RADAR_PRESETS[targetRadarPreset].values.slice(); scheduleOnce(); }
      },
      setSensitivity: function (deltaPct) {
        if (destroyed) return;
        var v = Number(deltaPct);
        targetSens = clamp(isFinite(v) ? v : 0, -20, 20);
        if (paused) { curSens = targetSens; scheduleOnce(); }
      },
      resize: resize,
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        stopLoop();
        if (ro) ro.disconnect();
        else if (global.removeEventListener) global.removeEventListener('resize', resize);
        if (global.document && global.document.removeEventListener) {
          global.document.removeEventListener('visibilitychange', onVis);
        }
        canvasEl.removeEventListener('pointerdown', onDown);
        canvasEl.removeEventListener('pointermove', onMove);
        canvasEl.removeEventListener('pointerup', onUp);
        canvasEl.removeEventListener('pointercancel', onCancel);
        canvasEl.style.touchAction = prevTA;
        canvasEl.style.cursor = prevCur;
      }
    };
  }

  /* -------------------------------------------------------------------------
   * Global Public Export: window.WYHK_STAGE3D
   * ---------------------------------------------------------------------- */
  global.WYHK_STAGE3D = {
    create: function (canvasEl, opts) {
      if (!canvasEl || typeof canvasEl !== 'object') {
        return createNoopController(prefersReducedMotion());
      }
      var THREE = global.THREE;
      if (THREE && typeof THREE.WebGLRenderer === 'function') {
        var glCtrl = createWebGLStage(THREE, canvasEl, opts);
        if (glCtrl) return glCtrl;
      }
      return create2DFallbackStage(canvasEl, opts);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
