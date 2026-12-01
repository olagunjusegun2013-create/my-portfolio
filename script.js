(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Skill decks: fanned cards, arrows, flip on select, pointer tilt, full detail explanations
  var deckControllers = [];
  document.querySelectorAll('[data-deck]').forEach(function (deck) {
    var slots = [].slice.call(deck.querySelectorAll('.slot')), n = slots.length, active = 0;
    var live = deck.querySelector('.live');
    var detailBox = deck.nextElementSibling && deck.nextElementSibling.classList.contains('deck-detail') ? deck.nextElementSibling : null;
    var modeBtn = deck.previousElementSibling && deck.previousElementSibling.querySelector('.deck-mode');
    var detailOpen = false;

    function renderDetail() {
      if (!detailBox) return;
      if (!detailOpen || deck.classList.contains('is-expanded')) {
        detailBox.hidden = true;
        return;
      }
      var s = slots[active];
      var title = s.querySelector('h4').textContent;
      var metaDivs = s.querySelectorAll('.face.front .meta > div');
      var fullNode = s.querySelector('.detail-full');
      var iconHref = s.querySelector('.face.front .top use').getAttribute('href');

      detailBox.textContent = '';

      var head = document.createElement('div');
      head.className = 'dd-head';

      var metaWrap = document.createElement('div');
      metaWrap.className = 'dd-meta';

      var badge = document.createElement('span');
      badge.className = 'dd-badge';
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'ic');
      var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', iconHref);
      svg.appendChild(use);
      badge.appendChild(svg);
      var focusDt = metaDivs[0] ? metaDivs[0].querySelector('dt').textContent : 'Focus';
      var focusDd = metaDivs[0] ? metaDivs[0].querySelector('dd').textContent : '';
      badge.appendChild(document.createTextNode(focusDt + ': ' + focusDd));
      metaWrap.appendChild(badge);

      if (metaDivs[1]) {
        var lvlBadge = document.createElement('span');
        lvlBadge.className = 'dd-badge';
        lvlBadge.textContent = metaDivs[1].querySelector('dt').textContent + ': ' + metaDivs[1].querySelector('dd').textContent;
        metaWrap.appendChild(lvlBadge);
      }

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'dd-close';
      closeBtn.setAttribute('aria-label', 'Close card details');
      var closeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      closeSvg.setAttribute('class', 'ic');
      var closeUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      closeUse.setAttribute('href', '#i-x');
      closeSvg.appendChild(closeUse);
      closeBtn.appendChild(closeSvg);
      closeBtn.addEventListener('click', function () {
        detailOpen = false;
        slots[active].classList.remove('flipped');
        render();
      });

      head.appendChild(metaWrap);
      head.appendChild(closeBtn);
      detailBox.appendChild(head);

      var h4 = document.createElement('h4');
      h4.textContent = title;
      detailBox.appendChild(h4);

      if (fullNode) {
        [].slice.call(fullNode.children).forEach(function (child) {
          detailBox.appendChild(child.cloneNode(true));
        });
      }

      var foot = document.createElement('div');
      foot.className = 'dd-foot';
      var counter = document.createElement('span');
      counter.className = 'dd-meta';
      counter.textContent = 'Card ' + (active + 1) + ' of ' + n;

      var nav = document.createElement('div');
      nav.className = 'dd-nav';
      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'dd-btn';
      prevBtn.textContent = 'Previous';
      prevBtn.addEventListener('click', function () { go(active - 1, true); });

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'dd-btn';
      nextBtn.textContent = 'Next';
      nextBtn.addEventListener('click', function () { go(active + 1, true); });

      nav.appendChild(prevBtn);
      nav.appendChild(nextBtn);
      foot.appendChild(counter);
      foot.appendChild(nav);
      detailBox.appendChild(foot);

      detailBox.hidden = false;
      window.dispatchEvent(new Event('resize'));
    }

    function render() {
      slots.forEach(function (s, i) {
        var d = ((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
        s.style.setProperty('--d', d); s.style.setProperty('--abs', Math.abs(d));
        var on = i === active, btn = s.querySelector('.hit');
        s.classList.toggle('active', on);
        btn.tabIndex = on ? 0 : -1;
        btn.setAttribute('aria-pressed', s.classList.contains('flipped'));
        if (!on) { var w = s.querySelector('.wrap3d'); w.style.setProperty('--rx', '0deg'); w.style.setProperty('--ry', '0deg'); }
      });
      var t = slots[active].querySelector('h4').textContent;
      live.textContent = t + ', ' + (active + 1) + ' of ' + n + (slots[active].classList.contains('flipped') ? ', details shown' : '');
      renderDetail();
    }

    function go(i, flip) {
      active = (i + n) % n;
      var shouldFlip = typeof flip === 'boolean' ? flip : detailOpen;
      if (shouldFlip) detailOpen = true;
      slots.forEach(function (s, k) { s.classList.toggle('flipped', k === active && shouldFlip); });
      render();
    }

    slots.forEach(function (s, i) {
      s.querySelector('.hit').addEventListener('click', function () {
        if (i === active) {
          s.classList.toggle('flipped');
          detailOpen = true;
          render();
        } else {
          go(i, true);
        }
      });
    });

    if (modeBtn) {
      modeBtn.addEventListener('click', function () {
        var expanded = deck.classList.toggle('is-expanded');
        modeBtn.setAttribute('aria-expanded', expanded);
        modeBtn.textContent = expanded ? 'Card deck view' : 'Show all details';
        renderDetail();
        window.dispatchEvent(new Event('resize'));
      });
    }

    deck.querySelector('.prev').addEventListener('click', function () { go(active - 1); });
    deck.querySelector('.next').addEventListener('click', function () { go(active + 1); });
    deck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(active - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { go(active + 1); e.preventDefault(); }
    });
    if (!still) {
      deck.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch' || deck.classList.contains('is-expanded')) return;
        var s = slots[active], r = s.getBoundingClientRect(), w = s.querySelector('.wrap3d');
        var x = clamp((e.clientX - r.left) / r.width - .5, -1, 1), y = clamp((e.clientY - r.top) / r.height - .5, -1, 1);
        w.classList.add('live-tilt');
        w.style.setProperty('--ry', (x * 14).toFixed(1) + 'deg');
        w.style.setProperty('--rx', (-y * 10).toFixed(1) + 'deg');
      });
      deck.addEventListener('pointerleave', function () {
        slots.forEach(function (s) { var w = s.querySelector('.wrap3d'); w.classList.remove('live-tilt'); w.style.setProperty('--rx', '0deg'); w.style.setProperty('--ry', '0deg'); });
      });
    }
    render();
    deckControllers.push({
      deck: deck,
      slots: slots,
      selectCard: function (idx) {
        if (deck.classList.contains('is-expanded') && modeBtn) {
          deck.classList.remove('is-expanded');
          modeBtn.setAttribute('aria-expanded', 'false');
          modeBtn.textContent = 'Show all details';
        }
        go(idx, true);
      }
    });
  });

  // Hero: subtle pointer tracking
  var hero = document.querySelector('.hero-layer');
  if (hero && !still) {
    var tx = 0, ty = 0, cx = 0, cy = 0, tr = 0;
    var tick = function () {
      cx += (tx - cx) * .1; cy += (ty - cy) * .1;
      hero.style.setProperty('--mx', cx.toFixed(3)); hero.style.setProperty('--my', cy.toFixed(3));
      tr = (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(tick) : 0;
    };
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1; ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!tr) tr = requestAnimationFrame(tick);
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!tr) tr = requestAnimationFrame(tick); });
  }

  // Footer reveal: wordmark rises as the page lifts away (transform only)
  var mark = document.querySelector('.mark'), mainEl = document.querySelector('main'), foot = document.querySelector('.foot'), raf = 0;
  function reveal() {
    raf = 0;
    var p = clamp(1 - (mainEl.getBoundingClientRect().bottom - window.innerHeight) / foot.offsetHeight, 0, 1);
    mark.style.setProperty('--rise', ((1 - p) * 12).toFixed(1) + '%');
  }
  if (!still) {
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(reveal); }, { passive: true });
    window.addEventListener('resize', reveal); reveal();
  }

  // Slim top scroll progress bar
  var scrollBar = document.getElementById('scroll-progress-bar'), spraf = 0;
  function updateScrollProgress() {
    spraf = 0;
    if (!scrollBar) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp((window.scrollY || doc.scrollTop || 0) / max, 0, 1) : 0;
    scrollBar.style.setProperty('--scroll-p', p.toFixed(4));
  }
  if (scrollBar) {
    window.addEventListener('scroll', function () { if (!spraf) spraf = requestAnimationFrame(updateScrollProgress); }, { passive: true });
    window.addEventListener('resize', updateScrollProgress);
    updateScrollProgress();
  }

  // Theme: follows the system, toggle overrides and is remembered
  var tb = document.querySelector('.theme');
  function resolved() { return root.dataset.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  function paint() {
    var d = resolved() === 'dark';
    tb.setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode');
    tb.querySelector('use').setAttribute('href', d ? '#i-sun' : '#i-moon');
  }
  tb.addEventListener('click', function () {
    var next = resolved() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    paint();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
  paint();

  // Sections rise over the previous one: lift content in, dim what is being covered
  var sheets = [].slice.call(document.querySelectorAll('.sheet')), shraf = 0;
  function lift() {
    shraf = 0;
    var vh = window.innerHeight;
    sheets.forEach(function (s) {
      if (s.hidden) return;
      var top = s.getBoundingClientRect().top;
      s.style.setProperty('--rp', clamp((vh - top) / (vh * .6), 0, 1).toFixed(3));
      var prev = s.previousElementSibling;
      while (prev && prev.hidden) prev = prev.previousElementSibling;
      if (prev) prev.style.setProperty('--dim', (1 - .35 * clamp((vh - top) / vh, 0, 1)).toFixed(3));
    });
  }
  if (!still) {
    window.addEventListener('scroll', function () { if (!shraf) shraf = requestAnimationFrame(lift); }, { passive: true });
    window.addEventListener('resize', lift); lift();
  }

  // Contact panel: soft light follows the pointer
  var art = document.querySelector('.c-art');
  if (art && !still) {
    art.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = art.getBoundingClientRect();
      art.style.setProperty('--ax', (e.clientX - r.left).toFixed(0) + 'px');
      art.style.setProperty('--ay', (e.clientY - r.top).toFixed(0) + 'px');
      art.classList.add('glow');
    });
    art.addEventListener('pointerleave', function () { art.classList.remove('glow'); });
  }


  // Mobile menu
  var tg = document.querySelector('.nav-toggle'), nav = document.getElementById('nav');
  function setNav(o) {
    nav.classList.toggle('open', o);
    tg.setAttribute('aria-expanded', o);
    tg.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    tg.querySelector('use').setAttribute('href', o ? '#i-x' : '#i-menu');
  }
  tg.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setNav(false); });

  // Hero animated background reel (Technology, Education, Personal development, Business, Faith)
  var heroSlides = [].slice.call(document.querySelectorAll('.hw-slide'));
  var heroTopicIdx = 0;
  var heroTimer = 0;

  if (heroSlides.length) {
    var setHeroSlide = function (idx) {
      var count = heroSlides.length;
      idx = ((idx % count) + count) % count;
      heroTopicIdx = idx;
      heroSlides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === idx);
      });
    };

    var scheduleHeroCycle = function () {
      if (heroTimer) clearInterval(heroTimer);
      heroTimer = 0;
      if (still || document.hidden) return;
      heroTimer = setInterval(function () {
        setHeroSlide(heroTopicIdx + 1);
      }, 4600);
    };

    document.addEventListener('visibilitychange', scheduleHeroCycle);
    setHeroSlide(0);
    scheduleHeroCycle();
  }

  // Topic categories dialog (contact topic buttons)
  var dialog = document.getElementById('topic-dialog');
  var tdTitle = document.getElementById('td-title');
  var tdDesc = document.getElementById('td-desc');
  var tdFocus = document.getElementById('td-focus');
  var tdIcon = document.getElementById('td-icon');
  var tdTags = document.getElementById('td-tags');
  var tdClose = document.getElementById('td-close');
  var tdJump = document.getElementById('td-jump');
  var activeTopicIdx = 0;

  if (dialog && deckControllers.length) {
    document.querySelectorAll('[data-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-topic'), 10) || 0;
        var slot = deckControllers[0].slots[idx];
        if (!slot) return;
        activeTopicIdx = idx;
        tdTitle.textContent = slot.querySelector('h4').textContent;
        var focusDd = slot.querySelector('.face.front .meta dd');
        tdFocus.textContent = focusDd ? focusDd.textContent : 'Topic';
        var iconHref = slot.querySelector('.face.front .top use').getAttribute('href');
        tdIcon.querySelector('use').setAttribute('href', iconHref);
        var descEl = slot.querySelector('.detail-full .dd-text');
        tdDesc.textContent = descEl ? descEl.textContent : '';
        tdTags.textContent = '';
        slot.querySelectorAll('.detail-full .dd-tags li').forEach(function (li) {
          var item = document.createElement('li');
          item.textContent = li.textContent;
          tdTags.appendChild(item);
        });
        dialog.showModal();
      });
    });
    tdClose.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    tdJump.addEventListener('click', function () {
      dialog.close();
      deckControllers[0].selectCard(activeTopicIdx);
      var skillsEl = document.getElementById('skills');
      if (skillsEl) skillsEl.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    });
  }

  // Demo form
  var form = document.getElementById('form'), note = document.getElementById('note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    note.textContent = form.checkValidity()
      ? 'Thanks. This demo form has no backend yet, so nothing was sent.'
      : 'Please fill in your name, a valid email and a message.';
  });

  // Finished projects space (only shown when clicking Projects)
  var projGrid = document.getElementById('proj-grid');
  if (projGrid) {
    var homeSection = document.getElementById('home');
    var skillsSection = document.getElementById('skills');
    var contactSection = document.getElementById('contact');
    var projectsSection = document.getElementById('projects');
    var projBackBtn = document.getElementById('proj-back-btn');
    var projNavLinks = [].slice.call(document.querySelectorAll('a[href="#projects"]'));
    var portfolioNavLinks = [].slice.call(document.querySelectorAll('a[href="#home"], a[href="#skills"], a[href="#contact"]'));

    function syncLayoutAfterViewChange() {
      if (!still) {
        lift();
        reveal();
      }
      updateScrollProgress();
      window.dispatchEvent(new Event('resize'));
    }

    function showProjectsView(pushHash) {
      if (homeSection) homeSection.hidden = true;
      if (skillsSection) skillsSection.hidden = true;
      if (contactSection) contactSection.hidden = true;
      if (projectsSection) projectsSection.hidden = false;
      projNavLinks.forEach(function (a) {
        a.classList.add('is-current');
        a.setAttribute('aria-current', 'page');
      });
      if (pushHash && window.location.hash !== '#projects') {
        try { history.pushState(null, '', '#projects'); } catch (e) { window.location.hash = 'projects'; }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      syncLayoutAfterViewChange();
    }

    function showLandingView(targetHash, pushHash) {
      var wasProjects = projectsSection && !projectsSection.hidden;
      if (homeSection) homeSection.hidden = false;
      if (skillsSection) skillsSection.hidden = false;
      if (contactSection) contactSection.hidden = false;
      if (projectsSection) projectsSection.hidden = true;
      projNavLinks.forEach(function (a) {
        a.classList.remove('is-current');
        a.removeAttribute('aria-current');
      });
      if (pushHash) {
        var nextHash = targetHash || '#home';
        try { history.pushState(null, '', nextHash); } catch (e) { window.location.hash = nextHash; }
      }
      syncLayoutAfterViewChange();
      if (targetHash) {
        var targetEl = document.querySelector(targetHash);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: (still || wasProjects) ? 'auto' : 'smooth' });
        }
      }
    }

    projNavLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        setNav(false);
        showProjectsView(true);
      });
    });

    portfolioNavLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (projectsSection && !projectsSection.hidden) {
          e.preventDefault();
          setNav(false);
          showLandingView(link.getAttribute('href'), true);
        }
      });
    });

    if (projBackBtn) {
      projBackBtn.addEventListener('click', function () {
        showLandingView('#home', true);
      });
    }

    window.addEventListener('hashchange', function () {
      if (window.location.hash === '#projects') {
        showProjectsView(false);
      } else if (projectsSection && !projectsSection.hidden) {
        showLandingView(window.location.hash || '#home', false);
      }
    });

    if (window.location.hash === '#projects' || window.location.pathname === '/projects') {
      showProjectsView(false);
    }

    var PROJ_KEY = 'portfolio_projects_v1';
    var projCount = document.getElementById('proj-count');
    var projEmpty = document.getElementById('proj-empty');
    var projEmptyTitle = document.getElementById('proj-empty-title');
    var projEmptyDesc = document.getElementById('proj-empty-desc');
    var projEmptyReset = document.getElementById('proj-empty-reset');
    var projEmptyAdd = document.getElementById('proj-empty-add');
    var projAddBtn = document.getElementById('proj-add-btn');
    var projExportBtn = document.getElementById('proj-export-btn');
    var projSearch = document.getElementById('proj-search');
    var projSort = document.getElementById('proj-sort');
    var filterBtns = [].slice.call(document.querySelectorAll('#proj-filters .proj-filter'));

    var pfDialog = document.getElementById('proj-form-dialog');
    var pfForm = document.getElementById('proj-form');
    var pfHeading = document.getElementById('pf-heading');
    var pfModeLabel = document.getElementById('pf-mode-label');
    var pfClose = document.getElementById('pf-close');
    var pfCancel = document.getElementById('pf-cancel');
    var pfSave = document.getElementById('pf-save');
    var pfTitle = document.getElementById('pf-title');
    var pfCategory = document.getElementById('pf-category');
    var pfDate = document.getElementById('pf-date');
    var pfSummary = document.getElementById('pf-summary');
    var pfTools = document.getElementById('pf-tools');
    var pfNotes = document.getElementById('pf-notes');
    var pfLive = document.getElementById('pf-live');
    var pfRepo = document.getElementById('pf-repo');
    var pfCover = document.getElementById('pf-cover');
    var pfFile = document.getElementById('pf-file');
    var pfClearCover = document.getElementById('pf-clear-cover');
    var pfCoverPreview = document.getElementById('pf-cover-preview');
    var pfCoverImg = document.getElementById('pf-cover-img');
    var pfError = document.getElementById('pf-error');
    var swatchBtns = [].slice.call(document.querySelectorAll('#pf-accents .pf-swatch'));

    var pvDialog = document.getElementById('proj-view-dialog');
    var pvClose = document.getElementById('pv-close');
    var pvMeta = document.getElementById('pv-meta');
    var pvCover = document.getElementById('pv-cover');
    var pvImg = document.getElementById('pv-img');
    var pvTitle = document.getElementById('pv-title');
    var pvSummary = document.getElementById('pv-summary');
    var pvNotesWrap = document.getElementById('pv-notes-wrap');
    var pvNotes = document.getElementById('pv-notes');
    var pvTools = document.getElementById('pv-tools');
    var pvLinks = document.getElementById('pv-links');
    var pvManage = document.getElementById('pv-manage');
    var pvConfirm = document.getElementById('pv-confirm');
    var pvEdit = document.getElementById('pv-edit');
    var pvDel = document.getElementById('pv-del');
    var pvDelYes = document.getElementById('pv-del-yes');
    var pvDelNo = document.getElementById('pv-del-no');

    var projects = [];
    var activeFilter = 'All';
    var searchTerm = '';
    var sortMode = 'newest';
    var editingId = null;
    var viewingId = null;
    var selectedAccent = 'c1';
    var uploadedCoverData = '';

    function svgIcon(id) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'ic');
      var u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      u.setAttribute('href', id);
      s.appendChild(u);
      return s;
    }

    function categoryIcon(cat) {
      if (cat === 'Education') return '#i-cap';
      if (cat === 'Business') return '#i-brief';
      if (cat === 'Web Development' || cat === 'Technology') return '#i-code';
      return '#i-folder';
    }

    function formatMonth(val) {
      if (!val) return 'Completed';
      var parts = String(val).split('-');
      if (parts.length === 2) {
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var m = parseInt(parts[1], 10) - 1;
        if (months[m]) return months[m] + ' ' + parts[0];
      }
      return val;
    }

    function safeHref(url) {
      if (!url || typeof url !== 'string') return '';
      var trimmed = url.trim();
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      return '';
    }

    function safeCoverSrc(url) {
      if (!url || typeof url !== 'string') return '';
      var trimmed = url.trim();
      if (/^\/src\/assets\/images\/[A-Za-z0-9_./-]+\.(png|jpe?g|webp|gif)$/i.test(trimmed) && trimmed.indexOf('..') === -1) {
        return trimmed;
      }
      if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
        return trimmed;
      }
      return safeHref(trimmed);
    }

    function saveLocalCache() {
      try { localStorage.setItem(PROJ_KEY, JSON.stringify(projects)); } catch (e) {}
    }

    function loadLocalCache() {
      try {
        var raw = localStorage.getItem(PROJ_KEY);
        var parsed = raw ? JSON.parse(raw) : null;
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function setAccent(acc) {
      selectedAccent = acc || 'c1';
      swatchBtns.forEach(function (btn) {
        var on = btn.getAttribute('data-accent') === selectedAccent;
        btn.classList.toggle('is-selected', on);
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }

    function updateCoverPreview(src) {
      if (src) {
        pfCoverImg.src = src;
        pfCoverPreview.hidden = false;
        pfClearCover.hidden = false;
      } else {
        pfCoverImg.removeAttribute('src');
        pfCoverPreview.hidden = true;
        pfClearCover.hidden = true;
      }
    }

    function getFilteredProjects() {
      var list = projects.filter(function (p) {
        if (activeFilter !== 'All' && p.category !== activeFilter) return false;
        if (!searchTerm) return true;
        var q = searchTerm.toLowerCase();
        var hay = [p.title, p.category, p.summary, p.notes, (p.tools || []).join(' ')].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      list.sort(function (a, b) {
        if (sortMode === 'az') return (a.title || '').localeCompare(b.title || '');
        var da = (a.completedAt || a.createdAt || '').toString();
        var db = (b.completedAt || b.createdAt || '').toString();
        return sortMode === 'oldest' ? da.localeCompare(db) : db.localeCompare(da);
      });
      return list;
    }

    function renderProjects() {
      var visible = getFilteredProjects();
      var total = projects.length;
      projCount.textContent = total === 1 ? '1 project' : total + ' projects';
      projExportBtn.disabled = total === 0;

      projGrid.textContent = '';

      if (visible.length === 0) {
        projGrid.hidden = true;
        projEmpty.hidden = false;
        if (total === 0) {
          projEmptyTitle.textContent = 'No finished projects yet';
          projEmptyDesc.textContent = 'Save your completed websites, tools, and creative builds here to keep everything organized in one place.';
          projEmptyReset.hidden = true;
        } else {
          projEmptyTitle.textContent = 'No matching projects';
          projEmptyDesc.textContent = 'Try choosing another category or clearing your search filter.';
          projEmptyReset.hidden = false;
        }
        window.dispatchEvent(new Event('resize'));
        return;
      }

      projGrid.hidden = false;
      projEmpty.hidden = true;

      visible.forEach(function (p) {
        var card = document.createElement('article');
        card.className = 'proj-card';

        var cover = document.createElement('div');
        cover.className = 'proj-cover ' + (p.accent || 'c1');
        var mark = document.createElement('div');
        mark.className = 'proj-cover-mark';
        mark.appendChild(svgIcon(categoryIcon(p.category)));
        var markDate = document.createElement('span');
        markDate.textContent = formatMonth(p.completedAt);
        mark.appendChild(markDate);
        cover.appendChild(mark);

        if (p.coverImage) {
          cover.classList.add('has-img');
          var img = document.createElement('img');
          img.src = p.coverImage;
          img.alt = p.title + ' preview';
          img.setAttribute('referrerpolicy', 'no-referrer');
          img.addEventListener('error', function () {
            cover.classList.remove('has-img');
            img.remove();
          });
          cover.textContent = '';
          cover.appendChild(img);
        }
        card.appendChild(cover);

        var body = document.createElement('div');
        body.className = 'proj-body';

        var meta = document.createElement('p');
        meta.className = 'proj-meta';
        meta.textContent = (p.category || 'Project') + ' · ' + formatMonth(p.completedAt) + ' · Completed';
        body.appendChild(meta);

        var title = document.createElement('h3');
        title.className = 'proj-title';
        title.textContent = p.title;
        body.appendChild(title);

        var summary = document.createElement('p');
        summary.className = 'proj-summary';
        summary.textContent = p.summary;
        body.appendChild(summary);

        if (Array.isArray(p.tools) && p.tools.length) {
          var toolsLine = document.createElement('p');
          toolsLine.className = 'proj-tools-line';
          toolsLine.textContent = p.tools.join(' · ');
          body.appendChild(toolsLine);
        }
        card.appendChild(body);

        var foot = document.createElement('div');
        foot.className = 'proj-foot';

        var viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'dd-btn';
        viewBtn.textContent = 'View details';
        viewBtn.addEventListener('click', function () { openViewDialog(p.id); });
        foot.appendChild(viewBtn);

        var links = document.createElement('div');
        links.className = 'proj-foot-links';

        var liveHref = safeHref(p.liveUrl);
        if (liveHref) {
          var liveLink = document.createElement('a');
          liveLink.className = 'proj-icon-btn';
          liveLink.href = liveHref;
          liveLink.target = '_blank';
          liveLink.rel = 'noopener noreferrer';
          liveLink.setAttribute('aria-label', 'Open live project for ' + p.title);
          liveLink.setAttribute('title', 'Open live project');
          liveLink.appendChild(svgIcon('#i-ext'));
          links.appendChild(liveLink);
        }

        var repoHref = safeHref(p.repoUrl);
        if (repoHref) {
          var repoLink = document.createElement('a');
          repoLink.className = 'proj-icon-btn';
          repoLink.href = repoHref;
          repoLink.target = '_blank';
          repoLink.rel = 'noopener noreferrer';
          repoLink.setAttribute('aria-label', 'View source repository for ' + p.title);
          repoLink.setAttribute('title', 'View on GitHub');
          repoLink.appendChild(svgIcon('#i-code'));
          links.appendChild(repoLink);
        }

        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'proj-icon-btn';
        editBtn.setAttribute('aria-label', 'Edit ' + p.title);
        editBtn.appendChild(svgIcon('#i-edit'));
        editBtn.addEventListener('click', function () { openFormDialog(p); });
        links.appendChild(editBtn);

        foot.appendChild(links);
        card.appendChild(foot);
        projGrid.appendChild(card);
      });

      window.dispatchEvent(new Event('resize'));
    }

    function openFormDialog(proj) {
      pfError.hidden = true;
      pfError.textContent = '';
      if (proj) {
        editingId = proj.id;
        pfModeLabel.textContent = 'Edit project';
        pfHeading.textContent = 'Update finished project';
        pfTitle.value = proj.title || '';
        pfCategory.value = proj.category || 'Web Development';
        pfDate.value = proj.completedAt || '';
        pfSummary.value = proj.summary || '';
        pfTools.value = Array.isArray(proj.tools) ? proj.tools.join(', ') : '';
        pfNotes.value = proj.notes || '';
        pfLive.value = proj.liveUrl || '';
        pfRepo.value = proj.repoUrl || '';
        uploadedCoverData = proj.coverImage && proj.coverImage.indexOf('data:image/') === 0 ? proj.coverImage : '';
        pfCover.value = uploadedCoverData ? '' : (proj.coverImage || '');
        updateCoverPreview(uploadedCoverData || pfCover.value);
        setAccent(proj.accent || 'c1');
      } else {
        editingId = null;
        pfModeLabel.textContent = 'New entry';
        pfHeading.textContent = 'Add finished project';
        pfForm.reset();
        pfDate.value = new Date().toISOString().slice(0, 7);
        uploadedCoverData = '';
        updateCoverPreview('');
        setAccent('c1');
      }
      pfFile.value = '';
      pfDialog.showModal();
    }

    function openViewDialog(id) {
      var proj = projects.find(function (p) { return p.id === id; });
      if (!proj) return;
      viewingId = proj.id;
      pvConfirm.hidden = true;
      pvManage.hidden = false;

      pvMeta.textContent = (proj.category || 'Project') + ' · ' + formatMonth(proj.completedAt);
      pvTitle.textContent = proj.title;
      pvSummary.textContent = proj.summary;

      if (proj.coverImage) {
        pvImg.src = proj.coverImage;
        pvImg.alt = proj.title + ' preview';
        pvCover.hidden = false;
      } else {
        pvImg.removeAttribute('src');
        pvCover.hidden = true;
      }

      if (proj.notes) {
        pvNotes.textContent = proj.notes;
        pvNotesWrap.hidden = false;
      } else {
        pvNotesWrap.hidden = true;
      }

      if (Array.isArray(proj.tools) && proj.tools.length) {
        pvTools.textContent = 'Tools used: ' + proj.tools.join(' · ');
        pvTools.hidden = false;
      } else {
        pvTools.hidden = true;
      }

      pvLinks.textContent = '';
      var liveHref = safeHref(proj.liveUrl);
      var repoHref = safeHref(proj.repoUrl);
      if (liveHref) {
        var a1 = document.createElement('a');
        a1.className = 'btn';
        a1.href = liveHref;
        a1.target = '_blank';
        a1.rel = 'noopener noreferrer';
        a1.textContent = 'Open live project ';
        a1.appendChild(svgIcon('#i-ext'));
        pvLinks.appendChild(a1);
      }
      if (repoHref) {
        var a2 = document.createElement('a');
        a2.className = 'dd-btn';
        a2.href = repoHref;
        a2.target = '_blank';
        a2.rel = 'noopener noreferrer';
        a2.textContent = 'Source code ';
        a2.appendChild(svgIcon('#i-ext'));
        pvLinks.appendChild(a2);
      }
      pvLinks.hidden = !liveHref && !repoHref;
      pvDialog.showModal();
    }

    swatchBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setAccent(btn.getAttribute('data-accent'));
      });
    });

    pfCover.addEventListener('input', function () {
      uploadedCoverData = '';
      var val = safeCoverSrc(pfCover.value);
      updateCoverPreview(val);
    });

    pfClearCover.addEventListener('click', function () {
      uploadedCoverData = '';
      pfCover.value = '';
      pfFile.value = '';
      updateCoverPreview('');
    });

    pfFile.addEventListener('change', function () {
      var file = pfFile.files && pfFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxW = 960;
          var scale = img.width > maxW ? maxW / img.width : 1;
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          uploadedCoverData = canvas.toDataURL('image/jpeg', 0.82);
          pfCover.value = '';
          updateCoverPreview(uploadedCoverData);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    pfForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = pfTitle.value.trim();
      var summary = pfSummary.value.trim();
      if (!title || !summary) {
        pfError.textContent = 'Please provide both a project title and a short description of what you built.';
        pfError.hidden = false;
        return;
      }

      var payload = {
        title: title,
        category: pfCategory.value || 'Web Development',
        completedAt: pfDate.value || new Date().toISOString().slice(0, 7),
        summary: summary,
        tools: pfTools.value.split(',').map(function (t) { return t.trim(); }).filter(Boolean),
        notes: pfNotes.value.trim(),
        liveUrl: safeHref(pfLive.value),
        repoUrl: safeHref(pfRepo.value),
        coverImage: uploadedCoverData || safeCoverSrc(pfCover.value),
        accent: selectedAccent
      };

      pfSave.disabled = true;
      pfSave.textContent = 'Saving...';
      pfError.hidden = true;

      var url = editingId ? '/api/projects/' + encodeURIComponent(editingId) : '/api/projects';
      var method = editingId ? 'PUT' : 'POST';

      fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error('Save failed');
          return res.json();
        })
        .then(function (data) {
          if (editingId) {
            projects = projects.map(function (item) { return item.id === editingId ? data.project : item; });
          } else {
            projects.unshift(data.project);
          }
          saveLocalCache();
          renderProjects();
          pfDialog.close();
        })
        .catch(function () {
          if (editingId) {
            projects = projects.map(function (item) {
              return item.id === editingId ? Object.assign({}, item, payload) : item;
            });
          } else {
            projects.unshift(Object.assign({
              id: 'local-' + Date.now(),
              createdAt: new Date().toISOString()
            }, payload));
          }
          saveLocalCache();
          renderProjects();
          pfDialog.close();
        })
        .finally(function () {
          pfSave.disabled = false;
          pfSave.textContent = 'Save project';
        });
    });

    projAddBtn.addEventListener('click', function () { openFormDialog(null); });
    projEmptyAdd.addEventListener('click', function () { openFormDialog(null); });
    pfClose.addEventListener('click', function () { pfDialog.close(); });
    pfCancel.addEventListener('click', function () { pfDialog.close(); });
    pfDialog.addEventListener('click', function (e) { if (e.target === pfDialog) pfDialog.close(); });

    pvClose.addEventListener('click', function () { pvDialog.close(); });
    pvDialog.addEventListener('click', function (e) { if (e.target === pvDialog) pvDialog.close(); });

    pvEdit.addEventListener('click', function () {
      var proj = projects.find(function (p) { return p.id === viewingId; });
      pvDialog.close();
      if (proj) openFormDialog(proj);
    });

    pvDel.addEventListener('click', function () {
      pvManage.hidden = true;
      pvConfirm.hidden = false;
    });

    pvDelNo.addEventListener('click', function () {
      pvConfirm.hidden = true;
      pvManage.hidden = false;
    });

    pvDelYes.addEventListener('click', function () {
      if (!viewingId) return;
      var targetId = viewingId;
      fetch('/api/projects/' + encodeURIComponent(targetId), { method: 'DELETE' })
        .catch(function () {})
        .finally(function () {
          projects = projects.filter(function (p) { return p.id !== targetId; });
          saveLocalCache();
          renderProjects();
          pvDialog.close();
        });
    });

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter') || 'All';
        filterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        renderProjects();
      });
    });

    projSearch.addEventListener('input', function () {
      searchTerm = projSearch.value.trim();
      renderProjects();
    });

    projSort.addEventListener('change', function () {
      sortMode = projSort.value || 'newest';
      renderProjects();
    });

    projEmptyReset.addEventListener('click', function () {
      activeFilter = 'All';
      searchTerm = '';
      projSearch.value = '';
      filterBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-filter') === 'All'); });
      renderProjects();
    });

    projExportBtn.addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'olusegun-samson-projects.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    fetch('/api/projects')
      .then(function (res) {
        if (!res.ok) throw new Error('Load failed');
        return res.json();
      })
      .then(function (data) {
        projects = Array.isArray(data.projects) ? data.projects : [];
        saveLocalCache();
        renderProjects();
      })
      .catch(function () {
        projects = loadLocalCache();
        renderProjects();
      });
  }
})();
