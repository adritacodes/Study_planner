<<<<<<< HEAD
/* ---------------------------------------------------------------
   Student Study Planner - script.js
   Plain JavaScript. No libraries, no backend.
   Tasks are saved in this browser with localStorage.
---------------------------------------------------------------- */

const STORAGE_KEY = "study-planner-tasks";

/* ---------- 1. State ---------- */

let tasks = loadTasks();
let activeFilter = "all"; // "all" | "pending" | "completed"

/* ---------- 2. Storage helpers ---------- */

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Saved tasks could not be read.", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Tasks could not be saved.", error);
  }
}

/* ---------- 3. Elements on the page ---------- */

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const subjectInput = document.getElementById("task-subject");
const dateInput = document.getElementById("task-date");
const timeInput = document.getElementById("task-time");
const notesInput = document.getElementById("task-notes");
const formError = document.getElementById("form-error");

const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const statusBox = document.getElementById("status");
const exportButton = document.getElementById("export-btn");

const filterButtons = document.querySelectorAll(".filter");
const countAll = document.getElementById("count-all");
const countPending = document.getElementById("count-pending");
const countDone = document.getElementById("count-done");

/* ---------- 4. Small helpers ---------- */

function dueTimestamp(task) {
  return new Date(task.dueDate + "T" + task.dueTime).getTime();
}

function showFormError(message) {
  formError.textContent = message;
}

function setStatus(message) {
  statusBox.textContent = message;
}

function formatDue(task) {
  const date = new Date(task.dueDate + "T" + task.dueTime);
  const day = date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit"
  });
  return day + ", " + time;
}

/* ---------- 5. Adding a task ---------- */

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const subject = subjectInput.value.trim();
  const dueDate = dateInput.value;
  const dueTime = timeInput.value;
  const notes = notesInput.value.trim();

  if (title === "" || subject === "" || dueDate === "" || dueTime === "") {
    showFormError("Add a title, a subject, a due date and a due time.");
    return;
  }

  if (Number.isNaN(new Date(dueDate + "T" + dueTime).getTime())) {
    showFormError("That date and time could not be read. Check them and try again.");
    return;
  }

  tasks.push({
    id: "task-" + Date.now() + "-" + Math.random().toString(16).slice(2, 8),
    title: title,
    subject: subject,
    dueDate: dueDate,
    dueTime: dueTime,
    notes: notes,
    done: false
  });

  saveTasks();
  render();

  form.reset();
  showFormError("");
  setStatus("Task added to the planner.");
  titleInput.focus();
});

/* ---------- 6. Drawing the list ---------- */

function render() {
  // Soonest due date and time first
  const sorted = tasks.slice().sort(function (a, b) {
    return dueTimestamp(a) - dueTimestamp(b);
  });

  const visible = sorted.filter(function (task) {
    if (activeFilter === "pending") {
      return !task.done;
    }
    if (activeFilter === "completed") {
      return task.done;
    }
    return true;
  });

  list.innerHTML = "";
  visible.forEach(function (task) {
    list.appendChild(buildTaskItem(task));
  });

  const pendingCount = tasks.filter(function (task) {
    return !task.done;
  }).length;

  countAll.textContent = tasks.length;
  countPending.textContent = pendingCount;
  countDone.textContent = tasks.length - pendingCount;

  if (visible.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent = tasks.length === 0
      ? "No tasks yet. Add your first one with the form on the left."
      : "Nothing in this filter. Try All or Pending.";
  } else {
    emptyState.hidden = true;
  }
}

function buildTaskItem(task) {
  const item = document.createElement("li");
  item.className = task.done ? "task task--done" : "task";

  const main = document.createElement("div");
  main.className = "task-main";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("p");
  meta.className = "task-meta";

  const subject = document.createElement("span");
  subject.className = "task-subject";
  subject.textContent = task.subject;

  meta.appendChild(subject);
  meta.appendChild(document.createTextNode(" · due " + formatDue(task)));

  main.appendChild(title);
  main.appendChild(meta);

  if (task.notes !== "") {
    const notes = document.createElement("p");
    notes.className = "task-notes";
    notes.textContent = task.notes;
    main.appendChild(notes);
  }

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "btn-small";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = task.id;
  toggleButton.textContent = task.done ? "Mark as pending" : "Mark done";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn-small btn-small--delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = task.id;
  deleteButton.textContent = "Delete";

  actions.appendChild(toggleButton);
  actions.appendChild(deleteButton);

  item.appendChild(main);
  item.appendChild(actions);

  return item;
}

/* ---------- 7. Complete and delete ---------- */

list.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "delete") {
    tasks = tasks.filter(function (task) {
      return task.id !== id;
    });
    setStatus("Task deleted.");
  }

  if (action === "toggle") {
    tasks.forEach(function (task) {
      if (task.id === id) {
        task.done = !task.done;
      }
    });
    setStatus("Task updated.");
  }

  saveTasks();
  render();
});

/* ---------- 8. Filters ---------- */

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    activeFilter = button.dataset.filter;

    filterButtons.forEach(function (other) {
      const isActive = other === button;
      other.classList.toggle("is-active", isActive);
      other.setAttribute("aria-pressed", String(isActive));
    });

    render();
  });
});

/* ---------- 9. Calendar export (.ics) ---------- */

