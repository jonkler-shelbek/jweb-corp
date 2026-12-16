// J-Web Corp · la page se construit devant le visiteur.
// Tout le contenu est visible et utilisable sans ce script, sans GSAP et en « mouvement réduit ».
(() => {
  const METIERS = {
    restaurant: { nom: 'Le Comptoir', photo: 'images/metier-restaurant.jpg', liens: ['La carte', 'Réserver', 'Venir'], accroche: 'Cuisine maison, sur place ou à emporter', b1: 'Réserver une table', b2: 'Voir la carte', cartes: ['Sur place', 'À emporter', 'Livraison'], libelle: 'Restaurant' },
    garage: { nom: 'Garage du Centre', photo: 'images/metier-garage.jpg', liens: ['Carrosserie', 'Mécanique', 'Venir'], accroche: 'Carrosserie, mécanique et entretien', b1: 'Appeler le garage', b2: 'Devis par photos', cartes: ['Carrosserie', 'Mécanique', 'Pneus'], libelle: 'Garage' },
    coiffure: { nom: 'Atelier Coiffure', photo: 'images/metier-coiffure.jpg', liens: ['Prestations', 'Tarifs', 'Rendez-vous'], accroche: 'Coupe, couleur et barbe, sur rendez-vous', b1: 'Prendre rendez-vous', b2: 'Voir les tarifs', cartes: ['Coupe', 'Couleur', 'Barbe'], libelle: 'Coiffure' },
    boulangerie: { nom: 'La Fournée', photo: 'images/metier-boulangerie.jpg', liens: ['Le pain', 'Gâteaux', 'Horaires'], accroche: 'Pain au levain, cuit chaque matin', b1: 'Commander un gâteau', b2: 'Nos horaires', cartes: ['Pains', 'Viennoiseries', 'Gâteaux'], libelle: 'Boulangerie' },
    boutique: { nom: 'Atelier Faïence', photo: 'images/metier-boutique.jpg', liens: ['Boutique', 'Nouveautés', 'Panier'], accroche: 'Céramiques faites main, livrées chez vous', b1: 'Voir la boutique', b2: 'Nouveautés', cartes: ['Bols', 'Tasses', 'Théières'], libelle: 'Boutique en ligne' },
  };

  const $ = (sel, racine = document) => racine.querySelector(sel);
  const $$ = (sel, racine = document) => [...racine.querySelectorAll(sel)];
  const champ = $('#nom-commerce');
  const essai = $('#essai');
  const mini = $('.mini');
  const radios = $$('input[name="metier"]', essai);
  const formulaire = $('#formulaire');
  const statut = $('#statut');

  const metierChoisi = () => essai.querySelector('input[name="metier"]:checked')?.value || 'restaurant';
  const nomAffiche = () => champ.value.trim() || METIERS[metierChoisi()].nom;

  // « Chez Nadia ! » -> « chez-nadia.fr »
  const enAdresse = (texte) => texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, '-et-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') + '.fr';
  console.assert(enAdresse('Chez Nadia !') === 'chez-nadia.fr' && enAdresse("L'Été & Co") === 'l-ete-et-co.fr', 'enAdresse');

  function majNom() {
    const nom = nomAffiche();
    $$('[data-nom]', mini).forEach((el) => { el.textContent = nom; });
    mini.dataset.long = nom.length > 24 ? '2' : nom.length > 14 ? '1' : '0';
    $('#adresse').textContent = enAdresse(nom);
  }

  function majMetier() {
    const cle = metierChoisi();
    const m = METIERS[cle];
    mini.dataset.metier = cle;
    $('#mini-photo').src = m.photo;
    $('[data-liens]', mini).replaceChildren(...m.liens.map((t) => Object.assign(document.createElement('i'), { textContent: t })));
    $('[data-cartes]', mini).replaceChildren(...m.cartes.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    $('[data-accroche]', mini).textContent = m.accroche;
    $('[data-b1]', mini).textContent = m.b1;
    $('[data-b2]', mini).textContent = m.b2;
    champ.placeholder = m.nom;
    majNom();
  }

  champ.addEventListener('input', majNom);
  radios.forEach((r) => r.addEventListener('change', majMetier));
  addEventListener('pageshow', majMetier); // le navigateur restaure le formulaire au rechargement
  majMetier();
  Object.values(METIERS).forEach((m) => { new Image().src = m.photo; }); // photos prêtes avant le premier clic

  // « Je veux ce site » emporte le nom et le métier jusqu'au formulaire
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  essai.addEventListener('submit', (e) => {
    e.preventDefault();
    const fc = $('#f-commerce');
    const fm = $('#f-metier');
    if (champ.value.trim() && !fc.value) fc.value = champ.value.trim();
    if (!fm.value) fm.value = METIERS[metierChoisi()].libelle;
    $('#contact').scrollIntoView({ behavior: reduit.matches ? 'auto' : 'smooth' });
    $(fc.value ? '#f-prenom' : '#f-commerce').focus({ preventScroll: true });
  });

  // Formulaire : vérification à la saisie, puis messagerie du visiteur (rien n'est stocké ici)
  formulaire.addEventListener('submit', (e) => {
    e.preventDefault();
    let premier = null;
    $$('[required]', formulaire).forEach((el) => {
      const vide = !el.value.trim();
      el.setAttribute('aria-invalid', vide ? 'true' : 'false');
      if (vide && !premier) premier = el;
    });
    statut.classList.remove('est-erreur');
    if (premier) {
      statut.textContent = 'Il manque ' + premier.labels[0].textContent.toLowerCase() + '.';
      statut.classList.add('est-erreur');
      premier.focus();
      return;
    }
    const d = Object.fromEntries(new FormData(formulaire));
    const dest = formulaire.dataset.destinataire;
    if (!dest) {
      statut.textContent = "L'adresse de contact n'est pas encore configurée sur ce site.";
      statut.classList.add('est-erreur');
      return;
    }
    const corps = `Prénom : ${d.prenom}\nCommerce : ${d.commerce}\nMétier : ${d.metier || '-'}\nMe joindre : ${d.joindre}\n\n${d.message || ''}`;
    location.href = `mailto:${dest}?subject=${encodeURIComponent('Demande de site · ' + d.commerce)}&body=${encodeURIComponent(corps)}`;
    statut.textContent = "Votre messagerie s'ouvre avec la demande prête. Il ne reste qu'à l'envoyer.";
  });
  formulaire.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.setAttribute('aria-invalid', 'false'); });

  // Barre « page construite à x % » (indicateur de défilement, sans animation propre)
  const barre = $('#chantier-barre');
  const pourcent = $('#chantier-pourcent');
  const majChantier = () => {
    const p = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    barre.style.transform = `scaleX(${p})`;
    pourcent.textContent = Math.round(p * 100);
  };
  addEventListener('scroll', majChantier, { passive: true });
  addEventListener('resize', majChantier);
  majChantier();

  const gsap = window.gsap;
  if (!gsap || !window.ScrollTrigger) return; // sans GSAP : page complète, sans mouvement
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  mm.add({ mouvement: '(prefers-reduced-motion: no-preference)', etroit: '(max-width: 900px)' }, (c) => {
    if (!c.conditions.mouvement) return;
    const curseur = $('#curseur');
    const onde = $('.curseur__onde');
    const consoleTexte = $('#console');
    const fenetre = $('#apercu');
    const scene = $('#scene');

    // Le curseur vole vers un point d'un élément (fractions de sa largeur et de sa hauteur)
    const rect = (cible) => (typeof cible === 'string' ? $(cible) : cible).getBoundingClientRect();
    const vers = (cible, fx = .3, fy = .5, duree = .55) => gsap.to(curseur, {
      x: () => { const r = rect(cible); return r.left + scrollX + r.width * fx; },
      y: () => { const r = rect(cible); return r.top + scrollY + r.height * fy; },
      autoAlpha: 1, duration: duree, ease: 'power3.inOut',
    });
    const clic = () => gsap.timeline()
      .to(curseur, { scale: .82, duration: .08, ease: 'power2.in' })
      .to(curseur, { scale: 1, duration: .2, ease: 'back.out(3)' })
      .fromTo(onde, { scale: .2, autoAlpha: 1 }, { scale: 1.7, autoAlpha: 0, duration: .45, ease: 'power2.out' }, 0);
    const dire = (texte) => () => { consoleTexte.textContent = typeof texte === 'function' ? texte() : texte; };

    // 1. Le site se construit dans la fenêtre, puis s'éclate en 3D
    const k = {
      photo: $('.mini__photo', mini), nav: $('.mini__nav', mini), titre: $('.mini__titre', mini),
      accroche: $('.mini__accroche', mini), boutons: $('.mini__boutons', mini), cartes: $('.mini__cartes', mini),
    };
    const profondeurs = [[k.photo, 10], [k.nav, 50], [k.cartes, 80], [k.accroche, 95], [k.titre, 130], [k.boutons, 170]];
    const prix = $('.fenetre__prix');
    let montage = null;
    // un seul curseur : les chantiers passent l'un après l'autre ; celui qui attend accélère celui en cours
    const file = [];
    let enCours = null;
    const suivant = () => { enCours = file.shift() || null; if (enCours) enCours.play(); };
    const jouer = (tl) => {
      file.push(tl);
      if (montage && montage.isActive()) montage.timeScale(5);
      else if (enCours) enCours.timeScale(3);
      else suivant();
    };

    const construire = (rapide) => {
      if (montage) montage.progress(1).kill();
      const t = { n: 0 };
      const nom = nomAffiche();
      montage = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { gsap.to(curseur, { autoAlpha: 0, duration: .3 }); if (!enCours) suivant(); } })
        .set(curseur, { x: () => rect(fenetre).right + scrollX - 30, y: () => rect(fenetre).bottom + scrollY - 20 })
        .set('.mini__grille', { autoAlpha: 1 })
        .set([...Object.values(k), prix], { autoAlpha: 0 })
        .call(() => { k.titre.textContent = ''; })
        .call(dire(() => `construction de ${enAdresse(nomAffiche())}…`))
        // le menu
        .add(vers(k.nav, .2, .5))
        .add(clic())
        .fromTo(k.nav, { autoAlpha: 1, scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: .45 }, '<.05')
        .call(dire('menu posé'))
        // la photo du métier
        .add(vers(fenetre, .55, .5))
        .add(clic())
        .fromTo(k.photo, { autoAlpha: 1, clipPath: 'inset(46% 46% 46% 46% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: .7, ease: 'expo.inOut' }, '<.05')
        .to('.mini__grille', { autoAlpha: 0, duration: .4 }, '<.3')
        .call(dire('photo ajoutée'))
        // le titre, tapé lettre par lettre
        .add(vers(k.titre, .1, .5))
        .add(clic())
        .set(k.titre, { autoAlpha: 1 })
        .to(t, { n: nom.length, duration: Math.min(1.1, .06 * nom.length + .2), ease: 'none', onUpdate: () => { k.titre.textContent = nomAffiche().slice(0, Math.round(t.n)); } })
        .call(() => { k.titre.textContent = nomAffiche(); })
        .call(dire('titre écrit'))
        // l'accroche et les boutons
        .fromTo(k.accroche, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .4 })
        .add(vers(k.boutons, .15, .5, .4), '<')
        .add(clic())
        .fromTo(k.boutons, { autoAlpha: 1, scale: .6, transformOrigin: '0 50%' }, { scale: 1, duration: .5, ease: 'back.out(2.4)' }, '<.05')
        .call(dire('boutons branchés'))
        // les services
        .set(k.cartes, { autoAlpha: 1 })
        .fromTo(k.cartes.children, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: .08, duration: .45 }, '<')
        // bam : la fenêtre s'éclate en 3D, chaque calque à sa profondeur
        .add(vers(fenetre, .92, .12, .45))
        .call(dire('vue 3D : les calques de votre site'))
        .call(() => mini.classList.add('eclate'))
        .to(fenetre, { rotateY: -26, rotateX: 14, scale: .9, duration: .8, ease: 'power3.inOut' }, '<');
      profondeurs.forEach(([el, z]) => montage.to(el, { z, duration: .8, ease: 'power3.inOut' }, '<'));
      montage
        .to({}, { duration: rapide ? .5 : 1.3 })
        .to(profondeurs.map(([el]) => el), { z: 0, duration: .6, ease: 'expo.inOut' })
        .to(fenetre, { rotateY: 0, rotateX: 0, scale: 1, duration: .6, ease: 'expo.inOut' }, '<')
        .call(() => mini.classList.remove('eclate'))
        // le prix tombe
        .fromTo(prix, { scale: 2.2, rotate: -12, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: .55, ease: 'back.out(2)' })
        .call(dire(() => `en ligne : ${enAdresse(nomAffiche())}`));
      montage.timeScale(rapide ? 2.2 : 1.3);
    };
    construire(false);
    const reconstruire = () => construire(true);
    radios.forEach((r) => r.addEventListener('change', reconstruire));

    // La fenêtre suit légèrement la souris (ordinateur seulement)
    let suivre = null;
    let lacher = null;
    if (!c.conditions.etroit && matchMedia('(pointer: fine)').matches) {
      const rx = gsap.quickTo(fenetre, 'rotateX', { duration: .6, ease: 'power3.out' });
      const ry = gsap.quickTo(fenetre, 'rotateY', { duration: .6, ease: 'power3.out' });
      suivre = (e) => {
        if (montage && montage.isActive()) return;
        const r = rect(fenetre);
        ry(((e.clientX - r.left) / r.width - .5) * 10);
        rx(-((e.clientY - r.top) / r.height - .5) * 8);
      };
      lacher = () => { if (!(montage && montage.isActive())) { rx(0); ry(0); } };
      scene.addEventListener('pointermove', suivre);
      scene.addEventListener('pointerleave', lacher);
    }

    // 2. Chaque section se dessine quand on arrive dessus : plan, curseur, contenu
    const BLOCS = {
      prix: '.barre, .prix__choc, .prix__pourquoi, .ticket',
      realisations: '.projet__texte',
      etapes: '.tuyau h3, .tuyau p',
      questions: 'details',
      contact: '.contact__texte p, .fenetre--formulaire',
    };
    $$('[data-chantier]').forEach((section) => {
      const titre = $('[data-tape]', section);
      const blocs = $$(BLOCS[section.id] || '', section);
      const tl = gsap.timeline({ paused: true })
        .call(() => section.classList.add('en-chantier'))
        .set(curseur, { x: () => scrollX + innerWidth * .8, y: () => scrollY + innerHeight * .95 })
        .add(vers(titre, .05, .5, .5))
        .add(clic())
        .fromTo(titre, { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% 0% -10% 0%)', duration: .7, ease: 'steps(14)' }, '<')
        .call(() => blocs.forEach((b) => b.classList.add('plan')))
        .fromTo(blocs, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .5, stagger: .07, ease: 'power3.out' }, '<.1')
        .to(curseur, { autoAlpha: 0, duration: .3 }, '>.1')
        .call(() => { blocs.forEach((b) => b.classList.remove('plan')); section.classList.remove('en-chantier'); }, null, '>.5');

      if (section.id === 'prix') {
        const colonne = $('.prix__comparaison', section);
        tl.fromTo('.barre__jauge', { scaleX: 0 }, { scaleX: 1, duration: .9, stagger: .2, ease: 'expo.out' }, 1)
          // 3 500 € tombe lourdement, chargé de tout ce qu'il faut payer
          .fromTo('.barre--lourde .barre__jauge', { y: -40 }, { y: 0, duration: .8, ease: 'bounce.out' }, 1)
          .fromTo('.barre__poids i', { autoAlpha: 0, scale: .5 }, { autoAlpha: 1, scale: 1, stagger: .1, duration: .3, ease: 'back.out(3)' }, 1.5)
          .call(() => $$('[data-compte]').forEach((b) => {
            const o = { v: 0 };
            gsap.to(o, { v: +b.dataset.compte, duration: 1, ease: 'power2.out', onUpdate: () => { b.textContent = Math.round(o.v).toLocaleString('fr-FR') + '\u00a0€'; } });
          }), null, 1)
          // 400 € : tampon et onde
          .add(vers('.barre__eclat', .5, .5, .45), 2)
          .add(clic())
          .fromTo('.barre__eclat', { scale: 3, rotate: -24, autoAlpha: 0 }, { scale: 1, rotate: -3, autoAlpha: 1, duration: .45, ease: 'back.out(2.2)' }, '<')
          .fromTo('.barre__onde', { scale: .7, autoAlpha: 1 }, { scale: 1.6, autoAlpha: 0, duration: .7, ease: 'power2.out' }, '>-.1')
          // boum : 9 fois moins cher
          .fromTo('.prix__choc strong', { scale: 4.5, rotate: -14, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: .3, ease: 'power4.in' }, '>-.2')
          .fromTo(colonne, { x: -16 }, { x: 0, duration: .7, ease: 'elastic.out(1, .22)' }, '>')
          .fromTo('.choc__onde', { scale: .8, autoAlpha: 1 }, { scale: 1.9, autoAlpha: 0, duration: .7, ease: 'power2.out' }, '<')
          // pas de locaux, pas de commerciaux : juste moi
          .fromTo('.raye', { '--raye': 0 }, { '--raye': 1, duration: .3, stagger: .3, ease: 'power2.inOut' }, '>-.3')
          .fromTo('.moi path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut' }, '>.05')
          .fromTo('.ticket__lignes li', { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, stagger: .06, duration: .35 }, 1.2)
          .fromTo('.ticket__cadeau b', { scale: 2.4, rotate: -20, autoAlpha: 0 }, { scale: 1, rotate: -3, autoAlpha: 1, duration: .45, ease: 'back.out(2.5)' }, '>')
          .fromTo('.ticket__total strong', { scale: 1.6, rotate: -6, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: .55, ease: 'back.out(2)' }, '>.05')
          .to(curseur, { autoAlpha: 0, duration: .3 }, '>.2');
      }
      // page ouverte plus bas (lien, rechargement) : la section est déjà construite
      if (section.getBoundingClientRect().top < innerHeight * .85) tl.progress(1);
      else {
        tl.eventCallback('onComplete', suivant);
        ScrollTrigger.create({ trigger: section, start: 'top 88%', once: true, onEnter: () => jouer(tl) });
      }
    });

    // 3. Les écrans des réalisations se redressent en 3D pendant le défilement
    $$('.projet__visuels').forEach((v) => {
      gsap.fromTo($$(':scope > .fenetre, :scope > .telephone', v), { rotateX: 24, y: 70, transformOrigin: '50% 100%' }, {
        rotateX: 0, y: 0, stagger: .08, ease: 'none',
        scrollTrigger: { trigger: v, start: 'top bottom', end: 'top 40%', scrub: .6 },
      });
    });

    // 4. La voiture 3D de JWeb Auto (78 images Blender) fait un tour (3,6 s) chaque fois qu'elle arrive à l'écran
    const toile = $('#toile-3d');
    const ctx = toile.getContext('2d');
    const N = 78;
    let images = null;
    let rotation = null;
    const charger = () => {
      images ||= Array.from({ length: N }, (_, n) => Object.assign(new Image(), { src: `images/auto-3d/${String(n).padStart(3, '0')}.webp` }));
      return Promise.all(images.map((im) => im.decode().catch(() => {})));
    };
    const dessiner = (f) => {
      const im = images[Math.round(f)];
      if (im.complete && im.naturalWidth) ctx.drawImage(im, 0, 0, toile.width, toile.height);
    };
    const tourner = () => charger().then(() => {
      if (rotation && rotation.isActive()) return;
      const t = { f: 0 };
      rotation = gsap.to(t, { f: N - 1, duration: 3.6, ease: 'power1.inOut', onUpdate: () => dessiner(t.f) });
    });
    ScrollTrigger.create({ trigger: '.projet--auto', start: 'top 180%', onEnter: charger });
    ScrollTrigger.create({ trigger: '.projet__3d', start: 'top 85%', end: 'bottom 15%', onEnter: tourner, onEnterBack: tourner });

    // 5. Les étapes se raccordent une à une
    const axe = c.conditions.etroit ? 'scaleY' : 'scaleX';
    const noeuds = $$('.noeud');
    const etapes = gsap.timeline({ scrollTrigger: { trigger: '.tuyau', start: 'top 75%', end: 'bottom 55%', scrub: .5 } })
      .fromTo('.tuyau__remplissage', { [axe]: 0 }, { [axe]: 1, ease: 'none', duration: 1 }, 0);
    noeuds.forEach((n, i) => etapes.fromTo(n, { scale: .5, backgroundColor: '#f5f2ea' }, { scale: 1, backgroundColor: '#c6f432', ease: 'back.out(3)', duration: .15 }, i / (noeuds.length - 1) * .85));

    // 6. Bas de page élastique
    gsap.fromTo('.pied__lettrage', { scaleY: .35 }, { scaleY: 1, ease: 'elastic.out(1, .45)', scrollTrigger: { trigger: '.pied', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });

    return () => {
      radios.forEach((r) => r.removeEventListener('change', reconstruire));
      if (suivre) { scene.removeEventListener('pointermove', suivre); scene.removeEventListener('pointerleave', lacher); }
      mini.classList.remove('eclate');
    };
  });
})();
