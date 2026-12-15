(function () {
  var book = window.BOOK || {};
  var poems = Array.isArray(window.POEMS) ? window.POEMS : [];
  var titleEl = document.getElementById("poemTitle");
  var bookEl = document.getElementById("poemBook");
  var textEl = document.getElementById("poemText");
  var navEl = document.getElementById("poemNav");
  var prevEl = document.getElementById("prevPoem");
  var nextEl = document.getElementById("nextPoem");

  function getParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (err) {
      return null;
    }
  }

  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function makeDescription(text) {
    var lines = String(text || "")
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(function (line) { return line && !/^[☆✦*]{3,}$/.test(line); });
    var desc = lines.slice(0, 2).join(" · ");
    if (desc.length > 160) desc = desc.slice(0, 157).trimEnd() + "…";
    return desc;
  }

  function renderPoem(poem) {
    document.title = poem.title + " — " + (book.author || "");
    var url = "https://alicabiyev.az/poem.html?id=" + encodeURIComponent(poem.id);
    var heading = poem.title + " — " + (book.author || "");
    var desc = makeDescription(poem.text) || "Əli Cəbiyevin «Necə qovuşum?» kitabından şeir.";
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[property="og:title"]', "content", heading);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="twitter:title"]', "content", heading);
    setMeta('meta[name="twitter:description"]', "content", desc);
    if (bookEl) {
      bookEl.textContent = [poem.section, book.title].filter(Boolean).join(" · ");
    }
    if (titleEl) titleEl.textContent = poem.title;

    var head = document.querySelector(".poem-head");
    var existingDedication = head ? head.querySelector(".poem-dedication") : null;
    if (existingDedication) existingDedication.remove();

    if (poem.dedication && head) {
      var dedication = document.createElement("p");
      dedication.className = "poem-dedication";
      dedication.textContent = poem.dedication;
      var ornament = head.querySelector(".ornament");
      if (ornament) {
        head.insertBefore(dedication, ornament);
      } else {
        head.appendChild(dedication);
      }
    }

    textEl.innerHTML = "";
    var stanzas = String(poem.text || "")
      .replace(/\r\n/g, "\n")
      .split(/\n\s*\n/);

    stanzas.forEach(function (stanza) {
      var lines = stanza
        .split("\n")
        .map(function (line) { return line.replace(/\s+$/, ""); })
        .filter(function (line) { return line.trim() !== ""; });
      if (!lines.length) return;

      var isStars = lines.length === 1 && /^[☆✦*]{3,}$/.test(lines[0].trim());
      var block = document.createElement("div");
      block.className = isStars ? "stanza stanza-stars" : "stanza";
      lines.forEach(function (line) {
        var p = document.createElement("p");
        p.textContent = line;
        block.appendChild(p);
      });
      textEl.appendChild(block);
    });

    var oldDate = textEl.parentNode ? textEl.parentNode.querySelector(".poem-date") : null;
    if (oldDate) oldDate.remove();
    if (poem.date) {
      var date = document.createElement("p");
      date.className = "poem-date";
      date.textContent = poem.date;
      textEl.appendChild(date);
    }
  }

  function setNav(link, poem) {
    if (!link) return;
    if (!poem) {
      link.hidden = true;
      return;
    }
    link.hidden = false;
    link.href = "poem.html?id=" + encodeURIComponent(poem.id);
    var label = link.querySelector("strong");
    if (label) label.textContent = poem.title;
  }

  var id = getParam("id");
  var index = -1;
  for (var i = 0; i < poems.length; i++) {
    if (String(poems[i].id) === String(id)) {
      index = i;
      break;
    }
  }

  if (index === -1) {
    document.title = "Şeir tapılmadı — Əli Cəbiyev";
    var noindex = document.createElement("meta");
    noindex.setAttribute("name", "robots");
    noindex.setAttribute("content", "noindex");
    document.head.appendChild(noindex);
    if (bookEl) bookEl.textContent = [book.title, book.author].filter(Boolean).join(" · ");
    if (titleEl) titleEl.textContent = "Şeir tapılmadı";
    var message = document.createElement("p");
    message.className = "poem-missing";
    message.textContent = "Axtardığınız şeir tapılmadı və ya hələ əlavə edilməyib.";
    textEl.appendChild(message);
    if (navEl) navEl.hidden = true;
    return;
  }

  renderPoem(poems[index]);
  setNav(prevEl, index > 0 ? poems[index - 1] : null);
  setNav(nextEl, index < poems.length - 1 ? poems[index + 1] : null);
})();
