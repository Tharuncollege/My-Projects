const ROLES = [
  "All",
  "Data Science",
  "Data Analyst",
  "AI Engineer",
  "Machine Learning Engineer"
];

let allProjects = [];
let activeRole = "All";
let searchTerm = "";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function applyEmbedMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("embed") === "true") {
    document.body.classList.add("embed-mode");
    document.getElementById("heroSection")?.classList.add("hidden");
    document.getElementById("statsBar")?.classList.add("hidden");
    document.getElementById("footerSection")?.classList.add("hidden");
  }
}

function renderRoleFilters() {
  const container = document.getElementById("roleFilters");
  container.replaceChildren();
  ROLES.forEach((role) => {
    const btn = el("button", `pill${role === activeRole ? " active" : ""}`, role);
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(role === activeRole));
    btn.addEventListener("click", () => {
      activeRole = role;
      renderRoleFilters();
      renderProjects();
    });
    container.appendChild(btn);
  });
}

function matchesFilters(project) {
  const roleOk =
    activeRole === "All" ||
    (Array.isArray(project.roleTags) && project.roleTags.includes(activeRole));
  if (!roleOk) return false;

  if (!searchTerm) return true;
  const q = searchTerm.toLowerCase();
  const haystack = [
    project.title,
    project.company,
    project.summary,
    project.problemSolved,
    project.systemImprovement,
    ...(project.roleTags || []),
    ...(project.techStack || [])
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

function buildProjectCard(project) {
  const card = el("article", "card");

  const meta = el("div", "card-meta");
  meta.appendChild(el("span", "card-company", project.company || "Independent"));
  meta.appendChild(el("span", "", project.addedAt || ""));
  card.appendChild(meta);

  card.appendChild(el("h2", "card-title", project.title));

  if (Array.isArray(project.roleTags) && project.roleTags.length > 0) {
    const rolesRow = el("div", "tag-row");
    project.roleTags.forEach((role) => {
      rolesRow.appendChild(el("span", "tag role-tag", role));
    });
    card.appendChild(rolesRow);
  }

  card.appendChild(el("p", "card-summary", project.summary));

  if (project.problemSolved) {
    const problemBox = el("div", "callout");
    problemBox.appendChild(el("strong", "", "Problem Addressed"));
    problemBox.appendChild(document.createTextNode(project.problemSolved));
    card.appendChild(problemBox);
  }

  if (project.systemImprovement) {
    const improveBox = el("div", "callout callout-improvement");
    improveBox.appendChild(el("strong", "", "System Improvement Added"));
    improveBox.appendChild(document.createTextNode(project.systemImprovement));
    card.appendChild(improveBox);
  }

  if (Array.isArray(project.techStack) && project.techStack.length > 0) {
    const stackRow = el("div", "tag-row");
    project.techStack.forEach((tech) => {
      stackRow.appendChild(el("span", "tag", tech));
    });
    card.appendChild(stackRow);
  }

  const actions = el("div", "card-actions");
  if (project.repoUrl) {
    const repoLink = el("a", "btn btn-primary", "GitHub Repo");
    repoLink.href = project.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    actions.appendChild(repoLink);
  }
  if (project.liveUrl) {
    const demoLink = el("a", "btn btn-secondary", "Live Demo");
    demoLink.href = project.liveUrl;
    demoLink.target = "_blank";
    demoLink.rel = "noopener noreferrer";
    actions.appendChild(demoLink);
  }
  card.appendChild(actions);

  return card;
}

function renderProjects() {
  const grid = document.getElementById("projectsGrid");
  const empty = document.getElementById("emptyState");
  const filtered = allProjects.filter(matchesFilters);

  grid.replaceChildren();
  filtered.forEach((project) => grid.appendChild(buildProjectCard(project)));
  empty.classList.toggle("hidden", filtered.length > 0);
}

function updateStats(projects) {
  const totalEl = document.getElementById("statTotal");
  const stacksEl = document.getElementById("statStacks");
  const uniqueTech = new Set();
  projects.forEach((p) => (p.techStack || []).forEach((t) => uniqueTech.add(t)));
  if (totalEl) totalEl.textContent = String(projects.length);
  if (stacksEl) stacksEl.textContent = String(uniqueTech.size);
}

async function init() {
  applyEmbedMode();
  renderRoleFilters();

  const searchInput = document.getElementById("searchInput");
  searchInput?.addEventListener("input", (event) => {
    searchTerm = event.target.value.trim();
    renderProjects();
  });

  const dialog = document.getElementById("embedDialog");
  document.getElementById("toggleEmbedModalBtn")?.addEventListener("click", () => {
    dialog?.showModal();
  });
  document.getElementById("closeEmbedDialogBtn")?.addEventListener("click", () => {
    dialog?.close();
  });

  try {
    const res = await fetch("./data/projects.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allProjects = Array.isArray(data.projects) ? data.projects : [];
    allProjects.sort((a, b) => (b.addedAt || "").localeCompare(a.addedAt || ""));

    if (data.owner) {
      const headlineEl = document.getElementById("ownerHeadline");
      if (headlineEl && data.owner.headline) {
        headlineEl.textContent = `${data.owner.name} — ${data.owner.headline}`;
      }
    }

    updateStats(allProjects);
    renderProjects();
  } catch (err) {
    const empty = document.getElementById("emptyState");
    if (empty) {
      empty.textContent = `Unable to load projects (${err.message}).`;
      empty.classList.remove("hidden");
    }
  }
}

init();
