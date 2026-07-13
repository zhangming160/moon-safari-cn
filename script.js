const projects = [
  { title: "城市医疗综合体", lines: ["城市医疗", "综合体", "更新计划"], type: "公共建筑", place: "华东 / 医疗与城市界面", image: "./assets/project-01.jpg" },
  { title: "山谷艺术酒庄", lines: ["山谷", "艺术酒庄", "访客中心"], type: "文化商业", place: "西南 / 产业与景观", image: "./assets/project-02.jpg" },
  { title: "社区学习中心", lines: ["社区学习", "中心", "共享校园"], type: "教育建筑", place: "华北 / 校园更新", image: "./assets/project-03.jpg" },
  { title: "日光公共泳池", lines: ["日光", "公共泳池", "再生工程"], type: "体育设施", place: "江南 / 轻结构改造", image: "./assets/project-04.jpg" },
  { title: "城市运动宫", lines: ["城市", "运动宫", "开放街区"], type: "体育综合体", place: "西北 / 大跨空间", image: "./assets/project-05.jpg" },
  { title: "滨水办公岛", lines: ["滨水", "办公岛", "复合街区"], type: "办公园区", place: "华南 / 滨水开发", image: "./assets/project-06.jpg" },
  { title: "康复运动学院", lines: ["康复", "运动学院", "城市客厅"], type: "健康建筑", place: "长三角 / 公共健康", image: "./assets/project-07.jpg" },
  { title: "剧场工坊", lines: ["剧场", "工坊", "黑盒空间"], type: "文化建筑", place: "中部 / 表演与生产", image: "./assets/project-08.jpg" },
  { title: "手作居住街区", lines: ["手作", "居住街区", "底层工坊"], type: "居住混合", place: "珠三角 / 社区商业", image: "./assets/project-09.jpg" },
  { title: "港口酒店办公", lines: ["港口", "酒店办公", "城市门户"], type: "酒店办公", place: "沿海 / 城市门户", image: "./assets/project-10.jpg" },
];

const stage = document.querySelector("#stage");
const imageStack = document.querySelector("#imageStack");
const projectRail = document.querySelector("#projectRail");
const heroTitle = document.querySelector("#heroTitle");
const introLabel = document.querySelector("#introLabel");
const counterCurrent = document.querySelector("#counterCurrent");
const counterTotal = document.querySelector("#counterTotal");
const counterProgress = document.querySelector("#counterProgress");
const projectType = document.querySelector("#projectType");
const projectPlace = document.querySelector("#projectPlace");
const mobileProjectTitle = document.querySelector("#mobileProjectTitle");
const skipButton = document.querySelector("#skipButton");
const mobilePrev = document.querySelector("#mobilePrev");
const mobileNext = document.querySelector("#mobileNext");
const menuToggle = document.querySelector("#menuToggle");
const siteMenu = document.querySelector("#siteMenu");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

let activeIndex = -1;
let transitionLocked = false;
let autoplayTimer = 0;
let unlockTimer = 0;
let wheelResetTimer = 0;
let wheelAccumulator = 0;
let pointerStart = null;

function pad(value) {
  return String(value).padStart(2, "0");
}

function normalizeIndex(index) {
  return (index + projects.length) % projects.length;
}

function renderProjects() {
  counterTotal.textContent = pad(projects.length);

  projects.forEach((project, index) => {
    const slide = document.createElement("figure");
    slide.className = "image-slide";

    const image = document.createElement("img");
    image.src = project.image;
    image.alt = "";
    image.decoding = "async";
    image.loading = index === 0 ? "eager" : "lazy";
    if (index === 0) image.fetchPriority = "high";
    slide.appendChild(image);
    imageStack.appendChild(slide);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "project-link";
    button.dataset.number = pad(index + 1);
    button.setAttribute("aria-label", `查看项目：${project.title}`);
    button.innerHTML = `<span>${project.title}</span>`;
    button.addEventListener("click", () => requestProject(index, "click"));
    button.addEventListener("mouseenter", () => {
      if (window.matchMedia("(hover: hover)").matches) requestProject(index, "hover");
    });
    projectRail.appendChild(button);
  });
}

