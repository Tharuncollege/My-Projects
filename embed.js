(() => {
  const currentScript = document.currentScript;
  const targetSelector =
    (currentScript && currentScript.getAttribute("data-target")) || "#tharun-projects";
  const scriptOrigin = currentScript && currentScript.src
    ? new URL(".", currentScript.src).href
    : "https://tharuncollege.github.io/My-Projects/";
  const dataUrl = new URL("data/projects.json", scriptOrigin).href;

  const host = document.querySelector(targetSelector);
  if (!host) return;

  const shadow = host.shadowRoot || host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host { display: block; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .card { background: #ffffff; border: 1px solid #dbe3ef; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05); }
    .meta { display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
    .company { color: #2563eb; font-weight: 700; }
    h3 { margin: 0; font-size: 17px; line-height: 1.3; }
    p { margin: 0; font-size: 14px; color: #475569; line-height: 1.45; }
    .improve { background: #dcfce7; color: #064e3b; padding: 10px; border-radius: 8px; font-size: 13px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag { font-size: 11px; padding: 3px 8px; border-radius: 6px; background: #f0f4fa; color: #334155; }
    .links { margin-top: auto; display: flex; gap: 8px; padding-top: 6px; }
    a { display: inline-block; padding: 7px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; }
    .primary { background: #2563eb; color: #ffffff; }
    .secondary { background: #f0f4fa; color: #0f172a; border: 1px solid #dbe3ef; }
  `;

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  fetch(dataUrl)
    .then((r) => {
      if (!r.ok) throw new Error("Failed to fetch projects");
      return r.json();
    })
    .then((data) => {
      const grid = node("div", "grid");
      const projects = Array.isArray(data.projects) ? data.projects : [];
      projects.sort((a, b) => (b.addedAt || "").localeCompare(a.addedAt || ""));

      projects.forEach((p) => {
        const card = node("article", "card");
        const meta = node("div", "meta");
        meta.appendChild(node("span", "company", p.company || "Project"));
        meta.appendChild(node("span", "", p.addedAt || ""));
        card.appendChild(meta);

        card.appendChild(node("h3", "", p.title));
        card.appendChild(node("p", "", p.summary));

        if (p.systemImprovement) {
          card.appendChild(node("div", "improve", `Improvement: ${p.systemImprovement}`));
        }

        const tags = node("div", "tags");
        (p.techStack || []).slice(0, 5).forEach((t) => tags.appendChild(node("span", "tag", t)));
        card.appendChild(tags);

        const links = node("div", "links");
        if (p.repoUrl) {
          const a = node("a", "primary", "GitHub Repo");
          a.href = p.repoUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          links.appendChild(a);
        }
        if (p.liveUrl) {
          const a = node("a", "secondary", "Live Demo");
          a.href = p.liveUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          links.appendChild(a);
        }
        card.appendChild(links);
        grid.appendChild(card);
      });

      shadow.replaceChildren(style, grid);
    })
    .catch((err) => {
      shadow.replaceChildren(style, node("p", "", `Unable to load projects: ${err.message}`));
    });
})();
