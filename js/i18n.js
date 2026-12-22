/* =========================================================
   i18n.js : changement de langue FR / EN / PT
   - Les textes sont dans lang/fr.json, lang/en.json, lang/pt.json
   - Un élément avec data-i18n="hero.title" reçoit le texte de cette clé
   - data-i18n-attr="alt:hero.photoAlt" traduit un attribut (alt, content, aria-label…)
   - Le choix est mémorisé dans localStorage
   ========================================================= */

const I18n = (() => {
  const SUPPORTED = ['fr', 'en', 'pt'];
  const DEFAULT_LANG = 'fr';
  const STORAGE_KEY = 'portfolio-lang';
  const HTML_LANG = { fr: 'fr', en: 'en', pt: 'pt-BR' };

  const cache = {};       // dictionnaires déjà chargés
  let current = DEFAULT_LANG;
  let dict = {};

  // 1. Choisir la langue de départ : choix mémorisé, sinon langue du navigateur, sinon FR
  function detectLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (e) { /* localStorage indisponible (navigation privée…) */ }

    const browser = (navigator.language || '').slice(0, 2).toLowerCase();
    return SUPPORTED.includes(browser) ? browser : DEFAULT_LANG;
  }

  // Lire une clé du type "hero.title" dans le dictionnaire
  function t(key) {
    const value = key.split('.').reduce((obj, part) => (obj ? obj[part] : undefined), dict);
    return typeof value === 'string' ? value : null;
  }

  // 2. Charger le fichier JSON de la langue (une seule fois)
  async function loadDict(lang) {
    if (!cache[lang]) {
      const response = await fetch(`lang/${lang}.json`, { cache: 'no-cache' }); // toujours la dernière version des textes
      if (!response.ok) throw new Error(`lang/${lang}.json : ${response.status}`);
      cache[lang] = await response.json();
    }
    return cache[lang];
  }

  // 3. Remplacer les textes de la page
  function applyTranslations() {
    document.documentElement.lang = HTML_LANG[current];

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const text = t(el.dataset.i18n);
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        const text = t(key);
        if (attr && text !== null) el.setAttribute(attr, text);
      });
    });

    document.querySelectorAll('.lang-switch [data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === current));
    });
  }

  // 4. Changer de langue, mémoriser le choix et prévenir les autres scripts
  async function setLang(lang) {
    if (!SUPPORTED.includes(lang)) lang = DEFAULT_LANG;
    try {
      dict = await loadDict(lang);
      current = lang;
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* rien */ }
      applyTranslations();
    } catch (error) {
      // Si le JSON ne charge pas (ex. fichier ouvert en file://), le texte français du HTML reste affiché
      console.error('Traduction impossible :', error);
    }
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: current } }));
  }

  // 5. Clic sur FR / EN / PT
  document.querySelectorAll('.lang-switch [data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  setLang(detectLang());

  return {
    t,
    get lang() { return current; },
  };
})();
