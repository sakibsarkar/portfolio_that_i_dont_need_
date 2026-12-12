(function () {
  "use strict";

  const nav = document.querySelector(".site-nav");
  const toTop = document.querySelector(".to-top");

  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 30);
    if (toTop) toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const collapseEl = document.getElementById("mainNav");
  if (collapseEl && window.bootstrap) {
    const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false });
    collapseEl.querySelectorAll("a.nav-link, a.btn").forEach((a) =>
      a.addEventListener("click", () => {
        if (collapseEl.classList.contains("show")) bsCollapse.hide();
      })
    );
  }

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          e.target.querySelectorAll(".progress-bar[data-value]").forEach((bar) => {
            bar.style.width = bar.dataset.value + "%";
          });
          io.unobserve(e.target);
        });
      }, { threshold: 0.12 })
    : null;

  document.querySelectorAll(".reveal, .skills-card").forEach((el) => {
    if (io) io.observe(el);
    else {
      el.classList.add("in");
      el.querySelectorAll(".progress-bar[data-value]").forEach((b) => (b.style.width = b.dataset.value + "%"));
    }
  });

  document.querySelectorAll(".pd-carousel").forEach((c) => {
    const counter = c.querySelector(".slide-count");
    const total = c.querySelectorAll(".carousel-item").length;
    const pad = (n) => String(n).padStart(2, "0");
    c.addEventListener("slid.bs.carousel", (e) => {
      if (counter) counter.textContent = pad(e.to + 1) + " / " + pad(total);
    });
  });

  const form = document.getElementById("contactForm");
  if (form) {
    const status = document.getElementById("formStatus");
    const btn = form.querySelector('button[type="submit"]');
    const btnHTML = btn.innerHTML;

    const show = (type, msg) => {
      status.className = "form-status alert alert-" + type + " mt-3 mb-0";
      status.textContent = msg;
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Sending…';

      try {
        const ajaxUrl = form.action.replace("formsubmit.co/", "formsubmit.co/ajax/");
        const res = await fetch(ajaxUrl, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === "false" || data.success === false) throw new Error(data.message || "Request failed");
        show("success", "Thanks! Your message has been sent. I'll get back to you within 24–48 hours.");
        form.reset();
        form.classList.remove("was-validated");
      } catch (err) {
        show("danger", "Sorry, the message couldn't be sent right now. Please email me directly at mdnazmulislamsakib707@gmail.com.");
      } finally {
        btn.disabled = false;
        btn.innerHTML = btnHTML;
      }
    });
  }

  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
