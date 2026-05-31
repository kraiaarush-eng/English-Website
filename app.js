function safeUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function googleDocPreviewUrl(url) {
  const clean = safeUrl(url);
  if (!clean) return "";
  if (/docs\.google\.com\/document\/d\/[^/]+\/preview/i.test(clean)) return clean;
  if (/docs\.google\.com\/document\/d\/e\/[^/]+\/pub/i.test(clean)) return clean;
  const m = clean.match(/docs\.google\.com\/document\/d\/([^/]+)/i);
  if (!m) return clean;
  return `https://docs.google.com/document/d/${m[1]}/preview`;
}

function initScrollReveal() {
  const sections = document.querySelectorAll(".reveal-section");
  const navLinks = document.querySelectorAll(".navlink[data-target]");

  // 1. Reveal animations
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(sec => revealObserver.observe(sec));

  // 2. ScrollSpy for sidebar
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach(link => {
          link.removeAttribute("aria-current");
          if (link.getAttribute("data-target") === id) {
            link.setAttribute("aria-current", "page");
          }
        });
      }
    });
  }, { rootMargin: "-40% 0px -40% 0px" });

  sections.forEach(sec => spyObserver.observe(sec));

  // 3. Smooth scrolling for nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      const targetSec = document.getElementById(targetId);
      if (targetSec) {
        // Temporarily disable scroll snapping so it doesn't fight the smooth scroll
        document.documentElement.style.scrollSnapType = 'none';
        
        targetSec.scrollIntoView({ behavior: 'smooth' });
        
        // Re-enable scroll snap after scrolling finishes
        let isScrolling;
        const reEnableSnap = () => {
          window.clearTimeout(isScrolling);
          isScrolling = setTimeout(() => {
            document.documentElement.style.scrollSnapType = 'y mandatory';
            window.removeEventListener('scroll', reEnableSnap);
          }, 150);
        };
        window.addEventListener('scroll', reEnableSnap);
      }
    });
  });
}

function setYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function wireEmbeds() {
  document.querySelectorAll("[data-doc-src][data-doc-target]").forEach((el) => {
    const src = googleDocPreviewUrl(el.getAttribute("data-doc-src"));
    const target = document.getElementById(el.getAttribute("data-doc-target"));
    if (src && target && target.tagName === "IFRAME") target.src = src;
  });
}

function initMagneticButtons() {
  const magnets = document.querySelectorAll(".btn, .navlink, .tile");
  magnets.forEach((magnet) => {
    magnet.addEventListener("mousemove", (e) => {
      const pos = magnet.getBoundingClientRect();
      const x = e.clientX - pos.left - pos.width / 2;
      const y = e.clientY - pos.top - pos.height / 2;
      magnet.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    magnet.addEventListener("mouseleave", () => {
      magnet.style.transform = "translate(0px, 0px)";
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initScrollReveal();
  wireEmbeds();
  initMagneticButtons();
});