exportButton.addEventListener("click", function () {
  const pending = tasks
    .filter(function (task) {
      return !task.done;
    })
    .sort(function (a, b) {
      return dueTimestamp(a) - dueTimestamp(b);
    });

  if (pending.length === 0) {
    setStatus("There are no pending tasks to export. Add a task, or mark a completed one as pending first.");
    return;
  }

  downloadFile(buildIcs(pending), "study-planner-pending.ics");

  setStatus(
    "Downloaded " + pending.length + " pending task" + (pending.length === 1 ? "" : "s") +
    " as a .ics file. Import it into Google Calendar once. Any later change here needs a new export and import."
  );
});

function buildIcs(pendingTasks) {
  const stamp = toIcsUtc(new Date());

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Student Study Planner//Study Planner 1.0//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];

  pendingTasks.forEach(function (task) {
    const start = new Date(task.dueDate + "T" + task.dueTime);
    const end = new Date(start.getTime() + 30 * 60 * 1000); // 30 minutes later

    const description = ["Subject: " + task.subject];
    if (task.notes !== "") {
      description.push("Notes: " + task.notes);
    }

    lines.push("BEGIN:VEVENT");
    lines.push("UID:" + task.id + "@study-planner");
    lines.push("DTSTAMP:" + stamp);
    lines.push("DTSTART:" + toIcsLocal(start));
    lines.push("DTEND:" + toIcsLocal(end));
    lines.push("SUMMARY:" + escapeIcsText(task.title));
    lines.push("DESCRIPTION:" + escapeIcsText(description.join("\n")));
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");

  return lines.map(foldLine).join("\r\n") + "\r\n";
}

function pad(number) {
  return String(number).padStart(2, "0");
}

// Local time without a Z, so the calendar keeps the time the user picked.
function toIcsLocal(date) {
  return date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    "00";
}

// UTC time for DTSTAMP, which must always be in UTC.
function toIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

// Escape backslash, semicolon, comma and line breaks inside text fields.
function escapeIcsText(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

// Long lines are folded with CRLF plus a space, as the format requires.
function foldLine(line) {
  let rest = line;
  let result = "";

  while (rest.length > 73) {
    result += rest.slice(0, 73) + "\r\n ";
    rest = rest.slice(73);
  }

  return result + rest;
}

function downloadFile(text, fileName) {
  const blob = new Blob([text], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}

/* ---------- 10. First draw ---------- */

render();
/* ---------------------------------------------------------------
   Falling maple leaves (decorative only)
   Physics: each leaf has a pivot at its stem base. The pivot falls
   while the leaf body rocks around it like a pendulum. A yaw flip
   and a pitch tilt simulate the 3D tumble. Fall speed depends on
   yaw (face-on slow, edge-on fast). Wind gusts drift leaves together.
   Depth controls size, alpha, shadow, and blur.
   This block never reads or changes task data.
---------------------------------------------------------------- */

(function () {
  function start() {
    var canvas = document.getElementById("leaf-canvas");
    var toggle = document.getElementById("leaf-toggle");

    if (!canvas) {
      console.warn("Leaf effect: #leaf-canvas is missing from the page.");
      return;
    }

    var ctx = canvas.getContext("2d");
    if (!ctx) {
      console.warn("Leaf effect: this browser has no 2D canvas support.");
      return;
    }

    if (!toggle) {
      console.warn("Leaf effect: #leaf-toggle is missing.");
    }

    // ---------- Tuning ----------
    var LEAF_TEX = 300;         // offscreen texture size
    var LEAF_UNIT = 100;        // path design radius
    var LEAF_TEX_RADIUS = 130;  // leaf radius inside texture
    var COUNT_DESKTOP = 28;
    var COUNT_MOBILE = 16;

    var COLORS = [
      [180, 62, 24], [156, 82, 24], [196, 118, 40], [134, 54, 16],
      [168, 70, 26], [210, 140, 50], [104, 56, 24], [176, 96, 38],
      [200, 88, 28], [148, 70, 22]
    ];

    // ---------- State ----------
    var width = 0, height = 0;
    var leaves = [];
    var frameId = null;
    var lastTime = 0;
    var paused = false;
    var time = 0;

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // ---------- Helpers ----------
    function rgb(arr, mul, add) {
      var r = Math.min(255, Math.max(0, Math.floor(arr[0] * mul + (add || 0))));
      var g = Math.min(255, Math.max(0, Math.floor(arr[1] * mul + (add || 0))));
      var b = Math.min(255, Math.max(0, Math.floor(arr[2] * mul + (add || 0))));
      return "rgb(" + r + "," + g + "," + b + ")";
    }

    // ---------- Path (design space, base at origin) ----------
    function buildLeafPath(seed) {
      var lobes = [
        { angle: 0.00,  length: 1.00, width: 0.27 },
        { angle: 0.92,  length: 0.86, width: 0.27 },
        { angle: -0.92, length: 0.86, width: 0.27 },
        { angle: 1.84,  length: 0.66, width: 0.25 },
        { angle: -1.84, length: 0.66, width: 0.25 }
      ];

      for (var i = 0; i < lobes.length; i++) {
        var jitter = ((seed >> (i * 3)) & 15) / 15;
        lobes[i].length *= 0.9 + jitter * 0.18;
        lobes[i].angle += (jitter - 0.5) * 0.07;
      }

      var baseR = 0.30;
      var N = 400;

      function radiusAt(theta) {
        var r = baseR;
        for (var j = 0; j < lobes.length; j++) {
          var d = theta - lobes[j].angle;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          var t = d / lobes[j].width;
          r += Math.exp(-t * t * 0.5) * lobes[j].length * 0.68;
        }
        var dBase = Math.abs(theta - Math.PI);
        if (dBase > Math.PI) dBase = Math.PI * 2 - dBase;
        r *= 1 - Math.exp(-(dBase * dBase) / (2 * 0.36 * 0.36)) * 0.6;
        r += r * (
          Math.sin(theta * 46 + seed * 0.9) * 0.018 +
          Math.sin(theta * 88 + seed * 2.3) * 0.010
        );
        return Math.max(0.06, r);
      }

      var path = new Path2D();
      for (var k = 0; k <= N; k++) {
        var theta = (k / N) * Math.PI * 2;
        var r = radiusAt(theta) * LEAF_UNIT;
        var x = Math.sin(theta) * r;
        var y = -Math.cos(theta) * r;
        if (k === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      path.closePath();

      var veinTips = lobes.map(function (lobe) {
        var r = radiusAt(lobe.angle) * LEAF_UNIT * 0.88;
        return { x: Math.sin(lobe.angle) * r, y: -Math.cos(lobe.angle) * r };
      });

      return { path: path, veinTips: veinTips };
    }

    // ---------- Texture ----------
    // Draws the full leaf into an offscreen canvas with the stem base
    // at the texture center. Drawn once per leaf, reused every frame.
    function renderLeafTexture(seed) {
      var off = document.createElement("canvas");
      off.width = off.height = LEAF_TEX;
      var g = off.getContext("2d");

      var scale = LEAF_TEX_RADIUS / LEAF_UNIT;
      g.translate(LEAF_TEX / 2, LEAF_TEX / 2);
      g.scale(scale, scale);

      var built = buildLeafPath(seed);
      var base = COLORS[seed % COLORS.length];

      var cBody = rgb(base, 1.00, 0);
      var cMid  = rgb(base, 0.75, 0);
      var cDark = rgb(base, 0.45, 0);
      var cLight = rgb(base, 1.10, 20);

      // 1. Stem
      g.strokeStyle = cDark;
      g.lineCap = "round";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, 10);
      g.quadraticCurveTo(-3, 22, 2, 38);
      g.stroke();

      // 2. Body fill with radial backlit gradient
      var grad = g.createRadialGradient(
        -LEAF_UNIT * 0.15, -LEAF_UNIT * 0.55, 8,
        0, -LEAF_UNIT * 0.35, LEAF_UNIT * 1.1
      );
      grad.addColorStop(0, cLight);
      grad.addColorStop(0.35, cBody);
      grad.addColorStop(0.8, cMid);
      grad.addColorStop(1, cDark);
      g.fillStyle = grad;
      g.fill(built.path);

      // 3. Color mottling
      g.save();
      g.clip(built.path);
      var mottles = 4 + (seed >> 6) % 4;
      for (var m = 0; m < mottles; m++) {
        var mx = ((seed * (7 + m * 5)) % 160) - 80;
        var my = ((seed * (11 + m * 3)) % 200) - 130;
        var mr = 15 + ((seed >> (m * 3)) % 30);
        var tone = m % 2 === 0 ? rgb(base, 0.7, 0) : rgb(base, 1.15, 15);
        var mg = g.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, tone);
        mg.addColorStop(1, "rgba(0,0,0,0)");
        g.globalAlpha = 0.55;
        g.fillStyle = mg;
        g.beginPath();
        g.arc(mx, my, mr, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      g.restore();

      // 4. Edge curl
      g.save();
      g.clip(built.path);
      var side = seed % 2 === 0 ? 1 : -1;
      var cg = g.createLinearGradient(
        side * LEAF_UNIT * 0.9, -LEAF_UNIT * 0.3,
        side * LEAF_UNIT * 0.3, -LEAF_UNIT * 0.6
      );
      cg.addColorStop(0, "rgba(0,0,0,0.35)");
      cg.addColorStop(0.6, "rgba(0,0,0,0.05)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = cg;
      g.fill(built.path);
      g.restore();

      // 5. Veins
      g.strokeStyle = cDark;
      g.lineCap = "round";

      g.globalAlpha = 0.55;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0, 8);
      g.quadraticCurveTo(0, -LEAF_UNIT * 0.4, 0, -LEAF_UNIT * 0.95);
      g.stroke();

      for (var v = 0; v < built.veinTips.length; v++) {
        var tip = built.veinTips[v];

        g.globalAlpha = 0.4;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(0, 8);
        g.quadraticCurveTo(tip.x * 0.35, tip.y * 0.55, tip.x, tip.y);
        g.stroke();

        g.globalAlpha = 0.22;
        g.lineWidth = 1.0;
        var mx2 = tip.x * 0.55, my2 = tip.y * 0.55;
        g.beginPath();
        g.moveTo(mx2, my2);
        g.lineTo(mx2 + tip.x * 0.25, my2 + tip.y * 0.35);
        g.stroke();
      }

      // 6. Damage spots
      g.globalAlpha = 0.15;
      g.fillStyle = "#2a1206";
      var spots = 1 + (seed >> 4) % 4;
      for (var s = 0; s < spots; s++) {
        var sx = ((seed * (13 + s * 7)) % 140) - 70;
        var sy = ((seed * (17 + s * 11)) % 160) - 130;
        var sr = 1.2 + ((seed >> (s * 3 + 1)) % 4);
        g.beginPath();
        g.ellipse(sx, sy, sr, sr * 0.7, (seed + s) * 0.5, 0, Math.PI * 2);
        g.fill();
      }

      // 7. Warm rim highlight
      g.globalAlpha = 0.15;
      g.strokeStyle = "#fff5e0";
      g.lineWidth = 1.2;
      g.stroke(built.path);

      return off;
    }

    // ---------- Leaf factory ----------
    function makeLeaf(scatter, keepDepth) {
      var seed = Math.floor(Math.random() * 99991);
      var depth = keepDepth !== undefined ? keepDepth : Math.random();

      return {
        px: Math.random() * width,
        py: scatter ? Math.random() * height : -80 - Math.random() * 240,
        depth: depth,
        size: 8 + depth * 16,

        vy: 14 + depth * 26,

        rockPhase: Math.random() * Math.PI * 2,
        rockSpeed: 1.1 + Math.random() * 0.9,
        rockAmp: 0.45 + Math.random() * 0.4,
        rockEnvPhase: Math.random() * Math.PI * 2,

        yawPhase: Math.random() * Math.PI * 2,
        yawSpeed: 0.6 + Math.random() * 1.1,

        pitchPhase: Math.random() * Math.PI * 2,
        pitchSpeed: 0.5 + Math.random() * 0.8,

        drift: (Math.random() - 0.5) * 6,
        alpha: 0.35 + depth * 0.55,
        blur: depth < 0.3 ? 0.6 : 0,

        texture: renderLeafTexture(seed)
      };
    }

    function makeLeaves() {
      var count = width < 640 ? COUNT_MOBILE : COUNT_DESKTOP;
      leaves = [];
      for (var i = 0; i < count; i++) {
        leaves.push(makeLeaf(true));
      }
    }

    // ---------- Draw ----------
    function drawLeaf(leaf) {
      var yaw = 0.15 + 0.85 * Math.abs(Math.cos(leaf.yawPhase));
      var pitch = 0.82 + 0.18 * Math.cos(leaf.pitchPhase);
      var rock = Math.sin(leaf.rockPhase) * leaf.rockAmp *
                 (0.7 + 0.3 * Math.sin(leaf.rockEnvPhase));
      var d = leaf.size * LEAF_TEX / LEAF_TEX_RADIUS;

      ctx.save();
      ctx.translate(leaf.px, leaf.py);
      ctx.rotate(rock);
      ctx.scale(yaw, pitch);
      ctx.globalAlpha = leaf.alpha;

      // Shadow, only for near leaves
      if (leaf.depth > 0.45) {
        ctx.save();
        ctx.globalAlpha = leaf.alpha * 0.15;
        ctx.translate(3, 4);
        ctx.drawImage(leaf.texture, -d / 2, -d / 2, d, d);
        ctx.restore();
      }

      // Blur only very far leaves
      if (leaf.blur > 0) {
        try { ctx.filter = "blur(" + leaf.blur + "px)"; } catch (e) {}
      }

      ctx.drawImage(leaf.texture, -d / 2, -d / 2, d, d);

      ctx.restore();
    }

    // ---------- Frame ----------
    function drawFrame(dt) {
      ctx.clearRect(0, 0, width, height);

      if (dt > 0) time += dt;

      var wind =
        Math.sin(time * 0.31) * 5 +
        Math.sin(time * 0.73) * 3 +
        Math.sin(time * 1.41) * 1.5;

      for (var i = 0; i < leaves.length; i++) {
        var leaf = leaves[i];

        if (dt > 0) {
          var yaw = 0.15 + 0.85 * Math.abs(Math.cos(leaf.yawPhase));
          var speedMul = 0.35 + 0.75 * (1 - yaw);

          leaf.py += leaf.vy * speedMul * dt;
          leaf.px += (leaf.drift + wind) * dt;

          leaf.rockPhase += leaf.rockSpeed * dt;
          leaf.rockEnvPhase += 0.25 * dt;
          leaf.yawPhase += leaf.yawSpeed * dt;
          leaf.pitchPhase += leaf.pitchSpeed * dt;

          if (leaf.py > height + 100 ||
              leaf.px < -160 ||
              leaf.px > width + 160) {
            leaves[i] = makeLeaf(false, leaf.depth);
          }
        }
      }

      var sorted = leaves.slice().sort(function (a, b) {
        return a.depth - b.depth;
      });

      for (var j = 0; j < sorted.length; j++) {
        drawLeaf(sorted[j]);
      }
    }

    // ---------- Loop ----------
    function tick(now) {
      if (!lastTime) lastTime = now;
      var dt = (now - lastTime) / 1000;
      lastTime = now;
      if (dt > 0.05) dt = 0.05;
      drawFrame(dt);
      frameId = requestAnimationFrame(tick);
    }

    function play() {
      if (frameId !== null) return;
      lastTime = 0;
      frameId = requestAnimationFrame(tick);
    }

    function stop() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    }

    function setPaused(value) {
      paused = value;
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(paused));
        toggle.textContent = paused ? "Play falling leaves" : "Pause falling leaves";
      }
      if (paused) stop();
      else if (!document.hidden) play();
    }

    // ---------- Wiring ----------
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (toggle) {
      toggle.addEventListener("click", function () { setPaused(!paused); });
    }

    window.addEventListener("resize", function () {
      resize();
      makeLeaves();
      if (paused) drawFrame(0);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (!paused) play();
    });

    if (typeof motion.addEventListener === "function") {
      motion.addEventListener("change", function (event) {
        if (event.matches) { setPaused(true); drawFrame(0); }
      });
    }

    resize();
    makeLeaves();

    if (motion.matches) {
      setPaused(true);
      drawFrame(0);
      console.info("Leaf effect: paused because 'reduce motion' is enabled. Use the footer button to play.");
    } else {
      setPaused(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
=======
/* ---------------------------------------------------------------
   Student Study Planner - script.js
   Plain JavaScript. No libraries, no backend.
   Tasks are saved in this browser with localStorage.
---------------------------------------------------------------- */

const STORAGE_KEY = "study-planner-tasks";

/* ---------- 1. State ---------- */

let tasks = loadTasks();
let activeFilter = "all"; // "all" | "pending" | "completed"

/* ---------- 2. Storage helpers ---------- */

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return [];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Saved tasks could not be read.", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Tasks could not be saved.", error);
  }
}

/* ---------- 3. Elements on the page ---------- */

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const subjectInput = document.getElementById("task-subject");
const dateInput = document.getElementById("task-date");
const timeInput = document.getElementById("task-time");
const notesInput = document.getElementById("task-notes");
const formError = document.getElementById("form-error");

const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const statusBox = document.getElementById("status");
const exportButton = document.getElementById("export-btn");

const filterButtons = document.querySelectorAll(".filter");
const countAll = document.getElementById("count-all");
const countPending = document.getElementById("count-pending");
const countDone = document.getElementById("count-done");

/* ---------- 4. Small helpers ---------- */

function dueTimestamp(task) {
  return new Date(task.dueDate + "T" + task.dueTime).getTime();
}

function showFormError(message) {
  formError.textContent = message;
}

function setStatus(message) {
  statusBox.textContent = message;
}

function formatDue(task) {
  const date = new Date(task.dueDate + "T" + task.dueTime);
  const day = date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
  const time = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit"
  });
  return day + ", " + time;
}

/* ---------- 5. Adding a task ---------- */

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const subject = subjectInput.value.trim();
  const dueDate = dateInput.value;
  const dueTime = timeInput.value;
  const notes = notesInput.value.trim();

  if (title === "" || subject === "" || dueDate === "" || dueTime === "") {
    showFormError("Add a title, a subject, a due date and a due time.");
    return;
  }

  if (Number.isNaN(new Date(dueDate + "T" + dueTime).getTime())) {
    showFormError("That date and time could not be read. Check them and try again.");
    return;
  }

  tasks.push({
    id: "task-" + Date.now() + "-" + Math.random().toString(16).slice(2, 8),
    title: title,
    subject: subject,
    dueDate: dueDate,
    dueTime: dueTime,
    notes: notes,
    done: false
  });

  saveTasks();
  render();

  form.reset();
  showFormError("");
  setStatus("Task added to the planner.");
  titleInput.focus();
});

/* ---------- 6. Drawing the list ---------- */

function render() {
  // Soonest due date and time first
  const sorted = tasks.slice().sort(function (a, b) {
    return dueTimestamp(a) - dueTimestamp(b);
  });

  const visible = sorted.filter(function (task) {
    if (activeFilter === "pending") {
      return !task.done;
    }
    if (activeFilter === "completed") {
      return task.done;
    }
    return true;
  });

  list.innerHTML = "";
  visible.forEach(function (task) {
    list.appendChild(buildTaskItem(task));
  });

  const pendingCount = tasks.filter(function (task) {
    return !task.done;
  }).length;

  countAll.textContent = tasks.length;
  countPending.textContent = pendingCount;
  countDone.textContent = tasks.length - pendingCount;

  if (visible.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent = tasks.length === 0
      ? "No tasks yet. Add your first one with the form on the left."
      : "Nothing in this filter. Try All or Pending.";
  } else {
    emptyState.hidden = true;
  }
}

function buildTaskItem(task) {
  const item = document.createElement("li");
  item.className = task.done ? "task task--done" : "task";

  const main = document.createElement("div");
  main.className = "task-main";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("p");
  meta.className = "task-meta";

  const subject = document.createElement("span");
  subject.className = "task-subject";
  subject.textContent = task.subject;

  meta.appendChild(subject);
  meta.appendChild(document.createTextNode(" · due " + formatDue(task)));

  main.appendChild(title);
  main.appendChild(meta);

  if (task.notes !== "") {
    const notes = document.createElement("p");
    notes.className = "task-notes";
    notes.textContent = task.notes;
    main.appendChild(notes);
  }

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "btn-small";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = task.id;
  toggleButton.textContent = task.done ? "Mark as pending" : "Mark done";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn-small btn-small--delete";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = task.id;
  deleteButton.textContent = "Delete";

  actions.appendChild(toggleButton);
  actions.appendChild(deleteButton);

  item.appendChild(main);
  item.appendChild(actions);

  return item;
}

/* ---------- 7. Complete and delete ---------- */

list.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "delete") {
    tasks = tasks.filter(function (task) {
      return task.id !== id;
    });
    setStatus("Task deleted.");
  }

  if (action === "toggle") {
    tasks.forEach(function (task) {
      if (task.id === id) {
        task.done = !task.done;
      }
    });
    setStatus("Task updated.");
  }

  saveTasks();
  render();
});

