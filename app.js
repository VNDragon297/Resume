import {
  AWARDS,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PILLARS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from "./data.js";
import { createSkillIconSvg } from "./icons.js";

/* ==========================================================================
   State
   ========================================================================== */

const state = {
  pillar: "all",
  selectedSkills: new Set(),
};

const COLOR_SCHEME_KEY = "color-scheme";
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const prefersDarkMql = window.matchMedia("(prefers-color-scheme: dark)");
const prefersReducedMotionMql = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ==========================================================================
   DOM References
   ========================================================================== */

const dom = {
  themeToggle: document.getElementById("theme-toggle"),
  printBtn: document.getElementById("print-resume-btn"),
  scrollProgress: document.getElementById("scroll-progress"),
  pillarLenses: document.getElementById("pillar-lenses"),
  skillGroups: document.getElementById("skill-groups"),
  filterModeBadge: document.getElementById("filter-mode-badge"),
  filterSummaryText: document.getElementById("filter-summary-text"),
  activeChipList: document.getElementById("active-chip-list"),
  clearFiltersBtn: document.getElementById("clear-filters-btn"),
  metricRoles: document.getElementById("metric-roles"),
  metricCerts: document.getElementById("metric-certs"),
  timelineAccordion: document.getElementById("timeline-accordion"),
  timelineEmpty: document.getElementById("timeline-empty"),
  timelineEmptyReset: document.getElementById("timeline-empty-reset"),
  toggleAllBtn: document.getElementById("toggle-all-roles"),
  projectsGrid: document.getElementById("projects-grid"),
  educationList: document.getElementById("education-list"),
  awardsList: document.getElementById("awards-list"),
  languagesList: document.getElementById("languages-list"),
  certsGrid: document.getElementById("certs-grid"),
  certsCountLabel: document.getElementById("certs-count-label"),
  dialog: document.getElementById("blueprint-dialog"),
  dialogCode: document.getElementById("dialog-code"),
  dialogTitle: document.getElementById("dialog-title"),
  dialogSubtitle: document.getElementById("dialog-subtitle"),
  dialogSummary: document.getElementById("dialog-summary"),
  dialogPoints: document.getElementById("dialog-points"),
  dialogSkills: document.getElementById("dialog-skills"),
  dialogLink: document.getElementById("dialog-link"),
  dialogCloseBtn: document.getElementById("dialog-close-btn"),
  dialogDoneBtn: document.getElementById("dialog-done-btn"),
  emailAddressReadout: document.getElementById("email-address-readout"),
  openMailLink: document.getElementById("open-mail-link"),
  copyEmailBtn: document.getElementById("copy-email-btn"),
  announcer: document.getElementById("live-announcer"),
};

/* ==========================================================================
   Dark Mode Toggle (Two-State Revert-to-System Model per dark-mode-toggle)
   ========================================================================== */

function getStoredScheme() {
  try {
    const val = localStorage.getItem(COLOR_SCHEME_KEY);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function getSystemScheme() {
  return prefersDarkMql.matches ? "dark" : "light";
}

function applySchemeMeta(stored) {
  if (!colorSchemeMeta) return;
  colorSchemeMeta.content = stored ?? "light dark";
}

function toggleColorScheme() {
  const stored = getStoredScheme();
  const system = getSystemScheme();
  const rendered = stored ?? system;
  const target = rendered === "dark" ? "light" : "dark";

  const nextStored = target === system ? null : target;
  try {
    if (nextStored) {
      localStorage.setItem(COLOR_SCHEME_KEY, nextStored);
    } else {
      localStorage.removeItem(COLOR_SCHEME_KEY);
    }
  } catch {
    // Still apply in-memory even if storage is blocked
  }

  applySchemeMeta(nextStored);
  announce(
    nextStored
      ? `Theme set to ${nextStored} mode.`
      : `Theme reset to match system preference (${system}).`
  );
}

window.addEventListener("storage", (event) => {
  if (event.key === COLOR_SCHEME_KEY) {
    applySchemeMeta(getStoredScheme());
  }
});

/* ==========================================================================
   Scroll Progress Fallback (only when animation-timeline: scroll() unsupported)
   ========================================================================== */

function initScrollProgressFallback() {
  if (
    !dom.scrollProgress ||
    CSS.supports("animation-timeline", "scroll()") ||
    prefersReducedMotionMql.matches
  ) {
    return;
  }

  let ticking = false;
  const update = () => {
    ticking = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    dom.scrollProgress.style.transform = `scaleX(${ratio})`;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

/* ==========================================================================
   Centralized Polite Live Region Announcer (debounced)
   ========================================================================== */

let announceTimer = 0;
function announce(message) {
  if (!dom.announcer) return;
  window.clearTimeout(announceTimer);
  announceTimer = window.setTimeout(() => {
    dom.announcer.textContent = "";
    window.requestAnimationFrame(() => {
      dom.announcer.textContent = message;
    });
  }, 120);
}

/* ==========================================================================
   Filtering Helpers
   ========================================================================== */

function matchesItem(item) {
  const pillarMatch = state.pillar === "all" || item.pillars.includes(state.pillar);
  if (!pillarMatch) return false;
  if (state.selectedSkills.size === 0) return true;
  const itemSkills = item.skills ?? [];
  for (const skill of state.selectedSkills) {
    if (itemSkills.includes(skill)) return true;
  }
  return false;
}

function getSkillOccurrenceCount(skill) {
  let count = 0;
  for (const exp of EXPERIENCES) {
    if (exp.skills.includes(skill)) count++;
  }
  for (const proj of PROJECTS) {
    if (proj.skills.includes(skill)) count++;
  }
  for (const cert of CERTIFICATIONS) {
    if (cert.skills.includes(skill)) count++;
  }
  return count;
}

function runWithViewTransition(updateFn) {
  if (typeof document.startViewTransition === "function" && !prefersReducedMotionMql.matches) {
    document.startViewTransition(() => {
      updateFn();
    });
  } else {
    updateFn();
  }
}

/* ==========================================================================
   Rendering Functions
   ========================================================================== */

function renderPillarLenses() {
  const fragment = document.createDocumentFragment();
  for (const pillar of PILLARS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lens-btn";
    btn.dataset.pillar = pillar.id;
    btn.setAttribute("aria-pressed", String(state.pillar === pillar.id));

    const code = document.createElement("span");
    code.className = "lens-code";
    code.textContent = pillar.code;

    const label = document.createElement("span");
    label.className = "lens-label";
    label.textContent = pillar.label;

    btn.append(code, label);
    btn.addEventListener("click", () => {
      if (state.pillar === pillar.id) return;
      state.pillar = pillar.id;
      applyFiltersAndRender(`Filtered portfolio to ${pillar.label}.`);
    });
    fragment.append(btn);
  }
  dom.pillarLenses.replaceChildren(fragment);
}

function renderSkillGroups() {
  const fragment = document.createDocumentFragment();

  for (const group of SKILL_GROUPS) {
    const card = document.createElement("div");
    card.className = "skill-group-card";

    const heading = document.createElement("h3");
    heading.className = "skill-group-title";
    heading.textContent = group.title;

    const wrap = document.createElement("div");
    wrap.className = "skill-chip-wrap";

    for (const skill of group.skills) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "skill-chip";
      btn.dataset.skill = skill;
      btn.setAttribute("aria-pressed", String(state.selectedSkills.has(skill)));

      const iconSvg = createSkillIconSvg(skill);
      if (iconSvg) {
        btn.append(iconSvg);
      }

      const nameSpan = document.createElement("span");
      nameSpan.textContent = skill;

      const countSpan = document.createElement("span");
      countSpan.className = "skill-chip-count";
      countSpan.setAttribute("aria-hidden", "true");
      countSpan.textContent = `(${getSkillOccurrenceCount(skill)})`;

      btn.append(nameSpan, countSpan);
      btn.addEventListener("click", () => toggleSkill(skill));
      wrap.append(btn);
    }

    card.append(heading, wrap);
    fragment.append(card);
  }

  dom.skillGroups.replaceChildren(fragment);
}

function createLogoBadge(item, extraClass = "") {
  const badge = document.createElement("span");
  badge.className = extraClass ? `company-logo ${extraClass}` : "company-logo";
  badge.setAttribute("aria-hidden", "true");

  const fallbackLabel =
    item.monogram || (item.company || item.school || item.issuer || "?").slice(0, 2).toUpperCase();

  const showMonogram = () => {
    badge.classList.add("is-monogram");
    badge.textContent = fallbackLabel;
  };

  if (!item.logoSrc && !item.logoDomain) {
    showMonogram();
    return badge;
  }

  const img = document.createElement("img");
  img.className = "company-logo-img";
  img.src =
    item.logoSrc ||
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(item.logoDomain)}&sz=128`;
  img.alt = "";
  img.width = 28;
  img.height = 28;
  img.loading = "lazy";
  img.decoding = "async";

  img.addEventListener("error", () => {
    showMonogram();
  });

  if (!item.logoSrc) {
    img.addEventListener("load", () => {
      // Google's favicon service returns a generic 16x16 globe when a domain lacks an icon
      if (img.naturalWidth < 24 || img.naturalHeight < 24) {
        showMonogram();
      }
    });
  }

  badge.append(img);
  return badge;
}

function renderTimeline() {
  const openIds = new Set(
    Array.from(dom.timelineAccordion.querySelectorAll("details[open]")).map((el) => el.dataset.id)
  );
  const isFirstRender = dom.timelineAccordion.childElementCount === 0;
  const visibleExperiences = EXPERIENCES.filter(matchesItem);

  const fragment = document.createDocumentFragment();
  visibleExperiences.forEach((exp, idx) => {
    const details = document.createElement("details");
    details.className = "timeline-card";
    details.dataset.id = exp.id;
    details.style.viewTransitionName = `vt-${exp.id}`;
    if (exp.featured) details.dataset.featured = "true";

    // Open Google role initially, or preserve open state / auto-open top match when actively filtered
    const hasFilter = state.pillar !== "all" || state.selectedSkills.size > 0;
    if ((isFirstRender && idx === 0) || openIds.has(exp.id) || (hasFilter && idx === 0)) {
      details.open = true;
    }

    const summary = document.createElement("summary");
    summary.className = "timeline-summary";

    const summaryMain = document.createElement("span");
    summaryMain.className = "summary-main";

    const titles = document.createElement("span");
    titles.className = "summary-titles";

    const roleTitle = document.createElement("span");
    roleTitle.className = "role-title";
    roleTitle.textContent = exp.role;

    const roleOrg = document.createElement("span");
    roleOrg.className = "role-org";
    const strongCo = document.createElement("strong");
    strongCo.textContent = exp.company;
    roleOrg.append(strongCo, ` · ${exp.employmentType} · ${exp.location}`);

    titles.append(roleTitle, roleOrg);

    const meta = document.createElement("span");
    meta.className = "summary-meta";

    const period = document.createElement("span");
    period.textContent = exp.period;

    const dur = document.createElement("span");
    dur.className = "duration-tag";
    dur.textContent = exp.duration;

    meta.append(period, dur);
    summaryMain.append(titles, meta);
    summary.append(createLogoBadge(exp), summaryMain);

    const body = document.createElement("div");
    body.className = "timeline-body";

    const summaryCopy = document.createElement("p");
    summaryCopy.className = "timeline-summary-copy";
    summaryCopy.textContent = exp.summary;

    const list = document.createElement("ul");
    list.className = "timeline-highlights";
    for (const point of exp.highlights) {
      const li = document.createElement("li");
      li.textContent = point;
      list.append(li);
    }

    body.append(summaryCopy, list);

    if (exp.skills.length > 0) {
      const tags = document.createElement("div");
      tags.className = "inline-tags";
      for (const skill of exp.skills) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "mini-skill-btn";
        chip.textContent = skill;
        chip.setAttribute("aria-pressed", String(state.selectedSkills.has(skill)));
        chip.addEventListener("click", () => toggleSkill(skill));
        tags.append(chip);
      }
      body.append(tags);
    }

    details.append(summary, body);
    fragment.append(details);
  });

  dom.timelineAccordion.replaceChildren(fragment);
  dom.timelineEmpty.hidden = visibleExperiences.length > 0;
  syncToggleAllButton();

  return visibleExperiences.length;
}

function renderProjects() {
  const visibleProjects = PROJECTS.filter(matchesItem);
  const fragment = document.createDocumentFragment();

  for (const proj of visibleProjects) {
    const article = document.createElement("article");
    article.className = "project-card";
    article.style.viewTransitionName = `vt-${proj.id}`;

    const top = document.createElement("div");
    top.className = "project-card-top";

    const code = document.createElement("span");
    code.className = "mono-label";
    code.textContent = proj.code;

    const period = document.createElement("span");
    period.className = "mono-coord";
    period.textContent = proj.period;

    top.append(code, period);

    const title = document.createElement("h3");
    title.className = "project-title";
    title.textContent = proj.title;

    const subtitle = document.createElement("p");
    subtitle.className = "project-subtitle";
    subtitle.textContent = proj.subtitle;

    const summary = document.createElement("p");
    summary.className = "project-summary";
    summary.textContent = proj.summary;

    const tags = document.createElement("div");
    tags.className = "inline-tags";
    for (const skill of proj.skills) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "mini-skill-btn";
      chip.textContent = skill;
      chip.setAttribute("aria-pressed", String(state.selectedSkills.has(skill)));
      chip.addEventListener("click", () => toggleSkill(skill));
      tags.append(chip);
    }

    const actions = document.createElement("div");
    actions.className = "project-actions";

    const inspectBtn = document.createElement("button");
    inspectBtn.type = "button";
    inspectBtn.className = "btn btn-secondary btn-sm";
    inspectBtn.innerHTML = `Inspect spec <span class="visually-hidden">for ${proj.title}</span>`;
    inspectBtn.addEventListener("click", () => openProjectDialog(proj));
    actions.append(inspectBtn);

    if (proj.link) {
      const ext = document.createElement("a");
      ext.className = "btn btn-ghost btn-sm";
      ext.href = proj.link.url;
      ext.target = "_blank";
      ext.rel = "noopener noreferrer";
      ext.innerHTML = `${proj.link.label} <span aria-hidden="true">↗</span>`;
      actions.append(ext);
    }

    article.append(top, title, subtitle, summary, tags, actions);
    fragment.append(article);
  }

  dom.projectsGrid.replaceChildren(fragment);
  return visibleProjects.length;
}

function renderStaticCredentials() {
  const hasFilter = state.pillar !== "all" || state.selectedSkills.size > 0;

  // Education (always visible, highlighted when matching active filter)
  dom.educationList.setAttribute("role", "list");
  const eduFrag = document.createDocumentFragment();
  for (const edu of EDUCATION) {
    const li = document.createElement("li");
    li.className = "credential-item";
    if (hasFilter && matchesItem(edu)) li.dataset.highlighted = "true";

    const row = document.createElement("div");
    row.className = "credential-row";

    const body = document.createElement("div");
    body.className = "credential-body";

    const head = document.createElement("div");
    head.className = "credential-head";

    const name = document.createElement("span");
    name.className = "credential-name";
    name.textContent = edu.school;

    const date = document.createElement("span");
    date.className = "credential-date";
    date.textContent = edu.period;

    head.append(name, date);

    const sub = document.createElement("p");
    sub.className = "credential-sub";
    sub.textContent = edu.degree;

    const notes = document.createElement("p");
    notes.className = "credential-notes";
    notes.textContent = edu.notes;

    body.append(head, sub, notes);
    row.append(createLogoBadge(edu, "credential-logo"), body);
    li.append(row);
    eduFrag.append(li);
  }
  dom.educationList.replaceChildren(eduFrag);

  // Awards
  dom.awardsList.setAttribute("role", "list");
  const awardFrag = document.createDocumentFragment();
  for (const award of AWARDS) {
    const li = document.createElement("li");
    li.className = "credential-item";
    li.dataset.award = "true";
    if (hasFilter && matchesItem(award)) li.dataset.highlighted = "true";

    const row = document.createElement("div");
    row.className = "credential-row";

    const body = document.createElement("div");
    body.className = "credential-body";

    const head = document.createElement("div");
    head.className = "credential-head";

    const name = document.createElement("span");
    name.className = "credential-name";
    name.textContent = award.title;

    const date = document.createElement("span");
    date.className = "credential-date";
    date.textContent = award.date;

    head.append(name, date);

    const sub = document.createElement("p");
    sub.className = "credential-sub";
    sub.textContent = award.issuer;

    const notes = document.createElement("p");
    notes.className = "credential-notes";
    notes.textContent = award.detail;

    body.append(head, sub, notes);
    row.append(createLogoBadge(award, "credential-logo award-logo"), body);
    li.append(row);
    awardFrag.append(li);
  }
  dom.awardsList.replaceChildren(awardFrag);

  // Languages
  dom.languagesList.setAttribute("role", "list");
  const langFrag = document.createDocumentFragment();
  for (const lang of PROFILE.languages) {
    const li = document.createElement("li");
    li.className = "language-item";

    const top = document.createElement("div");
    top.className = "lang-top";

    const name = document.createElement("span");
    name.className = "lang-name";
    name.textContent = lang.name;

    const code = document.createElement("span");
    code.className = "lang-code";
    code.textContent = lang.code;

    top.append(name, code);

    const level = document.createElement("p");
    level.className = "lang-level";
    level.textContent = lang.level;

    li.append(top, level);
    langFrag.append(li);
  }
  dom.languagesList.replaceChildren(langFrag);
}

function renderCertifications() {
  const visibleCerts = CERTIFICATIONS.filter(matchesItem);
  const fragment = document.createDocumentFragment();

  for (const cert of visibleCerts) {
    const card = document.createElement("article");
    card.className = "cert-card";
    card.style.viewTransitionName = `vt-${cert.id}`;

    const head = document.createElement("div");
    head.className = "cert-card-head";

    const issuerLogo = document.createElement("img");
    issuerLogo.className = "cert-issuer-logo";
    issuerLogo.src = "assets/logos/linkedin.svg";
    issuerLogo.alt = "";
    issuerLogo.width = 18;
    issuerLogo.height = 18;
    issuerLogo.loading = "lazy";
    issuerLogo.decoding = "async";

    const group = document.createElement("span");
    group.className = "cert-group";
    group.textContent = cert.group;

    head.append(issuerLogo, group);

    const title = document.createElement("h4");
    title.className = "cert-title";
    title.textContent = cert.title;

    const meta = document.createElement("span");
    meta.className = "cert-meta";
    meta.textContent = `${cert.issuer} · ${cert.date}`;

    card.append(head, title, meta);
    fragment.append(card);
  }

  dom.certsGrid.replaceChildren(fragment);
  dom.certsCountLabel.textContent = `${visibleCerts.length} OF ${CERTIFICATIONS.length} SHOWN`;
  return visibleCerts.length;
}

function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function updateFilterStatusUI(roleCount, projCount, certCount) {
  const currentPillar = PILLARS.find((p) => p.id === state.pillar) ?? PILLARS[0];
  const hasFilters = state.pillar !== "all" || state.selectedSkills.size > 0;

  dom.filterModeBadge.textContent = currentPillar.label.toUpperCase();
  dom.filterSummaryText.textContent = `Showing ${roleCount} of ${EXPERIENCES.length} roles, ${pluralize(projCount, "project")}, and ${pluralize(certCount, "certification")}.`;
  dom.metricRoles.textContent = `${roleCount} / ${EXPERIENCES.length}`;
  dom.metricCerts.textContent = `${certCount}`;
  dom.clearFiltersBtn.hidden = !hasFilters;

  // Sync pressed state on pillar lenses & skill chips
  for (const btn of dom.pillarLenses.querySelectorAll(".lens-btn")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.pillar === state.pillar));
  }
  for (const chip of dom.skillGroups.querySelectorAll(".skill-chip")) {
    chip.setAttribute("aria-pressed", String(state.selectedSkills.has(chip.dataset.skill)));
  }

  // Render active removable skill pills
  const frag = document.createDocumentFragment();
  for (const skill of state.selectedSkills) {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "active-filter-pill";
    pill.setAttribute("aria-label", `Remove ${skill} filter`);
    pill.innerHTML = `<span>${skill}</span><span aria-hidden="true">×</span>`;
    pill.addEventListener("click", () => toggleSkill(skill));
    frag.append(pill);
  }
  dom.activeChipList.replaceChildren(frag);
}

/* ==========================================================================
   Filter Actions
   ========================================================================== */

function toggleSkill(skill) {
  let actionLabel;
  if (state.selectedSkills.has(skill)) {
    state.selectedSkills.delete(skill);
    actionLabel = `Removed ${skill} filter.`;
  } else {
    state.selectedSkills.add(skill);
    actionLabel = `Added ${skill} filter.`;
  }
  applyFiltersAndRender(actionLabel);
}

function clearAllFilters() {
  state.pillar = "all";
  state.selectedSkills.clear();
  applyFiltersAndRender("Cleared all filters. Showing full portfolio.");
}

function applyFiltersAndRender(announcementPrefix) {
  runWithViewTransition(() => {
    const roleCount = renderTimeline();
    const projCount = renderProjects();
    const certCount = renderCertifications();
    renderStaticCredentials();
    updateFilterStatusUI(roleCount, projCount, certCount);

    if (announcementPrefix) {
      announce(
        `${announcementPrefix} Showing ${pluralize(roleCount, "role")}, ${pluralize(projCount, "project")}, and ${pluralize(certCount, "certification")}.`
      );
    }
  });
}

/* ==========================================================================
   Accordion Expand/Collapse All (Invoker Commands + Feature-Detected Fallback)
   ========================================================================== */

function toggleAllTimelineItems(sourceButton) {
  const expand = sourceButton.getAttribute("aria-expanded") !== "true";
  for (const details of dom.timelineAccordion.querySelectorAll(":scope > details")) {
    details.open = expand;
  }
  syncToggleAllButton();
}

function syncToggleAllButton() {
  if (!dom.toggleAllBtn) return;
  const items = dom.timelineAccordion.querySelectorAll(":scope > details");
  const allOpen = items.length > 0 && Array.prototype.every.call(items, (d) => d.open);
  dom.toggleAllBtn.setAttribute("aria-expanded", String(allOpen));
}

document.addEventListener(
  "command",
  (event) => {
    if (event.command !== "--toggle-all" || event.target !== dom.timelineAccordion) return;
    toggleAllTimelineItems(event.source);
  },
  { capture: true }
);

if (!Object.hasOwn(HTMLButtonElement.prototype, "commandForElement")) {
  dom.toggleAllBtn?.addEventListener("click", () => {
    toggleAllTimelineItems(dom.toggleAllBtn);
  });
}

document.addEventListener(
  "toggle",
  (event) => {
    if (event.target instanceof HTMLDetailsElement && event.target.parentElement === dom.timelineAccordion) {
      syncToggleAllButton();
    }
  },
  { capture: true }
);

/* ==========================================================================
   Native <dialog> Blueprint Inspector
   ========================================================================== */

function openProjectDialog(project) {
  dom.dialogCode.textContent = `${project.code} // SPECIFICATION`;
  dom.dialogTitle.textContent = project.title;
  dom.dialogSubtitle.textContent = `${project.subtitle} · ${project.period}`;
  dom.dialogSummary.textContent = project.summary;

  const pointsFrag = document.createDocumentFragment();
  for (const pt of project.details) {
    const li = document.createElement("li");
    li.textContent = pt;
    pointsFrag.append(li);
  }
  dom.dialogPoints.replaceChildren(pointsFrag);

  const skillsFrag = document.createDocumentFragment();
  for (const sk of project.skills) {
    const tag = document.createElement("span");
    tag.className = "dialog-skill-tag";
    tag.textContent = sk;
    skillsFrag.append(tag);
  }
  dom.dialogSkills.replaceChildren(skillsFrag);

  if (project.link && project.link.url) {
    dom.dialogLink.href = project.link.url;
    dom.dialogLink.innerHTML = `${project.link.label} <span aria-hidden="true">↗</span>`;
    dom.dialogLink.hidden = false;
  } else {
    dom.dialogLink.removeAttribute("href");
    dom.dialogLink.hidden = true;
  }

  dom.dialog.showModal();
}

dom.dialogCloseBtn?.addEventListener("click", () => dom.dialog.close());
dom.dialogDoneBtn?.addEventListener("click", () => dom.dialog.close());
dom.dialog?.addEventListener("click", (event) => {
  // Light-dismiss when clicking the modal backdrop outside dialog-shell
  if (event.target === dom.dialog) {
    dom.dialog.close();
  }
});

/* ==========================================================================
   Direct Email Popover (Open in Mail + One-Click Copy + Popover Fallback)
   ========================================================================== */

if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

let copyResetTimer = 0;

async function copyEmailToClipboard() {
  const email = PROFILE.email;
  let copied = false;

  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    const temp = document.createElement("textarea");
    temp.value = email;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.append(temp);
    temp.select();
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    temp.remove();
  }

  const label = dom.copyEmailBtn?.querySelector(".copy-label");
  if (copied && dom.copyEmailBtn && label) {
    dom.copyEmailBtn.classList.add("is-copied");
    label.textContent = "✓ Copied";
    announce(`Copied ${email} to clipboard.`);
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      dom.copyEmailBtn.classList.remove("is-copied");
      label.textContent = "Copy Email";
    }, 2200);
  } else {
    announce(`Email address: ${email}`);
  }
}

if (dom.emailAddressReadout) {
  dom.emailAddressReadout.textContent = PROFILE.email;
}
if (dom.openMailLink) {
  dom.openMailLink.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent("Hello Long Vo")}`;
}

/* ==========================================================================
   Event Wiring & Initial Boot
   ========================================================================== */

dom.themeToggle?.addEventListener("click", toggleColorScheme);
dom.printBtn?.addEventListener("click", () => window.print());
dom.copyEmailBtn?.addEventListener("click", copyEmailToClipboard);
dom.clearFiltersBtn?.addEventListener("click", clearAllFilters);
dom.timelineEmptyReset?.addEventListener("click", clearAllFilters);

renderPillarLenses();
renderSkillGroups();
const initialRoles = renderTimeline();
const initialProjects = renderProjects();
const initialCerts = renderCertifications();
renderStaticCredentials();
updateFilterStatusUI(initialRoles, initialProjects, initialCerts);
initScrollProgressFallback();
