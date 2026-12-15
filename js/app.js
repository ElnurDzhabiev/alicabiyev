(function () {
  var listEl = document.getElementById("poemList");
  var countEl = document.getElementById("poemCount");
  var emptyEl = document.getElementById("poemEmpty");
  var emptyTextEl = document.getElementById("poemEmptyText");
  var searchEl = document.getElementById("poemSearch");
  var filtersEl = document.getElementById("sectionFilters");
  var poems = Array.isArray(window.POEMS) ? window.POEMS : [];
  var activeSection = "all";

  function normalize(text) {
    return String(text || "").toLocaleLowerCase("az");
  }

  function makeExcerpt(text) {
    var lines = String(text || "")
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(function (line) { return line && !/^[☆✦*]{3,}$/.test(line); });
    var excerpt = lines.slice(0, 2).join(" · ");
    if (excerpt.length > 120) {
      excerpt = excerpt.slice(0, 117).trimEnd() + "…";
    }
    return excerpt;
  }

  function getSections() {
    var sections = [];
    var map = {};
    poems.forEach(function (poem) {
      var id = poem.sectionId || poem.section || "section";
      if (!map[id]) {
        map[id] = { id: id, name: poem.section || "Şeirlər", poems: [] };
        sections.push(map[id]);
      }
      map[id].poems.push(poem);
    });
    return sections;
  }

  var sections = getSections();

  function renderFilters() {
    if (!filtersEl) return;
    filtersEl.innerHTML = "";

    var allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "filter" + (activeSection === "all" ? " is-active" : "");
    allBtn.dataset.section = "all";
    allBtn.setAttribute("aria-pressed", activeSection === "all" ? "true" : "false");
    allBtn.appendChild(document.createTextNode("Hamısı"));
    var allCount = document.createElement("span");
    allCount.textContent = String(poems.length);
    allBtn.appendChild(allCount);
    allBtn.addEventListener("click", function () {
      activeSection = "all";
      renderFilters();
      render(searchEl ? searchEl.value : "");
    });
    filtersEl.appendChild(allBtn);

    sections.forEach(function (section) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter" + (activeSection === section.id ? " is-active" : "");
      btn.dataset.section = section.id;
      btn.setAttribute("aria-pressed", activeSection === section.id ? "true" : "false");
      btn.appendChild(document.createTextNode(section.name));
      var count = document.createElement("span");
      count.textContent = String(section.poems.length);
      btn.appendChild(count);
      btn.addEventListener("click", function () {
        activeSection = section.id;
        renderFilters();
        render(searchEl ? searchEl.value : "");
      });
      filtersEl.appendChild(btn);
    });
  }

  function createCard(poem, index) {
    var card = document.createElement("a");
    card.className = "poem-card";
    card.href = "poem.html?id=" + encodeURIComponent(poem.id);

    var num = document.createElement("span");
    num.className = "poem-num";
    num.textContent = String(index + 1).padStart(2, "0");

    var body = document.createElement("span");
    body.className = "poem-body";

    var title = document.createElement("h3");
    title.className = "poem-title";
    title.textContent = poem.title;

    var excerpt = document.createElement("p");
    excerpt.className = "poem-excerpt";
    excerpt.textContent = makeExcerpt(poem.text);

    var meta = document.createElement("span");
    meta.className = "poem-meta";
    meta.textContent = (poem.section ? poem.section + " · " : "") + "səh. " + poem.page;

    body.appendChild(title);
    body.appendChild(excerpt);
    body.appendChild(meta);

    var arrow = document.createElement("span");
    arrow.className = "poem-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";

    card.appendChild(num);
    card.appendChild(body);
    card.appendChild(arrow);
    return card;
  }

  function renderFlat(items) {
    items.forEach(function (item) {
      listEl.appendChild(createCard(item.poem, item.index));
    });
  }

  function render(query) {
    var q = normalize(query).trim();
    listEl.innerHTML = "";

    var indexed = poems.map(function (poem, index) { return { poem: poem, index: index }; });
    var scoped = indexed.filter(function (item) {
      if (activeSection === "all") return true;
      return (item.poem.sectionId || item.poem.section) === activeSection;
    });

    var matched = scoped.filter(function (item) {
      if (!q) return true;
      var haystack = normalize(item.poem.title + " " + item.poem.text + " " + (item.poem.section || ""));
      return haystack.indexOf(q) !== -1;
    });

    if (!poems.length) {
      countEl.textContent = "";
      emptyTextEl.textContent = "Şeirlər toplusu tezliklə burada yer alacaq.";
      emptyEl.hidden = false;
      return;
    }

    if (!matched.length) {
      countEl.textContent = "0 nəticə tapıldı";
      emptyTextEl.textContent = "Axtarışınıza uyğun şeir tapılmadı.";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;

    if (q) {
      countEl.textContent = matched.length + " nəticə tapıldı";
      renderFlat(matched);
      return;
    }

    if (activeSection === "all") {
      countEl.textContent = "Cəmi " + poems.length + " şeir · " + sections.length + " bölmə";
      sections.forEach(function (section) {
        var group = document.createElement("section");
        group.className = "section-group";

        var heading = document.createElement("h3");
        heading.className = "list-section-title";
        heading.appendChild(document.createTextNode(section.name));
        var count = document.createElement("span");
        count.textContent = String(section.poems.length);
        heading.appendChild(count);
        group.appendChild(heading);

        var list = document.createElement("div");
        list.className = "poem-list";
        section.poems.forEach(function (poem) {
          var index = poems.indexOf(poem);
          list.appendChild(createCard(poem, index));
        });
        group.appendChild(list);
        listEl.appendChild(group);
      });
      return;
    }

    var active = sections.filter(function (s) { return s.id === activeSection; })[0];
    if (!active) return;

    countEl.textContent = active.name + " · " + active.poems.length + " şeir";
    var list = document.createElement("div");
    list.className = "poem-list";
    active.poems.forEach(function (poem) {
      list.appendChild(createCard(poem, poems.indexOf(poem)));
    });
    listEl.appendChild(list);
  }

  if (searchEl) {
    searchEl.addEventListener("input", function () {
      render(searchEl.value);
    });
  }

  renderFilters();
  render("");
})();