/* ---------- 8. Filters ---------- */

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    activeFilter = button.dataset.filter;

    filterButtons.forEach(function (other) {
      const isActive = other === button;
      other.classList.toggle("is-active", isActive);
      other.setAttribute("aria-pressed", String(isActive));
    });

    render();
  });
});

/* ---------- 9. Calendar export (.ics) ---------- */

exportButton.addEventListener("click", function () {
  const pending = tasks
    .filter(function (task) {
      return !task.done;
    })
    .sort(function (a, b) {
      return dueTimestamp(a) - dueTimestamp(b);
    });

  if (pending.length === 0) {
    setStatus("There are no pending tasks to export. Add a task, or mark a completed one as pending first.");
    return;
  }

  downloadFile(buildIcs(pending), "study-planner-pending.ics");

  setStatus(
    "Downloaded " + pending.length + " pending task" + (pending.length === 1 ? "" : "s") +
    " as a .ics file. Import it into Google Calendar once. Any later change here needs a new export and import."
  );
});

function buildIcs(pendingTasks) {
  const stamp = toIcsUtc(new Date());

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Student Study Planner//Study Planner 1.0//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];

  pendingTasks.forEach(function (task) {
    const start = new Date(task.dueDate + "T" + task.dueTime);
    const end = new Date(start.getTime() + 30 * 60 * 1000); // 30 minutes later

    const description = ["Subject: " + task.subject];
    if (task.notes !== "") {
      description.push("Notes: " + task.notes);
    }

    lines.push("BEGIN:VEVENT");
    lines.push("UID:" + task.id + "@study-planner");
    lines.push("DTSTAMP:" + stamp);
    lines.push("DTSTART:" + toIcsLocal(start));
    lines.push("DTEND:" + toIcsLocal(end));
    lines.push("SUMMARY:" + escapeIcsText(task.title));
    lines.push("DESCRIPTION:" + escapeIcsText(description.join("\n")));
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");

  return lines.map(foldLine).join("\r\n") + "\r\n";
}

function pad(number) {
  return String(number).padStart(2, "0");
}

// Local time without a Z, so the calendar keeps the time the user picked.
function toIcsLocal(date) {
  return date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    "00";
}

// UTC time for DTSTAMP, which must always be in UTC.
function toIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

// Escape backslash, semicolon, comma and line breaks inside text fields.
function escapeIcsText(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

// Long lines are folded with CRLF plus a space, as the format requires.
function foldLine(line) {
  let rest = line;
  let result = "";

  while (rest.length > 73) {
    result += rest.slice(0, 73) + "\r\n ";
    rest = rest.slice(73);
  }

  return result + rest;
}

function downloadFile(text, fileName) {
  const blob = new Blob([text], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}

/* ---------- 10. First draw ---------- */

render();
/* ---------------------------------------------------------------
   Falling maple leaves (decorative only)
   Each leaf is pre-rendered once to an offscreen texture, then
   drawn each frame with rotation, tumble (horizontal squash), and
   a soft shadow. Motion models real autumn leaves: edge-on falls
   faster than face-on, a slow wind drifts leaves together, and
   leaves farther back are smaller, fainter, and slower.
   This block never reads or changes task data.
---------------------------------------------------------------- */

(function () {
  function start() {
    var canvas = document.getElementById("leaf-canvas");
    var toggle = document.getElementById("leaf-toggle");

    if (!canvas) {
      console.warn("Leaf effect: #leaf-canvas is missing from the page.");
      return;
    }

    var ctx = canvas.getContext("2d");
    if (!ctx) {
      console.warn("Leaf effect: this browser has no 2D canvas support.");
      return;
    }

    if (!toggle) {
      console.warn("Leaf effect: #leaf-toggle is missing. Leaves will still fall, but there is no pause button.");
    }

    // ---------- Constants ----------
    var LEAF_WORLD_SIZE = 200;   // leaf coordinate space (-100 to 100)
    var LEAF_RENDER_SIZE = 256;  // offscreen texture resolution
    var COUNT_DESKTOP = 22;
    var COUNT_MOBILE = 13;

    // Autumn maple palette in warm afternoon light
    var COLORS = [
      { r: 184, g: 66, b: 26 },
      { r: 168, g: 90, b: 28 },
      { r: 196, g: 122, b: 44 },
      { r: 140, g: 58, b: 16 },
      { r: 160, g: 64, b: 24 },
      { r: 205, g: 138, b: 48 },
      { r: 107, g: 58, b: 28 },
      { r: 178, g: 100, b: 40 },
      { r: 200, g: 90, b: 30 }
    ];

    // ---------- State ----------
    var width = 0, height = 0;
    var leaves = [];
    var frameId = null;
    var lastTime = 0;
    var paused = false;
    var windPhase = 0;

    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // ---------- Leaf path ----------
    // Five lobes with sharp peaks, deep notches between them, a
    // base notch where the stem attaches, and a small serrated
    // edge driven by two out-of-phase sine ripples. Angles are
    // measured from straight up.
    function buildLeafPath(seed) {
      var lobes = [
        { angle: 0.00, length: 1.00, width: 0.28 },
        { angle: 0.94, length: 0.86, width: 0.28 },
        { angle: -0.94, length: 0.86, width: 0.28 },
        { angle: 1.88, length: 0.68, width: 0.26 },
        { angle: -1.88, length: 0.68, width: 0.26 }
      ];

      for (var i = 0; i < lobes.length; i++) {
        lobes[i].length *= 0.92 + ((seed * (i + 1)) % 15) / 100;
        lobes[i].angle += ((((seed >> (i + 3)) & 15) / 15) - 0.5) * 0.06;
      }

      function radiusAt(theta) {
        var r = 0.32;

        for (var j = 0; j < lobes.length; j++) {
          var d = theta - lobes[j].angle;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          var t = d / lobes[j].width;
          r += Math.exp(-t * t * 0.5) * lobes[j].length * 0.66;
        }

        // Deep notch at the base (stem attachment)
        var dBase = Math.abs(theta - Math.PI);
        if (dBase > Math.PI) dBase = Math.PI * 2 - dBase;
        r *= 1 - Math.exp(-(dBase * dBase) / (2 * 0.38 * 0.38)) * 0.6;

        // Serrated edge
        r += r * (
          Math.sin(theta * 44 + seed * 0.9) * 0.016 +
          Math.sin(theta * 82 + seed * 2.1) * 0.010
        );

        return Math.max(0.08, r);
      }

      var N = 360;
      var R = 100;
      var path = new Path2D();

      for (var k = 0; k <= N; k++) {
        var theta = (k / N) * Math.PI * 2;
        var r = radiusAt(theta) * R;
        var x = Math.sin(theta) * r;
        var y = -Math.cos(theta) * r;
        if (k === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      path.closePath();

      var veinTips = lobes.map(function (lobe) {
        var r = radiusAt(lobe.angle) * R * 0.9;
        return { x: Math.sin(lobe.angle) * r, y: -Math.cos(lobe.angle) * r };
      });

      return { path: path, veinTips: veinTips };
    }

    // ---------- Texture renderer ----------
    // Draws one leaf into an offscreen canvas ONCE. The animation
    // loop then just drawImage's this texture with transforms.
    function renderLeafTexture(seed) {
      var off = document.createElement("canvas");
      off.width = LEAF_RENDER_SIZE;
      off.height = LEAF_RENDER_SIZE;
      var g = off.getContext("2d");

      g.translate(LEAF_RENDER_SIZE / 2, LEAF_RENDER_SIZE / 2);
      g.scale(LEAF_RENDER_SIZE / LEAF_WORLD_SIZE, LEAF_RENDER_SIZE / LEAF_WORLD_SIZE);

      var built = buildLeafPath(seed);
      var base = COLORS[seed % COLORS.length];

      var color = "rgb(" + base.r + "," + base.g + "," + base.b + ")";
      var darkColor = "rgb(" +
        Math.floor(base.r * 0.5) + "," +
        Math.floor(base.g * 0.45) + "," +
        Math.floor(base.b * 0.4) + ")";
      var midColor = "rgb(" +
        Math.floor(base.r * 0.75) + "," +
        Math.floor(base.g * 0.7) + "," +
        Math.floor(base.b * 0.65) + ")";
      var lightColor = "rgb(" +
        Math.min(255, Math.floor(base.r * 1.2 + 20)) + "," +
        Math.min(255, Math.floor(base.g * 1.15 + 15)) + "," +
        Math.min(255, Math.floor(base.b * 1.05 + 5)) + ")";

      // 1. Stem (curved, tapering, dark)
      g.strokeStyle = darkColor;
      g.lineWidth = 6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(0, 14);
      g.quadraticCurveTo(-4, 50, 3, 78);
      g.stroke();

      // 2. Body fill, backlit radial gradient
      var grad = g.createRadialGradient(-12, -28, 8, 0, -12, 90);
      grad.addColorStop(0, lightColor);
      grad.addColorStop(0.45, color);
      grad.addColorStop(1, midColor);
      g.fillStyle = grad;
      g.fill(built.path);

      // 3. Soft edge stroke
      g.strokeStyle = midColor;
      g.lineWidth = 2;
      g.lineJoin = "round";
      g.stroke(built.path);

      // 4. Veins
      g.strokeStyle = darkColor;
      g.lineCap = "round";

      // Midrib
      g.globalAlpha = 0.55;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(0, 14);
      g.quadraticCurveTo(0, -30, 0, -92);
      g.stroke();

      // Secondary veins
      g.globalAlpha = 0.45;
      g.lineWidth = 1.6;
      for (var v = 0; v < built.veinTips.length; v++) {
        var t = built.veinTips[v];
        g.beginPath();
        g.moveTo(0, 14);
        g.quadraticCurveTo(t.x * 0.3, t.y * 0.5, t.x, t.y);
        g.stroke();
      }

      // 5. Damage spots
      g.globalAlpha = 0.12;
      g.fillStyle = "#2a1408";
      var spots = 2 + (seed >> 5) % 3;
      for (var s = 0; s < spots; s++) {
        var sx = ((seed * (7 + s)) % 60) - 30;
        var sy = ((seed * (11 + s * 3)) % 80) - 55;
        var sr = 1.5 + ((seed >> (s * 4)) % 4);
        g.beginPath();
        g.arc(sx, sy, sr, 0, Math.PI * 2);
        g.fill();
      }

      return off;
    }

    // ---------- Leaf factory ----------
    function makeLeaf(scatter, keepDepth) {
      var seed = Math.floor(Math.random() * 99991);
      var depth = keepDepth !== undefined ? keepDepth : Math.random();

      return {
        x: Math.random() * width,
        y: scatter ? Math.random() * height : -60 - Math.random() * 200,
        baseX: Math.random() * width,
        depth: depth,
        size: 10 + depth * 24,                       // 10 to 34 px
        vy: 15 + depth * 28,                         // 15 to 43 px/sec base
        sway: 10 + depth * 28,                       // 10 to 38 px side-to-side
        swaySpeed: 0.35 + Math.random() * 0.6,
        swayPhase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.1,           // rad/sec
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.8 + Math.random() * 1.2,        // rad/sec
        alpha: 0.32 + depth * 0.58,                  // 0.32 to 0.9
        drift: (Math.random() - 0.5) * 10,           // -5 to +5 px/sec
        texture: renderLeafTexture(seed)
      };
    }

    function makeLeaves() {
      var count = width < 640 ? COUNT_MOBILE : COUNT_DESKTOP;
      leaves = [];
      for (var i = 0; i < count; i++) {
        leaves.push(makeLeaf(true));
      }
    }

    // ---------- Draw one leaf ----------
    function drawLeaf(leaf) {
      // 0.12 = near edge-on, 1.0 = full face. Squashes horizontally.
      var flip = 0.12 + 0.88 * Math.abs(Math.cos(leaf.flipPhase));
      var half = leaf.size / 2;

      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rotation);
      ctx.scale(flip, 1);
      ctx.globalAlpha = leaf.alpha;

      // Soft shadow, same light direction for every leaf
      if (leaf.depth > 0.4) {
        ctx.save();
        ctx.globalAlpha = leaf.alpha * 0.15;
        ctx.translate(3, 4);
        ctx.drawImage(leaf.texture, -half, -half, leaf.size, leaf.size);
        ctx.restore();
      }

      ctx.drawImage(leaf.texture, -half, -half, leaf.size, leaf.size);

      ctx.restore();
    }

    // ---------- Update + draw ----------
    function drawFrame(dt) {
      ctx.clearRect(0, 0, width, height);

      windPhase += dt * 0.12;
      var wind = Math.sin(windPhase) * 4;

      for (var i = 0; i < leaves.length; i++) {
        var leaf = leaves[i];

        if (dt > 0) {
          // Edge-on falls faster, face-on falls slower (air resistance)
          var edgeOn = 1 - Math.abs(Math.cos(leaf.flipPhase));
          var speedMul = 0.35 + 0.65 * edgeOn;

          // Slight flutter during the fall
          var flutter = 1 + 0.12 * Math.sin(leaf.swayPhase * 2.9);

          leaf.y += leaf.vy * speedMul * flutter * dt;
          leaf.swayPhase += leaf.swaySpeed * dt;
          leaf.baseX += (leaf.drift + wind) * dt;
          leaf.x = leaf.baseX + Math.sin(leaf.swayPhase) * leaf.sway;
          leaf.rotation += leaf.spin * dt;
          leaf.flipPhase += leaf.flipSpeed * dt;

          if (leaf.y > height + 60 ||
              leaf.x < -120 ||
              leaf.x > width + 120) {
            leaves[i] = makeLeaf(false, leaf.depth);
            continue;
          }
        }
      }

      // Sort a copy by depth so far leaves draw first, near leaves on top
      var sorted = leaves.slice().sort(function (a, b) {
        return a.depth - b.depth;
      });

      for (var j = 0; j < sorted.length; j++) {
        drawLeaf(sorted[j]);
      }
    }

    // ---------- Animation loop ----------
    function tick(now) {
      if (!lastTime) lastTime = now;
      var dt = (now - lastTime) / 1000;
      lastTime = now;
      if (dt > 0.05) dt = 0.05;
      drawFrame(dt);
      frameId = requestAnimationFrame(tick);
    }

    function play() {
      if (frameId !== null) return;
      lastTime = 0;
      frameId = requestAnimationFrame(tick);
    }

    function stop() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    }

    function setPaused(value) {
      paused = value;
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(paused));
        toggle.textContent = paused ? "Play falling leaves" : "Pause falling leaves";
      }
      if (paused) stop();
      else if (!document.hidden) play();
    }

    // ---------- Wiring ----------
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (toggle) {
      toggle.addEventListener("click", function () {
        setPaused(!paused);
      });
    }

    window.addEventListener("resize", function () {
      resize();
      makeLeaves();
      if (paused) drawFrame(0);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (!paused) play();
    });

    if (typeof motion.addEventListener === "function") {
      motion.addEventListener("change", function (event) {
        if (event.matches) {
          setPaused(true);
          drawFrame(0);
        }
      });
    }

    resize();
    makeLeaves();

    if (motion.matches) {
      setPaused(true);
      drawFrame(0);
      console.info("Leaf effect: paused because 'reduce motion' is enabled. Use the footer button to play.");
    } else {
      setPaused(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
>>>>>>> d25f7c9f137d076b4855ac5ea2f33d90faf12eb3
})();