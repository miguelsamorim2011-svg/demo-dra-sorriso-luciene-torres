/* ==========================================================================
   Dra. Sorriso — Luciene Torres
   Interações do site de demonstração
   ========================================================================== */
(function () {
  "use strict";

  var config = window.SITE_CONFIG || {};
  var root = document.documentElement;

  /* ----------------------------------------------------------------------
     1. Período de teste: contagem regressiva + encerramento automático
     ---------------------------------------------------------------------- */
  var expiresAt = new Date(config.expiresAt || "2026-12-27T06:45:00Z").getTime();
  var durationMs = (config.durationHours || 12) * 60 * 60 * 1000;
  var countdownEls = document.querySelectorAll("[data-countdown]");
  var deadlineEls = document.querySelectorAll("[data-deadline]");
  var deadlineLabel = config.deadlineLabel || "27/12, às 03h45 (horário de Brasília)";
  var countdownTimer = null;

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function formatRemaining(ms) {
    var totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;
    if (days > 0) {
      return days + "d " + pad(hours) + "h " + pad(minutes) + "min " + pad(seconds) + "s";
    }
    return pad(hours) + "h " + pad(minutes) + "min " + pad(seconds) + "s";
  }

  function expireSite() {
    if (root.classList.contains("is-expired")) return;
    root.classList.add("is-expired");
    var expired = document.getElementById("expiredScreen");
    if (expired) expired.hidden = false;
    document.title = "Demonstração encerrada — Dra. Sorriso Luciene Torres";
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    // Fecha o menu mobile, se estiver aberto
    var menu = document.getElementById("mobileMenu");
    var toggle = document.getElementById("menuToggle");
    if (menu) menu.hidden = true;
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }

  function tick() {
    var remaining = expiresAt - Date.now();
    if (remaining <= 0) {
      countdownEls.forEach(function (el) { el.textContent = "00h 00min 00s"; });
      expireSite();
      return;
    }
    // Nunca exibe mais do que o período combinado (12h), mesmo se o relógio do
    // visitante estiver ligeiramente atrasado em relação ao servidor.
    var text = formatRemaining(Math.min(remaining, durationMs));
    countdownEls.forEach(function (el) { el.textContent = text; });
    // Atualiza a cada segundo; se faltar mais de um dia, ainda mostra segundos.
    // Garante precisão quando a aba volta ao foco.
    if (remaining < 5000) {
      // Reforça a verificação perto do fim
      setTimeout(tick, 250);
    }
  }

  deadlineEls.forEach(function (el) { el.textContent = deadlineLabel; });

  if (Date.now() >= expiresAt) {
    expireSite();
  } else {
    tick();
    countdownTimer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && !root.classList.contains("is-expired")) tick();
    });
  }

  /* ----------------------------------------------------------------------
     2. Cabeçalho: sombra ao rolar
     ---------------------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ----------------------------------------------------------------------
     3. Menu mobile
     ---------------------------------------------------------------------- */
  var menuToggle = document.getElementById("menuToggle");
  var mobileMenu = document.getElementById("mobileMenu");

  function closeMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu de navegação");
    document.body.classList.remove("menu-open");
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Fechar menu de navegação");
    document.body.classList.add("menu-open");
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      var isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      if (isOpen) closeMenu(); else openMenu();
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
      }
    });
  }

  /* ----------------------------------------------------------------------
     4. Revelação suave ao rolar a página
     ---------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ----------------------------------------------------------------------
     5. Link ativo na navegação conforme a seção visível
     ---------------------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var visible = {};
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      // Percorre na ordem das seções e escolhe a primeira visível
      for (var i = 0; i < sections.length; i++) {
        if (visible[sections[i].id]) {
          setActiveNav(sections[i].id);
          break;
        }
      }
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });

    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ----------------------------------------------------------------------
     6. Acordeão de dúvidas frequentes
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-accordion]").forEach(function (accordion) {
    var items = Array.prototype.slice.call(accordion.querySelectorAll(".accordion__item"));

    items.forEach(function (item) {
      var trigger = item.querySelector(".accordion__trigger");
      var panel = item.querySelector(".accordion__panel");
      if (!trigger || !panel) return;

      trigger.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");

        items.forEach(function (other) {
          var otherTrigger = other.querySelector(".accordion__trigger");
          var otherPanel = other.querySelector(".accordion__panel");
          if (other === item) return;
          other.classList.remove("is-open");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.setAttribute("inert", "");
        });

        item.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        if (willOpen) panel.removeAttribute("inert");
        else panel.setAttribute("inert", "");
      });
    });
  });

  /* ----------------------------------------------------------------------
     7. Horário de funcionamento: "aberto agora" e dia atual
     Regras públicas do Google Maps:
       seg–sex: 08h–12h e 14h–17h | sáb: 08h–12h | dom: fechado
     Avaliado no fuso de Brasília (UTC-3, sem horário de verão).
     ---------------------------------------------------------------------- */
  var schedule = {
    0: [], // domingo
    1: [[480, 720], [840, 1020]],
    2: [[480, 720], [840, 1020]],
    3: [[480, 720], [840, 1020]],
    4: [[480, 720], [840, 1020]],
    5: [[480, 720], [840, 1020]],
    6: [[480, 720]]
  };
  var dayNames = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

  function brasiliaNow() {
    // UTC-3 o ano todo (Brasil sem horário de verão desde 2019)
    var now = new Date();
    var utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc + (-3) * 3600000);
  }

  function minutesToLabel(minutes) {
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    return pad(h) + "h" + (m ? pad(m) : "");
  }

  var statusEl = document.getElementById("openStatus");
  var hoursList = document.getElementById("hoursList");

  if (statusEl) {
    var statusText = statusEl.querySelector(".status-badge__text");
    var now = brasiliaNow();
    var day = now.getDay();
    var minutesNow = now.getHours() * 60 + now.getMinutes();
    var today = schedule[day] || [];
    var isOpen = today.some(function (range) { return minutesNow >= range[0] && minutesNow < range[1]; });

    if (hoursList) {
      var todayItem = hoursList.querySelector('li[data-day="' + day + '"]');
      if (todayItem) todayItem.classList.add("is-today");
    }

    if (isOpen) {
      var closing = today.filter(function (range) { return minutesNow >= range[0] && minutesNow < range[1]; })[0][1];
      statusEl.setAttribute("data-state", "open");
      statusText.textContent = "Aberto agora · até " + minutesToLabel(closing);
    } else {
      // Procura o próximo horário de abertura nos próximos 7 dias
      var nextDay = day;
      var nextRange = null;
      for (var offset = 0; offset <= 7; offset++) {
        var candidateDay = (day + offset) % 7;
        var ranges = schedule[candidateDay] || [];
        for (var i = 0; i < ranges.length; i++) {
          if (offset === 0 && ranges[i][0] <= minutesNow) continue;
          nextDay = candidateDay;
          nextRange = ranges[i];
          break;
        }
        if (nextRange) break;
      }
      statusEl.setAttribute("data-state", "closed");
      if (nextRange) {
        var when = nextDay === day ? "hoje" : (nextDay === (day + 1) % 7 ? "amanhã" : dayNames[nextDay]);
        statusText.textContent = "Fechado agora · abre " + when + " às " + minutesToLabel(nextRange[0]);
      } else {
        statusText.textContent = "Fechado agora";
      }
    }
  }

  /* ----------------------------------------------------------------------
     8. Ano no rodapé
     ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(brasiliaNow().getFullYear());
  });

  /* ----------------------------------------------------------------------
     9. Foco visível apenas para navegação por teclado (já via :focus-visible)
        e rolagem suave com compensação do cabeçalho fixo via CSS.
     ---------------------------------------------------------------------- */
})();
