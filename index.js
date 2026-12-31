const mascotRig = document.getElementById("mascotRig");
const irises = document.querySelectorAll(".iris");
const eyes = document.querySelectorAll(".eye");
const steamLayer = document.getElementById("steamLayer");
const beansLayer = document.getElementById("beansLayer");
const exprButtons = document.querySelectorAll("[data-set-expr]");

let pointerActive = false;
let autoLookTimer = null;

/* 1. Generate Rising Steam */
function createSteam() {
  const wisps = 7;
  for (let i = 0; i < wisps; i++) {
    const wisp = document.createElement("span");
    wisp.className = "steam-wisp";
    wisp.style.left = `${20 + (i * 18) % 120}px`;
    wisp.style.setProperty("--sdur", `${3.2 + Math.random() * 1.6}s`);
    wisp.style.setProperty("--sdelay", `${i * 0.52}s`);
    wisp.style.setProperty("--sway", `${(Math.random() - 0.5) * 34}px`);
    steamLayer.appendChild(wisp);
  }
}

/* 2. Generate Floating Coffee Beans with Depth-of-Field Blur */
function createBeans() {
  const positions = [
    { top: "14%", left: "12%", rot: -20, dur: 6.8, scale: 1.0, blur: 0 },
    { top: "22%", right: "14%", rot: 32, dur: 7.6, scale: 0.85, blur: 1 },
    { bottom: "26%", left: "10%", rot: 45, dur: 8.2, scale: 0.9, blur: 0.5 },
    { bottom: "20%", right: "12%", rot: -35, dur: 7.1, scale: 1.12, blur: 0 },
    { top: "46%", left: "6%", rot: 14, dur: 6.4, scale: 0.72, blur: 1.5 },
    { top: "48%", right: "7%", rot: -18, dur: 7.9, scale: 0.78, blur: 1.2 }
  ];

  positions.forEach((p, idx) => {
    const bean = document.createElement("span");
    bean.className = "bean";
    if (p.top) bean.style.top = p.top;
    if (p.bottom) bean.style.bottom = p.bottom;
    if (p.left) bean.style.left = p.left;
    if (p.right) bean.style.right = p.right;
    bean.style.setProperty("--rot", `${p.rot}deg`);
    bean.style.setProperty("--dur", `${p.dur}s`);
    bean.style.setProperty("--delay", `${idx * 0.4}s`);
    bean.style.setProperty("--dx", `${idx % 2 === 0 ? 12 : -12}px`);
    bean.style.setProperty("--scale", p.scale);
    if (p.blur > 0) bean.style.filter = `blur(${p.blur}px)`;
    beansLayer.appendChild(bean);
  });
}

/* 3. Natural Random Eye Blinking */
function scheduleBlink() {
  const nextBlink = 2400 + Math.random() * 3000;
  setTimeout(() => {
    const expr = mascotRig.dataset.expression;
    if (expr !== "sleepy") {
      eyes.forEach((eye, i) => {
        if (expr === "wink" && i === 1) return;
        eye.classList.add("is-blinking");
      });

      setTimeout(() => {
        eyes.forEach((eye) => eye.classList.remove("is-blinking"));
        scheduleBlink();
      }, 150);
    } else {
      scheduleBlink();
    }
  }, nextBlink);
}

/* 4. Smooth Eye & 3D Body Tracking */
function updateLook(xRatio, yRatio) {
  const moveX = xRatio * 7.5;
  const moveY = yRatio * 6;
  irises.forEach((iris) => {
    iris.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px))`;
  });

  const rotateY = xRatio * 14;
  const rotateX = -yRatio * 10;
  mascotRig.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
}

function handlePointer(clientX, clientY) {
  pointerActive = true;
  clearTimeout(autoLookTimer);

  const rect = mascotRig.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const xRatio = Math.max(-1, Math.min(1, (clientX - cx) / (window.innerWidth * 0.45)));
  const yRatio = Math.max(-1, Math.min(1, (clientY - cy) / (window.innerHeight * 0.45)));

  updateLook(xRatio, yRatio);

  autoLookTimer = setTimeout(() => {
    pointerActive = false;
  }, 2600);
}

window.addEventListener("mousemove", (e) => handlePointer(e.clientX, e.clientY));
window.addEventListener(
  "touchmove",
  (e) => {
    if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
  },
  { passive: true }
);

/* 5. Gentle Autonomous Looking Left & Right When Idle */
function startIdleLook() {
  let step = 0;
  const targets = [
    [0, 0],
    [-0.65, -0.1],
    [0.65, -0.1],
    [0, 0.15]
  ];

  setInterval(() => {
    if (!pointerActive) {
      const [x, y] = targets[step % targets.length];
      updateLook(x, y);
      step++;
    }
  }, 2200);
}

/* 6. Facial Expression Switcher */
exprButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const expr = btn.dataset.setExpr;
    mascotRig.dataset.expression = expr;
    exprButtons.forEach((b) => b.classList.toggle("active", b === btn));
  });
});

/* Init */
createSteam();
createBeans();
scheduleBlink();
startIdleLook();