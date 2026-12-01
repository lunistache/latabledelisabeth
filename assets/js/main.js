document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  // Menu mobile
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  // Ombre de l'en-tête au défilement
  const header = document.querySelector("[data-header]");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Apparition au défilement
  const reveal = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && reveal.length) {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveal.forEach((el) => io.observe(el));
  } else {
    reveal.forEach((el) => el.classList.add("is-in"));
  }

  // Sous-navigation : section active
  const subLinks = document.querySelectorAll(".subnav a[href^='#']");
  if (subLinks.length && "IntersectionObserver" in window) {
    const map = new Map([...subLinks].map((a) => [a.getAttribute("href").slice(1), a]));
    const so = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) {
        subLinks.forEach((a) => a.classList.remove("is-active"));
        const a = map.get(en.target.id);
        if (a) { a.classList.add("is-active"); a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  // Année du copyright
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Pré-sélection de la prestation via ?prestation=...
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    const p = new URLSearchParams(location.search).get("prestation");
    const sel = form.querySelector("[name=prestation]");
    if (p && sel && [...sel.options].some((o) => o.value === p)) sel.value = p;

    const status = form.querySelector("[data-form-status]");
    const show = (msg, err) => { status.textContent = msg; status.classList.add("is-visible"); status.classList.toggle("is-error", !!err); };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      if (data.get("_gotcha")) return; // anti-spam
      const endpoint = form.dataset.endpoint;
      const btn = form.querySelector("[type=submit]");

      // Sans service d'envoi configuré : ouverture du logiciel de messagerie, pré-rempli.
      if (!endpoint) {
        const lines = [];
        for (const [k, v] of data) if (v && !k.startsWith("_")) lines.push(`${form.querySelector(`[name="${k}"]`)?.dataset.label || k} : ${v}`);
        const subject = `Demande de devis – ${data.get("prestation") || "D'Elizia"}`;
        location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        show("Votre messagerie va s'ouvrir avec votre demande pré-remplie. Il ne reste plus qu'à l'envoyer !");
        return;
      }

      btn.disabled = true;
      try {
        const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        show("Merci pour votre confiance ! Je vous réponds dans les plus brefs délais.");
      } catch {
        show(`Oups, l'envoi n'a pas fonctionné. Écrivez-moi directement à ${form.dataset.mailto}.`, true);
      } finally {
        btn.disabled = false;
      }
    });
  }
});