function renderActiveProject(index) {
  activeIndex = normalizeIndex(index);
  const project = projects[activeIndex];

  document.querySelectorAll(".image-slide").forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === activeIndex);
  });

  document.querySelectorAll(".project-link").forEach((button, buttonIndex) => {
    const isActive = buttonIndex === activeIndex;
    button.classList.toggle("active", isActive);
    if (isActive) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });

  heroTitle.classList.remove("swap");
  void heroTitle.offsetWidth;
  heroTitle.innerHTML = project.lines.join("<br>");
  heroTitle.classList.add("swap");
  introLabel.innerHTML = `<span aria-hidden="true"></span>${activeIndex === 0 ? "精选项目" : "项目浏览"}`;
  counterCurrent.textContent = pad(activeIndex + 1);
  counterProgress.style.transform = `scaleY(${(activeIndex + 1) / projects.length})`;
  projectType.textContent = project.type;
  projectPlace.textContent = project.place;
  mobileProjectTitle.textContent = project.title;
  document.title = `${project.title} | 月境建筑`;
}

function requestProject(index, source = "auto") {
  const nextIndex = normalizeIndex(index);
  if (nextIndex === activeIndex || transitionLocked || document.body.classList.contains("menu-open")) return;

  if (reducedMotionQuery.matches) {
    renderActiveProject(nextIndex);
    if (source !== "auto") restartAutoplay();
    return;
  }

  transitionLocked = true;
  renderActiveProject(nextIndex);
  window.clearTimeout(unlockTimer);
  unlockTimer = window.setTimeout(() => {
    transitionLocked = false;
  }, 720);

  if (source !== "auto") restartAutoplay();
}

function stopAutoplay() {
  window.clearInterval(autoplayTimer);
  autoplayTimer = 0;
}

function restartAutoplay() {
  stopAutoplay();
  if (reducedMotionQuery.matches || document.hidden || document.body.classList.contains("menu-open")) return;
  autoplayTimer = window.setInterval(() => requestProject(activeIndex + 1), 6500);
}

function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  siteMenu.setAttribute("aria-hidden", String(!open));
  if (open) stopAutoplay();
  else restartAutoplay();
}

function handleWheel(event) {
  if (document.body.classList.contains("menu-open") || transitionLocked) return;

  const direction = Math.sign(event.deltaY);
  if (direction === 0) return;
  if (Math.sign(wheelAccumulator) !== direction) wheelAccumulator = 0;
  wheelAccumulator += event.deltaY;

  window.clearTimeout(wheelResetTimer);
  wheelResetTimer = window.setTimeout(() => { wheelAccumulator = 0; }, 140);

  if (Math.abs(wheelAccumulator) >= 55) {
    requestProject(activeIndex + direction, "wheel");
    wheelAccumulator = 0;
  }
}

function bindControls() {
  window.addEventListener("wheel", handleWheel, { passive: true });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenu(false);
      return;
    }
    if (document.body.classList.contains("menu-open")) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") requestProject(activeIndex + 1, "keyboard");
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") requestProject(activeIndex - 1, "keyboard");
  });

  stage.addEventListener("pointerdown", (event) => {
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });

  stage.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
      requestProject(activeIndex + (deltaX < 0 ? 1 : -1), "swipe");
    }
  });

  stage.addEventListener("pointercancel", () => { pointerStart = null; });
  skipButton.addEventListener("click", () => requestProject(activeIndex + 1, "click"));
  mobilePrev.addEventListener("click", () => requestProject(activeIndex - 1, "click"));
  mobileNext.addEventListener("click", () => requestProject(activeIndex + 1, "click"));
  menuToggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));

  siteMenu.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      setMenu(false);
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else restartAutoplay();
  });

  reducedMotionQuery.addEventListener("change", restartAutoplay);
}

renderProjects();
renderActiveProject(0);
bindControls();
restartAutoplay();
