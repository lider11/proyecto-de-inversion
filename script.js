document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const header = document.getElementById("siteHeader");
  const menuButton = document.getElementById("menuButton");
  const mobileMenuShell = document.getElementById("mobileMenuShell");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileBackdrop = document.getElementById("mobileBackdrop");
  const mobileClose = document.getElementById("mobileClose");
  const mobileLinks = document.querySelectorAll("[data-mobile-link]");
  const desktopLinks = document.querySelectorAll("[data-nav-link]");
  const revealItems = document.querySelectorAll(".reveal");
  const contactForm = document.getElementById("contactForm");
  const formMessage = document.getElementById("formMessage");
  const countElements = document.querySelectorAll("[data-count]");
  const menuLines = menuButton ? menuButton.querySelectorAll(".menu-line") : [];

  const invalidClasses = [
    "border-[rgba(152,47,47,0.5)]",
    "shadow-[0_0_0_4px_rgba(152,47,47,0.08)]"
  ];

  const successClasses = [
    "bg-[rgba(27,127,78,0.12)]",
    "text-[#0b5f39]",
    "border",
    "border-[rgba(27,127,78,0.16)]"
  ];

  const errorClasses = [
    "bg-[rgba(180,50,50,0.1)]",
    "text-[#8a2323]",
    "border",
    "border-[rgba(180,50,50,0.14)]"
  ];

  const resetFormMessageStyles = () => {
    if (!formMessage) return;
    formMessage.classList.remove(...successClasses, ...errorClasses);
  };

  const getFocusableElements = (container) => {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
    );
  };

  const trapFocus = (event) => {
    if (!mobileMenuShell || mobileMenuShell.classList.contains("hidden")) return;
    if (event.key !== "Tab") return;

    const focusable = getFocusableElements(mobileMenu);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const openMenu = () => {
    if (!menuButton || !mobileMenuShell) return;

    mobileMenuShell.classList.remove("hidden");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Cerrar menú principal");
    body.classList.add("overflow-hidden");

    if (menuLines.length === 3) {
      menuLines[0].classList.add("translate-y-[7px]", "rotate-45");
      menuLines[1].classList.add("opacity-0");
      menuLines[2].classList.add("-translate-y-[7px]", "-rotate-45");
    }

    const firstLink = mobileMenu ? mobileMenu.querySelector("a") : null;
    if (firstLink) {
      window.setTimeout(() => firstLink.focus(), 10);
    }
  };

  const closeMenu = (focusButton = false) => {
    if (!menuButton || !mobileMenuShell) return;

    mobileMenuShell.classList.add("hidden");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú principal");
    body.classList.remove("overflow-hidden");

    if (menuLines.length === 3) {
      menuLines[0].classList.remove("translate-y-[7px]", "rotate-45");
      menuLines[1].classList.remove("opacity-0");
      menuLines[2].classList.remove("-translate-y-[7px]", "-rotate-45");
    }

    if (focusButton) {
      menuButton.focus();
    }
  };

  const toggleMenu = () => {
    if (!menuButton) return;
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    isOpen ? closeMenu(true) : openMenu();
  };

  if (menuButton) {
    menuButton.addEventListener("click", toggleMenu);
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener("click", () => closeMenu(true));
  }

  if (mobileClose) {
    mobileClose.addEventListener("click", () => closeMenu(true));
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
      closeMenu(true);
    }

    trapFocus(event);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768 && menuButton?.getAttribute("aria-expanded") === "true") {
      closeMenu();
    }
  });

  const sections = [...document.querySelectorAll("main section[id]")];

  const updateActiveNav = () => {
    let currentId = "";
    const offset = 140;

    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;

      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.id;
      }
    });

    desktopLinks.forEach((link) => {
      const href = link.getAttribute("href");
      const isActive = href === `#${currentId}`;

      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateHeaderOnScroll = () => {
    if (!header) return;

    if (window.scrollY > 8) {
      header.classList.add(
        "bg-[rgba(246,243,236,0.94)]",
        "border-[rgba(18,40,32,0.12)]",
        "shadow-[0_10px_30px_rgba(15,35,28,0.07)]"
      );
      header.classList.remove("border-transparent");
    } else {
      header.classList.remove(
        "bg-[rgba(246,243,236,0.94)]",
        "border-[rgba(18,40,32,0.12)]",
        "shadow-[0_10px_30px_rgba(15,35,28,0.07)]"
      );
      header.classList.add("border-transparent");
    }
  };

  const onScroll = () => {
    updateHeaderOnScroll();
    updateActiveNav();
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    const animateCounter = (element) => {
      const target = Number(element.dataset.count || 0);
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(progress * target);
        element.textContent = String(value);

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          element.textContent = String(target);
        }
      };

      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    countElements.forEach((counter) => counterObserver.observe(counter));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    countElements.forEach((counter) => {
      counter.textContent = String(Number(counter.dataset.count || 0));
    });
  }

  const fields = {
    nombre: {
      input: document.getElementById("nombre"),
      error: document.getElementById("error-nombre"),
      validate: (value) => {
        const clean = value.trim();
        if (!clean) return "El nombre es obligatorio.";
        if (clean.length < 3) return "Ingresa un nombre más completo.";
        return "";
      }
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("error-email"),
      validate: (value) => {
        const clean = value.trim();
        if (!clean) return "El correo es obligatorio.";
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!regex.test(clean)) return "Ingresa un correo válido.";
        return "";
      }
    },
    telefono: {
      input: document.getElementById("telefono"),
      error: document.getElementById("error-telefono"),
      validate: (value) => {
        const clean = value.trim();
        if (!clean) return "";
        const digits = clean.replace(/\D/g, "");
        if (digits.length < 7) return "Ingresa un teléfono válido.";
        return "";
      }
    },
    mensaje: {
      input: document.getElementById("mensaje"),
      error: null,
      validate: (value) => {
        const clean = value.trim();
        if (!clean) return "";
        if (clean.length < 10) return "Amplía un poco más el mensaje.";
        return "";
      }
    }
  };

  const setFieldError = (fieldName, message) => {
    const field = fields[fieldName];
    if (!field?.input) return;

    if (field.error) {
      field.error.textContent = message;
      field.error.hidden = !message;
    }

    if (message) {
      field.input.classList.add(...invalidClasses);
      field.input.setAttribute("aria-invalid", "true");
    } else {
      field.input.classList.remove(...invalidClasses);
      field.input.setAttribute("aria-invalid", "false");
    }
  };

  const validateField = (fieldName) => {
    const field = fields[fieldName];
    if (!field?.input) return true;

    const message = field.validate(field.input.value);
    setFieldError(fieldName, message);
    return !message;
  };

  const clearFormMessage = () => {
    if (!formMessage) return;
    formMessage.hidden = true;
    formMessage.textContent = "";
    resetFormMessageStyles();
  };

  Object.keys(fields).forEach((fieldName) => {
    const field = fields[fieldName];
    if (!field?.input) return;

    field.input.addEventListener("input", () => {
      validateField(fieldName);
      clearFormMessage();
    });

    field.input.addEventListener("blur", () => {
      validateField(fieldName);
    });
  });

  if (contactForm && formMessage) {
    formMessage.setAttribute("aria-live", "polite");

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearFormMessage();

      const isValid = Object.keys(fields).every((fieldName) => validateField(fieldName));

      if (!isValid) {
        formMessage.hidden = false;
        formMessage.textContent = "Corrige los campos marcados antes de enviar.";
        formMessage.classList.add(...errorClasses);
        return;
      }

      const submitButton = contactForm.querySelector('button[type="submit"]');

      try {
        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = "Enviando...";
        }

        await new Promise((resolve) => window.setTimeout(resolve, 700));

        formMessage.hidden = false;
        formMessage.textContent = "Solicitud enviada correctamente. Te contactaremos pronto.";
        formMessage.classList.add(...successClasses);

        contactForm.reset();

        Object.keys(fields).forEach((fieldName) => {
          setFieldError(fieldName, "");
        });
      } catch (error) {
        formMessage.hidden = false;
        formMessage.textContent = "Ocurrió un problema al enviar la solicitud.";
        formMessage.classList.add(...errorClasses);
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Enviar solicitud";
        }
      }
    });
  }
});
