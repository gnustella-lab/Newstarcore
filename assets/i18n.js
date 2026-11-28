/*
  i18n.js: pt-BR (the markup's own text), English and Hebrew (right to left).
  Classic script, no fetch: it works from a server and from file:// alike.

  - language: the visitor's saved choice (localStorage "lang"), else the first of navigator.languages the
    page speaks (pt, en, he or iw), else English. Without JS the page stays in Portuguese.
  - markup: data-i18n="key" sets the element's own first text node (children such as an <svg> or a nested
    <span data-i18n> are kept); data-i18n-attr="attr:key;attr2:key2" sets attributes (aria-label, content...).
  - API: I18N.t(key, ...vars), I18N.lang, I18N.set(lang); the "langchange" event fires on document
    after every apply, so system.js can relabel its own dynamic strings.
*/
(function () {
  var LANGS = ['pt-BR', 'en', 'he'];
  var D = {
    'pt-BR': {
      title: 'Stella: desenvolvedora de ferramentas de privacidade',
      desc: 'Stella constrói ferramentas de código aberto para privacidade e segurança.',
      ogdesc: 'Ferramentas de código aberto para privacidade e segurança.',
      ogalt: 'Primeira tela do site de Stella: o nome, a frase de apresentação e um terminal com o perfil.',
      og_locale: 'pt_BR',
      skip: 'Ir para o conteúdo',
      nav_projects: 'Projetos', nav_stack: 'Stack', nav_privacy: 'Privacidade',
      nav_nav: 'Navegação', nav_profiles: 'Perfis', nav_on_github: 'No GitHub',
      m_projects_d: 'Ferramentas de código aberto', m_stack_d: 'Linguagens e ferramentas',
      m_privacy_d: 'Privacidade e fingerprinting',
      m_github_d: '52 repositórios públicos', m_x_d: 'Notas sobre tecnologia e privacidade',
      priv_default: 'Privacidade por padrão',
      view_github: 'Ver o GitHub',
      menu_open: 'Abrir menu', menu_close: 'Fechar menu', close: 'Fechar',
      show_links: 'Mostrar links de {0}',
      to_dark: 'Ativar modo escuro', to_light: 'Ativar modo claro',
      h1: 'Stella, desenvolvedora de privacidade',
      lead: 'Código aberto, privacidade por padrão.',
      open_x: 'Abrir o X', open_github: 'Abrir o GitHub',
      repos: 'Repositórios', stars: 'Estrelas', system: 'Sistema',
      facts_inline: '52 repositórios · 40 estrelas · Linux Mint',
      term_label: 'Sessão de terminal com dados do perfil',
      cmd_ls: 'ls projetos', cmd_cat: 'cat conquistas',
      projects_h: 'Projetos em código aberto',
      projects_p: 'Quatro projetos que mostram onde trabalho: navegador, privacidade, VPN e launcher.',
      stools_p: 'Ferramentas de navegador para segurança, codificação e dados, executadas no cliente.',
      neo_p: 'Launcher de Minecraft para mods, instâncias e diagnóstico (fork do Prism Launcher).',
      ghost_p: 'Extensão do Firefox contra fingerprinting: canvas, WebGL, áudio, plugins e concorrência de hardware.',
      obscura_p: 'Cliente VPN Obscura com interface HTML, CSS e JavaScript e pacotes prontos para Linux.',
      k_execucao: 'execução', k_foco: 'foco', k_tipo: 'tipo', k_alvo: 'alvo', k_acao: 'ação',
      k_interface: 'interface', k_entrega: 'entrega', k_codigo: 'código',
      v_cliente: 'no cliente', v_foco: 'senhas, hashes, AES, JWT, QR', v_fork: 'fork do Prism Launcher',
      v_mods: 'mods e instâncias', v_ghost_act: 'randomiza canvas, WebGL e áudio', v_pacotes: 'pacotes Linux',
      v_aberto: 'aberto',
      open_on_gh: 'Abrir no GitHub',
      stack_h: 'Linguagens e ferramentas',
      stack_p: 'O stack publicado no perfil do GitHub, usado nos projetos desta página.',
      g_lang: 'Linguagens', g_web: 'Web e ferramentas', g_env: 'Ambiente',
      close_h: 'Projetos e conversas',
      close_p: 'O código fica no GitHub. Para conversar, o X.',
      talk_x: 'Falar no X',
      lede: 'Ferramentas de privacidade e código aberto.',
      achievements: 'Conquistas',
      aria_github: 'Abrir o GitHub de Stella', aria_x: 'Abrir o X de Stella',
      legal: 'Nomes de produtos e logotipos são marcas de seus respectivos donos',
      language: 'Idioma'
    },
    en: {
      title: 'Stella: privacy tools developer',
      desc: 'Stella builds open-source tools for privacy and security.',
      ogdesc: 'Open-source tools for privacy and security.',
      ogalt: "First screen of Stella's site: her name, the intro line and a terminal with her profile.",
      og_locale: 'en_US',
      skip: 'Skip to content',
      nav_projects: 'Projects', nav_stack: 'Stack', nav_privacy: 'Privacy',
      nav_nav: 'Navigation', nav_profiles: 'Profiles', nav_on_github: 'On GitHub',
      m_projects_d: 'Open-source tools', m_stack_d: 'Languages and tools',
      m_privacy_d: 'Privacy and fingerprinting',
      m_github_d: '52 public repositories', m_x_d: 'Notes on tech and privacy',
      priv_default: 'Privacy by default',
      view_github: 'See GitHub',
      menu_open: 'Open menu', menu_close: 'Close menu', close: 'Close',
      show_links: 'Show {0} links',
      to_dark: 'Switch to dark mode', to_light: 'Switch to light mode',
      h1: 'Stella, privacy developer',
      lead: 'Open source, privacy by default.',
      open_x: 'Open X', open_github: 'Open GitHub',
      repos: 'Repositories', stars: 'Stars', system: 'System',
      facts_inline: '52 repositories · 40 stars · Linux Mint',
      term_label: 'Terminal session with profile data',
      cmd_ls: 'ls projects', cmd_cat: 'cat achievements',
      projects_h: 'Open-source projects',
      projects_p: 'Four projects that show what I work on: browser, privacy, VPN and launcher.',
      stools_p: 'Browser tools for security, encoding and data, running on the client.',
      neo_p: 'Minecraft launcher for mods, instances and diagnostics (a Prism Launcher fork).',
      ghost_p: 'Firefox extension against fingerprinting: canvas, WebGL, audio, plugins and hardware concurrency.',
      obscura_p: 'Obscura VPN client with an HTML, CSS and JavaScript interface and ready-made Linux packages.',
      k_execucao: 'execution', k_foco: 'focus', k_tipo: 'type', k_alvo: 'target', k_acao: 'action',
      k_interface: 'interface', k_entrega: 'delivery', k_codigo: 'code',
      v_cliente: 'on the client', v_foco: 'passwords, hashes, AES, JWT, QR', v_fork: 'Prism Launcher fork',
      v_mods: 'mods and instances', v_ghost_act: 'randomizes canvas, WebGL and audio', v_pacotes: 'Linux packages',
      v_aberto: 'open',
      open_on_gh: 'Open on GitHub',
      stack_h: 'Languages and tools',
      stack_p: 'The stack published on the GitHub profile, used in the projects on this page.',
      g_lang: 'Languages', g_web: 'Web and tools', g_env: 'Environment',
      close_h: 'Projects and conversations',
      close_p: 'The code lives on GitHub. To chat, find me on X.',
      talk_x: 'Talk on X',
      lede: 'Privacy tools and open source.',
      achievements: 'Achievements',
      aria_github: "Open Stella's GitHub", aria_x: "Open Stella's X",
      legal: 'Product names and logos are trademarks of their respective owners',
      language: 'Language'
    },
    he: {
      title: 'סטלה: מפתחת כלי פרטיות',
      desc: 'סטלה בונה כלי קוד פתוח לפרטיות ואבטחה.',
      ogdesc: 'כלי קוד פתוח לפרטיות ואבטחה.',
      ogalt: 'המסך הראשון באתר של סטלה: השם, משפט ההצגה וטרמינל עם הפרופיל.',
      og_locale: 'he_IL',
      skip: 'דלגו לתוכן',
      nav_projects: 'פרויקטים', nav_stack: 'Stack', nav_privacy: 'פרטיות',
      nav_nav: 'ניווט', nav_profiles: 'פרופילים', nav_on_github: 'ב-GitHub',
      m_projects_d: 'כלי קוד פתוח', m_stack_d: 'שפות וכלים',
      m_privacy_d: 'פרטיות ו-fingerprinting',
      m_github_d: '52 מאגרים ציבוריים', m_x_d: 'הערות על טכנולוגיה ופרטיות',
      priv_default: 'פרטיות כברירת מחדל',
      view_github: 'לצפייה ב-GitHub',
      menu_open: 'פתיחת התפריט', menu_close: 'סגירת התפריט', close: 'סגירה',
      show_links: 'הצגת הקישורים: {0}',
      to_dark: 'מעבר למצב כהה', to_light: 'מעבר למצב בהיר',
      h1: 'סטלה, מפתחת פרטיות',
      lead: 'קוד פתוח, פרטיות כברירת מחדל.',
      open_x: 'פתיחת X', open_github: 'פתיחת GitHub',
      repos: 'מאגרים', stars: 'כוכבים', system: 'מערכת',
      facts_inline: '52 מאגרים · 40 כוכבים · Linux Mint',
      term_label: 'הפעלת טרמינל עם נתוני הפרופיל',
      cmd_ls: 'ls projects', cmd_cat: 'cat achievements',
      projects_h: 'פרויקטי קוד פתוח',
      projects_p: 'ארבעה פרויקטים שמראים על מה אני עובדת: דפדפן, פרטיות, VPN ולאנצ׳ר.',
      stools_p: 'כלי דפדפן לאבטחה, קידוד ונתונים, שרצים בצד הלקוח.',
      neo_p: 'לאנצ׳ר למיינקראפט למודים, מופעים ואבחון (פורק של Prism Launcher).',
      ghost_p: 'תוסף ל-Firefox נגד fingerprinting: canvas, WebGL, שמע, תוספים ומקביליות חומרה.',
      obscura_p: 'לקוח VPN של Obscura עם ממשק HTML, CSS ו-JavaScript וחבילות מוכנות ללינוקס.',
      k_execucao: 'הרצה', k_foco: 'מיקוד', k_tipo: 'סוג', k_alvo: 'יעד', k_acao: 'פעולה',
      k_interface: 'ממשק', k_entrega: 'הפצה', k_codigo: 'קוד',
      v_cliente: 'בצד הלקוח', v_foco: 'סיסמאות, גיבובים, AES, JWT, QR', v_fork: 'פורק של Prism Launcher',
      v_mods: 'מודים ומופעים', v_ghost_act: 'רנדומיזציה של canvas, WebGL ושמע', v_pacotes: 'חבילות Linux',
      v_aberto: 'פתוח',
      open_on_gh: 'פתיחה ב-GitHub',
      stack_h: 'שפות וכלים',
      stack_p: 'הסטאק שמפורסם בפרופיל ה-GitHub, בשימוש בפרויקטים שבעמוד זה.',
      g_lang: 'שפות', g_web: 'ווב וכלים', g_env: 'סביבה',
      close_h: 'פרויקטים ושיחות',
      close_p: 'הקוד נמצא ב-GitHub. לשיחה, ב-X.',
      talk_x: 'לדבר ב-X',
      lede: 'כלי פרטיות וקוד פתוח.',
      achievements: 'הישגים',
      aria_github: 'פתיחת ה-GitHub של סטלה', aria_x: 'פתיחת ה-X של סטלה',
      legal: 'שמות מוצרים ולוגואים הם סימנים מסחריים של בעליהם',
      language: 'שפה'
    }
  };

  var root = document.documentElement;
  var current = 'pt-BR';

  function norm(code) {
    code = String(code || '').toLowerCase();
    if (code.indexOf('pt') === 0) return 'pt-BR';
    if (code.indexOf('en') === 0) return 'en';
    if (code.indexOf('he') === 0 || code.indexOf('iw') === 0) return 'he';
    return null;
  }
  function detect() {
    try { var s = localStorage.getItem('lang'); if (LANGS.indexOf(s) > -1) return s; } catch (e) {}
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) { var n = norm(list[i]); if (n) return n; }
    return 'en';
  }
  function t(key) {
    var s = (D[current] && D[current][key]);
    if (s == null) s = D['pt-BR'][key];
    if (s == null) return key;
    for (var i = 1; i < arguments.length; i++) s = s.replace('{' + (i - 1) + '}', arguments[i]);
    return s;
  }
  function setText(el, val) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) {
        n.nodeValue = (/^\s/.test(n.nodeValue) ? ' ' : '') + val + (/\s$/.test(n.nodeValue) ? ' ' : '');
        return;
      }
    }
    if (!el.children.length) el.textContent = val;
  }
  function flags() {
    root.lang = current === 'pt-BR' ? 'pt-BR' : current;
    root.dir = current === 'he' ? 'rtl' : 'ltr';
  }
  function apply() {
    flags();
    var i, els = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < els.length; i++) setText(els[i], t(els[i].getAttribute('data-i18n')));
    els = document.querySelectorAll('[data-i18n-attr]');
    for (i = 0; i < els.length; i++) {
      els[i].getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'); if (p.length === 2) els[i].setAttribute(p[0].trim(), t(p[1].trim()));
      });
    }
    var btns = document.querySelectorAll('[data-lang]');
    for (i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-lang') === current));
    document.dispatchEvent(new Event('langchange'));
  }
  function set(lang, remember) {
    if (LANGS.indexOf(lang) < 0) return;
    current = lang;
    if (remember) { try { localStorage.setItem('lang', lang); } catch (e) {} }
    apply();
  }

  current = detect();
  flags(); // lang and dir before the first paint
  window.I18N = { t: t, set: function (l) { set(l, true); }, get lang() { return current; }, langs: LANGS };

  function ready() {
    apply();
    var btns = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function (e) { set(e.currentTarget.getAttribute('data-lang'), true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();
