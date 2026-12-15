(function () {
  "use strict";

  // ---------- Data ----------
  function videoId(link) {
    if (!link) return "";
    var s = String(link).trim();
    var m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : "";
  }

  var categories = (window.PDR_LIBRARY || []).map(function (cat, ci) {
    return {
      name: cat.name || "Music",
      blurb: cat.blurb || "",
      items: (cat.items || []).map(function (it) {
        return { title: it.title || "Untitled", note: it.note || "", id: videoId(it.youtube || it.id), cat: ci };
      }).filter(function (it) { return it.id; })
    };
  });
  var all = [];
  categories.forEach(function (c) { all = all.concat(c.items); });

  // ---------- Storage (optional, never required) ----------
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem("pdr:" + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("pdr:" + k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- Elements ----------
  var $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), nowTitle = $("nowTitle"), toggleBtn = $("toggleBtn");
  var autoNext = $("autoNext"), shuffle = $("shuffle"), ytLink = $("ytLink");
  var resumeBox = $("resume");

  var prefs = store.get("prefs") || {};
  if (typeof prefs.autoNext === "boolean") autoNext.checked = prefs.autoNext;
  if (typeof prefs.shuffle === "boolean") shuffle.checked = prefs.shuffle;
  function savePrefs() { store.set("prefs", { autoNext: autoNext.checked, shuffle: shuffle.checked }); }
  autoNext.addEventListener("change", savePrefs);
  shuffle.addEventListener("change", savePrefs);

  // ---------- Render library ----------
  var activeCat = -1; // -1 = all
  var libEl = $("library"), chipsEl = $("chips");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function card(item) {
    var b = el("button", "card");
    b.type = "button";
    b.dataset.id = item.id;
    b.setAttribute("aria-label", "Play " + item.title);
    var t = el("div", "thumb");
    var img = new Image();
    img.loading = "lazy";
    img.alt = "";
    img.src = "https://i.ytimg.com/vi/" + item.id + "/maxresdefault.jpg";
    img.onload = function () { if (img.naturalWidth <= 120) img.src = "https://i.ytimg.com/vi/" + item.id + "/hqdefault.jpg"; };
    img.onerror = function () { img.onerror = null; img.src = "https://i.ytimg.com/vi/" + item.id + "/hqdefault.jpg"; };
    t.appendChild(img);
    var badge = el("span", "badge");
    badge.appendChild(el("span", "", "▶"));
    t.appendChild(badge);
    b.appendChild(t);
    var meta = el("div", "meta");
    meta.appendChild(el("h3", "", item.title));
    if (item.note) meta.appendChild(el("p", "note", item.note));
    b.appendChild(meta);
    b.addEventListener("click", function () { play(item, 0, true); });
    return b;
  }

  function render() {
    libEl.textContent = "";
    categories.forEach(function (cat, ci) {
      if (activeCat !== -1 && activeCat !== ci) return;
      if (!cat.items.length) return;
      var sec = el("section", "category");
      sec.appendChild(el("h2", "", cat.name));
      if (cat.blurb) sec.appendChild(el("p", "blurb", cat.blurb));
      var grid = el("div", "grid");
      cat.items.forEach(function (it) { grid.appendChild(card(it)); });
      sec.appendChild(grid);
      libEl.appendChild(sec);
    });
    markPlaying();
  }

  function renderChips() {
    var used = categories.filter(function (c) { return c.items.length; });
    if (used.length < 2) { chipsEl.hidden = true; return; }
    chipsEl.hidden = false;
    chipsEl.textContent = "";
    var make = function (label, idx) {
      var c = el("button", "chip", label);
      c.type = "button";
      c.setAttribute("aria-pressed", String(activeCat === idx));
      c.addEventListener("click", function () { activeCat = idx; renderChips(); render(); });
      chipsEl.appendChild(c);
    };
    make("All", -1);
    categories.forEach(function (c, i) { if (c.items.length) make(c.name, i); });
  }

  // ---------- Player ----------
  var player = null, ready = false, current = null, pending = null, history = [];

  function queue() {
    // "Keep playing" moves through what's on screen (current category filter, or everything).
    return activeCat === -1 ? all : categories[activeCat].items;
  }

  function markPlaying() {
    var cards = libEl.querySelectorAll(".card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("playing", !!current && cards[i].dataset.id === current.id);
    }
  }

  function setNow(item) {
    current = item;
    nowTitle.textContent = item ? item.title : "Nothing yet";
    ytLink.href = item ? "https://www.youtube.com/watch?v=" + item.id : "https://www.youtube.com/";
    stage.classList.toggle("active", !!item);
    if (item) document.title = item.title + " · Prairie Dog Radio";
    markPlaying();
    document.dispatchEvent(new CustomEvent("pdr:now", { detail: item }));
  }

  function play(item, start, scroll) {
    if (!item) return;
    if (current && current.id !== item.id) history.push(current);
    setNow(item);
    resumeBox.hidden = true;
    store.set("last", { id: item.id, t: Math.floor(start || 0) });
    if (scroll) stage.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!ready) { pending = { id: item.id, start: start || 0 }; return; }
    player.loadVideoById({ videoId: item.id, startSeconds: start || 0 });
  }

  function nextItem() {
    var q = queue();
    if (!q.length) return null;
    // A single song from a series leads to the next song, then on to the collection after its own.
    if (current && current.series) {
      var s = current.series, n = s.indexOf(current) + 1;
      if (n < s.length) return s[n];
      return q[(q.findIndex(function (x) { return x.id === current.from; }) + 1) % q.length];
    }
    if (shuffle.checked && q.length > 1) {
      var pick;
      do { pick = q[Math.floor(Math.random() * q.length)]; } while (current && pick.id === current.id);
      return pick;
    }
    var i = current ? q.findIndex(function (x) { return x.id === current.id; }) : -1;
    return q[(i + 1) % q.length];
  }

  function prevItem() {
    if (history.length) return history.pop();
    var q = queue();
    if (!q.length) return null;
    var i = current ? q.findIndex(function (x) { return x.id === current.id; }) : 0;
    return q[(i - 1 + q.length) % q.length];
  }

  $("nextBtn").addEventListener("click", function () { play(nextItem(), 0); });
  $("prevBtn").addEventListener("click", function () {
    // Like a CD player: if we're more than 5 seconds in, go back to the start first.
    if (ready && current && player.getCurrentTime && player.getCurrentTime() > 5) { player.seekTo(0, true); return; }
    var p = prevItem();
    if (p) { setNow(p); if (ready) player.loadVideoById(p.id); else pending = { id: p.id, start: 0 }; }
  });
  toggleBtn.addEventListener("click", function () {
    if (!current) { play(firstPick(), 0); return; }
    if (!ready) return;
    var s = player.getPlayerState();
    if (s === 1 || s === 3) player.pauseVideo(); else player.playVideo();
  });
  $("playAll").addEventListener("click", function () { play(firstPick(), 0); });

  function firstPick() {
    var q = queue();
    return shuffle.checked ? q[Math.floor(Math.random() * q.length)] : q[0];
  }

  function onState(e) {
    var s = e.data;
    toggleBtn.textContent = (s === 1 || s === 3) ? "⏸" : "▶";
    if (s === 0) { // ended
      store.set("last", null);
      if (autoNext.checked) play(nextItem(), 0);
    }
  }

  function onError() {
    // Video unavailable or not embeddable: skip ahead after a moment.
    nowTitle.textContent = (current ? current.title : "This video") + " — can't play here, skipping…";
    setTimeout(function () { if (autoNext.checked) play(nextItem(), 0); }, 3000);
  }

  // Remember where you were so you can pick up after closing the page.
  setInterval(function () {
    if (!ready || !current || !player.getCurrentTime) return;
    var s = player.getPlayerState();
    if (s === 1) store.set("last", { id: current.id, t: Math.floor(player.getCurrentTime()) });
  }, 5000);

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("player", {
      width: "100%",
      height: "100%",
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: function () {
          ready = true;
          if (pending) { player.loadVideoById({ videoId: pending.id, startSeconds: pending.start }); pending = null; }
        },
        onStateChange: onState,
        onError: onError
      }
    });
  };

  // ---------- Media keys / lock screen (where supported) ----------
  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("nexttrack", function () { play(nextItem(), 0); });
      navigator.mediaSession.setActionHandler("previoustrack", function () { $("prevBtn").click(); });
    } catch (e) {}
  }

  // ---------- Resume ----------
  function fmt(t) {
    var h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
  }
  var last = store.get("last");
  var lastItem = last && all.find(function (x) { return x.id === last.id; });
  if (lastItem && last.t > 15) {
    $("resumeText").textContent = "Pick up where you left off: " + lastItem.title + " at " + fmt(last.t);
    resumeBox.hidden = false;
    $("resumeBtn").addEventListener("click", function () { play(lastItem, last.t); });
    $("resumeDismiss").addEventListener("click", function () { resumeBox.hidden = true; store.set("last", null); });
  }

  // ---------- Single songs, used by home.js ----------
  // PDR_SERIES([{title, youtube}, ...], collectionLink) returns a function that plays song number i.
  window.PDR_SERIES = function (songs, collection) {
    var list = songs.map(function (x) { return { title: x.title, note: "", id: videoId(x.youtube), from: videoId(collection) }; });
    list.forEach(function (x) { x.series = list; });
    return function (i) { play(list[i], 0); };
  };

  // ---------- Go ----------
  renderChips();
  render();
})();
