(function () {
  var projects = (window.PROJECTS || []).slice().sort(function (a, b) {
    if (a.order != null || b.order != null) return (a.order == null ? 9999 : a.order) - (b.order == null ? 9999 : b.order);
    return (b.date || '').localeCompare(a.date || '');
  });
  var list = document.getElementById('project-list');
  var nav = document.getElementById('categories');
  var search = document.getElementById('search');
  var active = 'All';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function categories() {
    return ['All'].concat(Array.from(new Set(projects.map(function (p) {
      return p.category;
    }).filter(Boolean))));
  }

  function drawNav() {
    nav.innerHTML = '';
    if (categories().length <= 2) return;
    categories().forEach(function (category) {
      var button = document.createElement('button');
      button.className = 'chip' + (category === active ? ' active' : '');
      button.textContent = category;
      button.addEventListener('click', function () {
        active = category;
        drawNav();
        drawList();
      });
      nav.appendChild(button);
    });
  }

  function cardMarkup(project, index) {
    var media = project.thumb
      ? '<a class="thumb" href="' + esc(project.href) + '"><img loading="lazy" src="' + esc(project.thumb) + '" alt="Open ' + esc(project.title) + '"></a>'
      : '<div class="thumb"><div class="no-preview">Preview unavailable</div></div>';
    return '<article class="card">' +
      '<div class="number">' + String(index + 1).padStart(2, '0') + '</div>' +
      media +
      '<div class="details"><div class="project-copy">' +
      '<h2 class="title"><a href="' + esc(project.href) + '">' + esc(project.title) + '</a></h2>' +
      '<div class="description">' + esc(project.description || '') + '</div>' +
      '</div></div></article>';
  }

  function drawList() {
    var query = search.value.trim().toLowerCase();
    var rows = projects.filter(function (project) {
      var matchesCategory = active === 'All' || project.category === active;
      var text = [project.title, project.description, project.category].join(' ').toLowerCase();
      return matchesCategory && (!query || text.includes(query));
    });
    if (!rows.length) {
      list.innerHTML = '<div class="empty">No projects found.</div>';
      return;
    }
    list.innerHTML = rows.map(cardMarkup).join('');
  }

  search.addEventListener('input', drawList);
  drawNav();
  drawList();
})();
