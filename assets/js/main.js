/* ============================================================
   main.js — Studio Balesi
   Header · Navigation · Méthode · Belavi · Cas IA · Composeur · Barres
   ============================================================ */


/* ============================================================
   1. HEADER — état "scrollé"
   ============================================================ */
(() => {
  const header = document.querySelector('.header');
  if (!header) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle('is-stuck', window.scrollY > 40);
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
})();

/* ============================================================
   2. NAVIGATION MOBILE + sous-menu
   ============================================================ */
(() => {
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  if (!burger || !nav) return;
  const mobile = window.matchMedia('(max-width: 940px)');
  const triggers = [...nav.querySelectorAll('.nav__trigger')];
  const closeSubmenus = () => triggers.forEach(t => t.setAttribute('aria-expanded', 'false'));
  const closeNav = () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.style.overflow = '';
    closeSubmenus();
  };
  burger.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) { closeNav(); return; }
    nav.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fermer le menu');
    document.body.style.overflow = 'hidden';
    nav.querySelector('a, button')?.focus();
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
  triggers.forEach(trigger => {
    const item = trigger.closest('.nav__item--has-menu');
    const close = () => trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', () => {
      trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'));
    });
    item.addEventListener('keydown', e => {
      if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
        e.stopPropagation();
        close();
        trigger.focus();
      }
    });
    item.addEventListener('focusout', e => { if (!item.contains(e.relatedTarget)) close(); });
    document.addEventListener('click', e => { if (!item.contains(e.target)) close(); });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      closeNav();
      burger.focus();
    }
  });
  // This is a disclosure, not a modal: leaving it closes it without trapping Tab.
  document.addEventListener('focusin', e => {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && e.target !== burger) closeNav();
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !burger.contains(e.target)) closeNav();
  });
  mobile.addEventListener('change', () => {
    const focusWasInNav = nav.contains(document.activeElement);
    closeNav();
    if (mobile.matches && focusWasInNav) burger.focus();
  });
})();

/* ============================================================
   3. LIEN ACTIF
   ============================================================ */
(() => {
  const normalize = (p) => (p.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  const page = normalize(window.location.pathname);
  const current = page === 'projet-belavi' ? 'realisations' : page;
  if (['expertises', 'creation-site-vitrine', 'identite-de-marque', 'creation-de-contenu', 'automatisation-ia'].includes(page)) document.querySelector('.nav__trigger')?.setAttribute('aria-current', 'page');

  document.querySelectorAll('a.nav__link[href]').forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('#') || href.startsWith('http')) return;
    if (normalize(href) === current) link.setAttribute('aria-current', 'page');
  });
})();

/* ============================================================
   4. ANNÉE COURANTE (footer)
   ============================================================ */
(() => {
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* ============================================================
   5. MÉTHODE — la ligne se trace à l'entrée dans la fenêtre
   Purement décoratif : sans ce script, la ligne est déjà pleine.
   ============================================================ */
(() => {
  const steps = document.querySelector('.steps');
  if (!steps || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  steps.classList.add('is-armed');
  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    steps.classList.add('is-inview');
    observer.disconnect();
  }, { threshold: 0.35 });
  observer.observe(steps);
})();

/* ============================================================
   6. DÉMO BELAVI — le vrai livret dans le téléphone
   Sur ordinateur il se charge d'office ; sur mobile, seulement au
   toucher du bouton (pas de défilement piégé, page plus légère).
   Sans ce script : la capture et le lien « en grand » restent.
   ============================================================ */
(() => {
  document.querySelectorAll('[data-belavi-demo]').forEach((box) => {
    const template = box.querySelector('template');
    const button = box.querySelector('.belavi-demo-btn');
    const poster = box.querySelector('.belavi-phone-poster');
    const hint = box.querySelector('[data-belavi-hint]');
    if (!template || !button || !poster) return;

    const start = (moveFocus) => {
      const frame = template.content.firstElementChild.cloneNode(true);
      template.replaceWith(frame);
      poster.hidden = true;
      button.hidden = true;
      if (hint) hint.hidden = false;
      if (moveFocus) {
        frame.setAttribute('tabindex', '-1');
        frame.focus();
      }
    };

    if (window.matchMedia('(min-width: 941px)').matches) {
      start(false);
    } else {
      button.hidden = false;
      button.addEventListener('click', () => start(true), { once: true });
    }
  });
})();

/* ============================================================
   7. IMAGES ET APPEL FINAL — fin de l'apparition à l'entrée dans la fenêtre
   Décoratif : sans ce script, ou en mouvement réduit, tout est déjà en place.
   ============================================================ */
(() => {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = document.querySelectorAll('.offer2__shots, .project__shot, .belavi-editor img, .cta, .vedette');
  if (!items.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-inview');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  items.forEach((item) => {
    item.classList.add('is-armed');
    observer.observe(item);
  });
})();

/* ============================================================
   8. CAS D'USAGE IA — trois déroulés en onglets
   Sans ce script, les trois cas sont affichés l'un sous l'autre.
   L'impulsion parcourt le déroulé une seule fois, à l'arrivée dans la
   fenêtre puis à chaque changement d'onglet. Rien en mouvement réduit.
   ============================================================ */
