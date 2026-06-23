const dataset = {
  title: "2026 - 2027年安城院专业分布",
  campuses: ["新桥校区", "新站校区"],
  totalColleges: 9,
  totalMajors: 39,
  colleges: [
    {
      name: "智能制造与交通学院",
      campus: "新桥校区",
      majors: ["无人机应用技术", "城市轨道交通运营管理", "城市轨道车辆应用技术", "城市轨道交通机电技术", "城市轨道交通通信信号技术", "汽车制造与试验技术", "新能源汽车技术", "机电一体化技术"],
      majorCount: 8
    },
    {
      name: "数字创意学院",
      campus: "新站校区",
      majors: ["数字媒体技术", "虚拟现实技术应用", "服装设计与工艺", "室内艺术设计", "广告艺术设计"],
      majorCount: 5
    },
    {
      name: "民政管理学院",
      campus: "新站校区",
      majors: ["现代殡葬技术与管理", "人力资源管理", "社会工作", "现代家政服务与管理"],
      majorCount: 4
    },
    {
      name: "智慧康养学院",
      campus: "新站校区",
      majors: ["婴幼儿托育服务与管理", "护理", "康复治疗技术", "智慧健康养老服务与管理", "老年保健与管理"],
      majorCount: 5
    },
    {
      name: "城市建设学院",
      campus: "新桥校区",
      majors: ["园林技术", "建筑装饰工程技术", "建筑工程技术", "智慧城市管理技术", "环境工程技术"],
      majorCount: 5
    },
    {
      name: "学前与特殊教育学院",
      campus: "新站校区",
      majors: ["学前教育", "特殊教育"],
      majorCount: 2
    },
    {
      name: "现代商旅学院",
      campus: "新桥校区",
      majors: ["电子商务", "现代物流管理", "旅游管理", "烹饪工艺与营养"],
      majorCount: 4
    },
    {
      name: "数智财经学院",
      campus: "新站校区",
      majors: ["大数据与会计", "大数据与财务管理"],
      majorCount: 2
    },
    {
      name: "人工智能学院",
      campus: "新桥校区",
      majors: ["计算机应用技术", "大数据技术", "电子信息工程技术", "人工智能技术应用"],
      majorCount: 4
    }
  ]
};

const state = {
  campus: "全部校区",
  sortDesc: true,
  hovered: null,
  selected: null,
  rotationY: -0.7,
  tilt: 0.88,
  drag: false,
  pointerX: 0,
  pointerY: 0
};

const campusColors = {
  "新桥校区": {
    glow: "rgba(102, 229, 255, 0.28)",
    top: "#79f0ff",
    left: "#3fd7f0",
    right: "#1a96bf",
    line: "rgba(102, 229, 255, 0.55)"
  },
  "新站校区": {
    glow: "rgba(157, 131, 255, 0.24)",
    top: "#baa7ff",
    left: "#9c7cff",
    right: "#654bf2",
    line: "rgba(190, 173, 255, 0.58)"
  }
};

const heroMetrics = document.getElementById("heroMetrics");
const campusFilters = document.getElementById("campusFilters");
const sortButton = document.getElementById("sortButton");
const campusOverview = document.getElementById("campusOverview");
const collegeGrid = document.getElementById("collegeGrid");
const detailTitle = document.getElementById("detailTitle");
const detailCampus = document.getElementById("detailCampus");
const detailCount = document.getElementById("detailCount");
const detailRank = document.getElementById("detailRank");
const majorList = document.getElementById("majorList");
const canvas = document.getElementById("sceneCanvas");
const ctx = canvas.getContext("2d");

let bars = [];
let animationFrame = null;

function slugCampus(campus) {
  return campus === "新桥校区" ? "newbridge" : "xinzhan";
}

function formatRank(index) {
  return String(index + 1).padStart(2, "0");
}

function getFilteredColleges() {
  const filtered = dataset.colleges.filter((college) => {
    return state.campus === "全部校区" || college.campus === state.campus;
  });
  return filtered.sort((a, b) => {
    if (state.sortDesc) {
      return b.majorCount - a.majorCount || a.name.localeCompare(b.name, "zh-CN");
    }
    return a.name.localeCompare(b.name, "zh-CN");
  });
}

function getCampusStats() {
  return dataset.campuses.map((campus) => {
    const colleges = dataset.colleges.filter((item) => item.campus === campus);
    const majors = colleges.reduce((sum, item) => sum + item.majorCount, 0);
    return { campus, colleges, majors };
  });
}

