(() => {
  const themeToggle = document.querySelector(".theme-toggle");
  const syncTheme = () => {
    const light = document.documentElement.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", String(light));
    themeToggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    themeToggle.querySelector(".theme-icon").textContent = light ? "☾" : "☀";
    themeToggle.querySelector(".theme-label").textContent = light ? "Dark" : "Light";
    document.querySelector('meta[name="theme-color"]').content = light ? "#f2f6fc" : "#080f20";
  };
  syncTheme();
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("portfolio-theme", next); } catch {}
    syncTheme();
  });
  // Move each planet along its ellipse while the ellipse itself rotates.
  const map = document.querySelector(".orbit-map");
  if (map) {
    const tracks = [...map.querySelectorAll("[data-track]")];
    const nodes = [...map.querySelectorAll(".orbit-node")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let elapsed = 0, last = 0, frame = 0, focused = false, hovered = false;
    const rotations = [-24, 30, -12];
    const draw = () => {
      tracks.forEach((track, i) => {
        const rotation = rotations[i] + elapsed * (i === 1 ? -2 : 2.5);
        track.setAttribute("transform", `rotate(${rotation} 260 210)`);
      });
      nodes.forEach(node => {
        const i = Number(node.dataset.ring), track = tracks[i];
        const angle = (Number(node.dataset.phase) + elapsed * Number(node.dataset.speed) * 180 / Math.PI) * Math.PI / 180;
        const rotation = (rotations[i] + elapsed * (i === 1 ? -2 : 2.5)) * Math.PI / 180;
        const x = Number(track.getAttribute("rx")) * Math.cos(angle);
        const y = Number(track.getAttribute("ry")) * Math.sin(angle);
        const px = 260 + x * Math.cos(rotation) - y * Math.sin(rotation);
        const py = 210 + x * Math.sin(rotation) + y * Math.cos(rotation);
        node.setAttribute("transform", `translate(${px} ${py})`);
      });
    };
    const tick = time => {
      frame = 0;
      if (last && !focused && !hovered && !document.hidden) elapsed += Math.min((time - last) / 1000, .1);
      last = time;
      draw();
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const resume = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; last = 0; draw();
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    map.addEventListener("focusin", () => { focused = true; });
    map.addEventListener("focusout", event => { focused = map.contains(event.relatedTarget); });
    map.addEventListener("pointerenter", () => { hovered = true; });
    map.addEventListener("pointerleave", () => { hovered = false; });
    motion.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    resume();
  }
  const d = window.portfolioData;
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const logoMarks = {
    devrev: '<img src="devrev.png" alt="">',
    target: '<img src="target.jpg" alt="">',
    ibm: '<img src="ibm.png" alt="">',
    schneider: '<img src="assets/schneider-electric-logo.jpg" alt="">',
    hpe: '<img src="hpe.jpg" alt="">'
  };

  $("#about-copy").textContent = d.about;

  $("#experience-list").innerHTML = d.experience.map((job, i) => `
    <article class="experience-item">
      <div class="experience-date">${escapeHtml(job.dates)}</div>
      <div class="experience-role">
        <div class="experience-role-heading"><span class="company-logo logo-${escapeHtml(job.logo)}" role="img" aria-label="${escapeHtml(job.company)} logo">${logoMarks[job.logo] || escapeHtml(job.company.slice(0, 2))}</span><div><h3>${escapeHtml(job.title)}${job.current ? '<span class="current-tag">CURRENT</span>' : ""}</h3><span class="experience-company">${escapeHtml(job.company)}</span><span class="experience-place">· ${escapeHtml(job.place)}</span></div></div>
        <p class="experience-summary">${escapeHtml(job.summary)}</p>
      </div>
      <ul class="experience-highlights">${job.highlights.map(line => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
      <div class="experience-tags">${job.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    </article>`).join("");

  const projectGrid = $("#project-grid");
  const categories = ["All", ...new Set(d.projects.map(p => p.category))];
  $("#project-filters").innerHTML = categories.map((cat, i) => `<button class="filter-button${i === 0 ? " active" : ""}" type="button" data-category="${escapeHtml(cat)}" aria-pressed="${i === 0}">${escapeHtml(cat)}</button>`).join("");
  const renderProjects = (category = "All") => {
    const projects = d.projects.filter(p => category === "All" || p.category === category);
    $("#project-count").textContent = `${String(projects.length).padStart(2, "0")} PROJECT${projects.length === 1 ? "" : "S"}`;
    projectGrid.innerHTML = projects.map((p, i) => `
      <article class="project-card">
        <div class="project-topline"><span>${escapeHtml(p.category.toUpperCase())} · ${escapeHtml(p.year)}</span><span class="project-index">0${i + 1}</span></div>
        <h3>${escapeHtml(p.name)}</h3><p class="project-subtitle">${escapeHtml(p.label)}</p>
        <p class="project-description">${escapeHtml(p.description)}</p>
        <p class="project-outcome">${escapeHtml(p.outcome)}</p>${p.videoUrl ? `<video controls controlsList="nodownload" playsinline preload="metadata" aria-label="${escapeHtml(p.name)} demo" style="display:block;width:100%;aspect-ratio:16/9;object-fit:contain;margin:12px 0 18px;background:#122d2e;border-radius:3px"><source src="${escapeHtml(p.videoUrl)}" type="video/mp4"></video>` : ""}<div class="project-spacer"></div>
        <div class="project-tags">${p.stack.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
        <p class="project-note">${escapeHtml(p.note)}</p>
        ${p.demoUrl || p.url ? `<div class="project-actions">${p.demoUrl ? `<a class="project-action project-action-primary" href="${escapeHtml(p.demoUrl)}" target="_blank" rel="noreferrer">View demo <span>↗</span></a>` : ""}${p.url ? `<a class="project-action" href="${escapeHtml(p.url)}" target="_blank" rel="noreferrer">View project <span>↗</span></a>` : ""}</div>` : ""}
      </article>`).join("");
  };
  renderProjects();
  $("#project-filters").addEventListener("click", event => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    document.querySelectorAll(".filter-button").forEach(b => { b.classList.toggle("active", b === button); b.setAttribute("aria-pressed", b === button); });
    renderProjects(button.dataset.category);
  });

  $("#education-details").innerHTML = d.education.map(school => `
    <article class="education-card"><div><h3>${escapeHtml(school.school)}</h3><p>${escapeHtml(school.degree)}</p><span class="education-result">${escapeHtml(school.result)}</span></div><div class="education-dates">${escapeHtml(school.dates)}</div></article>`).join("");
  $("#skills-grid").innerHTML = d.skills.map(group => `
    <div class="skill-group"><h3>${escapeHtml(group.group.toUpperCase())}</h3><div>${group.items.map(item => `<span class="skill-chip">${escapeHtml(item)}</span>`).join("")}</div></div>`).join("");
  $("#achievement-grid").innerHTML = d.achievements.map(item => `
    <article class="achievement-card"><div class="achievement-number">${escapeHtml(item.number)}</div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.detail)}</p>${item.url ? `<a class="achievement-link" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.linkLabel || "Read the article")} ↗</a>` : ""}</article>`).join("");

  $("#year").textContent = new Date().getFullYear();
  const menu = $(".main-nav"), toggle = $(".menu-toggle");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menu.classList.toggle("open", open);
  });
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open navigation"); }
  });

  // Reveal content once it enters view. Reduced-motion and older browsers skip this.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const revealItems = document.querySelectorAll(
      ".intro-band .section-kicker, .intro-content, .impact-card, .experience-item, .project-card, .education-card, .skill-group, .achievement-card, .contact-section h2, .contact-copy, .contact-section .button, .contact-links"
    );
    revealItems.forEach((item, index) => {
      item.classList.add("reveal");
      if (item.matches(".impact-card, .experience-item, .project-card, .achievement-card")) {
        item.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);
      }
    });
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  }

  // Keep the active navigation marker aligned with the section at the top of the reading area.
  const trackedSections = ["about", "experience", "projects", "recognition"]
    .map(id => document.getElementById(id))
    .filter(Boolean);
  const sectionLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const updateActiveSection = () => {
    const marker = window.innerHeight * 0.34;
    let currentSection = null;
    trackedSections.forEach(section => {
      if (section.getBoundingClientRect().top <= marker) currentSection = section;
    });
    sectionLinks.forEach(link => {
      if (currentSection && link.hash === `#${currentSection.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  let activeSectionFrame = 0;
  const scheduleActiveSectionUpdate = () => {
    if (activeSectionFrame) return;
    activeSectionFrame = requestAnimationFrame(() => {
      activeSectionFrame = 0;
      updateActiveSection();
    });
  };
  updateActiveSection();
  window.addEventListener("scroll", scheduleActiveSectionUpdate, { passive: true });
  window.addEventListener("resize", scheduleActiveSectionUpdate);

})();
