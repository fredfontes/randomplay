// Detecção automática de idioma (PT / EN)
const translations = {
  pt: {
    navGames: "Jogos",
    navContact: "Contato",
    heroBadge: "ARCADE GAMES // INDIE GAMES",
    heroTitle: "JOGOS COM ALMA ARCADE",
    heroDesc: "O RandomPlay Studio cria experiências diretas, responsivas e cheias de personalidade para jogar no navegador.",
    heroCtaPrimary: "Explorar Catálogo",
    heroCtaSecondary: "Ir para RandomPlay.me",
    statusTag: "STATUS DO ESTÚDIO",
    statusTitle: "Pronto para Jogar",
    statusDesc: "Títulos leves, rápidos e acessíveis diretamente pelo navegador.",
    statGames: "Jogos no Catálogo",
    statWeb: "Web & Indie",
    catalogTitle: "CATÁLOGO DE JOGOS",
    catalogSubtitle: "Nossos títulos publicados e em evolução contínua.",
    tufgTag: "ARCADE / RACE / SPLIT",
    tufgDesc: "Acelere no limite, vença corridas e gerencie caixa para comprar carros mais potentes em um desafio frenético.",
    rodTag: "ARCADE / RACE / COMBAT",
    rodDesc: "Velocidade brutal em pistas distópicas onde cada batida define a sobrevivência.",
    nbuTag: "ARCADE / SPORT",
    nbuDesc: "Um jogo arcade, com movimentos especiais e times fictícios das universidades brasileiras.",
    playNow: "Jogar Agora",
    ecoTitle: "Não sabe o que jogar na Steam?",
    ecoDesc: "Conheça o <strong>randomplay.me</strong>, nosso sorteador de jogos aleatórios para bibliotecas Steam. Informe seu SteamID e descubra seu próximo jogo em segundos.",
    ecoCta: "Ver sugestão",
    footerCopy: "© 2026 RandomPlay Studio. Todos os direitos reservados.",
    footerPart: "Parte do ecossistema"
  },
  en: {
    navGames: "Games",
    navContact: "Contact",
    heroBadge: "ARCADE GAMES // INDIE GAMES",
    heroTitle: "GAMES WITH ARCADE SOUL",
    heroDesc: "RandomPlay Studio crafts direct, responsive, and personality-packed experiences to play right in your browser.",
    heroCtaPrimary: "Explore Catalog",
    heroCtaSecondary: "Go to RandomPlay.me",
    statusTag: "STUDIO STATUS",
    statusTitle: "Ready to Play",
    statusDesc: "Lightweight, fast, and accessible titles directly in your browser.",
    statGames: "Games in Catalog",
    statWeb: "Web & Indie",
    catalogTitle: "GAME CATALOG",
    catalogSubtitle: "Our published titles in continuous evolution.",
    tufgTag: "ARCADE / RACE / SPLIT",
    tufgDesc: "Push to the limit, win races, and manage your cash to buy more powerful cars in a frantic challenge.",
    rodTag: "ARCADE / RACE / COMBAT",
    rodDesc: "Brutal speed on dystopian tracks where every crash defines survival.",
    nbuTag: "ARCADE / SPORT",
    nbuDesc: "An arcade basketball game featuring special moves and fictional Brazilian university teams.",
    playNow: "Play Now",
    ecoTitle: "Not sure what to play on Steam?",
    ecoDesc: "Check out <strong>randomplay.me</strong>, our random game picker for Steam libraries. Enter your SteamID and discover your next game in seconds.",
    ecoCta: "Get suggestion",
    footerCopy: "© 2026 RandomPlay Studio. All rights reserved.",
    footerPart: "Part of the"
  }
};

function applyLanguage() {
  const params = new URLSearchParams(window.location.search);
  let lang;
  if (params.has("en") || params.get("lang") === "en") {
    lang = "en";
  } else if (params.has("pt") || params.get("lang") === "pt") {
    lang = "pt";
  } else {
    const userLang = (navigator.language || "en").toLowerCase();
    lang = userLang.startsWith("pt") ? "pt" : "en";
  }
  const dict = translations[lang];

  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      if (key === "ecoDesc") {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });
}

applyLanguage();

// Menu mobile
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Efeito 3D tilt + spotlight nos cards de jogos (apenas desktop)
const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

if (!isTouchDevice) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      const rotateY = ((x / rect.width) - 0.5) * 8;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

// Scroll reveal suave
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Carrossel de prints de gameplay
document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const track = carousel.querySelector(".carousel-track");
  const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
  const prevBtn = carousel.querySelector(".carousel-btn.prev");
  const nextBtn = carousel.querySelector(".carousel-btn.next");
  let index = 0;
  const total = dots.length;

  function updateCarousel(newIndex) {
    index = (newIndex + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
  }

  prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    updateCarousel(index - 1);
  });

  nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    updateCarousel(index + 1);
  });

  dots.forEach((dot, i) => {
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      updateCarousel(i);
    });
  });
});
