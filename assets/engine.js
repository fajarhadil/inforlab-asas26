(function () {
  "use strict";

  const portal = window.PORTAL_DATA;
  const classes = portal.classes;
  const STORAGE_KEY = "inforlab_mtsn1_progress_v1";
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const brandLink = document.getElementById("brand-link");
  const brandSubtitle = document.getElementById("brand-subtitle");
  const navHome = document.getElementById("nav-home");
  const navSyllabus = document.getElementById("nav-syllabus");
  const navBlueprint = document.getElementById("nav-blueprint");
  const headerProgress = document.getElementById("header-progress");
  const copyLinkBtn = document.getElementById("copy-link-btn");
  const copyLinkLabel = document.getElementById("copy-link-label");

  const classSwitcher = document.getElementById("class-switcher");
  const homeView = document.getElementById("home-view");
  const detailView = document.getElementById("detail-view");

  const heroEyebrow = document.getElementById("hero-eyebrow");
  const heroTitle = document.getElementById("hero-title");
  const heroIntro = document.getElementById("hero-intro");
  const heroCtaStudy = document.getElementById("hero-cta-study");
  const heroCtaKisi = document.getElementById("hero-cta-kisi");
  const heroStats = document.getElementById("hero-stats");

  const readinessClassName = document.getElementById("readiness-class-name");
  const readinessPercent = document.getElementById("readiness-percent");
  const readinessBar = document.getElementById("readiness-bar");
  const metricTopics = document.getElementById("metric-topics");
  const metricQuiz = document.getElementById("metric-quiz");
  const metricFormat = document.getElementById("metric-format");
  const metricSource = document.getElementById("metric-source");

  const syllabusSection = document.getElementById("silabus");
  const blueprintSection = document.getElementById("kisi-kisi");
  const searchInput = document.getElementById("topic-search");
  const topicGrid = document.getElementById("topic-grid");
  const emptyState = document.getElementById("empty-state");

  const bloomSummary = document.getElementById("bloom-summary");
  const kisiFilterChips = document.getElementById("kisi-filter-chips");
  const kisiSearch = document.getElementById("kisi-search");
  const kisiTableBody = document.getElementById("kisi-table-body");

  const backButton = document.getElementById("back-button");
  const detailClassPill = document.getElementById("detail-class-pill");
  const toggleCompleteBtn = document.getElementById("toggle-complete-btn");
  const toggleCompleteLabel = document.getElementById("toggle-complete-label");
  const detailHeading = document.getElementById("detail-heading");
  const tocList = document.getElementById("toc-list");
  const sidebarQuizStat = document.getElementById("sidebar-quiz-stat");
  const sidebarTopicNav = document.getElementById("sidebar-topic-nav");

  const modeTabs = Array.from(document.querySelectorAll(".mode-tab"));
  const readingView = document.getElementById("reading-view");
  const mindmapView = document.getElementById("mindmap-view");
  const flashcardsView = document.getElementById("flashcards-view");
  const essaysView = document.getElementById("essays-view");
  const essaysTabBtn = document.getElementById("essays-tab-btn");

  const practiceList = document.getElementById("practice-list");
  const practiceScore = document.getElementById("practice-score");
  const resetQuizBtn = document.getElementById("reset-quiz-btn");
  const footerTopLink = document.getElementById("footer-top-link");

  let activeClassId = portal.defaultClassId;
  let activeTopicId = null;
  let activeKisiFilter = "ALL";
  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          completed: parsed.completed || {},
          quiz: parsed.quiz || {}
        };
      }
    } catch (_) {}
    return { completed: {}, quiz: {} };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function getClassById(id) {
    return classes.find(function (c) { return c.id === id; }) || classes[0];
  }

  function topicKey(classId, topicId) {
    return classId + "::" + topicId;
  }

  function getClassMetrics(cls) {
    const totalTopics = cls.topics.length;
    let doneTopics = 0;
    let totalQuiz = 0;
    let correctQuiz = 0;

    cls.topics.forEach(function (t) {
      const k = topicKey(cls.id, t.id);
      if (state.completed[k]) doneTopics++;
      totalQuiz += t.practice.length;
      const savedQ = state.quiz[k] || {};
      t.practice.forEach(function (q, idx) {
        if (savedQ[idx] === q.answer) correctQuiz++;
      });
    });

    const totalUnits = totalTopics + totalQuiz;
    const achievedUnits = doneTopics + correctQuiz;
    const pct = totalUnits ? Math.round((achievedUnits / totalUnits) * 100) : 0;

    return { totalTopics, doneTopics, totalQuiz, correctQuiz, pct };
  }

  function refreshProgressUI(cls) {
    const m = getClassMetrics(cls);
    headerProgress.textContent = m.pct + "% selesai";
    readinessClassName.textContent = cls.shortName;
    readinessPercent.textContent = m.pct + "%";
    readinessBar.style.width = m.pct + "%";
    metricTopics.textContent = m.doneTopics + " / " + m.totalTopics;
    metricQuiz.textContent = m.correctQuiz + " / " + m.totalQuiz;
    metricFormat.textContent = cls.formatText;
    metricSource.textContent = cls.sourceShort;
  }

  function renderClassSwitcher() {
    classSwitcher.replaceChildren();
    classes.forEach(function (cls) {
      const btn = el("button", "class-pill");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      const active = cls.id === activeClassId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.append(
        el("span", "", cls.shortName),
        el("span", "class-pill-sub", "• " + cls.topics.length + " modul")
      );
      btn.addEventListener("click", function () {
        if (cls.id !== activeClassId || !detailView.hidden) {
          location.hash = "#kelas/" + cls.id;
        }
      });
      classSwitcher.appendChild(btn);
    });
  }

  function renderDataTable(headers, rows) {
    const wrap = el("div", "data-table-wrap");
    const table = el("table", "data-table");
    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    headers.forEach(function (h) { hr.appendChild(el("th", "", h)); });
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    rows.forEach(function (row) {
      const tr = document.createElement("tr");
      row.forEach(function (cell, idx) {
        const td = document.createElement("td");
        if (idx === 0) {
          td.appendChild(el("strong", "", cell));
        } else {
          String(cell).split("\n").forEach(function (line, i) {
            if (i > 0) td.appendChild(document.createElement("br"));
            td.appendChild(document.createTextNode(line));
          });
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  function applyClassContext(cls) {
    activeClassId = cls.id;
    document.body.dataset.class = cls.id;
    if (themeMeta) themeMeta.setAttribute("content", cls.themeColor);

    brandSubtitle.textContent = portal.school + " • " + cls.shortName;
    brandLink.href = "#kelas/" + cls.id;
    navHome.href = "#kelas/" + cls.id;
    navSyllabus.href = "#kelas/" + cls.id + "/materi";
    navBlueprint.href = "#kelas/" + cls.id + "/kisi-kisi";
    heroCtaStudy.href = "#kelas/" + cls.id + "/materi";
    heroCtaKisi.href = "#kelas/" + cls.id + "/kisi-kisi";
    footerTopLink.href = "#kelas/" + cls.id;

    heroEyebrow.textContent = cls.eyebrow;
    heroTitle.replaceChildren(
      document.createTextNode(cls.heroTitlePrefix),
      el("span", "accent-underline", cls.heroTitleAccent)
    );
    heroIntro.textContent = cls.heroIntro;

    heroStats.replaceChildren();
    cls.stats.forEach(function (st) {
      const item = el("span");
      item.append(el("strong", "", st.strong), document.createTextNode(" " + st.text));
      heroStats.appendChild(item);
    });

    searchInput.placeholder = cls.searchPlaceholder;
    detailClassPill.textContent = cls.fullName;

    renderClassSwitcher();
    refreshProgressUI(cls);
    renderKisiSection(cls);
  }

  /* Syllabus Cards */
  function renderSyllabus(cls, query) {
    const term = (query || "").trim().toLocaleLowerCase("id");
    const filtered = cls.topics.filter(function (t) {
      const blob = [
        t.title, t.unit, t.intro, t.soalRef,
        t.indicators.join(" "),
        t.sections.map(function (s) {
          return s.title + " " + (s.paragraphs || []).join(" ") + " " + (s.bullets || []).join(" ") +
            (s.table ? " " + s.table.rows.map(function (r) { return r.join(" "); }).join(" ") : "");
        }).join(" "),
        (t.flashcards || []).map(function (f) { return f.front + " " + f.back; }).join(" ")
      ].join(" ").toLocaleLowerCase("id");
      return blob.includes(term);
    });

    topicGrid.replaceChildren();
    filtered.forEach(function (t) {
      const k = topicKey(cls.id, t.id);
      const isDone = Boolean(state.completed[k]);
      const card = el("a", "syllabus-card" + (isDone ? " is-done" : ""));
      card.href = "#kelas/" + cls.id + "/materi/" + t.id;

      const top = el("div", "syllabus-top");
      const left = el("div", "syllabus-num");
      left.append(el("span", "num-chip", t.num), el("span", "unit-label", t.unit));

      const badges = el("div", "card-badges");
      badges.appendChild(el("span", "soal-pill", t.count));
      if (isDone) badges.appendChild(el("span", "done-pill", "✓ Selesai"));
      top.append(left, badges);

      const h3 = el("h3", "", t.title);
      const ul = el("ul", "syllabus-indicators");
      t.indicators.forEach(function (ind) { ul.appendChild(el("li", "", ind)); });

      const foot = el("div", "syllabus-foot");
      const fcCount = (t.flashcards || []).length;
      foot.append(
        el("span", "feature-tags", fcCount + " flashcard • " + t.practice.length + " soal PG"),
        el("span", "open-cue", "Buka modul →")
      );

      card.append(top, h3, ul, foot);
      topicGrid.appendChild(card);
    });

    emptyState.hidden = filtered.length !== 0;
  }

  /* 45-Item Filterable Kisi-kisi Table */
  function renderKisiSection(cls) {
    bloomSummary.replaceChildren();
    cls.bloomSummary.forEach(function (b) {
      const pill = el("span", "bloom-pill");
      pill.append(el("strong", "", b.label + ":"), document.createTextNode(" " + b.value));
      bloomSummary.appendChild(pill);
    });

    const hasC4 = cls.kisiKisi.some(function (row) { return row[4] === "C4"; });
    const filters = [
      { id: "ALL", label: "Semua (45)" },
      { id: "PG", label: "PG (40)" },
      { id: "Uraian", label: "Uraian (5)" },
      { id: "C1", label: "C1 Mengingat" },
      { id: "C2", label: "C2 Memahami" },
      { id: "C3", label: "C3 Menerapkan" }
    ];
    if (hasC4) filters.push({ id: "C4", label: "C4 Menganalisis" });

    if (!filters.some(function (f) { return f.id === activeKisiFilter; })) {
      activeKisiFilter = "ALL";
    }

    kisiFilterChips.replaceChildren();
    filters.forEach(function (f) {
      const btn = el("button", "filter-chip" + (activeKisiFilter === f.id ? " is-active" : ""), f.label);
      btn.type = "button";
      btn.addEventListener("click", function () {
        activeKisiFilter = f.id;
        renderKisiSection(cls);
      });
      kisiFilterChips.appendChild(btn);
    });

    renderKisiRows(cls);
  }

  function renderKisiRows(cls) {
    const q = (kisiSearch.value || "").trim().toLocaleLowerCase("id");
    const rows = cls.kisiKisi.filter(function (row) {
      const matchFilter =
        activeKisiFilter === "ALL" ||
        row[1] === activeKisiFilter ||
        row[4] === activeKisiFilter;
      if (!matchFilter) return false;
      if (!q) return true;
      return row.join(" ").toLocaleLowerCase("id").includes(q);
    });

    kisiTableBody.replaceChildren();
    if (!rows.length) {
      const tr = document.createElement("tr");
      const td = el("td", "", "Tidak ada indikator yang cocok dengan filter tersebut.");
      td.colSpan = 5;
      tr.appendChild(td);
      kisiTableBody.appendChild(tr);
      return;
    }

    rows.forEach(function (row) {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", "", String(row[0])));
      const typeTd = document.createElement("td");
      typeTd.appendChild(el("span", "badge-type " + (row[1] === "PG" ? "badge-pg" : "badge-uraian"), row[1]));
      tr.appendChild(typeTd);
      tr.appendChild(el("td", "", row[2]));
      tr.appendChild(el("td", "", row[3]));
      const bloomTd = document.createElement("td");
      bloomTd.appendChild(el("span", "badge-bloom", row[4]));
      tr.appendChild(bloomTd);
      kisiTableBody.appendChild(tr);
    });
  }

  /* Visuals & 5 Interactive Mini-Simulators */
  function renderFourPillars() {
    const fig = el("figure", "visual-box");
    const row = el("div", "pillars-row");
    [
      { c: "p-c1", t: "1. Dekomposisi", d: "Pecah masalah besar jadi bagian kecil" },
      { c: "p-c2", t: "2. Pengenalan Pola", d: "Temukan kesamaan & keteraturan berulang" },
      { c: "p-c3", t: "3. Abstraksi", d: "Fokus info penting, abaikan detail tak perlu" },
      { c: "p-c4", t: "4. Algoritma", d: "Urutan langkah logis dari awal sampai akhir" }
    ].forEach(function (p) {
      const b = el("div", "pillar-box " + p.c);
      b.append(el("strong", "", p.t), el("span", "", p.d));
      row.appendChild(b);
    });
    fig.append(row, el("figcaption", "visual-cap", "Empat pilar (cornerstones) utama berpikir komputasional."));
    return fig;
  }

  function renderFlow(vis) {
    const fig = el("figure", "visual-box");
    const strip = el("div", "flow-strip");
    vis.steps.forEach(function (s, idx) {
      if (idx > 0) strip.appendChild(el("span", "flow-arrow", "→"));
      const box = el("div", "flow-step " + (s.tone || ""));
      box.append(el("strong", "", s.title), el("small", "", s.detail));
      strip.appendChild(box);
    });
    fig.appendChild(strip);
    if (vis.caption) fig.appendChild(el("figcaption", "visual-cap", vis.caption));
    return fig;
  }

  function renderDualCards(vis) {
    const fig = el("figure", "visual-box");
    const grid = el("div", "dual-box");
    vis.cards.forEach(function (c) {
      const panel = el("div", "mini-panel");
      panel.appendChild(el("h4", "", c.title));
      const ul = document.createElement("ul");
      c.items.forEach(function (it) { ul.appendChild(el("li", "", it)); });
      panel.appendChild(ul);
      grid.appendChild(panel);
    });
    fig.appendChild(grid);
    if (vis.caption) fig.appendChild(el("figcaption", "visual-cap", vis.caption));
    return fig;
  }

  /* Simulator 1 (VII Reguler): Cek Format Alamat E-mail & Batas Lampiran 25 MB */
  function renderEmailValidatorSim() {
    const box = el("div", "sim-card");
    const head = el("div", "sim-header");
    head.append(el("h3", "sim-title", "Lab Interaktif: Uji Format E-mail & Batas Lampiran Gmail"), el("span", "sim-badge", "SIMULASI"));

    const row = el("div", "sim-row");
    const input = el("input", "sim-input");
    input.type = "text";
    input.value = "pelajar_mts7@gmail.com";
    input.setAttribute("aria-label", "Ketik contoh alamat e-mail");
    const btnGood = el("button", "sim-btn", "Contoh Benar");
    btnGood.type = "button";
    const btnBad = el("button", "sim-btn", "Contoh Salah (Spasi)");
    btnBad.type = "button";
    row.append(input, btnGood, btnBad);

    const outEmail = el("div", "sim-output");

    function validateEmail() {
      const val = input.value.trim();
      const hasSpace = /\s/.test(val);
      const atParts = val.split("@");
      const valid = !hasSpace && atParts.length === 2 && atParts[0].length > 0 && atParts[1].includes(".") && !atParts[1].startsWith(".") && !atParts[1].endsWith(".");
      if (valid) {
        outEmail.className = "sim-output is-ok";
        outEmail.textContent = "✓ VALID (" + val + ") — Memenuhi format user@domain tanpa spasi!";
      } else {
        outEmail.className = "sim-output is-err";
        const reason = hasSpace ? "mengandung spasi" : atParts.length !== 2 ? "harus memakai tepat satu simbol '@'" : "nama pengguna atau domain (misal gmail.com) belum lengkap";
        outEmail.textContent = "✗ TIDAK VALID — Alasan: " + reason + ".";
      }
    }

    input.addEventListener("input", validateEmail);
    btnGood.addEventListener("click", function () { input.value = "siswa.mts@gmail.com"; validateEmail(); });
    btnBad.addEventListener("click", function () { input.value = "siswa mts@gmail.com"; validateEmail(); });
    validateEmail();

    const sizeWrap = el("div", "sim-row");
    sizeWrap.style.marginTop = "12px";
    const sizeLabel = el("label", "", "Uji ukuran file lampiran Gmail: ");
    sizeLabel.style.fontSize = "12.5px";
    sizeLabel.style.fontWeight = "700";
    const range = document.createElement("input");
    range.type = "range";
    range.min = "1";
    range.max = "50";
    range.value = "18";
    const sizeOut = el("div", "sim-output");

    function updateSize() {
      const mb = Number(range.value);
      if (mb <= 25) {
        sizeOut.className = "sim-output is-ok";
        sizeOut.textContent = "Ukuran " + mb + " MB → Bisa langsung dilampirkan (attachment) di Gmail (batas maks 25 MB).";
      } else {
        sizeOut.className = "sim-output is-err";
        sizeOut.textContent = "Ukuran " + mb + " MB → Melebihi batas 25 MB! Otomatis dikirim lewat tautan Google Drive (kuota gratis 15 GB).";
      }
    }
    range.addEventListener("input", updateSize);
    updateSize();

    sizeWrap.append(sizeLabel, range);
    box.append(head, row, outEmail, sizeWrap, sizeOut);
    return box;
  }

  /* Simulator 2 (VII KBC): Mini Spreadsheet Live Formula */
  function renderSpreadsheetSim() {
    const box = el("div", "sim-card");
    const head = el("div", "sim-header");
    head.append(el("h3", "sim-title", "Lab Interaktif: Coba Ubah Nilai & Lihat Rumus Spreadsheet Bekerja!"), el("span", "sim-badge", "SIMULASI LIVE"));

    const wrap = el("div", "data-table-wrap");
    const table = el("table", "sheet-grid");
    const trH = document.createElement("tr");
    ["", "A (Siswa)", "B (Proyek 1)", "C (Proyek 2)", "D (Proyek 3)", "E =SUM(B2:D2)", "F =AVERAGE(B2:D2)", "G =IF(F2>=78;...)"].forEach(function (h) {
      trH.appendChild(el("th", "", h));
    });

    const trD = document.createElement("tr");
    trD.append(el("th", "", "2"), el("td", "", "Alya"));

    const inputs = [82, 88, 76].map(function (val, idx) {
      const td = document.createElement("td");
      const inp = el("input", "sheet-num-input");
      inp.type = "number";
      inp.min = "0";
      inp.max = "100";
      inp.value = String(val);
      inp.setAttribute("aria-label", "Nilai Proyek " + (idx + 1));
      td.appendChild(inp);
      trD.appendChild(td);
      return inp;
    });

    const tdSum = el("td", "hl");
    const tdAvg = el("td", "hl");
    const tdIf = el("td", "hl");
    trD.append(tdSum, tdAvg, tdIf);
    table.append(trH, trD);
    wrap.appendChild(table);

    const extraOut = el("div", "sim-output");

    function recalc() {
      const vals = inputs.map(function (i) { return Number(i.value) || 0; });
      const sum = vals[0] + vals[1] + vals[2];
      const avg = +(sum / 3).toFixed(1);
      const max = Math.max.apply(null, vals);
      const min = Math.min.apply(null, vals);
      const status = avg >= 78 ? "Memenuhi" : "Bimbingan";

      tdSum.textContent = String(sum);
      tdAvg.textContent = String(avg);
      tdIf.textContent = status;
      extraOut.className = "sim-output " + (avg >= 78 ? "is-ok" : "is-err");
      extraOut.textContent = "=MAX(B2:D2) → " + max + "  |  =MIN(B2:D2) → " + min + "  |  =COUNT(B2:D2) → 3 sel angka  |  Status batas 78: " + status;
    }

    inputs.forEach(function (i) { i.addEventListener("input", recalc); });
    recalc();

    box.append(head, wrap, extraOut);
    return box;
  }

  /* Simulator 3 (VIII): Mesin Fungsi Live */
  function renderFunctionMachineSim() {
    const box = el("div", "sim-card");
    const head = el("div", "sim-header");
    head.append(el("h3", "sim-title", "Lab Interaktif: Mesin Fungsi f(x)"), el("span", "sim-badge", "SIMULASI LIVE"));

    const controls = el("div", "sim-row");
    const fns = [
      { id: "add6", label: "f(x) = x + 6", calc: function (x) { return x + 6; }, expr: function (x) { return x + " + 6"; } },
      { id: "2x3", label: "f(x) = 2x + 3", calc: function (x) { return 2 * x + 3; }, expr: function (x) { return "(2 × " + x + ") + 3"; } },
      { id: "3x2", label: "f(x) = 3x - 2", calc: function (x) { return 3 * x - 2; }, expr: function (x) { return "(3 × " + x + ") - 2"; } }
    ];
    let activeFn = fns[2];

    const fnButtons = fns.map(function (fn) {
      const b = el("button", "sim-btn", fn.label);
      b.type = "button";
      b.addEventListener("click", function () {
        activeFn = fn;
        updateMachine();
      });
      controls.appendChild(b);
      return b;
    });

    const xLabel = el("label", "", "Input x =");
    xLabel.style.fontSize = "13px";
    xLabel.style.fontWeight = "700";
    const xInput = el("input", "sheet-num-input");
    xInput.type = "number";
    xInput.value = "4";
    controls.append(xLabel, xInput);

    const flow = el("div", "flow-strip");
    flow.style.marginTop = "14px";
    const nIn = el("div", "flow-step t-indigo");
    const nProc = el("div", "flow-step t-amber");
    const nOut = el("div", "flow-step t-green");
    flow.append(nIn, el("span", "flow-arrow", "→"), nProc, el("span", "flow-arrow", "→"), nOut);

    function updateMachine() {
      const x = Number(xInput.value) || 0;
      const out = activeFn.calc(x);
      fnButtons.forEach(function (b, idx) {
        b.style.background = fns[idx] === activeFn ? "var(--accent)" : "";
        b.style.color = fns[idx] === activeFn ? "#fff" : "";
      });
      nIn.replaceChildren(el("strong", "", "Masukan (Input)"), el("small", "", "x = " + x));
      nProc.replaceChildren(el("strong", "", activeFn.label), el("small", "", activeFn.expr(x)));
      nOut.replaceChildren(el("strong", "", "Keluaran (Output)"), el("small", "", String(out)));
    }

    xInput.addEventListener("input", updateMachine);
    updateMachine();

    box.append(head, controls, flow);
    return box;
  }

  /* Simulator 4 (VIII): 4-Bit Lampu Biner + Oktal Live */
  function renderBinaryLampsSim() {
    const box = el("div", "sim-card");
    const head = el("div", "sim-header");
    head.append(el("h3", "sim-title", "Lab Interaktif: Konversi Lampu Bit Biner ↔ Desimal & Oktal"), el("span", "sim-badge", "SIMULASI LIVE"));

    const weights = [8, 4, 2, 1];
    let bits = [1, 1, 0, 1];
    const lampsGrid = el("div", "lamps-grid");
    const lampRefs = [];

    const presets = el("div", "sim-row");
    presets.style.marginBottom = "12px";
    [
      { label: "Contoh Desimal 7 (0111)", arr: [0, 1, 1, 1] },
      { label: "Contoh Biner 1011 (11)", arr: [1, 0, 1, 1] },
      { label: "Contoh Lampu 1101 (13)", arr: [1, 1, 0, 1] }
    ].forEach(function (p) {
      const b = el("button", "sim-btn", p.label);
      b.type = "button";
      b.addEventListener("click", function () {
        bits = p.arr.slice();
        syncLamps();
      });
      presets.appendChild(b);
    });

    const out = el("div", "sim-output is-ok");

    function syncLamps() {
      let dec = 0;
      const parts = [];
      bits.forEach(function (b, idx) {
        dec += b * weights[idx];
        parts.push("(" + b + "×" + weights[idx] + ")");
        const ref = lampRefs[idx];
        ref.btn.classList.toggle("is-on", Boolean(b));
        ref.btn.setAttribute("aria-pressed", String(Boolean(b)));
        ref.val.textContent = "Bit: " + b;
        ref.st.textContent = b ? "MENYALA" : "MATI";
      });
      const oct = dec.toString(8);
      out.textContent = "Biner: " + bits.join("") + "  =  " + parts.join(" + ") + "  =  Desimal " + dec + "  |  Oktal (basis 8): " + oct;
    }

    weights.forEach(function (w, idx) {
      const col = document.createElement("div");
      const btn = el("button", "lamp-btn");
      btn.type = "button";
      const val = el("strong", "", "");
      const st = el("small", "", "");
      btn.append(val, st);
      btn.addEventListener("click", function () {
        bits[idx] = bits[idx] ? 0 : 1;
        syncLamps();
      });
      lampRefs.push({ btn: btn, val: val, st: st });
      col.append(btn, el("span", "lamp-weight", "Bobot: " + w));
      lampsGrid.appendChild(col);
    });

    syncLamps();
    box.append(head, presets, lampsGrid, out);
    return box;
  }

  /* Simulator 5 (VIII): Stack (LIFO) vs Queue (FIFO) Live */
  function renderStackQueueSim() {
    const box = el("div", "sim-card");
    const head = el("div", "sim-header");
    head.append(el("h3", "sim-title", "Lab Interaktif: Bandingkan Stack (LIFO) vs Queue (FIFO)"), el("span", "sim-badge", "SIMULASI LIVE"));

    const stackData = ["Kardus A", "Kardus B", "Kardus C"];
    const queueData = ["Siswa 1", "Siswa 2", "Siswa 3"];
    let stackCounter = 4;
    let queueCounter = 4;

    const sqGrid = el("div", "sq-grid");

    // Stack pane
    const sPane = el("div", "sq-pane");
    sPane.appendChild(el("h4", "", "Tumpukan (Stack — LIFO: Terakhir Masuk, Pertama Keluar)"));
    const sBtns = el("div", "sim-row");
    const sPush = el("button", "sim-btn", "+ Tumpuk (Push)");
    const sPop = el("button", "sim-btn", "↑ Ambil Atas (Pop)");
    sPush.type = "button"; sPop.type = "button";
    sBtns.append(sPush, sPop);
    const sList = el("div", "sq-items is-stack");
    const sLog = el("div", "sim-output");
    sLog.textContent = "Paling atas saat ini: Kardus C (yang terakhir masuk).";

    function renderStack() {
      sList.replaceChildren();
      if (!stackData.length) { sList.appendChild(el("small", "", "Tumpukan kosong.")); return; }
      stackData.forEach(function (it, idx) {
        const chip = el("div", "sq-chip", it + (idx === stackData.length - 1 ? " ← ATAS (Keluar 1)" : ""));
        sList.appendChild(chip);
      });
    }
    sPush.addEventListener("click", function () {
      const name = "Kardus " + String.fromCharCode(64 + stackCounter++);
      stackData.push(name);
      sLog.textContent = "Masuk ke paling atas: " + name + ".";
      renderStack();
    });
    sPop.addEventListener("click", function () {
      if (!stackData.length) { sLog.textContent = "Tumpukan sudah kosong!"; return; }
      const popped = stackData.pop();
      sLog.textContent = "Diambil (LIFO): " + popped + " (elemen terakhir yang masuk).";
      renderStack();
    });
    renderStack();
    sPane.append(sBtns, sList, sLog);

    // Queue pane
    const qPane = el("div", "sq-pane");
    qPane.appendChild(el("h4", "", "Antrean (Queue — FIFO: Pertama Masuk, Pertama Keluar)"));
    const qBtns = el("div", "sim-row");
    const qEnq = el("button", "sim-btn", "+ Masuk Antrean");
    const qDeq = el("button", "sim-btn", "→ Layani Depan");
    qEnq.type = "button"; qDeq.type = "button";
    qBtns.append(qEnq, qDeq);
    const qList = el("div", "sq-items is-queue");
    const qLog = el("div", "sim-output");
    qLog.textContent = "Paling depan saat ini: Siswa 1 (dilayani pertama).";

    function renderQueue() {
      qList.replaceChildren();
      if (!queueData.length) { qList.appendChild(el("small", "", "Antrean kosong.")); return; }
      queueData.forEach(function (it, idx) {
        const chip = el("div", "sq-chip", (idx === 0 ? "★ " : "") + it);
        qList.appendChild(chip);
      });
    }
    qEnq.addEventListener("click", function () {
      const name = "Siswa " + queueCounter++;
      queueData.push(name);
      qLog.textContent = name + " masuk di belakang antrean.";
      renderQueue();
    });
    qDeq.addEventListener("click", function () {
      if (!queueData.length) { qLog.textContent = "Antrean sudah kosong!"; return; }
      const served = queueData.shift();
      qLog.textContent = "Dilayani (FIFO): " + served + " (yang paling awal datang).";
      renderQueue();
    });
    renderQueue();
    qPane.append(qBtns, qList, qLog);

    sqGrid.append(sPane, qPane);
    box.append(head, sqGrid);
    return box;
  }

  /* SVG Visuals */
  function renderMatchstickSvg() {
    const fig = el("figure", "visual-box");
    const svg = svgEl("svg", { viewBox: "0 0 560 118", class: "svg-art", role: "img", "aria-label": "Pola batang korek api segitiga berhimpit: 3, 5, 7, 9" });
    function draw(startX, count, label) {
      const side = 36, baseY = 76, topY = 44;
      for (let i = 0; i < count; i++) {
        const x0 = startX + i * side;
        svg.appendChild(svgEl("polygon", {
          points: x0 + "," + baseY + " " + (x0 + side / 2) + "," + topY + " " + (x0 + side) + "," + baseY,
          fill: "none", stroke: "#0f6b72", "stroke-width": 3, "stroke-linejoin": "round"
        }));
      }
      svg.appendChild(svgEl("text", { x: startX + (count * side) / 2, y: 100, "text-anchor": "middle", fill: "#161922", "font-size": 12, "font-weight": 700 }, label));
    }
    draw(28, 1, "Pola 1 (3 btg)");
    draw(122, 2, "Pola 2 (5 btg)");
    draw(250, 3, "Pola 3 (7 btg)");
    svg.appendChild(svgEl("rect", { x: 408, y: 32, width: 128, height: 54, rx: 12, fill: "#eaf8f8", stroke: "#0f6b72", "stroke-width": 2, "stroke-dasharray": "5 4" }));
    svg.appendChild(svgEl("text", { x: 472, y: 55, "text-anchor": "middle", fill: "#0a4e54", "font-size": 13, "font-weight": 800 }, "Pola 4 = 9 btg"));
    svg.appendChild(svgEl("text", { x: 472, y: 73, "text-anchor": "middle", fill: "#0f6b72", "font-size": 11, "font-weight": 700 }, "(selalu +2 btg)"));
    fig.append(svg, el("figcaption", "visual-cap", "Pola segitiga berhimpit selalu bertambah +2 batang korek api setiap naik satu pola."));
    return fig;
  }

  function renderRouteMapSvg() {
    const fig = el("figure", "visual-box");
    const svg = svgEl("svg", { viewBox: "0 0 560 190", class: "svg-art", role: "img", "aria-label": "Peta rute perjalanan Asrama ke Kampus" });
    [
      { x1: 75, y1: 95, x2: 220, y2: 40, label: "300 m", lx: 135, ly: 56, hi: true },
      { x1: 220, y1: 40, x2: 375, y2: 95, label: "250 m", lx: 308, ly: 56, hi: true },
      { x1: 75, y1: 95, x2: 220, y2: 150, label: "200 m", lx: 135, ly: 138, hi: false },
      { x1: 220, y1: 150, x2: 375, y2: 95, label: "450 m", lx: 308, ly: 138, hi: false },
      { x1: 220, y1: 40, x2: 220, y2: 150, label: "100 m", lx: 248, ly: 98, hi: false },
      { x1: 375, y1: 95, x2: 495, y2: 95, label: "150 m", lx: 435, ly: 82, hi: true }
    ].forEach(function (e) {
      svg.appendChild(svgEl("line", { x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, stroke: e.hi ? "#0f6b72" : "#9aa3b2", "stroke-width": e.hi ? 3.5 : 2 }));
      svg.appendChild(svgEl("rect", { x: e.lx - 24, y: e.ly - 12, width: 48, height: 18, rx: 6, fill: e.hi ? "#eaf8f8" : "#f3f2ee", stroke: e.hi ? "#0f6b72" : "#cfcec5" }));
      svg.appendChild(svgEl("text", { x: e.lx, y: e.ly + 1, "text-anchor": "middle", fill: "#161922", "font-size": 10.5, "font-weight": 800 }, e.label));
    });
    [
      { x: 75, y: 95, l: "Asrama" }, { x: 220, y: 40, l: "Utara" }, { x: 220, y: 150, l: "Selatan" },
      { x: 375, y: 95, l: "Simpang" }, { x: 495, y: 95, l: "Kampus" }
    ].forEach(function (n) {
      svg.appendChild(svgEl("circle", { cx: n.x, cy: n.y, r: 26, fill: "#fff", stroke: "#0f6b72", "stroke-width": 2.5 }));
      svg.appendChild(svgEl("text", { x: n.x, y: n.y + 4, "text-anchor": "middle", fill: "#161922", "font-size": 11, "font-weight": 800 }, n.l));
    });
    fig.append(svg, el("figcaption", "visual-cap", "Rute hijau (Asrama → Utara → Simpang → Kampus) = 300 + 250 + 150 = 700 m (paling efisien)."));
    return fig;
  }

  function renderCellTable() {
    const fig = el("figure", "visual-box");
    const wrap = el("div", "data-table-wrap");
    const table = el("table", "sheet-grid");
    [
      ["", "A", "B", "C"],
      ["1", "Kode", "Nama Barang", "Stok"],
      ["2", "P01", "Penghapus", "45"],
      ["3", "P02", "Penggaris", "30"],
      ["4", "P03", "Spidol", "25"]
    ].forEach(function (r, rIdx) {
      const tr = document.createElement("tr");
      r.forEach(function (val, cIdx) {
        const cell = el(rIdx === 0 || cIdx === 0 ? "th" : "td", "", val);
        if (rIdx === 3 && cIdx === 3) cell.className = "hl";
        tr.appendChild(cell);
      });
      table.appendChild(tr);
    });
    wrap.appendChild(table);
    fig.append(wrap, el("figcaption", "visual-cap", "Stok '30' (Penggaris) berada di pertemuan Kolom C dan Baris 3 → alamat sel C3."));
    return fig;
  }

  function renderBarChartKantinSvg() {
    const fig = el("figure", "visual-box");
    const svg = svgEl("svg", { viewBox: "0 0 540 218", class: "svg-art", role: "img", "aria-label": "Grafik batang penjualan makanan sehat di kantin" });
    const data = [
      { l: "Roti", v: 40, c: "#3b82f6" }, { l: "Susu", v: 28, c: "#10b981" },
      { l: "Air Mineral", v: 50, c: "#f59e0b" }, { l: "Biskuit", v: 18, c: "#8b5cf6" }, { l: "Buah", v: 32, c: "#ef4444" }
    ];
    const baseY = 172, maxH = 122, maxV = 60;
    [0, 20, 40, 60].forEach(function (t) {
      const y = baseY - (t / maxV) * maxH;
      svg.appendChild(svgEl("line", { x1: 58, y1: y, x2: 510, y2: y, stroke: "#e3e2dc" }));
      svg.appendChild(svgEl("text", { x: 48, y: y + 4, "text-anchor": "end", fill: "#687082", "font-size": 11 }, t));
    });
    svg.appendChild(svgEl("text", { x: 285, y: 24, "text-anchor": "middle", fill: "#161922", "font-size": 13, "font-weight": 800 }, "Contoh Grafik Penjualan Makanan Sehat di Kantin"));
    data.forEach(function (d, i) {
      const w = 52, x = 84 + i * 86, h = (d.v / maxV) * maxH, y = baseY - h;
      svg.appendChild(svgEl("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: d.c }));
      svg.appendChild(svgEl("text", { x: x + w / 2, y: y - 6, "text-anchor": "middle", fill: "#161922", "font-size": 12, "font-weight": 800 }, d.v));
      svg.appendChild(svgEl("text", { x: x + w / 2, y: baseY + 18, "text-anchor": "middle", fill: "#434957", "font-size": 11.5, "font-weight": 700 }, d.l));
    });
    fig.append(svg, el("figcaption", "visual-cap", "Terbanyak: Air Mineral (50) • Paling sedikit: Biskuit (18) • Selisih: 50 − 18 = 32."));
    return fig;
  }

  function renderVlookupTable() {
    const fig = el("figure", "visual-box");
    const wrap = el("div", "data-table-wrap");
    const table = el("table", "sheet-grid");
    [
      ["", "A", "B", "C", "D", "E", "F", "G"],
      ["1", "No", "Kode", "Jenis Alat", "Unit", "", "Kode", "Jenis Alat"],
      ["2", "1", "A02", "=VLOOKUP(B2;$F$2:$G$3;2;FALSE)", "8", "", "A01", "Proyektor"],
      ["3", "2", "A01", "...", "4", "", "A02", "Printer"],
      ["4", "3", "A01", "...", "6", "", "", ""],
      ["5", "", "Total A01:", "", "=SUMIFS(D2:D4;B2:B4;\"A01\")", "", "", ""]
    ].forEach(function (r, rIdx) {
      const tr = document.createElement("tr");
      r.forEach(function (val, cIdx) {
        const cell = el(rIdx === 0 || cIdx === 0 ? "th" : "td", "", val);
        if ((rIdx === 2 && cIdx === 3) || (rIdx === 5 && cIdx === 4)) cell.className = "hl";
        tr.appendChild(cell);
      });
      table.appendChild(tr);
    });
    wrap.appendChild(table);
    fig.append(wrap, el("figcaption", "visual-cap", "Hasil C2 = 'Printer'  |  Hasil D5 = 4 + 6 = 10."));
    return fig;
  }

  function renderLineChartSuhuSvg() {
    const fig = el("figure", "visual-box");
    const svg = svgEl("svg", { viewBox: "0 0 540 218", class: "svg-art", role: "img", "aria-label": "Grafik garis suhu udara siang hari Senin hingga Jumat" });
    const pts = [
      { d: "Senin", v: 28 }, { d: "Selasa", v: 30 }, { d: "Rabu", v: 29 }, { d: "Kamis", v: 32 }, { d: "Jumat", v: 31 }
    ];
    const minV = 25, maxV = 35, baseY = 170, topY = 46, span = baseY - topY;
    [25, 27.5, 30, 32.5, 35].forEach(function (t) {
      const y = baseY - ((t - minV) / (maxV - minV)) * span;
      svg.appendChild(svgEl("line", { x1: 60, y1: y, x2: 500, y2: y, stroke: "#e3e2dc" }));
      svg.appendChild(svgEl("text", { x: 50, y: y + 4, "text-anchor": "end", fill: "#687082", "font-size": 10.5 }, t));
    });
    svg.appendChild(svgEl("text", { x: 280, y: 24, "text-anchor": "middle", fill: "#161922", "font-size": 13, "font-weight": 800 }, "Contoh Grafik Garis Suhu Udara Siang Hari (°C)"));
    const coords = pts.map(function (p, i) {
      return { x: 96 + i * 92, y: baseY - ((p.v - minV) / (maxV - minV)) * span, d: p.d, v: p.v };
    });
    svg.appendChild(svgEl("polyline", { points: coords.map(function (c) { return c.x + "," + c.y; }).join(" "), fill: "none", stroke: "#156649", "stroke-width": 3 }));
    coords.forEach(function (c) {
      const peak = c.v === 32;
      svg.appendChild(svgEl("circle", { cx: c.x, cy: c.y, r: peak ? 6.5 : 5, fill: peak ? "#6d28d9" : "#156649", stroke: "#fff", "stroke-width": 2 }));
      svg.appendChild(svgEl("text", { x: c.x, y: c.y - 10, "text-anchor": "middle", fill: "#161922", "font-size": 11.5, "font-weight": 800 }, c.v + "°"));
      svg.appendChild(svgEl("text", { x: c.x, y: baseY + 18, "text-anchor": "middle", fill: "#434957", "font-size": 11.5, "font-weight": 700 }, c.d));
    });
    fig.append(svg, el("figcaption", "visual-cap", "Line Chart menyoroti tren harian — titik tertinggi terjadi pada hari Kamis (32°C)."));
    return fig;
  }

  function renderVisual(vis) {
    if (!vis) return null;
    switch (vis.type) {
      case "four-pillars": return renderFourPillars();
      case "flow": return renderFlow(vis);
      case "dual-cards": return renderDualCards(vis);
      case "email-validator-sim": return renderEmailValidatorSim();
      case "spreadsheet-sim": return renderSpreadsheetSim();
      case "function-machine-sim": return renderFunctionMachineSim();
      case "binary-lamps": return renderBinaryLampsSim();
      case "stack-queue-sim": return renderStackQueueSim();
      case "matchstick-pattern": return renderMatchstickSvg();
      case "route-map": return renderRouteMapSvg();
      case "cell-table": return renderCellTable();
      case "bar-chart-kantin": return renderBarChartKantinSvg();
      case "vlookup-table": return renderVlookupTable();
      case "line-chart-suhu": return renderLineChartSuhuSvg();
      default: return null;
    }
  }

  /* 4 Study Modes */
  function renderReading(topic) {
    readingView.replaceChildren();
    tocList.replaceChildren();
    readingView.appendChild(el("p", "study-lead", topic.intro));

    topic.sections.forEach(function (sec, idx) {
      const secId = "subbab-" + idx;
      const tocA = el("a", "toc-link", (idx + 1) + ". " + sec.title);
      tocA.href = "#" + secId;
      tocA.addEventListener("click", function (ev) {
        ev.preventDefault();
        setMode("reading");
        const target = document.getElementById(secId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      tocList.appendChild(tocA);

      const block = el("section", "lesson-section");
      block.id = secId;
      const hd = el("div", "lesson-sec-head");
      hd.appendChild(el("h2", "", sec.title));
      if (sec.soalTag) hd.appendChild(el("span", "soal-tag", "Kisi-kisi: " + sec.soalTag));
      block.appendChild(hd);

      (sec.paragraphs || []).forEach(function (p) { block.appendChild(el("p", "", p)); });
      const vis = renderVisual(sec.visual);
      if (vis) block.appendChild(vis);
      if (sec.table) block.appendChild(renderDataTable(sec.table.headers, sec.table.rows));

      if (sec.bullets && sec.bullets.length) {
        const ul = el("ul", "lesson-bullets");
        sec.bullets.forEach(function (b) { ul.appendChild(el("li", "", b)); });
        block.appendChild(ul);
      }

      if (sec.callout) {
        const box = el("aside", "callout-card" + (sec.callout.isTrap ? " is-trap" : ""));
        box.appendChild(el("p", "callout-title", (sec.callout.isTrap ? "⚠️ " : "💡 ") + sec.callout.title));
        const ul = document.createElement("ul");
        (sec.callout.items || []).forEach(function (it) { ul.appendChild(el("li", "", it)); });
        box.appendChild(ul);
        block.appendChild(box);
      }

      readingView.appendChild(block);
    });

    const quizToc = el("a", "toc-link", "→ Latihan Soal PG (" + topic.practice.length + ")");
    quizToc.href = "#latihan-zone";
    quizToc.addEventListener("click", function (ev) {
      ev.preventDefault();
      document.getElementById("latihan-zone").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    tocList.appendChild(quizToc);
  }

  function renderConceptTree(topic) {
    mindmapView.replaceChildren();
    const tree = el("div", "concept-tree");
    tree.appendChild(el("div", "tree-root", topic.unit + " • " + topic.title));
    const nodes = el("div", "tree-nodes");
    topic.mindmap.forEach(function (branch) {
      const node = el("article", "tree-node");
      node.appendChild(el("h3", "", branch.title));
      const ul = document.createElement("ul");
      branch.items.forEach(function (it) { ul.appendChild(el("li", "", it)); });
      node.appendChild(ul);
      nodes.appendChild(node);
    });
    tree.appendChild(nodes);
    mindmapView.appendChild(tree);
  }

  function renderFlashcards(topic) {
    flashcardsView.replaceChildren();
    const deck = (topic.flashcards || []).slice();
    if (!deck.length) {
      flashcardsView.appendChild(el("p", "", "Belum ada kartu flashcard untuk topik ini."));
      return;
    }

    let index = 0;
    let flipped = false;

    const stage = el("div", "flashcard-stage");
    const meta = el("div", "flashcard-meta");
    const counter = el("span");
    const helper = el("span", "", "Ketuk kartu untuk membalik pertanyaan ↔ jawaban");
    meta.append(counter, helper);

    const cardBtn = el("button", "flashcard-box");
    cardBtn.type = "button";
    const sideTag = el("span", "fc-side-tag");
    const textNode = el("p", "fc-text");
    const hintNode = el("p", "fc-hint");
    cardBtn.append(sideTag, textNode, hintNode);

    const actions = el("div", "flashcard-actions");
    const prevBtn = el("button", "btn-outline", "← Sebelumnya");
    const flipBtn = el("button", "btn-solid", "Balik Kartu");
    const nextBtn = el("button", "btn-outline", "Berikutnya →");
    const shuffleBtn = el("button", "btn-outline", "Acak Urutan");
    [prevBtn, flipBtn, nextBtn, shuffleBtn].forEach(function (b) { b.type = "button"; });
    actions.append(prevBtn, flipBtn, nextBtn, shuffleBtn);

    function drawCard() {
      const item = deck[index];
      counter.textContent = "Kartu " + (index + 1) + " dari " + deck.length;
      cardBtn.classList.toggle("is-flipped", flipped);
      sideTag.textContent = flipped ? "JAWABAN / INTI KONSEP" : "PERTANYAAN HAFALAN";
      textNode.textContent = flipped ? item.back : item.front;
      hintNode.textContent = flipped ? "Ketuk lagi untuk kembali ke pertanyaan" : "Coba jawab dalam hati dulu, lalu ketuk untuk cek";
    }

    function flip() { flipped = !flipped; drawCard(); }
    cardBtn.addEventListener("click", flip);
    flipBtn.addEventListener("click", flip);
    prevBtn.addEventListener("click", function () {
      index = (index - 1 + deck.length) % deck.length;
      flipped = false;
      drawCard();
    });
    nextBtn.addEventListener("click", function () {
      index = (index + 1) % deck.length;
      flipped = false;
      drawCard();
    });
    shuffleBtn.addEventListener("click", function () {
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
      }
      index = 0;
      flipped = false;
      drawCard();
    });

    drawCard();
    stage.append(meta, cardBtn, actions);
    flashcardsView.appendChild(stage);
  }

  function renderEssays(topic) {
    essaysView.replaceChildren();
    const essays = topic.essays || [];
    essaysTabBtn.hidden = essays.length === 0;
    if (!essays.length) return;

    essaysView.appendChild(el("p", "study-lead", "Latih kemampuan menulis jawaban uraian di buku catatanmu terlebih dahulu, lalu buka poin kunci di bawah untuk mencocokkan."));
    const stack = el("div", "essay-stack");
    essays.forEach(function (item) {
      const card = el("article", "essay-item");
      card.append(el("span", "essay-badge", item.badge), el("p", "essay-q", item.prompt));
      const det = el("details", "essay-toggle");
      det.appendChild(el("summary", "", "Buka poin kunci jawaban"));
      const key = el("div", "essay-key");
      const ul = document.createElement("ul");
      item.answerPoints.forEach(function (pt) { ul.appendChild(el("li", "", pt)); });
      key.appendChild(ul);
      det.appendChild(key);
      card.appendChild(det);
      stack.appendChild(card);
    });
    essaysView.appendChild(stack);
  }

  /* Rich A/B/C/D Quiz Engine */
  function renderQuiz(cls, topic) {
    practiceList.replaceChildren();
    const key = topicKey(cls.id, topic.id);
    if (!state.quiz[key]) state.quiz[key] = {};
    const letters = ["A", "B", "C", "D"];

    function updateScores() {
      let correct = 0;
      let answered = 0;
      topic.practice.forEach(function (q, idx) {
        if (state.quiz[key][idx] !== undefined) {
          answered++;
          if (state.quiz[key][idx] === q.answer) correct++;
        }
      });
      practiceScore.textContent = "Skor: " + correct + " / " + topic.practice.length + " (" + answered + " dijawab)";
      sidebarQuizStat.textContent = "Kuis: " + correct + " / " + topic.practice.length + " benar";
      refreshProgressUI(cls);
    }

    topic.practice.forEach(function (item, idx) {
      const card = el("article", "q-card");
      const top = el("div", "q-top");
      top.appendChild(el("span", "q-num", "SOAL " + String(idx + 1).padStart(2, "0")));
      if (item.soalRef) top.appendChild(el("span", "q-tag", item.soalRef));
      if (item.bloom) top.appendChild(el("span", "q-tag", "Ranah " + item.bloom));

      const qText = el("p", "q-text", item.question);
      const optWrap = el("div", "q-options");
      const fb = el("div", "q-feedback");
      fb.hidden = true;

      const btns = item.options.map(function (optText, optIdx) {
        const b = el("button", "q-opt-btn");
        b.type = "button";
        b.append(el("span", "opt-letter", letters[optIdx] || String(optIdx + 1)), el("span", "", optText));
        b.addEventListener("click", function () {
          state.quiz[key][idx] = optIdx;
          saveState();
          applySelection(optIdx);
          updateScores();
        });
        optWrap.appendChild(b);
        return b;
      });

      function applySelection(chosenIdx) {
        const isCorrect = chosenIdx === item.answer;
        btns.forEach(function (b, bIdx) {
          b.disabled = true;
          b.classList.remove("is-correct", "is-wrong");
          if (bIdx === item.answer) b.classList.add("is-correct");
          else if (bIdx === chosenIdx) b.classList.add("is-wrong");
        });
        fb.hidden = false;
        fb.className = "q-feedback " + (isCorrect ? "is-ok" : "is-err");
        fb.textContent = (isCorrect ? "✓ Tepat! " : "✗ Belum tepat (Jawaban: " + letters[item.answer] + "). ") + item.feedback;
      }

      if (state.quiz[key][idx] !== undefined) {
        applySelection(state.quiz[key][idx]);
      }

      card.append(top, qText, optWrap, fb);
      practiceList.appendChild(card);
    });

    updateScores();
  }

  function setMode(view) {
    readingView.hidden = view !== "reading";
    mindmapView.hidden = view !== "mindmap";
    flashcardsView.hidden = view !== "flashcards";
    essaysView.hidden = view !== "essays";
    modeTabs.forEach(function (tab) {
      const act = tab.dataset.view === view;
      tab.classList.toggle("is-active", act);
      tab.setAttribute("aria-selected", String(act));
    });
  }

  function syncCompleteButton(cls, topic) {
    const isDone = Boolean(state.completed[topicKey(cls.id, topic.id)]);
    toggleCompleteBtn.classList.toggle("is-done", isDone);
    toggleCompleteBtn.setAttribute("aria-pressed", String(isDone));
    toggleCompleteBtn.firstElementChild.textContent = isDone ? "✓" : "○";
    toggleCompleteLabel.textContent = isDone ? "Sudah Selesai" : "Tandai Selesai";
  }

  function renderSidebarTopicNav(cls, currentIndex) {
    sidebarTopicNav.replaceChildren();
    if (currentIndex > 0) {
      const prev = cls.topics[currentIndex - 1];
      const a = el("a", "side-topic-link");
      a.href = "#kelas/" + cls.id + "/materi/" + prev.id;
      a.append(el("span", "", "← " + prev.unit), el("span", "", prev.num));
      sidebarTopicNav.appendChild(a);
    }
    if (currentIndex < cls.topics.length - 1) {
      const next = cls.topics[currentIndex + 1];
      const a = el("a", "side-topic-link");
      a.href = "#kelas/" + cls.id + "/materi/" + next.id;
      a.append(el("span", "", next.unit + " →"), el("span", "", next.num));
      sidebarTopicNav.appendChild(a);
    }
  }

  function openTopic(cls, topicId) {
    const idx = cls.topics.findIndex(function (t) { return t.id === topicId; });
    if (idx === -1) {
      location.hash = "#kelas/" + cls.id + "/materi";
      return;
    }
    const topic = cls.topics[idx];
    activeTopicId = topic.id;

    detailHeading.replaceChildren();
    const meta = el("div", "banner-meta");
    meta.append(el("span", "num-chip", topic.num), el("span", "unit-label", topic.unit), el("span", "soal-pill", topic.count));
    detailHeading.append(meta, el("h1", "", topic.title), el("p", "", topic.intro));

    const chips = el("div", "banner-chips");
    chips.append(
      el("span", "meta-chip", "Cakupan Kisi-kisi: " + topic.soalRef),
      el("span", "meta-chip", "Acuan: " + topic.source)
    );
    detailHeading.appendChild(chips);

    syncCompleteButton(cls, topic);
    renderSidebarTopicNav(cls, idx);
    renderReading(topic);
    renderConceptTree(topic);
    renderFlashcards(topic);
    renderEssays(topic);
    renderQuiz(cls, topic);
    setMode("reading");

    homeView.hidden = true;
    detailView.hidden = false;
    document.title = topic.title + " — " + cls.shortName + " | " + portal.brand;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showClassHome(cls, scrollTarget) {
    activeTopicId = null;
    detailView.hidden = true;
    homeView.hidden = false;
    renderSyllabus(cls, searchInput.value);
    refreshProgressUI(cls);
    document.title = portal.brand + " — " + cls.shortName + " | " + portal.school;
    if (scrollTarget) {
      window.setTimeout(function () {
        scrollTarget.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function route() {
    const hash = location.hash || "";
    const detailMatch = hash.match(/^#kelas\/([a-z0-9-]+)\/materi\/([a-z0-9-]+)$/);
    if (detailMatch) {
      const cls = getClassById(detailMatch[1]);
      applyClassContext(cls);
      openTopic(cls, detailMatch[2]);
      return;
    }

    const kisiMatch = hash.match(/^#kelas\/([a-z0-9-]+)\/kisi-kisi$/);
    if (kisiMatch) {
      const cls = getClassById(kisiMatch[1]);
      applyClassContext(cls);
      showClassHome(cls, blueprintSection);
      return;
    }

    const matMatch = hash.match(/^#kelas\/([a-z0-9-]+)\/materi$/);
    if (matMatch) {
      const cls = getClassById(matMatch[1]);
      applyClassContext(cls);
      showClassHome(cls, syllabusSection);
      return;
    }

    const classMatch = hash.match(/^#kelas\/([a-z0-9-]+)$/);
    if (classMatch) {
      const cls = getClassById(classMatch[1]);
      if (cls.id !== activeClassId) {
        searchInput.value = "";
        kisiSearch.value = "";
        activeKisiFilter = "ALL";
      }
      applyClassContext(cls);
      showClassHome(cls, null);
      return;
    }

    const defaultCls = getClassById(portal.defaultClassId);
    applyClassContext(defaultCls);
    showClassHome(defaultCls, null);
  }

  modeTabs.forEach(function (tab) {
    tab.addEventListener("click", function () { setMode(tab.dataset.view); });
  });

  backButton.addEventListener("click", function () {
    location.hash = "#kelas/" + activeClassId + "/materi";
  });

  toggleCompleteBtn.addEventListener("click", function () {
    if (!activeTopicId) return;
    const cls = getClassById(activeClassId);
    const topic = cls.topics.find(function (t) { return t.id === activeTopicId; });
    if (!topic) return;
    const k = topicKey(cls.id, topic.id);
    state.completed[k] = !state.completed[k];
    saveState();
    syncCompleteButton(cls, topic);
    refreshProgressUI(cls);
  });

  resetQuizBtn.addEventListener("click", function () {
    if (!activeTopicId) return;
    const cls = getClassById(activeClassId);
    const topic = cls.topics.find(function (t) { return t.id === activeTopicId; });
    if (!topic) return;
    state.quiz[topicKey(cls.id, topic.id)] = {};
    saveState();
    renderQuiz(cls, topic);
  });

  searchInput.addEventListener("input", function () {
    renderSyllabus(getClassById(activeClassId), searchInput.value);
  });

  kisiSearch.addEventListener("input", function () {
    renderKisiRows(getClassById(activeClassId));
  });

  copyLinkBtn.addEventListener("click", function () {
    const url = location.origin && location.origin !== "null"
      ? location.origin + location.pathname + "#kelas/" + activeClassId
      : location.href.split("#")[0] + "#kelas/" + activeClassId;

    function done() {
      copyLinkLabel.textContent = "Link Tersalin!";
      window.setTimeout(function () { copyLinkLabel.textContent = "Bagikan Kelas"; }, 1800);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { window.prompt("Salin tautan kelas:", url); });
    } else {
      window.prompt("Salin tautan kelas:", url);
    }
  });

  window.addEventListener("hashchange", route);
  route();
})();
