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
    var media = project.preview
      ? '<video class="preview-video" muted playsinline loop preload="none" poster="' + esc(project.thumb || '') + '" aria-label="Preview: ' + esc(project.title) + '"><source src="' + esc(project.preview) + '" type="video/mp4"></video><button class="preview-play" type="button" aria-pressed="false">Play preview</button>'
      : (project.thumb ? '<img loading="lazy" src="' + esc(project.thumb) + '" alt="Preview of ' + esc(project.title) + '">' : '<div class="no-preview">Preview unavailable</div>');
    var stats = ['Suraj Biswas', project.views ? esc(project.views) + ' views' : '', project.date ? esc(project.date.split('-').reverse().join('/')) : ''].filter(Boolean).join(' · ');
    return '<article class="card">' +
      '<div class="number">' + String(index + 1).padStart(2, '0') + '</div>' +
      '<div class="thumb">' + media + (project.duration ? '<span class="duration">' + esc(project.duration) + '</span>' : '') + '</div>' +
      '<div class="details"><div class="channel">SB</div><div class="project-copy">' +
      '<h2 class="title"><a href="' + esc(project.href) + '">' + esc(project.title) + '</a></h2>' +
      '<div class="meta">' + stats + '</div>' +
      '<div class="description">' + esc(project.description || '') + '</div>' +
      '<a class="open-project" href="' + esc(project.href) + '">Open project <span aria-hidden="true">→</span></a>' +
      '</div></div></article>';
  }

  function wirePreviews() {
    list.querySelectorAll('.card').forEach(function (card) {
      var video = card.querySelector('.preview-video');
      var button = card.querySelector('.preview-play');
      if (!video || !button) return;
      function play() {
        video.play().then(function () {
          button.textContent = 'Pause preview';
          button.setAttribute('aria-pressed', 'true');
        }).catch(function () {
          button.textContent = 'Play preview';
        });
      }
      function pause() {
        video.pause();
        button.textContent = 'Play preview';
        button.setAttribute('aria-pressed', 'false');
      }
      button.addEventListener('click', function () {
        if (video.paused) play(); else pause();
      });
      card.addEventListener('mouseenter', play);
      card.addEventListener('mouseleave', pause);
      card.addEventListener('focusin', play);
      card.addEventListener('focusout', function (event) {
        if (!card.contains(event.relatedTarget)) pause();
      });
    });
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
    wirePreviews();
  }

  search.addEventListener('input', drawList);
  drawNav();
  drawList();
})();
