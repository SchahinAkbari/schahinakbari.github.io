// The original research links still lead to the full pages without JavaScript.
const researchSections = [
  ["publications", "Publications"],
  ["conferences", "Conferences and Talks"],
  ["videos", "Videos"]
];
const chapters = {
  "helical.html": [
    ...researchSections,
    ["collaborations", "Collaborations"]
  ],
  "droplets.html": [
    ["julia-solver", "Julia Droplet Solver"],
    ["shape-oscillations", "Free Droplet Shape Oscillations"],
    ...researchSections,
    ["video-free", "Free Shape Oscillations"],
    ["video-incompressible", "Incompressible Droplet Oscillations"],
    ["video-compressible", "Compressible Droplet Dynamics"],
    ["video-gas-cavity", "Droplets with a Gas Cavity"],
    ["collaborations", "Collaborations"]
  ]
};

const header = document.querySelector(".site-header");
const nav = header.querySelector("nav");
let opened;

function closeChapters() {
  if (!opened) return;
  opened.button.setAttribute("aria-expanded", "false");
  opened.panel.hidden = true;
  opened = null;
}

for (const [page, sections] of Object.entries(chapters)) {
  const overview = nav.querySelector('a[href="' + page + '"]');
  const group = document.createElement("div");
  const button = document.createElement("button");
  const panel = document.createElement("div");
  group.className = "chapter-menu";
  panel.className = "chapter-links";
  panel.id = page.split(".")[0] + "-chapters";
  panel.hidden = true;
  button.type = "button";
  button.className = overview.className;
  button.textContent = overview.textContent;
  button.setAttribute("aria-controls", panel.id);
  button.setAttribute("aria-expanded", "false");
  overview.replaceWith(group);
  group.append(button, panel);
  overview.className = "";
  overview.textContent = "Overview";
  panel.append(overview);

  for (const [id, title] of sections) {
    const link = document.createElement("a");
    link.href = page + "#" + id;
    link.textContent = title;
    if (id.startsWith("video-")) link.className = "chapter-video";
    panel.append(link);
  }

  function showChapters(hover) {
    closeChapters();
    opened = { group, button, panel, hover };
    button.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    panel.scrollTop = 0;
  }

  group.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && !opened?.panel.contains(document.activeElement)) {
      showChapters(true);
    }
  });
  group.addEventListener("pointerleave", () => {
    if (opened?.group === group && opened.hover && !group.contains(document.activeElement)) {
      closeChapters();
    }
  });
  button.addEventListener("click", () => {
    if (opened?.group === group && !opened.hover) closeChapters();
    else showChapters(false);
  });
  button.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      showChapters(false);
      overview.focus();
    }
  });
  panel.addEventListener("click", event => {
    if (event.target.closest("a")) closeChapters();
  });
}

function dismissOutside(event) {
  if (!opened?.group.contains(event.target)) closeChapters();
}
document.addEventListener("click", dismissOutside);
document.addEventListener("focusin", dismissOutside);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && opened) {
    opened.button.focus();
    closeChapters();
  }
});
window.addEventListener("pageshow", closeChapters);

function markChapter() {
  for (const link of nav.querySelectorAll(".chapter-links a")) {
    if (link.pathname === location.pathname && link.hash === location.hash) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}
markChapter();
window.addEventListener("hashchange", markChapter);

// Keep deep links below the sticky header, including when its text wraps.
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
}).observe(header);