function renderHeroMetrics() {
  const campusStats = getCampusStats();
  const average = (dataset.totalMajors / dataset.totalColleges).toFixed(1);
  const metrics = [
    { value: dataset.totalColleges, label: "二级学院" },
    { value: dataset.totalMajors, label: "专业总量" },
    { value: average, label: "平均专业数" }
  ];
  heroMetrics.innerHTML = metrics.map((metric) => {
    return `<article class="metric"><span class="metric-value">${metric.value}</span><span class="metric-label">${metric.label}</span></article>`;
  }).join("");
  void campusStats;
}

function renderFilters() {
  const filters = ["全部校区", ...dataset.campuses];
  campusFilters.innerHTML = filters.map((campus) => {
    const active = campus === state.campus ? "active" : "";
    return `<button class="${active}" type="button" data-campus="${campus}">${campus}</button>`;
  }).join("");
}

function renderCampusOverview() {
  const stats = getCampusStats();
  const total = dataset.totalMajors;
  campusOverview.innerHTML = stats.map((item) => {
    const campusClass = item.campus === "新桥校区" ? "campus-newbridge" : "campus-xinzhan";
    const share = Math.round((item.majors / total) * 100);
    const topColleges = [...item.colleges].sort((a, b) => b.majorCount - a.majorCount).slice(0, 3);
    const circumference = 2 * Math.PI * 54;
    const dashOffset = circumference * (1 - share / 100);
    return `
      <article class="campus-panel ${campusClass}">
        <span class="campus-label">${item.campus}</span>
        <h3>${item.colleges.length} 个学院，${item.majors} 个专业</h3>
        <p>聚焦该校区的学院规模与专业密度，快速识别专业供给更集中的板块。</p>
        <div class="ring-wrap">
          <svg class="ring" viewBox="0 0 132 132" aria-hidden="true">
            <circle cx="66" cy="66" r="54" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"></circle>
            <circle
              class="ring-progress"
              cx="66"
              cy="66"
              r="54"
              fill="none"
              stroke-width="10"
              stroke-linecap="round"
              stroke-dasharray="${circumference.toFixed(2)}"
              stroke-dashoffset="${dashOffset.toFixed(2)}"
              transform="rotate(-90 66 66)"
            ></circle>
            <text class="ring-center" x="66" y="62" text-anchor="middle">${share}%</text>
            <text x="66" y="84" text-anchor="middle">专业占比</text>
          </svg>
          <div class="campus-breakdown">
            ${topColleges.map((college) => {
              const width = Math.max(16, Math.round((college.majorCount / item.majors) * 100));
              return `
                <div class="breakdown-row">
                  <strong>${college.name}</strong>
                  <span>${college.majorCount} 个专业</span>
                  <div class="breakdown-bar">
                    <div class="breakdown-fill" style="width:${width}%"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderCollegeGrid() {
  const colleges = getFilteredColleges();
  collegeGrid.innerHTML = colleges.map((college) => {
    const campusClass = college.campus === "新桥校区" ? "campus-newbridge" : "campus-xinzhan";
    const topMajors = college.majors.slice(0, 4);
    return `
      <article class="college-card ${campusClass}">
        <div class="college-meta">
          <div>
            <h3>${college.name}</h3>
            <p class="card-label">${college.campus}</p>
          </div>
          <span class="campus-chip">${college.campus.replace("校区", "")}</span>
        </div>
        <div class="card-count">${college.majorCount}</div>
        <div class="card-label">专业数量</div>
        <div class="card-majors">
          ${topMajors.map((major) => `<span>${major}</span>`).join("")}
        </div>
      </article>
    `;
  }).join("");
}

function renderDetail(college) {
  const sorted = [...dataset.colleges].sort((a, b) => b.majorCount - a.majorCount || a.name.localeCompare(b.name, "zh-CN"));
  const active = college || sorted[0];
  const rankIndex = sorted.findIndex((item) => item.name === active.name);
  detailTitle.textContent = active.name;
  detailCampus.textContent = active.campus;
  detailCount.textContent = active.majorCount;
  detailRank.textContent = formatRank(rankIndex);
  majorList.innerHTML = active.majors.map((major) => `<li>${major}</li>`).join("");
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function projectPoint(x, y, z, view) {
  const cosY = Math.cos(view.rotationY);
  const sinY = Math.sin(view.rotationY);
  const cosX = Math.cos(view.tilt);
  const sinX = Math.sin(view.tilt);

  const rx = x * cosY - z * sinY;
  const rz = x * sinY + z * cosY;
  const ry = y * cosX - rz * sinX;
  const depth = y * sinX + rz * cosX;
  const scale = view.fov / (view.fov + depth + 420);

  return {
    x: view.centerX + rx * scale,
    y: view.centerY - ry * scale,
    depth,
    scale
  };
}

function drawPolygon(points, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function layoutBars() {
  const colleges = getFilteredColleges();
  if (!state.selected || !colleges.some((item) => item.name === state.selected.name)) {
    state.selected = colleges[0] || dataset.colleges[0];
  }

  const gap = 170;
  const startX = -((colleges.length - 1) * gap) / 2;
  bars = colleges.map((college, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return {
      ...college,
      x: startX + col * gap + row * 35,
      z: (row - 0.5) * 190,
      width: 88,
      depth: 88,
      height: 48 + college.majorCount * 30,
      pulse: Math.random() * Math.PI * 2
    };
  });
}

function drawScene(time = 0) {
  animationFrame = requestAnimationFrame(drawScene);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);

  const view = {
    centerX: width / 2,
    centerY: height * 0.66,
    rotationY: state.rotationY,
    tilt: state.tilt,
    fov: 780
  };

  drawEnvironment(view, width, height, time);
  const surfaces = [];

  bars.forEach((bar) => {
    const selected = state.selected && state.selected.name === bar.name;
    const hovered = state.hovered && state.hovered.name === bar.name;
    const emphasis = selected || hovered ? 1 : 0;
    const lift = emphasis ? 16 : 0;
    const glow = 10 + Math.sin(time / 800 + bar.pulse) * 4 + emphasis * 10;
    const colors = campusColors[bar.campus];

    const base = [
      { x: bar.x - bar.width / 2, y: 0, z: bar.z - bar.depth / 2 },
      { x: bar.x + bar.width / 2, y: 0, z: bar.z - bar.depth / 2 },
      { x: bar.x + bar.width / 2, y: 0, z: bar.z + bar.depth / 2 },
      { x: bar.x - bar.width / 2, y: 0, z: bar.z + bar.depth / 2 }
    ];
    const top = base.map((point) => ({ ...point, y: bar.height + lift }));

    const projectedBase = base.map((point) => projectPoint(point.x, point.y, point.z, view));
    const projectedTop = top.map((point) => projectPoint(point.x, point.y, point.z, view));
    const rightFace = [projectedBase[1], projectedBase[2], projectedTop[2], projectedTop[1]];
    const leftFace = [projectedBase[0], projectedBase[3], projectedTop[3], projectedTop[0]];
    const topFace = [projectedTop[0], projectedTop[1], projectedTop[2], projectedTop[3]];

    const bbox = projectedTop.concat(projectedBase).reduce((acc, point) => {
      acc.minX = Math.min(acc.minX, point.x);
      acc.maxX = Math.max(acc.maxX, point.x);
      acc.minY = Math.min(acc.minY, point.y);
      acc.maxY = Math.max(acc.maxY, point.y);
      return acc;
    }, { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });

    surfaces.push({
      depth: projectedTop.reduce((sum, point) => sum + point.depth, 0) / projectedTop.length,
      draw() {
        ctx.save();
        ctx.shadowBlur = glow;
        ctx.shadowColor = colors.glow;
        drawPolygon(leftFace, colors.left, colors.line);
        drawPolygon(rightFace, colors.right, colors.line);
        drawPolygon(topFace, colors.top, colors.line);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = selected || hovered ? "#ffffff" : "rgba(234, 244, 255, 0.88)";
        ctx.font = selected || hovered ? "700 15px Inter, Microsoft YaHei, sans-serif" : "500 14px Inter, Microsoft YaHei, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(bar.name.replace("学院", ""), (bbox.minX + bbox.maxX) / 2, bbox.minY - 14);
        ctx.fillStyle = "rgba(203, 220, 255, 0.88)";
        ctx.font = "600 16px Inter, Microsoft YaHei, sans-serif";
        ctx.fillText(`${bar.majorCount}`, (bbox.minX + bbox.maxX) / 2, bbox.minY - 34);
        ctx.restore();

        bar.hitBox = bbox;
      }
    });
  });

  surfaces.sort((a, b) => a.depth - b.depth).forEach((surface) => surface.draw());
}

function drawEnvironment(view, width, height, time) {
  ctx.save();
  ctx.fillStyle = "rgba(9, 21, 40, 0.54)";
  ctx.fillRect(0, 0, width, height);

  const horizon = height * 0.6;
  const planePoints = [
    { x: -520, y: 0, z: -440 },
    { x: 520, y: 0, z: -440 },
    { x: 640, y: 0, z: 440 },
    { x: -640, y: 0, z: 440 }
  ].map((point) => projectPoint(point.x, point.y, point.z, view));
  drawPolygon(planePoints, "rgba(11, 29, 52, 0.74)", "rgba(94, 175, 255, 0.18)");

  ctx.strokeStyle = "rgba(118, 181, 255, 0.12)";
  ctx.lineWidth = 1;
  for (let i = -5; i <= 5; i += 1) {
    const gridA = projectPoint(i * 120, 0, -460, view);
    const gridB = projectPoint(i * 120, 0, 460, view);
    ctx.beginPath();
    ctx.moveTo(gridA.x, gridA.y);
    ctx.lineTo(gridB.x, gridB.y);
    ctx.stroke();
  }
  for (let i = -4; i <= 4; i += 1) {
    const gridA = projectPoint(-620, 0, i * 120, view);
    const gridB = projectPoint(620, 0, i * 120, view);
    ctx.beginPath();
    ctx.moveTo(gridA.x, gridA.y);
    ctx.lineTo(gridB.x, gridB.y);
    ctx.stroke();
  }

  const glowY = 90 + Math.sin(time / 1000) * 16;
  const beacon = projectPoint(0, glowY, -280, view);
  const gradient = ctx.createRadialGradient(beacon.x, beacon.y, 0, beacon.x, beacon.y, 150);
  gradient.addColorStop(0, "rgba(255, 212, 121, 0.26)");
  gradient.addColorStop(1, "rgba(255, 212, 121, 0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(beacon.x, beacon.y, 150, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(width, horizon);
  ctx.stroke();
  ctx.restore();
}

function pickBar(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const hit = [...bars].reverse().find((bar) => {
    if (!bar.hitBox) return false;
    return x >= bar.hitBox.minX && x <= bar.hitBox.maxX && y >= bar.hitBox.minY && y <= bar.hitBox.maxY;
  });
  state.hovered = hit || null;
  canvas.style.cursor = hit ? "pointer" : "grab";
  if (hit) {
    renderDetail(hit);
  } else if (state.selected) {
    renderDetail(state.selected);
  }
}

function bindEvents() {
  campusFilters.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-campus]");
    if (!target) return;
    state.campus = target.dataset.campus;
    renderFilters();
    updateAll();
  });

  sortButton.addEventListener("click", () => {
    state.sortDesc = !state.sortDesc;
    sortButton.textContent = state.sortDesc ? "按专业数排序" : "按名称排序";
    updateAll();
  });

  canvas.addEventListener("pointerdown", (event) => {
    state.drag = true;
    state.pointerX = event.clientX;
    state.pointerY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (state.drag) {
      const deltaX = event.clientX - state.pointerX;
      const deltaY = event.clientY - state.pointerY;
      state.rotationY += deltaX * 0.005;
      state.tilt = Math.min(1.2, Math.max(0.45, state.tilt + deltaY * 0.0025));
      state.pointerX = event.clientX;
      state.pointerY = event.clientY;
      return;
    }
    pickBar(event.clientX, event.clientY);
  });

  canvas.addEventListener("pointerup", (event) => {
    if (state.drag) {
      const moved = Math.abs(event.clientX - state.pointerX) + Math.abs(event.clientY - state.pointerY);
      if (moved < 6 && state.hovered) {
        state.selected = state.hovered;
        renderDetail(state.selected);
      }
    } else if (state.hovered) {
      state.selected = state.hovered;
      renderDetail(state.selected);
    }
    state.drag = false;
    canvas.releasePointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointerleave", () => {
    state.drag = false;
    state.hovered = null;
    canvas.style.cursor = "grab";
    if (state.selected) {
      renderDetail(state.selected);
    }
  });

  window.addEventListener("resize", () => {
    resizeCanvas();
    layoutBars();
  });
}

function updateAll() {
  renderCampusOverview();
  renderCollegeGrid();
  layoutBars();
  renderDetail(state.selected);
}

function selectCollegeByName(name) {
  const pool = getFilteredColleges();
  const match = pool.find((item) => item.name === name) || dataset.colleges.find((item) => item.name === name);
  if (!match) return false;
  state.selected = match;
  renderDetail(state.selected);
  return true;
}

function setCampusFilter(campus) {
  state.campus = campus;
  renderFilters();
  updateAll();
}

function setSortMode(descending) {
  state.sortDesc = descending;
  sortButton.textContent = state.sortDesc ? "按专业数排序" : "按名称排序";
  updateAll();
}

function setView(rotationY, tilt) {
  state.rotationY = rotationY;
  state.tilt = tilt;
}

function init() {
  renderHeroMetrics();
  renderFilters();
  sortButton.textContent = "按专业数排序";
  resizeCanvas();
  updateAll();
  bindEvents();
  canvas.style.cursor = "grab";
  if (!animationFrame) {
    animationFrame = requestAnimationFrame(drawScene);
  }

  window.showcaseControl = {
    getState() {
      return {
        campus: state.campus,
        sortDesc: state.sortDesc,
        rotationY: state.rotationY,
        tilt: state.tilt,
        selected: state.selected ? state.selected.name : null,
        filtered: getFilteredColleges().map((item) => item.name)
      };
    },
    setCampusFilter,
    setSortMode,
    selectCollegeByName,
    setView
  };
}

init();
