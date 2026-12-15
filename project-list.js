(function () {
  // Fallback copies of the project entries. Used only if projects.js is
  // missing, stale in cache, or fails to load/parse — so the hub list can
  // never come up empty or one-short because of a bad cache.
  var FALLBACK = [
    { order: 1, title: 'The Language of Love — 3D Flower', description: 'A cinematic 3D flower made from “I love you” in 117 languages. After it blooms, freely orbit 360°, pan, and zoom into every area.', href: 'love-flower.html?v=18', thumb: 'assets/thumbs/the-language-of-love.jpg', category: '3D' },
    { order: 2, title: 'Code Sakura — Live 3D Tree', description: 'Watch the cherry blossom tree grow automatically with music. After the animation finishes, use touch to rotate, pan, and zoom around the live 3D tree.', href: 'code-sakura.html?v=8', thumb: 'assets/thumbs/code-sakura.jpg', category: '3D' },
    { order: 3, title: 'Perfect Solar System — 8 Planets in 3D', description: 'A perfect little solar system: the glowing Sun, all 8 planets in order with their own colours, Saturn’s rings, Earth’s Moon, an asteroid belt and a comet. Tap any planet to fly to it and read its facts.', href: 'solar-system.html?v=2', thumb: 'assets/thumbs/solar-system.svg', category: '3D' },
    { order: 4, title: 'Real Butterfly — A Garden Moment', description: 'One beautiful moment in 3D: a monarch butterfly over a garden of 100+ flowers, with three friend butterflies in blue, yellow and pink, cherry trees, a pond, stepping stones and a rainbow. Tap the monarch to loop.', href: 'butterfly-of-love.html?v=7', thumb: 'assets/thumbs/butterfly-of-love.svg', category: '3D' }
  ];

  var projects = [];
  var list = document.getElementById('project-list');
  var nav = document.getElementById('categories');
  var search = document.getElementById('search');
  var heading = document.querySelector('.heading');
  var active = 'All';
  if (!list) return;
  if (search) search.value = '';   // a restored search box must never hide projects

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
    if (!nav) return;
    nav.innerHTML = '';
    if (categories().length <= 2) { nav.style.display = 'none'; return; }
    nav.style.display = '';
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
    var query = search ? search.value.trim().toLowerCase() : '';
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

  function drawAll(source) {
    projects = (source || []).filter(Boolean).slice().sort(function (a, b) {
      if (a.order != null || b.order != null) return (a.order == null ? 9999 : a.order) - (b.order == null ? 9999 : b.order);
      return (b.date || '').localeCompare(a.date || '');
    });
    if (heading) heading.textContent = 'Projects (' + projects.length + ')';
    drawNav();
    drawList();
  }

  if (search) search.addEventListener('input', drawList);

  var initial = (window.PROJECTS || []).filter(Boolean);
  if (initial.length) {
    drawAll(initial);
    return;
  }

  // projects.js missing/stale in cache: fetch a fresh copy, fall back last
  var request;
  try {
    request = fetch('projects.js', { cache: 'no-cache' });
  } catch (e) {
    drawAll(FALLBACK.slice());
    return;
  }
  Promise.resolve(request)
    .then(function (r) { if (!r.ok) throw new Error('projects load failed'); return r.text(); })
    .then(function (code) { try { new Function(code)(); } catch (e) { /* use fallback below */ } })
    .then(function () {
      var loaded = (window.PROJECTS || []).filter(Boolean);
      drawAll(loaded.length ? loaded : FALLBACK.slice());
    })
    .catch(function () { drawAll(FALLBACK.slice()); });
})();
