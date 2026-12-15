(function () {
  var book = window.BOOK || {};
  var pages = Array.isArray(window.PAGES) ? window.PAGES : [];
  var titleEl = document.getElementById("pageTitle");
  var bookEl = document.getElementById("pageBook");
  var contentEl = document.getElementById("pageContent");
  var navEl = document.getElementById("pageNav");
  var prevEl = document.getElementById("prevPage");
  var nextEl = document.getElementById("nextPage");

  function getParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (err) {
      return null;
    }
  }

  function renderBlock(block) {
    if (block.type === "p") {
      var p = document.createElement("p");
      p.className = "prose-p";
      p.textContent = block.text;
      return p;
    }
    if (block.type === "verse") {
      var verse = document.createElement("div");
      verse.className = "prose-verse";
      (block.lines || []).forEach(function (line) {
        var p = document.createElement("p");
        p.textContent = line;
        verse.appendChild(p);
      });
      return verse;
    }
    if (block.type === "signature") {
      var sig = document.createElement("p");
      sig.className = "prose-signature";
      (block.lines || []).forEach(function (line, index) {
        if (index > 0) sig.appendChild(document.createElement("br"));
        sig.appendChild(document.createTextNode(line));
      });
      return sig;
    }
    return null;
  }

  function setNav(link, page) {
    if (!link) return;
    if (!page) {
      link.hidden = true;
      return;
    }
    link.hidden = false;
    link.href = "text.html?id=" + encodeURIComponent(page.id);
    var label = link.querySelector("strong");
    if (label) label.textContent = page.title;
  }

  var id = getParam("id");
  var index = -1;
  for (var i = 0; i < pages.length; i++) {
    if (String(pages[i].id) === String(id)) {
      index = i;
      break;
    }
  }

  if (index === -1) {
    document.title = "Mətn tapılmadı — Əli Cəbiyev";
    var noindex = document.createElement("meta");
    noindex.setAttribute("name", "robots");
    noindex.setAttribute("content", "noindex");
    document.head.appendChild(noindex);
    if (bookEl) bookEl.textContent = book.title || "";
    if (titleEl) titleEl.textContent = "Mətn tapılmadı";
    var message = document.createElement("p");
    message.className = "poem-missing";
    message.textContent = "Axtardığınız mətn tapılmadı.";
    contentEl.appendChild(message);
    if (navEl) navEl.hidden = true;
    return;
  }

  var page = pages[index];
  document.title = page.title + " — " + (book.author || "");
  var url = "https://alicabiyev.az/text.html?id=" + encodeURIComponent(page.id);
  var heading = page.title + " — " + (book.author || "");
  var desc = page.title + " — «" + (book.title || "") + "» kitabından.";
  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }
  setMeta('link[rel="canonical"]', "href", url);
  setMeta('meta[name="description"]', "content", desc);
  setMeta('meta[property="og:title"]', "content", heading);
  setMeta('meta[property="og:description"]', "content", desc);
  setMeta('meta[property="og:url"]', "content", url);
  setMeta('meta[name="twitter:title"]', "content", heading);
  setMeta('meta[name="twitter:description"]', "content", desc);
  if (bookEl) bookEl.textContent = ["Kitabdan", book.title].filter(Boolean).join(" · ");
  if (titleEl) titleEl.textContent = page.title;

  contentEl.innerHTML = "";
  (page.blocks || []).forEach(function (block) {
    var el = renderBlock(block);
    if (el) contentEl.appendChild(el);
  });

  setNav(prevEl, index > 0 ? pages[index - 1] : null);
  setNav(nextEl, index < pages.length - 1 ? pages[index + 1] : null);
})();
