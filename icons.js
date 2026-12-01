// Crisp inline SVG icons for all 26 skills (adapt automatically to light/dark/pressed/forced-colors via currentColor)

const SKILL_ICON_PATHS = {
  // Infrastructure, IT & Security
  IT: `<rect x="2" y="3" width="20" height="7" rx="1.5"/><rect x="2" y="14" width="20" height="7" rx="1.5"/><circle cx="6" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="6" cy="17.5" r="1" fill="currentColor" stroke="none"/><line x1="10" y1="6.5" x2="18" y2="6.5"/><line x1="10" y1="17.5" x2="18" y2="17.5"/>`,
  "Cloud Computing": `<path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A5.5 5.5 0 0 0 7.7 8.5 4 4 0 0 0 6.5 19z"/>`,
  Cybersecurity: `<path d="M12 2.5 4.5 5.5v6c0 5 3.3 8.8 7.5 10 4.2-1.2 7.5-5 7.5-10v-6L12 2.5z"/><rect x="9" y="11" width="6" height="4.8" rx="1"/><path d="M10.2 11V9.5a1.8 1.8 0 0 1 3.6 0V11"/>`,
  "Microsoft Azure": `<path d="M13.2 3.5 5.2 18.5h5.2l5.8-9.8-3-5.2z"/><path d="M10.6 14.5h9.2L15 5.5l-2.4 4.2 3.1 4.8"/>`,
  Manufacturing: `<path d="M3 20V10l6 3.5V10l6 3.5V6h6v14H3z"/><line x1="17" y1="10" x2="19" y2="10"/><line x1="17" y1="14" x2="19" y2="14"/>`,
  Machining: `<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.6 1.6 0 0 0-1.4 1z"/>`,

  // Software, Automation & AI
  Python: `<path d="M12 3c-3.5 0-4 1.5-4 3.2V9h5v1H6.5C4.5 10 3 11.4 3 14s1.5 4 3.5 4H8v-2.2C8 13.8 9.6 12.5 12 12.5h4c1.6 0 3-1.2 3-3V6.2C19 4.2 16.8 3 12 3z"/><path d="M12 21c3.5 0 4-1.5 4-3.2V15h-5v-1h6.5c2 0 3.5-1.4 3.5-4s-1.5-4-3.5-4H16"/><circle cx="10.2" cy="6.2" r="0.9" fill="currentColor" stroke="none"/><circle cx="13.8" cy="17.8" r="0.9" fill="currentColor" stroke="none"/>`,
  JavaScript: `<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M10.5 10v5.2a1.8 1.8 0 0 1-1.8 1.8c-.7 0-1.3-.3-1.7-.9"/><path d="M17.2 11.4c-.3-.8-1-1.2-1.8-1.2-1 0-1.7.6-1.7 1.4 0 .9.7 1.3 1.8 1.6 1.2.4 2 .9 2 2 0 1.1-.9 1.9-2.2 1.9-1.1 0-1.9-.5-2.3-1.4"/>`,
  SQL: `<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"/><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>`,
  "C#": `<polygon points="12 2.5 20.2 7.2 20.2 16.8 12 21.5 3.8 16.8 3.8 7.2"/><path d="M10.8 9.4a3 3 0 1 0 0 5.2"/><path d="M14.3 9.5v5M16.7 9.5v5M13.3 11.2h4.4M13.3 13.2h4.4"/>`,
  "C++": `<polygon points="12 2.5 20.2 7.2 20.2 16.8 12 21.5 3.8 16.8 3.8 7.2"/><path d="M10.3 9.4a3 3 0 1 0 0 5.2"/><path d="M13.2 12h2.4M14.4 10.8v2.4M16.4 12h2.4M17.6 10.8v2.4"/>`,
  Kotlin: `<polygon points="4 4 20 4 12 12 20 20 4 20 4 4"/><line x1="4" y1="20" x2="12" y2="12"/>`,
  Xamarin: `<polygon points="7 4 17 4 21.5 12 17 20 7 20 2.5 12"/><path d="M9.5 8.5 14.5 15.5M14.5 8.5 9.5 15.5"/>`,
  "Process Automation": `<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><polyline points="20 4 20 8.5 15.5 8.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><polyline points="4 20 4 15.5 8.5 15.5"/>`,
  "Test Automation": `<path d="M9 3h6M10 3v5.5L5.2 17a2.5 2.5 0 0 0 2.2 3.7h9.2a2.5 2.5 0 0 0 2.2-3.7L14 8.5V3"/><polyline points="9.5 15 11.2 16.7 14.8 13.2"/>`,
  "Cloud Development": `<path d="M6.5 18.5h11a4.2 4.2 0 0 0 .8-8.3A5.2 5.2 0 0 0 8 8.8a3.8 3.8 0 0 0-1.5 9.7z"/><polyline points="10.2 12.2 8.4 14 10.2 15.8"/><polyline points="13.8 12.2 15.6 14 13.8 15.8"/>`,
  "Artificial Intelligence (AI)": `<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9.5 7V4M14.5 7V4M9.5 20v-3M14.5 20v-3M7 9.5H4M7 14.5H4M20 9.5h-3M20 14.5h-3"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>`,
  "Machine Learning": `<circle cx="5.5" cy="7" r="2"/><circle cx="5.5" cy="17" r="2"/><circle cx="18.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><line x1="7.3" y1="8" x2="10.3" y2="10.8"/><line x1="7.3" y1="16" x2="10.3" y2="13.2"/><line x1="14" y1="12" x2="16.5" y2="12"/>`,
  "Neural Networks": `<circle cx="4.5" cy="6" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="4.5" cy="18" r="1.6"/><circle cx="12" cy="8.5" r="1.6"/><circle cx="12" cy="15.5" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><line x1="6" y1="6.6" x2="10.4" y2="8.2"/><line x1="6" y1="12" x2="10.4" y2="9"/><line x1="6" y1="12" x2="10.4" y2="15"/><line x1="6" y1="17.4" x2="10.4" y2="15.8"/><line x1="13.5" y1="9.2" x2="18" y2="11.4"/><line x1="13.5" y1="14.8" x2="18" y2="12.6"/>`,
  "Azure Machine Learning": `<path d="M9 3h6l1 6 4 9.5a2 2 0 0 1-1.8 2.8H5.8A2 2 0 0 1 4 18.5L8 9l1-6z"/><line x1="7.2" y1="13.5" x2="16.8" y2="13.5"/>`,

  // 3D, CAD & Game Engineering
  Unity: `<path d="M12 3 4.5 7.3v8.7L12 20.5l7.5-4.5V7.3L12 3z"/><path d="M12 3v9m0 0-7.5 4m7.5-4 7.5 4"/>`,
  Blender: `<circle cx="13.5" cy="13.5" r="5.5"/><circle cx="13.5" cy="13.5" r="2"/><path d="M11 8.5 7 5M9.5 11.5 3.5 11.5M9.5 15 5 18.5"/>`,
  "Game Programming": `<rect x="2.5" y="6.5" width="19" height="11" rx="4"/><line x1="6.5" y1="12" x2="10.5" y2="12"/><line x1="8.5" y1="10" x2="8.5" y2="14"/><circle cx="15.5" cy="10.7" r="0.9" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13.2" r="0.9" fill="currentColor" stroke="none"/>`,
  "Game Design": `<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 12.5 12 17.5 21 12.5"/><polyline points="3 17 12 22 21 17"/>`,
  "3D Modeling": `<path d="M12 2.8 4 7.4v9.2l8 4.6 8-4.6V7.4L12 2.8z"/><polyline points="4 7.4 12 12 20 7.4"/><line x1="12" y1="12" x2="12" y2="21.2"/>`,
  CAD: `<circle cx="12" cy="5.5" r="2"/><path d="M11 7.3 5.5 20.5M13 7.3l5.5 13.2M7 15.5h10"/><line x1="12" y1="2.5" x2="12" y2="3.5"/>`,
};

export function createSkillIconSvg(skill) {
  const inner = SKILL_ICON_PATHS[skill];
  if (!inner) return null;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.9");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("skill-icon");
  svg.innerHTML = inner;
  return svg;
}
