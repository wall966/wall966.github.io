/* =========================================================
   projects.js : génère les cartes de la timeline
   à partir de data/projects.json, dans la langue choisie
   ========================================================= */

(() => {
  const list = document.getElementById('projects-list');
  let projects = null; // chargé une seule fois

  // Petit utilitaire pour créer un élément avec une classe et un texte
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // Texte traduit, avec repli sur le français
  function pick(field, lang) {
    return (field && (field[lang] || field.fr)) || '';
  }

  function linkButton(href, label, style) {
    const a = el('a', `btn ${style}`, label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  function createCard(project, lang) {
    const t = (key, fallback) => I18n.t(key) || fallback;
    const title = pick(project.title, lang);

    const item = el('li', 'timeline__item' + (project.featured ? ' timeline__item--featured' : ''));
    const card = el('article', 'card');

    // Image + badge « Projet phare »
    const media = el('div', 'card__media');
    const img = document.createElement('img');
    img.src = project.image;
    img.alt = title;
    img.loading = 'lazy';
    img.width = 960;
    img.height = 540;
    media.append(img);
    if (project.featured) media.append(el('span', 'card__badge', t('projects.featured', '⭐ Projet phare')));

    // Texte
    const body = el('div', 'card__body');
    body.append(
      el('p', 'card__context', pick(project.context, lang)),
      el('h3', 'card__title', title),
      el('p', 'card__desc', pick(project.description, lang))
    );

    // Stack
    const stack = el('ul', 'chips card__stack');
    project.stack.forEach((tech) => stack.append(el('li', null, tech)));
    body.append(stack);

    // Liens : le bouton « Voir le site » n'apparaît que si demo existe
    const links = el('div', 'card__links');
    if (project.demo) links.append(linkButton(project.demo, t('projects.demo', 'Voir le site'), 'btn--primary'));
    if (project.github) links.append(linkButton(project.github, t('projects.code', 'Voir le code'), 'btn--ghost'));
    body.append(links);

    card.append(media, body);
    item.append(card);
    return item;
  }

  function showMessage(text) {
    list.replaceChildren(el('li', 'projects__message', text));
  }

  async function render(lang) {
    try {
      if (!projects) {
        showMessage(I18n.t('projects.loading') || 'Chargement des projets…');
        // no-cache : le navigateur vérifie toujours si la liste a changé (sinon un nouveau projet peut rester invisible ~10 min)
        const response = await fetch('data/projects.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error(`data/projects.json : ${response.status}`);
        projects = await response.json();
      }
      list.replaceChildren(...projects.map((p) => createCard(p, lang)));
    } catch (error) {
      console.error('Projets impossibles à charger :', error);
      showMessage(I18n.t('projects.error') || 'Impossible de charger les projets pour le moment.');
    }
  }

  // i18n.js envoie « langchange » au chargement puis à chaque changement de langue
  document.addEventListener('langchange', (event) => render(event.detail.lang));

  // Année du pied de page
  document.getElementById('year').textContent = new Date().getFullYear();
})();
