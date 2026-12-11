document.addEventListener("DOMContentLoaded", () => {
  const links = document.querySelectorAll("a[data-project]");
  const articles = document.querySelectorAll(".exhibit-item");
  const defaultProject = "home";

  /* ---------- Mobile menu ---------- */
  const indexNav = document.getElementById("index");
  const menuToggle = indexNav.querySelector(".menu-toggle");

  function setMenu(open) {
    indexNav.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", open);
    menuToggle.textContent = open ? "Close" : "Menu";
  }

  menuToggle.addEventListener("click", () => {
    setMenu(!indexNav.classList.contains("menu-open"));
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") setMenu(false);
  });

    /* ---------- Discourage image saving ---------- */
  document.addEventListener("contextmenu", e => {
    if (e.target.tagName === "IMG") e.preventDefault();
  });

  document.addEventListener("dragstart", e => {
    if (e.target.tagName === "IMG") e.preventDefault();
  });

  /* ---------- Collapsible sections ---------- */
  const collapsibles = document.querySelectorAll(".section.collapsible");

  function setSection(section, open) {
    section.classList.toggle("collapsed", !open);
    section.querySelector(".section-toggle").setAttribute("aria-expanded", open);
  }

  collapsibles.forEach(section => {
    section.querySelector(".section-toggle").addEventListener("click", () => {
      setSection(section, section.classList.contains("collapsed"));
    });
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lbImg = lightbox.querySelector(".lb-img");
  const lbCount = lightbox.querySelector(".lb-count");
  const lbClose = lightbox.querySelector(".lb-close");

  let gallery = [];
  let current = 0;
  let lastFocused = null;

  function showImage(index) {
    current = (index + gallery.length) % gallery.length;
    const img = gallery[current];
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCount.textContent = `${current + 1} / ${gallery.length}`;

    [1, -1].forEach(step => {
      const neighbour = gallery[(current + step + gallery.length) % gallery.length];
      new Image().src = neighbour.src;
    });
  }

  function openLightbox(img) {
    gallery = Array.from(img.closest(".exhibit-media").querySelectorAll("img"));
    lastFocused = img;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    showImage(gallery.indexOf(img));
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lbImg.removeAttribute("src");
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll(".gallery-wrap .media-item img").forEach(img => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(img);
      }
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lightbox.querySelector(".lb-prev").addEventListener("click", () => showImage(current - 1));
  lightbox.querySelector(".lb-next").addEventListener("click", () => showImage(current + 1));

  document.addEventListener("keydown", e => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showImage(current - 1);
    if (e.key === "ArrowRight") showImage(current + 1);
  });

  let startX = 0;
  let startY = 0;
  let swiped = false;

  lightbox.addEventListener("pointerdown", e => {
    startX = e.clientX;
    startY = e.clientY;
    swiped = false;
  });

  lightbox.addEventListener("pointerup", e => {
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      showImage(current + (dx < 0 ? 1 : -1));
    }
  });

  lightbox.addEventListener("click", e => {
    if (e.target === lightbox && !swiped) closeLightbox();
  });

  /* ---------- Project switching ---------- */
  function showProject(projectId) {
    if (!lightbox.hidden) closeLightbox();
    setMenu(false);

    const targetId = document.getElementById(projectId) ? projectId : defaultProject;

    articles.forEach(article => {
      article.classList.toggle("active", article.id === targetId);
    });

    links.forEach(link => {
      link.classList.toggle("active", link.dataset.project === targetId);
    });

    // Make sure the section holding the current project is open
    const activeLink = document.querySelector(`#index a[data-project="${targetId}"]`);
    const parentSection = activeLink && activeLink.closest(".section.collapsible");
    if (parentSection) setSection(parentSection, true);

    window.scrollTo(0, 0);
  }

  links.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.dataset.project;
      if (window.location.hash !== `#${targetId}`) {
        history.pushState(null, "", `#${targetId}`);
      }
      showProject(targetId);
    });
  });

  window.addEventListener("popstate", () => {
    const hash = window.location.hash.replace("#", "");
    showProject(hash);
  });

  const initialHash = window.location.hash.replace("#", "");
  showProject(initialHash);
});