(() => {
  const box = document.querySelector('[data-cas]');
  if (!box) return;
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cas = [...box.querySelectorAll('.cas')];
  const barre = document.createElement('div');
  barre.className = 'onglets';
  barre.setAttribute('role', 'tablist');
  barre.setAttribute('aria-label', 'Cas d’usage');

  const jouer = (panneau) => {
    if (calme) return;
    cas.forEach((c) => c.classList.remove('is-running'));
    void panneau.offsetWidth; // relance la lecture depuis le début
    panneau.classList.add('is-running');
  };
  const onglets = cas.map((panneau, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'onglet';
    b.id = `onglet-${i + 1}`;
    b.textContent = panneau.querySelector('h3').textContent;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', panneau.id);
    panneau.setAttribute('role', 'tabpanel');
    panneau.setAttribute('aria-labelledby', b.id);
    barre.append(b);
    return b;
  });
  const choisir = (n, focus) => {
    onglets.forEach((b, i) => {
      b.setAttribute('aria-selected', String(i === n));
      b.tabIndex = i === n ? 0 : -1;
      cas[i].hidden = i !== n;
    });
    if (focus) onglets[n].focus();
  };
  onglets.forEach((b, i) => {
    b.addEventListener('click', () => { choisir(i); jouer(cas[i]); });
    b.addEventListener('keydown', (e) => {
      const vers = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: cas.length - 1 }[e.key];
      if (vers === undefined) return;
      e.preventDefault();
      const n = (vers + cas.length) % cas.length;
      choisir(n, true);
      jouer(cas[n]);
    });
  });
  box.prepend(barre);
  box.classList.add('is-tabs');
  choisir(0);

  if (calme || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    jouer(cas.find((c) => !c.hidden));
    observer.disconnect();
  }, { threshold: 0.6 });
  observer.observe(box);
})();

/* ============================================================
   9. COMPOSEUR DE PROJET (accueil) — total des prix de départ
   Les prix viennent des attributs data-prix du HTML. Rien n'est envoyé
   ni enregistré : le bouton ouvre la page Contact avec la sélection.
   ============================================================ */
(() => {
  const form = document.querySelector('[data-composer]');
  if (!form) return;
  const q = (nom) => form.querySelector(`[data-${nom}]`);
  const label = q('label'), total = q('total'), acompte = q('acompte'), liste = q('liste');
  const arc = form.querySelector('.composer__arc');
  const euros = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00A0')}\u00A0€`;

  const calculer = () => {
    const choix = [...form.querySelectorAll('input:checked')];
    const chiffres = choix.filter((c) => c.dataset.prix);
    const somme = chiffres.reduce((s, c) => s + Number(c.dataset.prix), 0);
    const devis = choix.length > chiffres.length;
    const fixe = choix.length > 0 && choix.every((c) => 'fixe' in c.dataset);

    label.textContent = !choix.length ? 'Votre sélection' : fixe ? 'Prix fixe' : somme ? 'À partir de' : 'Votre projet';
    const texte = !choix.length ? 'Tout commence par un échange'
      : somme ? euros(somme) + (devis ? ' + devis' : '') : 'Sur devis';
    if (texte !== total.textContent) {
      total.textContent = texte;
      total.classList.remove('is-maj');
      void total.offsetWidth;
      total.classList.add('is-maj');
    }
    total.classList.toggle('is-prix', somme > 0);
    acompte.hidden = !somme;
    acompte.textContent = somme ? `dont 30\u00A0% à la commande\u00A0: ${euros(Math.round(somme * 0.3))}` : '';
    liste.hidden = !choix.length;
    liste.textContent = '';
    choix.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = c.dataset.nom;
      liste.append(li);
    });
    arc.style.strokeDasharray = `${choix.length} 6`;
    form.classList.toggle('a-choisi', choix.length > 0);
  };
  form.addEventListener('change', calculer);
  // Au retour arrière, le navigateur peut avoir rétabli les cases cochées.
  window.addEventListener('pageshow', calculer);
  calculer();
})();

/* ============================================================
   10. BARRE DES OFFRES (Expertises) — signale l'offre affichée
   ============================================================ */
(() => {
  const barre = document.querySelector('.barre-offres');
  if (!barre || !('IntersectionObserver' in window)) return;
  const liens = [...barre.querySelectorAll('a')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const lien = liens.find((l) => l.hash === `#${entry.target.id}`);
      if (entry.isIntersecting) lien.setAttribute('aria-current', 'true');
      else lien.removeAttribute('aria-current');
    });
  }, { rootMargin: '-40% 0px -59% 0px' });
  liens.forEach((l) => { const s = document.querySelector(l.hash); if (s) observer.observe(s); });
})();

/* ============================================================
   11. BARRE D'ACTION (téléphone) — les deux gestes utiles sous le pouce
   Absente des pages Contact et légales ; s'efface là où la page propose
   déjà ces actions, et quand le menu est ouvert.
   ============================================================ */
(() => {
  if (!document.querySelector('.cta') || !('IntersectionObserver' in window)) return;
  const barre = document.createElement('nav');
  barre.className = 'barre-action';
  barre.setAttribute('aria-label', 'Actions rapides');
  barre.innerHTML = '<a class="btn btn--ghost" href="expertises.html#tarifs">Les tarifs</a><a class="btn btn--primary" href="contact.html">Parlons-en</a>';
  document.body.append(barre);
  const visibles = new Set();
  const maj = () => barre.classList.toggle('is-visible', visibles.size === 0);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)));
    maj();
  });
  document.querySelectorAll('.home-hero, .page-hero, #composer, #tarifs, .cta, .footer').forEach((z) => { visibles.add(z); observer.observe(z); });
})();
