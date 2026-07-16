function initNav(activeId) {
  const nav = document.getElementById('appNav');
  if (!nav || !window.IT_TOOLS) return;
  nav.innerHTML = `<a href="/" class="nav-brand">ImageTools</a>
    <div class="nav-links nav-scroll">${IT_TOOLS.map((t) =>
      `<a href="${t.path}" class="nav-link${t.id === activeId ? ' active' : ''}">${t.short}</a>`
    ).join('')}</div>`;
}
