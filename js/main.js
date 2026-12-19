(function () {
  var header = document.getElementById("site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (header && header.classList.contains("is-home")) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  if (slides.length) {
    var dotsWrap = document.querySelector(".dots");
    var index = 0;
    var timer = null;
    var delay = 5200;

    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Görsel " + (i + 1));
      b.addEventListener("click", function () {
        go(i, true);
      });
      dotsWrap.appendChild(b);
    });

    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll("button"));

    function go(next, user) {
      slides[index].classList.remove("is-active");
      dots[index].classList.remove("is-active");
      index = (next + slides.length) % slides.length;
      slides[index].classList.add("is-active");
      dots[index].classList.add("is-active");
      if (user) restart();
    }

    function restart() {
      if (timer) clearInterval(timer);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(function () {
        go(index + 1, false);
      }, delay);
    }

    var prev = document.querySelector(".hero-prev");
    var next = document.querySelector(".hero-next");
    if (prev) prev.addEventListener("click", function () { go(index - 1, true); });
    if (next) next.addEventListener("click", function () { go(index + 1, true); });

    var startX = 0;
    var hero = document.querySelector(".hero");
    hero.addEventListener("touchstart", function (e) {
      startX = e.changedTouches[0].clientX;
    }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    go(0, false);
    restart();
  }

  var filterBtns = document.querySelectorAll(".filters button");
  var figures = document.querySelectorAll(".gallery figure");
  figures.forEach(function (fig) {
    fig.setAttribute("tabindex", "0");
    fig.setAttribute("role", "button");
    fig.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fig.click();
      }
    });
  });
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        var key = btn.getAttribute("data-filter");
        figures.forEach(function (fig) {
          var show = key === "all" || fig.getAttribute("data-cat") === key;
          fig.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  var lightbox = document.getElementById("lightbox");
  if (lightbox && figures.length) {
    var lbImg = lightbox.querySelector("img");
    var visible = [];
    var current = 0;

    function refreshVisible() {
      visible = Array.prototype.filter.call(figures, function (fig) {
        return !fig.classList.contains("is-hidden");
      });
    }

    function openAt(fig) {
      refreshVisible();
      current = visible.indexOf(fig);
      var img = fig.querySelector("img");
      lbImg.src = img.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    }

    function closeLb() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
    }

    function step(dir) {
      if (!visible.length) return;
      current = (current + dir + visible.length) % visible.length;
      var img = visible[current].querySelector("img");
      lbImg.src = img.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt;
    }

    figures.forEach(function (fig) {
      fig.addEventListener("click", function () { openAt(fig); });
    });
    lightbox.querySelector(".lightbox-close").addEventListener("click", closeLb);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", function () { step(-1); });
    lightbox.querySelector(".lightbox-next").addEventListener("click", function () { step(1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }

  var mapBtn = document.getElementById("load-map");
  var mapBox = document.getElementById("map-box");
  if (mapBox) {
    var loadMap = function () {
      if (mapBox.querySelector("iframe")) return;
      var iframe = document.createElement("iframe");
      iframe.title = "ARKE-NOV ofis konumu";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.src = "https://maps.google.com/maps?q=39.931315,32.820999&z=17&output=embed";
      mapBox.innerHTML = "";
      mapBox.appendChild(iframe);
    };
    if (mapBtn) mapBtn.addEventListener("click", loadMap);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          loadMap();
          io.disconnect();
        }
      }, { rootMargin: "120px" });
      io.observe(mapBox);
    }
  }
})();
