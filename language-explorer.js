(function () {
  var picker = document.getElementById('phrase-language-picker');
  var languageLabel = document.getElementById('phrase-language');
  var phraseLabel = document.getElementById('phrase-value');
  var indexLabel = document.getElementById('phrase-index');
  var previous = document.getElementById('phrase-previous');
  var next = document.getElementById('phrase-next');
  var zoom = document.getElementById('zoom-to-phrase');
  if (!picker || !languageLabel || !phraseLabel || !indexLabel || !previous || !next || !zoom) return;

  var locationsByLanguage = new Map();
  var currentLocations = [];
  var currentIndex = 0;
  var kinds = ['Stem', 'Leaf', 'Center', 'Petal', 'Sepal'];
  var attempts = 0;

  function floatKey(value) { return Math.fround(value).toPrecision(9); }
  function setLanguage(language) {
    currentLocations = locationsByLanguage.get(language) || [];
    currentIndex = 0;
    var entry = window.__loveFlower.entries.find(function (item) { return item.lang === language; });
    if (!entry) return;
    languageLabel.textContent = entry.lang;
    phraseLabel.textContent = entry.text;
    phraseLabel.dir = 'auto';
    indexLabel.textContent = currentLocations.length
      ? currentLocations.length + ' flower phrases · Select Zoom to Phrase'
      : 'Preparing flower phrases…';
    previous.disabled = true;
    next.disabled = currentLocations.length < 2;
    zoom.disabled = currentLocations.length === 0;
  }
  function focusCurrent() {
    if (!currentLocations.length) return;
    if (window.__loveTimeline) window.__loveTimeline.seek(90).pause();
    if (window.__loveUniforms) {
      ['uGrow', 'uAssemble', 'uBudScale', 'uBloom', 'uLeaf', 'uLeafOpen', 'uSway', 'uDust'].forEach(function (key) {
        window.__loveUniforms[key].value = 1;
      });
    }
    var location = currentLocations[currentIndex];
    previous.disabled = currentLocations.length < 2;
    next.disabled = currentLocations.length < 2;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (window.__focusPhrase) window.__focusPhrase(location.x, location.y, location.z);
      });
    });
    indexLabel.textContent = 'Phrase ' + (currentIndex + 1) + ' of ' + currentLocations.length + ' · ' + location.kind;
  }
  function buildLocationIndex(flower) {
    var entriesByUv = new Map();
    flower.entries.forEach(function (entry) { entriesByUv.set(floatKey(entry.uv[0]), entry); });
    var uv = flower.attributes.iUV;
    var position = flower.attributes.iPos1;
    var meta = flower.attributes.iMeta;
    flower.entries.forEach(function (entry) { locationsByLanguage.set(entry.lang, []); });
    for (var i = 0; i < flower.count; i++) {
      var entry = entriesByUv.get(floatKey(uv[i * 4]));
      if (!entry) continue;
      locationsByLanguage.get(entry.lang).push({
        x: position[i * 3], y: position[i * 3 + 1], z: position[i * 3 + 2],
        kind: kinds[Math.max(0, Math.min(kinds.length - 1, Math.round(meta[i * 4])))]
      });
    }
    flower.entries.forEach(function (entry) {
      var option = document.createElement('option');
      option.value = entry.lang;
      option.textContent = entry.lang;
      picker.appendChild(option);
    });
    var stats = document.querySelectorAll('#phrase-dashboard strong');
    if (stats[0]) stats[0].textContent = flower.count.toLocaleString('en-US');
    if (stats[1]) stats[1].textContent = String(new Set(flower.entries.map(function (entry) { return entry.lang; })).size);
    if (stats[2]) stats[2].textContent = Array.from('I love you').length.toString();
    var requested = new URLSearchParams(location.search).get('lang');
    picker.value = requested && locationsByLanguage.has(requested) ? requested : 'English';
    setLanguage(picker.value);
  }

  function waitForFlower() {
    if (window.__loveFlower && window.__focusPhrase) {
      buildLocationIndex(window.__loveFlower);
      return;
    }
    if (++attempts > 600) {
      languageLabel.textContent = 'Flower data unavailable';
      phraseLabel.textContent = 'Please reload the project';
      indexLabel.textContent = 'Phrase list could not be loaded';
      return;
    }
    window.setTimeout(waitForFlower, 100);
  }

  picker.addEventListener('change', function () { setLanguage(picker.value); });
  previous.addEventListener('click', function () {
    if (!currentLocations.length) return;
    currentIndex = (currentIndex - 1 + currentLocations.length) % currentLocations.length;
    focusCurrent();
  });
  next.addEventListener('click', function () {
    if (!currentLocations.length) return;
    currentIndex = (currentIndex + 1) % currentLocations.length;
    focusCurrent();
  });
  zoom.addEventListener('click', focusCurrent);
  var reset = document.getElementById('btn-reset');
  if (reset) reset.addEventListener('click', function () {
    window.__languageFocus = null;
  }, true);
  waitForFlower();
})();
