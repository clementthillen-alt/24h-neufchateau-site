{
  // Départ de la course (heure belge). À mettre à jour chaque année,
  // avec les dates du haut de page et le "startDate" des données structurées (index.html).
  const START = "2027-05-15T17:00:00+02:00";

  const $ = (s) => document.querySelector(s);

  // Early bird : 59 € jusqu'au 7 mars inclus, ensuite 79 € (bascule automatique)
  const EB_END = "2027-03-08T00:00:00+01:00";
  if (Date.now() >= new Date(EB_END).getTime()) document.documentElement.classList.add("eb-over");

  // Inscriptions en ligne jusqu'au 30 avril inclus
  const REG_END = "2027-05-01T00:00:00+02:00";
  const status = $("#status");
  if (status && Date.now() >= new Date(REG_END).getTime()) status.textContent = document.documentElement.lang === "en" ? "Closed" : "Clôturées";

  // Bandeau « sous le sapin » masqué après les fêtes (la page cadeau reste en ligne)
  const xmas = $("#xmas");
  if (xmas && Date.now() >= new Date("2027-01-07T00:00:00+01:00").getTime()) xmas.hidden = true;
  const EN = document.documentElement.lang === "en";
  const T = EN
    ? { in: "Starts in", d: ["day", "days"], h: ["hour", "hours"], m: ["minute", "minutes"], live: "The race is on! Follow the live results on the giant screen and on Ultra Timing.", done: "Thank you all! See you next year." }
    : { in: "Départ dans", d: ["jour", "jours"], h: ["heure", "heures"], m: ["minute", "minutes"], live: "La course est en cours ! Suis le classement en direct sur l'écran géant et sur Ultra Timing.", done: "Merci à tous ! Rendez-vous l'an prochain." };
  const pl = (v, w) => w[v > 1 ? 1 : 0];

  // Compte à rebours
  const start = new Date(START).getTime();
  const end = start + 24 * 3600e3;
  const box = $("#count");
  const unit = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  const tick = () => {
    const now = Date.now();
    if (now >= end) { box.innerHTML = `<p class="live">${T.done}</p>`; return; }
    if (now >= start) { box.innerHTML = `<p class="live">${T.live}</p>`; return; }
    let s = Math.floor((start - now) / 1000);
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60);
    box.innerHTML = `<p class="small">${T.in}</p><div class="units">${unit(d, pl(d, T.d))}${unit(h, pl(h, T.h))}${unit(m, pl(m, T.m))}</div>`;
  };
  tick();
  setInterval(tick, 30000);

  // Menu mobile
  const burger = $("#burger");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); }
  });

  // Lien actif dans le menu selon la section visible
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      links.forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + en.target.id));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  // Toutes les sections sont suivies : dans une section sans entrée de menu, aucun lien ne reste allumé
  if (links.length) document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));

  // Bouton d'inscription flottant (mobile), masqué en haut de page et sur la section inscription
  const cta = $(".sticky-cta");
  let heroVisible = true, signVisible = false;
  const upd = () => cta.classList.toggle("show", !heroVisible && !signVisible);
  const ctaObs = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.target.id === "accueil") heroVisible = en.isIntersecting;
      else signVisible = en.isIntersecting;
    }
    upd();
  });
  ctaObs.observe($("#accueil"));
  ctaObs.observe($("#formules") || $("#inscription"));

  // Carte Strava officielle : chargée seulement quand la section parcours approche,
  // le tracé SVG reste affiché tant que (ou si) Strava ne charge pas.
  const route = $("#route");
  if (route) {
    const loadStrava = () => {
      const sc = document.createElement("script");
      sc.src = "https://strava-embeds.com/embed.js";
      sc.async = true;
      document.body.appendChild(sc);
      new MutationObserver((m, mo) => {
        if (route.querySelector("iframe")) { route.classList.add("has-embed"); mo.disconnect(); }
      }).observe(route, { childList: true, subtree: true });
    };
    const stravaObs = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { stravaObs.disconnect(); loadStrava(); }
    }, { rootMargin: "600px 0px" });
    stravaObs.observe(route);
  }

  // Apparition douce des blocs au défilement
  document.documentElement.classList.add("js");
  const blocks = document.querySelectorAll(".band h2, .intro, .offer, .day, .price, .services > div, .rule, .flow, .logo, .main-sponsor, .join, .qa, .gift-band-grid > *, .volunteer, .route, .stats, .member, .faq-head, .coords, .foot-top");
  const rev = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  blocks.forEach((b) => { b.classList.add("reveal"); rev.observe(b); });
}
