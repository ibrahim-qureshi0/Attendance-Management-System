// sidebar.js — inject sidebar + topbar into pages

function buildSidebar(activeItem, role) {
  const navItems = {
    admin: [
      { id: 'dashboard', icon: gridIcon(),   label: 'Dashboard',   href: 'admin-dashboard.html' },
      { id: 'users',     icon: usersIcon(),  label: 'Users',       href: 'admin-users.html' },
      { id: 'subjects',  icon: bookIcon(),   label: 'Subjects',    href: 'admin-subjects.html' },
      { id: 'reports',   icon: chartIcon(),  label: 'Reports',     href: 'admin-reports.html' },
    ],
    teacher: [
      { id: 'dashboard', icon: gridIcon(),   label: 'Dashboard',   href: 'teacher-dashboard.html' },
      { id: 'mark',      icon: checkIcon(),  label: 'Mark Attendance', href: 'teacher-mark.html' },
      { id: 'reports',   icon: chartIcon(),  label: 'Reports',     href: 'teacher-reports.html' },
    ],
    student: [
      { id: 'dashboard', icon: gridIcon(),   label: 'Dashboard',   href: 'student-dashboard.html' },
      { id: 'report',    icon: chartIcon(),  label: 'My Attendance', href: 'student-report.html' },
    ],
  };

  const items = navItems[role] || navItems.student;
  const navHtml = items.map(it => `
    <div class="nav-item ${it.id===activeItem?'active':''}" onclick="window.location.href='${it.href}'">
      ${it.icon} ${it.label}
    </div>
  `).join('');

  const html = `
    <aside class="sidebar">
      <div class="sidebar-logo">
        <h2>AttendEase</h2>
        <span>Management System</span>
      </div>
      <nav class="sidebar-nav">${navHtml}</nav>
      <div class="sidebar-footer">
        <div class="user-badge">
          <div class="user-avatar" id="sidebar-avatar">??</div>
          <div class="user-info">
            <span id="sidebar-user-name">Loading…</span>
            <small id="sidebar-user-role"></small>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" style="width:100%;margin-top:12px;color:white;border-color:rgba(255,255,255,0.2)" onclick="logout()">Sign Out</button>
      </div>
    </aside>
  `;

  document.body.insertAdjacentHTML('afterbegin', html);
  renderSidebarUser();
}

// SVG icons
function gridIcon()  { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3V3zm0 10h8v8H3v-8zm10-10h8v8h-8V3zm0 10h8v8h-8v-8z"/></svg>`; }
function usersIcon() { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`; }
function bookIcon()  { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>`; }
function chartIcon() { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/></svg>`; }
function checkIcon() { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>`; }