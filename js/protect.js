(function () {
  var guard = document.createElement("div");
  guard.className = "screenshot-guard";
  guard.setAttribute("aria-hidden", "true");

  var inner = document.createElement("div");
  inner.className = "screenshot-guard-inner";

  var monogram = document.createElement("span");
  monogram.className = "screenshot-guard-mark";
  monogram.setAttribute("aria-hidden", "true");
  monogram.textContent = "©";

  var title = document.createElement("p");
  title.className = "screenshot-guard-title";
  title.textContent = "Məzmun qorunur";

  var text = document.createElement("p");
  text.className = "screenshot-guard-text";
  text.textContent = "Ekran görüntüsü almaq və mətni köçürmək qadağandır. © Əli Cəbiyev";

  inner.appendChild(monogram);
  inner.appendChild(title);
  inner.appendChild(text);
  guard.appendChild(inner);
  document.body.appendChild(guard);

  var hideTimer = null;

  function showGuard(ms) {
    guard.classList.add("is-visible");
    guard.setAttribute("aria-hidden", "false");
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = null;
    if (ms) {
      hideTimer = setTimeout(hideGuard, ms);
    }
  }

  function hideGuard() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    guard.classList.remove("is-visible");
    guard.setAttribute("aria-hidden", "true");
  }

  function isEditable(target) {
    if (!target || !target.tagName) return false;
    var tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
  }

  function clearClipboard() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("");
      }
    } catch (err) {}
  }

  function blockForbiddenKeys(e) {
    var key = e.key || "";
    var k = key.toLowerCase();
    var mod = e.ctrlKey || e.metaKey;

    if (key === "F12") return true;
    if (e.ctrlKey && e.shiftKey && (k === "i" || k === "j" || k === "c" || k === "s")) return true;
    if (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u")) return true;
    if (mod && (k === "s" || k === "u" || k === "p")) return true;
    if (mod && (k === "a" || k === "c" || k === "x")) return true;
    return false;
  }

  window.addEventListener("blur", function () {
    showGuard();
  });

  window.addEventListener("focus", function () {
    if (!document.hidden) hideGuard();
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      showGuard();
    } else if (document.hasFocus()) {
      hideGuard();
    }
  });

  window.addEventListener("beforeprint", function () {
    showGuard();
  });

  window.addEventListener("afterprint", function () {
    hideGuard();
  });

  function blockCopyEvent(e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.clipboardData) e.clipboardData.setData("text/plain", "");
    showGuard(1200);
    return false;
  }

  window.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    return false;
  }, true);

  document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
    return false;
  }, true);

  document.addEventListener("selectstart", function (e) {
    if (!isEditable(e.target)) {
      e.preventDefault();
      return false;
    }
  }, true);

  document.addEventListener("mousedown", function (e) {
    if (!isEditable(e.target) && e.detail > 1) {
      e.preventDefault();
      return false;
    }
  }, true);

  document.addEventListener("dragstart", function (e) {
    e.preventDefault();
    return false;
  }, true);

  window.addEventListener("copy", blockCopyEvent, true);
  window.addEventListener("cut", blockCopyEvent, true);
  window.addEventListener("beforecopy", function (e) {
    if (!isEditable(e.target)) e.preventDefault();
  }, true);
  window.addEventListener("beforecut", function (e) {
    if (!isEditable(e.target)) e.preventDefault();
  }, true);

  document.addEventListener("copy", blockCopyEvent, true);
  document.addEventListener("cut", blockCopyEvent, true);

  document.addEventListener("keydown", function (e) {
    var key = e.key || "";
    if (key === "PrintScreen" || e.code === "PrintScreen") {
      showGuard(2500);
      clearClipboard();
      e.preventDefault();
      return;
    }

    if (isEditable(e.target)) {
      if (key === "F12" || (e.ctrlKey && e.shiftKey && (key.toLowerCase() === "i" || key.toLowerCase() === "j" || key.toLowerCase() === "c")) || ((e.ctrlKey || e.metaKey) && (key.toLowerCase() === "s" || key.toLowerCase() === "u" || key.toLowerCase() === "p"))) {
        e.preventDefault();
      }
      return;
    }

    if (blockForbiddenKeys(e)) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, true);

  document.addEventListener("keyup", function (e) {
    var key = e.key || "";
    if (key === "PrintScreen" || e.code === "PrintScreen") {
      showGuard(2500);
      clearClipboard();
    }
  }, true);

  document.addEventListener("selectionchange", function () {
    var active = document.activeElement;
    if (isEditable(active)) return;
    var selection = window.getSelection ? window.getSelection() : null;
    if (selection && !selection.isCollapsed) {
      try {
        selection.removeAllRanges();
      } catch (err) {}
    }
  });
})();
