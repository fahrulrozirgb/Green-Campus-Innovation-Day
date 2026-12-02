(() => {
  "use strict";

  /* ---------- Util ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP =
    typeof window.gsap !== "undefined" &&
    typeof window.ScrollTrigger !== "undefined";
  const root = document.documentElement;
  if (!document.startViewTransition) root.classList.add("no-vt");

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);

  let refreshST = () => {};

  /* ---------- Data ---------- */
  const SCHEDULE = {
    pagi: [
      {
        t: "08.00",
        h: "Registrasi & Sambutan Hangat",
        p: "Pengambilan tanda pengenal, kopi, dan perkenalan suasana acara.",
        tag: "Pembuka",
      },
      {
        t: "09.00",
        h: "Sambutan Pembukaan",
        p: "Pembukaan resmi Green Campus Innovation Day 2026.",
        tag: "Seremoni",
      },
      {
        t: "09.30",
        h: "Keynote: Kampus Hijau Berbasis Teknologi",
        p: "Bagaimana teknologi membantu kampus lebih hemat sumber daya.",
        tag: "Keynote",
      },
      {
        t: "10.30",
        h: "Panel: Mahasiswa & Inovasi Berkelanjutan",
        p: "Diskusi terbuka bersama dosen dan pegiat kampus.",
        tag: "Panel",
      },
    ],
    siang: [
      {
        t: "12.00",
        h: "Ishoma & Ngopi Ramah Lingkungan",
        p: "Istirahat dengan konsep minim sampah. Bawa botol minummu.",
        tag: "Rehat",
      },
      {
        t: "13.00",
        h: "Workshop: Dari Ide ke Website",
        p: "Praktik menerbitkan website lewat GitHub dan Vercel untuk pemula.",
        tag: "Workshop",
      },
      {
        t: "14.30",
        h: "Pameran Karya Dibuka",
        p: "Jelajahi karya mahasiswa dan temui pembuatnya langsung.",
        tag: "Pameran",
      },
    ],
    sore: [
      {
        t: "15.30",
        h: "Kompetisi Pitching 3 Menit",
        p: "Peserta pameran memaparkan gagasannya secara singkat.",
        tag: "Kompetisi",
      },
      {
        t: "16.30",
        h: "Penjurian & Pengumuman",
        p: "Penilaian dan pengumuman karya terbaik.",
        tag: "Penghargaan",
      },
      {
        t: "17.00",
        h: "Penutupan & Foto Bersama",
        p: "Penutupan acara dan foto bersama di teras hijau.",
        tag: "Penutup",
      },
    ],
  };

  const TAG_LABEL = { lingkungan: "Lingkungan", web: "Web", ai: "AI" };
  const ICONS = {
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-4 6-7 10-9"/>',
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    sliders:
      '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
  };
  const PROJECTS = [
    {
      name: "EcoDo",
      tags: ["lingkungan", "ai"],
      art: 1,
      icon: "leaf",
      desc: "Aplikasi klasifikasi sampah berbasis AI untuk membantu memilah sampah dengan cepat.",
      detail:
        "Memanfaatkan visi komputer untuk mengenali jenis sampah organik, plastik, kertas, dan logam melalui kamera ponsel dalam hitungan detik, lengkap dengan panduan tempat pembuangan di area kampus.",
      tech: "Computer Vision · TensorFlow Lite · Web App",
      booth: "Teras Hijau · Stan 01",
    },
    {
      name: "Satya Re-Share",
      tags: ["lingkungan", "web"],
      art: 2,
      icon: "swap",
      desc: "Marketplace berkelanjutan untuk berbagi dan memakai ulang barang di lingkungan kampus.",
      detail:
        "Platform pertukaran buku kuliah, alat praktikum, dan perlengkapan mahasiswa antar-angkatan untuk menekan limbah barang layak pakai di lingkungan Universitas Satya Terra Bhinneka.",
      tech: "Next.js · REST API · MySQL",
      booth: "Teras Hijau · Stan 02",
    },
    {
      name: "Mood Ratio Planner",
      tags: ["web"],
      art: 3,
      icon: "sliders",
      desc: "Web perencana yang membantu mahasiswa mengatur mood agar tugas tetap berjalan.",
      detail:
        "Menggabungkan pencatatan tingkat energi dan suasana hati dengan penjadwalan tugas harian agar mahasiswa dapat menata ritme belajar secara sehat tanpa kelelahan berlebih.",
      tech: "Next.js · Express.js · MySQL · Vercel",
      booth: "Teras Hijau · Stan 03",
      href: "https://moodratio-frontend.vercel.app",
    },
    {
      name: "EdgeLab",
      tags: ["ai", "web"],
      art: 4,
      icon: "grid",
      desc: "Deteksi tepi Sobel, Prewitt, dan Roberts langsung di browser, tanpa server.",
      detail:
        "Laboratorium pengolahan citra digital interaktif yang memproses konvolusi matriks deteksi tepi secara lokal di sisi klien untuk pembelajaran visual dan hemat komputasi server.",
      tech: "HTML5 Canvas · JavaScript · Image Processing",
      booth: "Teras Hijau · Stan 04",
      href: "https://citrapert10.vercel.app",
    },
  ];

  /* ---------- Morph (View Transitions) ---------- */
  function morph(update) {
    if (!document.startViewTransition || reduce) {
      update();
      refreshST(300);
      return;
    }
    const vt = document.startViewTransition(update);
    vt.finished.catch(() => {}).finally(() => refreshST(300));
  }

  /* ---------- Jadwal (tab + scroll-draw hairline) ---------- */
  function setupSchedule() {
    const tabs = $("#tabs"),
      slots = $("#slots"),
      pill = $(".tab-pill", tabs);
    const btns = $$('button[role="tab"]', tabs);

    function animateSlotLines() {
      if (!hasGSAP || reduce) return;
      const items = $$("#slots .slot");
      if (!items.length) return;
      gsap.fromTo(
        items,
        { "--draw": "0%" },
        {
          "--draw": "100%",
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          overwrite: "auto",
        },
      );
    }

    function render(key, animate = false) {
      slots.innerHTML = SCHEDULE[key]
        .map(
          (s, i) => `
        <li class="slot" style="--i:${i};view-transition-name:slot-${i}">
          <time>${s.t}</time>
          <div><h3>${s.h}</h3><p>${s.p}</p></div>
          <span class="slot-tag">${s.tag}</span>
        </li>`,
        )
        .join("");
      if (animate) requestAnimationFrame(animateSlotLines);
    }
    function movePill(btn) {
      if (!btn || !pill) return;
      pill.style.width = btn.offsetWidth + "px";
      pill.style.transform = `translateX(${btn.offsetLeft}px)`;
    }
    function select(btn) {
      if (btn.getAttribute("aria-selected") === "true") return;
      btns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      movePill(btn);
      morph(() => render(btn.dataset.tab, true));
    }

    btns.forEach((b, i) => {
      b.addEventListener("click", () => select(b));
      b.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next =
          btns[
            (i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length
          ];
        next.focus();
        select(next);
      });
    });

    render("pagi", false);
    const active = btns.find((b) => b.getAttribute("aria-selected") === "true");
    requestAnimationFrame(() => movePill(active));
    window.addEventListener("resize", () =>
      movePill(btns.find((b) => b.getAttribute("aria-selected") === "true")),
    );
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => movePill(active));
  }

  /* ---------- Pameran (filter + morph + Quick-View Modal) ---------- */
  function setupExhibit() {
    const wrap = $("#cards"),
      chips = $$(".chip", $("#chips")),
      count = $("#chipCount");
    const modal = $("#projectModal");
    let lastFocus = null;

    wrap.innerHTML = PROJECTS.map(
      (p, i) => `
      <article class="card spotlight" data-index="${i}" data-tags="${p.tags.join(" ")}" style="view-transition-name:card-${i}">
        <div class="card-art art-${p.art}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[p.icon]}</svg></div>
        <div class="card-body">
          <div class="card-tags">${p.tags.map((t) => `<span>${TAG_LABEL[t]}</span>`).join("")}</div>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
          ${
            p.href
              ? `<a class="card-link" href="${p.href}" target="_blank" rel="noopener">Lihat karya <span>→</span></a>`
              : `<button class="card-link" type="button">Detail karya <span>→</span></button>`
          }
        </div>
      </article>`,
    ).join("");

    function openModal(idx) {
      const p = PROJECTS[idx];
      if (!p || !modal) return;
      lastFocus = document.activeElement;
      $("#modalHero").innerHTML =
        `<div class="card-art art-${p.art}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[p.icon]}</svg></div>`;
      $("#modalTags").innerHTML = p.tags
        .map((t) => `<span>${TAG_LABEL[t]}</span>`)
        .join("");
      $("#modalTitle").textContent = p.name;
      $("#modalDesc").textContent = p.detail;
      $("#modalTech").textContent = p.tech;
      $("#modalBooth").textContent = p.booth;
      $("#modalActions").innerHTML = p.href
        ? `<a class="btn btn-primary btn-sm" href="${p.href}" target="_blank" rel="noopener"><span>Buka aplikasi ↗</span></a>
           <button class="btn btn-ghost btn-sm" type="button" data-close-modal><span>Tutup</span></button>`
        : `<a class="btn btn-primary btn-sm" href="#daftar" data-close-modal><span>Kunjungi di acara</span></a>
           <button class="btn btn-ghost btn-sm" type="button" data-close-modal><span>Tutup</span></button>`;

      modal.hidden = false;
      root.classList.add("modal-open");
      const closeBtn = $(".modal-close", modal);
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      root.classList.remove("modal-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    wrap.addEventListener("click", (e) => {
      if (e.target.closest("a.card-link")) return;
      const card = e.target.closest(".card");
      if (card) openModal(+card.dataset.index);
    });

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target.closest("[data-close-modal]")) closeModal();
      });
      addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modal.hidden) closeModal();
      });
    }

    const cards = $$(".card", wrap);
    function updateCount() {
      const n = cards.filter((c) => !c.hidden).length;
      count.textContent = `${n} karya ditampilkan`;
    }
    function apply(filter) {
      cards.forEach((c) => {
        c.hidden = !(
          filter === "semua" || c.dataset.tags.split(" ").includes(filter)
        );
      });
      updateCount();
    }
    chips.forEach((chip) =>
      chip.addEventListener("click", () => {
        if (chip.classList.contains("is-active")) return;
        chips.forEach((c) => c.classList.toggle("is-active", c === chip));
        morph(() => apply(chip.dataset.filter));
      }),
    );
    updateCount();
  }

  /* ---------- Cursor Gold Spotlight ---------- */
  function setupSpotlight() {
    if (!finePointer) return;
    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.target.closest(".spotlight");
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      },
      { passive: true },
    );
  }

  /* ---------- FAQ ---------- */
  function setupFAQ() {
    const items = $$(".faq-item");
    items.forEach((item) => {
      const q = $(".faq-q", item);
      q.addEventListener("click", () => {
        const open = !item.classList.contains("is-open");
        items.forEach((it) => {
          const isThis = it === item && open;
          it.classList.toggle("is-open", isThis);
          $(".faq-q", it).setAttribute("aria-expanded", String(isThis));
        });
        refreshST(850);
      });
    });
  }

  /* ---------- Formulir (simulasi) ---------- */
  function setupForm() {
    const form = $("#regForm"),
      ok = $("#success");
    const MSG = {
      nama: "Isi nama lengkapmu.",
      email: "Isi email, misalnya nama@email.com.",
    };
    function check(inp) {
      const bad = !inp.checkValidity();
      inp.classList.toggle("is-invalid", bad);
      inp.setAttribute("aria-invalid", String(bad));
      const err = $(".field-err", inp.closest(".field"));
      if (err)
        err.textContent = bad ? MSG[inp.name] || "Bagian ini wajib diisi." : "";
      return !bad;
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputs = $$("input[required]", form);
      const results = inputs.map(check);
      if (results.includes(false)) {
        inputs[results.indexOf(false)].focus();
        return;
      }
      const name = form.nama.value.trim().split(" ")[0] || "peserta";
      const code =
        "GCID-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      $("#sName").textContent = name;
      $("#ticket").textContent = code;
      form.hidden = true;
      ok.hidden = false;
      ok.classList.remove("show");
      void ok.offsetWidth;
      ok.classList.add("show");
      refreshST(150);
    });
    $$("input", form).forEach((i) =>
      i.addEventListener("input", () => {
        if (i.classList.contains("is-invalid")) check(i);
      }),
    );
    $("#resetForm").addEventListener("click", () => {
      form.reset();
      $$(".field-err", form).forEach((el) => {
        el.textContent = "";
      });
      $$("input", form).forEach((i) => {
        i.classList.remove("is-invalid");
        i.removeAttribute("aria-invalid");
      });
      ok.hidden = true;
      form.hidden = false;
      refreshST(150);
    });
    const copyBtn = $("#copyTicket");
    copyBtn.addEventListener("click", () => {
      const label = $("span", copyBtn),
        txt = $("#ticket").textContent;
      const done = () => {
        label.textContent = "Tersalin";
        setTimeout(() => {
          label.textContent = "Salin kode";
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(txt).then(done, done);
      else done();
    });
  }

  /* ---------- Hitung mundur ---------- */
  function setupCountdown() {
    const target = new Date("2026-12-19T08:00:00+07:00").getTime();
    const el = { d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
    const pad = (n) => String(n).padStart(2, "0");
    function tick() {
      let diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 864e5);
      diff %= 864e5;
      const h = Math.floor(diff / 36e5);
      diff %= 36e5;
      const m = Math.floor(diff / 6e4);
      diff %= 6e4;
      const s = Math.floor(diff / 1e3);
      el.d.textContent = pad(d);
      el.h.textContent = pad(h);
      el.m.textContent = pad(m);
      el.s.textContent = pad(s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Menu mobile ---------- */
  function setupMenu() {
    const btn = $("#burger"),
      menu = $("#menu");
    const set = (open) => {
      btn.classList.toggle("open", open);
      menu.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      root.classList.toggle("menu-open", open);
    };
    btn.addEventListener("click", () => set(!menu.classList.contains("open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    addEventListener("keydown", (e) => {
      if (e.key === "Escape") set(false);
    });
  }

  /* ---------- 3D Biosphere Emas & Hijau (Canvas 3D + Constellation) ---------- */
  function setupBiosphere() {
    const cv = $("#biosphereCanvas");
    const stage = $("#bioStage");
    if (!cv || !stage) return;

    const ctx = cv.getContext("2d");
    let W = 0,
      H = 0,
      R = 200;
    let inView = true;

    const LAT_RINGS = 11;
    const LON_LINES = 18;
    const SEGMENTS = 48;
    const CORE_COUNT = 84;

    const coreNodes = Array.from({ length: CORE_COUNT }, (_, i) => {
      const t = i / CORE_COUNT;
      const y = 0.72 - t * 1.38;
      const rad = Math.sqrt(Math.max(0, 1 - y * y)) * 0.62;
      const a = i * 2.3999632;
      return {
        x: Math.cos(a) * rad,
        y,
        z: Math.sin(a) * rad,
        size: 1.4 + (i % 4) * 0.55,
        gold: i % 3 === 0,
        phase: i * 0.42,
      };
    });

    const constellationEdges = [];
    for (let i = 0; i < CORE_COUNT; i++) {
      for (let j = i + 1; j < CORE_COUNT; j++) {
        const dx = coreNodes[i].x - coreNodes[j].x;
        const dy = coreNodes[i].y - coreNodes[j].y;
        const dz = coreNodes[i].z - coreNodes[j].z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 0.34) {
          constellationEdges.push([i, j, 1 - dist / 0.34]);
        }
      }
    }

    const orbitPulses = [
      {
        tiltX: 0.44,
        tiltZ: -0.22,
        scale: 1.24,
        speed: 0.55,
        offset: 0.0,
        gold: true,
      },
      {
        tiltX: 0.44,
        tiltZ: -0.22,
        scale: 1.24,
        speed: 0.55,
        offset: Math.PI,
        gold: false,
      },
      {
        tiltX: -0.38,
        tiltZ: 0.3,
        scale: 1.34,
        speed: -0.42,
        offset: 1.2,
        gold: true,
      },
      {
        tiltX: -0.38,
        tiltZ: 0.3,
        scale: 1.34,
        speed: -0.42,
        offset: 4.3,
        gold: false,
      },
    ];

    let rotY = 0.4;
    let rotX = 0.24;
    let targetTiltX = 0.24;
    let velY = 0.22;
    let dragging = false;
    let lastX = 0,
      lastY = 0;

    function resize() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = rect.width;
      H = rect.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W * 0.34, H * 0.37, 255);
    }

    function project(x, y, z, rx, ry) {
      const cy = Math.cos(ry),
        sy = Math.sin(ry);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const cx = Math.cos(rx),
        sx = Math.sin(rx);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      const fov = 3.2;
      const scale = fov / (fov - z2);
      return {
        sx: W * 0.5 + x1 * R * scale,
        sy: H * 0.51 + y2 * R * scale,
        z: z2,
        scale,
      };
    }

    function rotAxis(p, tx, tz) {
      const cx = Math.cos(tx),
        sx = Math.sin(tx);
      const y1 = p.y * cx - p.z * sx;
      const z1 = p.y * sx + p.z * cx;
      const cz = Math.cos(tz),
        sz = Math.sin(tz);
      return {
        x: p.x * cz - y1 * sz,
        y: p.x * sz + y1 * cz,
        z: z1,
      };
    }

    cv.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    cv.addEventListener("pointermove", (e) => {
      const rect = cv.getBoundingClientRect();
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        rotY += dx * 0.007;
        velY = dx * 0.35;
        targetTiltX = Math.max(-0.45, Math.min(0.65, targetTiltX + dy * 0.005));
      } else if (e.pointerType === "mouse") {
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetTiltX = 0.24 + ny * 0.35;
      }
    });
    const stopDrag = () => {
      dragging = false;
    };
    cv.addEventListener("pointerup", stopDrag);
    cv.addEventListener("pointercancel", stopDrag);
    cv.addEventListener("mouseleave", () => {
      dragging = false;
      targetTiltX = 0.24;
    });

    let prev = performance.now();
    function draw(now) {
      requestAnimationFrame(draw);
      if (document.hidden || !inView) {
        prev = now;
        return;
      }

      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const time = now * 0.001;

      if (!reduce) {
        if (!dragging) {
          velY += (0.22 - velY) * 0.04;
          rotY += velY * dt;
        }
        rotX += (targetTiltX - rotX) * 0.06;
      }

      ctx.clearRect(0, 0, W, H);

      const coreGlow = ctx.createRadialGradient(
        W * 0.5,
        H * 0.51,
        R * 0.05,
        W * 0.5,
        H * 0.51,
        R * 1.15,
      );
      coreGlow.addColorStop(0, "rgba(79, 154, 114, 0.22)");
      coreGlow.addColorStop(0.55, "rgba(214, 180, 110, 0.07)");
      coreGlow.addColorStop(1, "rgba(5, 13, 8, 0)");
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, W, H);

      for (let i = 1; i < LAT_RINGS; i++) {
        const phi = (i / LAT_RINGS) * Math.PI;
        const y = Math.cos(phi);
        const rad = Math.sin(phi);
        const isEquator = i === Math.floor(LAT_RINGS / 2);

        for (let s = 0; s < SEGMENTS; s++) {
          const a0 = (s / SEGMENTS) * Math.PI * 2;
          const a1 = ((s + 1) / SEGMENTS) * Math.PI * 2;
          const p0 = project(
            Math.cos(a0) * rad,
            y,
            Math.sin(a0) * rad,
            rotX,
            rotY,
          );
          const p1 = project(
            Math.cos(a1) * rad,
            y,
            Math.sin(a1) * rad,
            rotX,
            rotY,
          );
          const zAvg = (p0.z + p1.z) * 0.5;
          const front = (zAvg + 1) * 0.5;
          const alpha = isEquator ? 0.09 + front * 0.36 : 0.04 + front * 0.2;

          ctx.strokeStyle = isEquator
            ? `rgba(241, 226, 185, ${alpha.toFixed(3)})`
            : `rgba(214, 180, 110, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isEquator ? 1.25 : 0.85;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
      }

      for (let j = 0; j < LON_LINES; j++) {
        const theta = (j / LON_LINES) * Math.PI * 2;
        const cosT = Math.cos(theta),
          sinT = Math.sin(theta);

        for (let s = 0; s < SEGMENTS; s++) {
          const pA = (s / SEGMENTS) * Math.PI;
          const pB = ((s + 1) / SEGMENTS) * Math.PI;
          const p0 = project(
            Math.sin(pA) * cosT,
            Math.cos(pA),
            Math.sin(pA) * sinT,
            rotX,
            rotY,
          );
          const p1 = project(
            Math.sin(pB) * cosT,
            Math.cos(pB),
            Math.sin(pB) * sinT,
            rotX,
            rotY,
          );
          const zAvg = (p0.z + p1.z) * 0.5;
          const front = (zAvg + 1) * 0.5;
          const alpha = 0.035 + front * 0.19;

          ctx.strokeStyle = `rgba(214, 180, 110, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
      }

      const orbits = [
        { tiltX: 0.44, tiltZ: -0.22, scale: 1.24, alpha: 0.34 },
        { tiltX: -0.38, tiltZ: 0.3, scale: 1.34, alpha: 0.22 },
      ];
      orbits.forEach((orb) => {
        for (let s = 0; s < 64; s++) {
          const a0 = (s / 64) * Math.PI * 2;
          const a1 = ((s + 1) / 64) * Math.PI * 2;
          const r0 = rotAxis(
            { x: Math.cos(a0) * orb.scale, y: 0, z: Math.sin(a0) * orb.scale },
            orb.tiltX,
            orb.tiltZ,
          );
          const r1 = rotAxis(
            { x: Math.cos(a1) * orb.scale, y: 0, z: Math.sin(a1) * orb.scale },
            orb.tiltX,
            orb.tiltZ,
          );
          const p0 = project(r0.x, r0.y, r0.z, rotX, rotY);
          const p1 = project(r1.x, r1.y, r1.z, rotX, rotY);
          const front = ((p0.z + p1.z) * 0.5 + 1.3) / 2.6;
          ctx.strokeStyle = `rgba(241, 226, 185, ${(orb.alpha * Math.max(0.15, front)).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
      });

      const projectedNodes = coreNodes.map((n) => {
        const pulse = reduce ? 1 : 0.85 + Math.sin(time * 2.1 + n.phase) * 0.18;
        const p = project(n.x * pulse, n.y, n.z * pulse, rotX, rotY);
        return { ...p, size: n.size, gold: n.gold };
      });

      ctx.lineWidth = 0.7;
      for (const [i, j, weight] of constellationEdges) {
        const a = projectedNodes[i];
        const b = projectedNodes[j];
        const front = Math.max(0.1, ((a.z + b.z) * 0.5 + 1) * 0.5);
        const alpha = weight * (0.06 + front * 0.22);
        ctx.strokeStyle = a.gold
          ? `rgba(214, 180, 110, ${alpha.toFixed(3)})`
          : `rgba(118, 206, 156, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      const sortedNodes = [...projectedNodes].sort((a, b) => a.z - b.z);
      for (const n of sortedNodes) {
        const front = Math.max(0.15, (n.z + 1) * 0.5);
        const rad = n.size * n.scale;
        ctx.fillStyle = n.gold
          ? `rgba(241, 226, 185, ${(0.25 + front * 0.65).toFixed(3)})`
          : `rgba(118, 206, 156, ${(0.25 + front * 0.68).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of orbitPulses) {
        const ang = (reduce ? 0.6 : time * p.speed) + p.offset;
        const pos = rotAxis(
          { x: Math.cos(ang) * p.scale, y: 0, z: Math.sin(ang) * p.scale },
          p.tiltX,
          p.tiltZ,
        );
        const pr = project(pos.x, pos.y, pos.z, rotX, rotY);
        const glowR = 11 * pr.scale;
        const g = ctx.createRadialGradient(
          pr.sx,
          pr.sy,
          0,
          pr.sx,
          pr.sy,
          glowR,
        );
        if (p.gold) {
          g.addColorStop(0, "rgba(255, 246, 214, 0.95)");
          g.addColorStop(0.4, "rgba(214, 180, 110, 0.45)");
          g.addColorStop(1, "rgba(214, 180, 110, 0)");
        } else {
          g.addColorStop(0, "rgba(180, 245, 208, 0.9)");
          g.addColorStop(0.4, "rgba(79, 154, 114, 0.42)");
          g.addColorStop(1, "rgba(79, 154, 114, 0)");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
        },
        { threshold: 0.05 },
      );
      io.observe(stage);
    }

    let rt;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(resize, 200);
    });
    resize();
    requestAnimationFrame(draw);
  }

  /* ---------- Partikel daun & debu emas (ringan) ---------- */
  function setupParticles() {
    const cv = $("#fx");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    let W = 0,
      H = 0,
      parts = [];
    const rand = (a, b) => a + Math.random() * (b - a);

    function make(initial) {
      const leaf = Math.random() < 0.55;
      const gold = Math.random() < 0.55;
      return {
        leaf,
        rgb: gold ? "214,180,110" : "110,175,135",
        a: leaf ? rand(0.14, 0.3) : rand(0.2, 0.45),
        s: leaf ? rand(5, 10) : rand(0.8, 2),
        x: rand(0, W),
        y: initial ? rand(0, H) : leaf ? -20 : H + 10,
        vy: leaf ? rand(0.2, 0.5) : -rand(0.08, 0.25),
        sway: rand(0.15, 0.45),
        t: rand(0, 6.28),
        dt: rand(0.006, 0.014),
        r: rand(0, 6.28),
        vr: rand(-0.01, 0.01),
        f: rand(0, 6.28),
        vf: rand(0.008, 0.018),
      };
    }
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 720 ? 14 : 26;
      parts = Array.from({ length: n }, () => make(true));
    }
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.t += p.dt;
        p.x += Math.sin(p.t) * p.sway;
        p.y += p.vy;
        p.r += p.vr;
        p.f += p.vf;
        if (p.leaf && p.y > H + 24) Object.assign(p, make(false));
        if (!p.leaf && p.y < -12) Object.assign(p, make(false));
        ctx.fillStyle = `rgba(${p.rgb},${p.a})`;
        if (p.leaf) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.r);
          ctx.scale(Math.abs(Math.cos(p.f)) * 0.7 + 0.3, 1);
          ctx.beginPath();
          ctx.moveTo(0, -p.s);
          ctx.quadraticCurveTo(p.s * 0.75, -p.s * 0.1, 0, p.s);
          ctx.quadraticCurveTo(-p.s * 0.75, -p.s * 0.1, 0, -p.s);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s, 0, 6.283);
          ctx.fill();
        }
      }
    }
    let rt;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(resize, 250);
    });
    resize();
    frame();
  }

  /* ---------- Gerak utama (GSAP + Lenis) ---------- */
  function setupMotion() {
    window.scrollTo(0, 0);
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    let rtimer;
    refreshST = (delay = 300) => {
      clearTimeout(rtimer);
      rtimer = setTimeout(() => {
        ScrollTrigger.refresh();
        sweepReplay();
      }, delay);
    };

    /* Scroll halus & tersinkronisasi di posisi 0 saat awal muat */
    const lenis =
      typeof Lenis !== "undefined"
        ? new Lenis({ lerp: 0.16, wheelMultiplier: 1.2 })
        : null;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      lenis.stop();
    }

    /* Posisi awal hero */
    const heroText = [
      ".hero .eyebrow",
      ".hero-lead",
      ".hero-actions",
      ".countdown-card",
    ];
    gsap.set(".hero-bg", { clipPath: "inset(7% 5% 7% 5% round 36px)" });
    gsap.set(".hero-bg img", { scale: 1.3 });
    gsap.set(".hero .line-inner", { yPercent: 115 });
    gsap.set([...heroText, ".badge", ".scroll-hint"], { autoAlpha: 0, y: 30 });
    gsap.set("#nav", { yPercent: -110 });

    /* Tautan anchor mulus tanpa meninggalkan #hash di URL */
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      requestAnimationFrame(() => {
        if (lenis)
          lenis.scrollTo(target, {
            duration: 1.4,
            easing: (t) => 1 - Math.pow(1 - t, 4),
          });
        else target.scrollIntoView({ behavior: "smooth" });
      });
    });

    /* Intro hero */
    function intro() {
      window.scrollTo(0, 0);
      root.classList.remove("is-loading");
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
        lenis.start();
      }
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .to(
          ".hero-bg",
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            duration: 2.2,
            ease: "expo.inOut",
            onComplete: () => gsap.set(".hero-bg", { clearProps: "clipPath" }),
          },
          0,
        )
        .to(
          ".hero-bg img",
          { scale: 1.04, duration: 2.8, ease: "power3.out" },
          0,
        )
        .to(
          ".hero .line-inner",
          { yPercent: 0, duration: 1.6, stagger: 0.13 },
          0.5,
        )
        .to(".hero .eyebrow", { autoAlpha: 1, y: 0, duration: 1.1 }, 0.7)
        .to(
          [".hero-lead", ".hero-actions"],
          { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 },
          1,
        )
        .to(
          [".countdown-card", ".badge", ".scroll-hint"],
          { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.14 },
          1.2,
        )
        .to("#nav", { yPercent: 0, duration: 1.1 }, 0.9);
    }

    /* Preloader */
    const pre = $("#preloader"),
      title = $("#preTitle");
    title.innerHTML = [...title.textContent]
      .map((c) => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`)
      .join("");
    gsap.from(".pre-content .logo-pill", {
      scale: 0.7,
      autoAlpha: 0,
      duration: 1.2,
      ease: "expo.out",
    });
    gsap.from(".pre-title .ch", {
      yPercent: 90,
      autoAlpha: 0,
      stagger: 0.045,
      duration: 1,
      ease: "expo.out",
      delay: 0.35,
    });

    let closed = false;
    function closePreloader() {
      if (closed) return;
      closed = true;
      window.scrollTo(0, 0);
      gsap
        .timeline({
          onComplete: () => {
            if (pre) pre.remove();
            ScrollTrigger.refresh();
            sweepReplay();
          },
        })
        .to({}, { duration: 0.35 })
        .to(".pre-content", {
          autoAlpha: 0,
          y: -24,
          duration: 0.7,
          ease: "power2.in",
        })
        .to(
          ".pre-top",
          { yPercent: -100, duration: 1.5, ease: "expo.inOut" },
          "-=.15",
        )
        .to(
          ".pre-bottom",
          { yPercent: 100, duration: 1.5, ease: "expo.inOut" },
          "<",
        )
        .add(intro, "-=1.1");
    }
    const counter = { v: 0 };
    const ready = new Promise((r) =>
      document.readyState === "complete"
        ? r()
        : addEventListener("load", r, { once: true }),
    );
    const counted = new Promise((r) => {
      gsap.to(counter, {
        v: 100,
        duration: 3.4,
        ease: "power2.inOut",
        onUpdate: () => {
          $("#count").textContent = Math.round(counter.v);
          $("#preloaderBar").style.transform = `scaleX(${counter.v / 100})`;
        },
        onComplete: r,
      });
    });
    Promise.all([ready, counted]).then(closePreloader);
    setTimeout(closePreloader, 5500);

    /* Parallax hero + teks hero tampil ulang setiap kembali ke atas */
    gsap.to(".hero-bg", {
      yPercent: 12,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    gsap.to(".hero-grid", {
      yPercent: -14,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    ScrollTrigger.create({
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      onLeave: () => {
        gsap.set(".hero .line-inner", { yPercent: 115 });
        gsap.set(heroText, { autoAlpha: 0, y: 30 });
      },
      onEnterBack: () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(
            ".hero .line-inner",
            { yPercent: 0, duration: 1.3, stagger: 0.1 },
            0,
          )
          .to(".hero .eyebrow", { autoAlpha: 1, y: 0, duration: 0.9 }, 0.1)
          .to(
            [".hero-lead", ".hero-actions"],
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 },
            0.35,
          )
          .to(".countdown-card", { autoAlpha: 1, y: 0, duration: 0.9 }, 0.5);
      },
    });

    /* Marquee: kecepatan mengikuti arah dan laju scroll */
    const track = $(".marquee-track");
    track.innerHTML += track.innerHTML;
    const mq = gsap.to(track, {
      xPercent: -50,
      repeat: -1,
      duration: 42,
      ease: "none",
    });
    let mqDir = 1,
      mqScale = 1;
    gsap.ticker.add(() => {
      const v = lenis ? lenis.velocity : 0;
      if (Math.abs(v) > 0.4) mqDir = v > 0 ? 1 : -1;
      const target = mqDir * (1 + Math.min(Math.abs(v) / 12, 6));
      mqScale += (target - mqScale) * 0.07;
      mq.timeScale(mqScale);
    });

    /* ---- Efek muncul berulang di setiap scroll (dengan proteksi anti-blank) ---- */
    const replayItems = [];
    function replay(el, tween, reset, startAt = "90%") {
      if (!el) return;
      const sec = el.closest("section") || el;
      const item = { el, at: parseFloat(startAt) / 100, played: false };
      item.play = () => {
        if (item.played) return;
        item.played = true;
        if (typeof tween === "function") tween();
        else tween.restart(true);
      };
      item.reset = () => {
        if (!item.played) return;
        item.played = false;
        if (reset) reset();
        else if (typeof tween !== "function") tween.pause(0);
      };
      replayItems.push(item);

      ScrollTrigger.create({
        trigger: el,
        start: `top ${startAt}`,
        endTrigger: sec,
        end: "bottom top",
        onEnter: item.play,
        onEnterBack: item.play,
      });
      ScrollTrigger.create({
        trigger: sec,
        start: "top bottom",
        end: "bottom top",
        onLeave: item.reset,
        onLeaveBack: item.reset,
      });
    }
    function sweepReplay() {
      const H = window.innerHeight || document.documentElement.clientHeight;
      replayItems.forEach((it) => {
        const r = it.el.getBoundingClientRect();
        if (r.top < H * it.at && r.bottom > 0) {
          it.play();
        }
      });
    }
    window.addEventListener("scroll", sweepReplay, { passive: true });
    ScrollTrigger.addEventListener("scrollEnd", sweepReplay);
    ScrollTrigger.addEventListener("refresh", sweepReplay);

    function splitWords(el) {
      if (el.children.length) {
        el.innerHTML = el.innerHTML.replace(
          /(<[^>]+>)|([^<\s]+)/g,
          (m, tag, w) =>
            tag || `<span class="wm"><span class="wi">${w}</span></span>`,
        );
      } else {
        el.innerHTML = el.textContent
          .trim()
          .split(/\s+/)
          .map((w) => `<span class="wm"><span class="wi">${w}</span></span>`)
          .join(" ");
      }
      return $$(".wi", el);
    }
    $$(".h2").forEach((h) => {
      const words = splitWords(h);
      const tw = gsap.fromTo(
        words,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.25,
          stagger: 0.065,
          ease: "expo.out",
          paused: true,
        },
      );
      replay(h, tw);
    });
    $$(".split-words").forEach((p) => {
      const words = splitWords(p);
      const tw = gsap.fromTo(
        words,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.15,
          stagger: 0.018,
          ease: "expo.out",
          paused: true,
        },
      );
      replay(p, tw, null, "88%");
    });
    $$("[data-reveal]")
      .filter((el) => !el.classList.contains("h2"))
      .forEach((el) => {
        const sibs = [...el.parentElement.children].filter((c) =>
          c.hasAttribute("data-reveal"),
        );
        const delay = Math.min(sibs.indexOf(el), 4) * 0.08;
        const tw = gsap.fromTo(
          el,
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1.05,
            delay,
            ease: "power3.out",
            paused: true,
          },
        );
        replay(el, tw);
      });

    /* Scroll-Draw Hairline Dividers pada FAQ & Jadwal (berulang tiap scroll) */
    $$(".faq-item").forEach((item, i) => {
      const tw = gsap.fromTo(
        item,
        { "--draw": "0%" },
        {
          "--draw": "100%",
          duration: 1,
          delay: Math.min(i, 4) * 0.07,
          ease: "power3.out",
          paused: true,
        },
      );
      replay(item, tw, () => gsap.set(item, { "--draw": "0%" }), "92%");
    });

    const schedList = $(".sched-list");
    if (schedList) {
      replay(
        schedList,
        () => {
          const items = $$("#slots .slot");
          if (!items.length) return;
          gsap.fromTo(
            items,
            { "--draw": "0%" },
            {
              "--draw": "100%",
              duration: 0.95,
              stagger: 0.09,
              ease: "power3.out",
              overwrite: "auto",
            },
          );
        },
        () => {
          const items = $$("#slots .slot");
          if (items.length) gsap.set(items, { "--draw": "0%" });
        },
        "88%",
      );
    }

    /* Gambar Tentang: muncul berulang + tilt 3D halus */
    const aboutFig = $(".about-figure");
    const aboutImg = $(".about-img");
    if (aboutFig && aboutImg) {
      const aboutTw = gsap.fromTo(
        aboutImg,
        { clipPath: "inset(100% 0% 0% 0% round 28px)", scale: 0.96 },
        {
          clipPath: "inset(0% 0% 0% 0% round 28px)",
          scale: 1,
          duration: 1.5,
          ease: "expo.inOut",
          paused: true,
        },
      );
      replay(aboutFig, aboutTw, null, "88%");

      gsap.fromTo(
        ".about-img img",
        { yPercent: -5, scale: 1.12 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: aboutFig,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      if (finePointer) {
        const rx = gsap.quickTo(aboutImg, "rotationX", {
          duration: 0.6,
          ease: "power3",
        });
        const ry = gsap.quickTo(aboutImg, "rotationY", {
          duration: 0.6,
          ease: "power3",
        });
        aboutFig.addEventListener("mousemove", (e) => {
          const r = aboutFig.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          rx(-ny * 10);
          ry(nx * 12);
        });
        aboutFig.addEventListener("mouseleave", () => {
          rx(0);
          ry(0);
        });
      }
    }

    /* Angka statistik terhitung ulang setiap kali masuk layar */
    $$("[data-count]").forEach((el) => {
      const end = +el.dataset.count,
        suffix = el.dataset.suffix || "",
        o = { v: 0 };
      const tw = gsap.fromTo(
        o,
        { v: 0 },
        {
          v: end,
          duration: 1.9,
          ease: "power3.out",
          paused: true,
          onUpdate: () => {
            el.textContent = Math.round(o.v) + suffix;
          },
        },
      );
      replay(el, tw, () => {
        tw.pause(0);
        el.textContent = "0" + suffix;
      });
    });

    /* Skala masuk halus & parallax gedung untuk 3D Biosphere saat di-scroll */
    gsap.fromTo(
      "#biosphereCanvas",
      { scale: 0.88, autoAlpha: 0.4 },
      {
        scale: 1,
        autoAlpha: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".stage3d",
          start: "top bottom",
          end: "center center",
          scrub: true,
        },
      },
    );
    gsap.fromTo(
      ".stage-photo img",
      { yPercent: -6, scale: 1.08 },
      {
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: ".stage3d",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );

    /* Garis timeline jadwal terisi mengikuti scroll (dua arah) */
    const tl = $(".tl-line i");
    if (tl)
      gsap.fromTo(
        tl,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".sched-list",
            start: "top 75%",
            end: "bottom 60%",
            scrub: true,
          },
        },
      );

    /* Dekorasi parallax tiap section */
    [".about", ".schedule", ".exhibit", ".faq"].forEach((sel) => {
      const sec = $(sel);
      if (!sec) return;
      ["a", "b"].forEach((k) => {
        const d = document.createElement("i");
        d.className = "deco deco-" + k;
        d.setAttribute("aria-hidden", "true");
        sec.appendChild(d);
        gsap.to(d, {
          yPercent: k === "a" ? -40 : 55,
          rotate: k === "a" ? 40 : -30,
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    });

    /* Progress scroll */
    gsap.to(".progress span", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
    });

    /* Navbar tetap tampil (Sticky Compact Glass saat di-scroll) */
    const nav = $("#nav");
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        nav.classList.toggle("is-scrolled", self.scroll() > 40);
      },
    });

    /* Tautan nav aktif */
    ["tentang", "kampus", "jadwal", "pameran", "faq"].forEach((id) => {
      const link = $(`.nav-links a[href="#${id}"]`);
      ScrollTrigger.create({
        trigger: "#" + id,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) =>
          link && link.classList.toggle("is-active", self.isActive),
      });
    });

    /* Tombol magnetik halus */
    if (finePointer) {
      $$(".magnetic").forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
        el.addEventListener("mousemove", (e) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.18);
          yTo((e.clientY - r.top - r.height / 2) * 0.24);
        });
        el.addEventListener("mouseleave", () => {
          xTo(0);
          yTo(0);
        });
      });
    }
  }

  /* ---------- Jalankan ---------- */
  setupSchedule();
  setupExhibit();
  setupSpotlight();
  setupFAQ();
  setupForm();
  setupCountdown();
  setupMenu();
  setupBiosphere();
  if (!reduce) setupParticles();

  if (hasGSAP && !reduce) {
    setupMotion();
  } else {
    const pre = $("#preloader");
    if (pre) pre.remove();
    root.classList.remove("is-loading");
    root.classList.add("no-motion");
  }
})();
