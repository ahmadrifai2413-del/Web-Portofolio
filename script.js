const mobileMenu = document.getElementById("mobileMenu");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelectorAll("a[href^='#']"); 
const desktopNavLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".spa-section");

let revealObserver;

function setupMenu() {
  if (!menuToggle || !mobileMenu) return;

  // Toggle mobile menu visibility
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function setupRevealAnimation() {
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        // We do NOT unobserve here so it can be re-triggered when switching tabs
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -50px 0px" });

  document.querySelectorAll(".animate-on-scroll").forEach((element) => {
    revealObserver.observe(element);
  });
}

function setupSPA() {
  function navigateTo(hash) {
    if (!hash || hash === "#") return;
    
    const targetSection = document.querySelector(hash);
    if (!targetSection || !targetSection.classList.contains("spa-section")) return;

    // Reset scroll animations
    sections.forEach(sec => {
      sec.querySelectorAll(".animate-on-scroll").forEach(el => {
        el.classList.remove("is-visible");
      });
    });

    if (hash === "#home") {
      // Full page mode: show all sections for scrolling
      sections.forEach(sec => sec.classList.add("active"));
    } else {
      // Single page mode: hide all, show only the target section
      sections.forEach(sec => sec.classList.remove("active"));
      targetSection.classList.add("active");
    }

    // Update active state on desktop navbar
    desktopNavLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === hash);
    });

    // Close mobile menu if open
    if (mobileMenu && mobileMenu.classList.contains("open")) {
      mobileMenu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }

    // Scroll back to top to ensure the new tab starts from the top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Update URL hash cleanly
    history.pushState(null, null, hash);
  }

  // Intercept clicks on any internal links
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      const hash = link.getAttribute("href");
      if (hash && hash.startsWith("#")) {
        e.preventDefault();
        navigateTo(hash);
      }
    });
  });

  // Handle browser back/forward buttons
  window.addEventListener("popstate", () => {
    navigateTo(window.location.hash || "#home");
  });

  // Initial routing on page load
  const initialHash = window.location.hash || "#home";
  navigateTo(initialHash);
}

function setupPeekingBears() {
  const bears = document.getElementById("peekingBears");
  if (!bears) return;

  function triggerPeek() {
    bears.classList.add("peek");
    setTimeout(() => {
      bears.classList.remove("peek");
    }, 6000);

    const nextPeekTime = Math.floor(Math.random() * (30000 - 15000 + 1) + 15000);
    setTimeout(triggerPeek, nextPeekTime);
  }

  setTimeout(triggerPeek, 10000);
}

function setupPreloader() {
  const preloader = document.getElementById("preloader");
  const nameEl = document.getElementById("preloaderName");
  if (!preloader) return;

  // Inject individual character spans for staggered reveal
  if (nameEl) {
    const name = "Ahmad Rifai";
    let html = "";
    // Base delay after greeting animates in (0.3s + 0.8s = 1.1s)
    const baseDelay = 1.1;
    const charDelay = 0.06;
    let charIndex = 0;
    for (const ch of name) {
      if (ch === " ") {
        html += `<span class="char space"> </span>`;
      } else {
        const delay = (baseDelay + charIndex * charDelay).toFixed(2);
        html += `<span class="char" style="animation-delay:${delay}s">${ch}</span>`;
        charIndex++;
      }
    }
    nameEl.innerHTML = html;
  }

  // Total animation time: greeting(0.3+0.8) + name chars + tagline + bar(1.8+1.4) = ~3.8s
  // Hide after bar finishes + a short pause
  window.addEventListener("load", () => {
    setTimeout(() => {
      preloader.classList.add("hide");
      document.body.classList.remove("overflow-hidden");
    }, 3800);
  });
}

function setupProjectFilters() {
  const searchInput = document.getElementById("projectSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  if (!filterButtons.length || !projectCards.length) return;

  let currentFilter = "all";
  let searchQuery = "";

  function filterProjects() {
    projectCards.forEach(card => {
      const categories = card.dataset.category ? card.dataset.category.toLowerCase() : "";
      const title = card.dataset.title ? card.dataset.title.toLowerCase() : "";
      
      const matchesFilter = currentFilter === "all" || categories.includes(currentFilter);
      const matchesSearch = title.includes(searchQuery);

      if (matchesFilter && matchesSearch) {
        card.style.display = "block";
        setTimeout(() => {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        }, 10);
      } else {
        card.style.opacity = "0";
        card.style.transform = "translateY(20px)";
        setTimeout(() => {
          card.style.display = "none";
        }, 300);
      }
    });
  }

  // Handle Category Buttons
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => {
        b.classList.remove("active", "bg-surface-variant/50");
        b.classList.add("hover:bg-surface-variant/30");
      });
      btn.classList.add("active", "bg-surface-variant/50");
      btn.classList.remove("hover:bg-surface-variant/30");

      currentFilter = btn.dataset.filter.toLowerCase();
      filterProjects();
    });
  });

  // Handle Search Input
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      filterProjects();
    });
  }
}

function setupThemeToggle() {
  const btn = document.getElementById("themeToggle");
  const html = document.documentElement;
  if (!btn) return;

  // Load saved preference
  const saved = localStorage.getItem("theme");
  if (saved === "light") html.classList.add("light");

  btn.addEventListener("click", () => {
    const isLight = html.classList.toggle("light");
    localStorage.setItem("theme", isLight ? "light" : "dark");
  });
}

function setupCardTilt() {
  const cards = document.querySelectorAll(".project-card");

  cards.forEach(card => {
    let bounds;
    let isMouseOver = false;
    let rotateX = 0;
    let rotateY = 0;
    let frameId;

    const updateTilt = () => {
      if (!isMouseOver) return;
      card.style.transform = `perspective(1000px) scale(1.02) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      frameId = requestAnimationFrame(updateTilt);
    };

    card.addEventListener("mouseenter", () => {
      isMouseOver = true;
      bounds = card.getBoundingClientRect();
      card.style.transition = "transform 0.1s ease-out";
      card.style.zIndex = "10";
      frameId = requestAnimationFrame(updateTilt);
    });

    card.addEventListener("mousemove", (e) => {
      if (!bounds) bounds = card.getBoundingClientRect();
      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;
      
      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;
      
      // Calculate rotation (-8 to 8 degrees max for smoother feel)
      rotateX = ((mouseY - centerY) / centerY) * -8; 
      rotateY = ((mouseX - centerX) / centerX) * 8;
    });
    
    card.addEventListener("mouseleave", () => {
      isMouseOver = false;
      cancelAnimationFrame(frameId);
      // Reset rotation when mouse leaves
      card.style.transform = "perspective(1000px) scale(1) rotateX(0deg) rotateY(0deg)";
      card.style.transition = "transform 0.5s ease-out";
      card.style.zIndex = "1";
    });
  });
}

// Initialize all scripts when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  setupPreloader();
  setupMenu();
  setupRevealAnimation();
  setupSPA();
  setupProjectFilters();
  setupThemeToggle();
  setupPeekingBears();
  setupCardTilt();
});

