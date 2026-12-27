(() => {
  'use strict';

  const state = {
    categories: {},
    exhibits: [],
    stats: { total: 0, almost: 0, revived: 0, completionRate: 0, byCategory: {} },
    dailyPickId: null,
    activeCategory: 'all',
    activeDetailId: null,
    lastRevivedId: null,
    newlyAddedId: null,
    isReviving: false
  };

  // DOM references
  const el = {
    reviveTodayBtn: document.getElementById('reviveTodayBtn'),
    dailyWhisper: document.getElementById('dailySpotlightWhisper'),
    statTotal: document.getElementById('statTotal'),
    statAlmostNote: document.getElementById('statAlmostNote'),
    statRevived: document.getElementById('statRevived'),
    statRate: document.getElementById('statRate'),
    statRateBar: document.getElementById('statRateBar'),
    statRateFill: document.getElementById('statRateFill'),
    categoryFilters: document.getElementById('categoryFilters'),
    mainGalleryGrid: document.getElementById('mainGalleryGrid'),
    mainGalleryEmpty: document.getElementById('mainGalleryEmpty'),
    mainGalleryEmptyText: document.getElementById('mainGalleryEmptyText'),
    completedWingGrid: document.getElementById('completedWingGrid'),
    completedEmpty: document.getElementById('completedEmpty'),
    footerRuntime: document.getElementById('footerRuntime'),
    // Detail modal
    detailModal: document.getElementById('detailModal'),
    detailCatalog: document.getElementById('detailCatalog'),
    detailCategory: document.getElementById('detailCategory'),
    detailStatus: document.getElementById('detailStatus'),
    detailTitle: document.getElementById('detailTitle'),
    detailDate: document.getElementById('detailDate'),
    detailMedium: document.getElementById('detailMedium'),
    detailStory: document.getElementById('detailStory'),
    detailArtifactBox: document.getElementById('detailArtifactBox'),
    detailArtifactType: document.getElementById('detailArtifactType'),
    detailArtifactTime: document.getElementById('detailArtifactTime'),
    detailArtifactTitle: document.getElementById('detailArtifactTitle'),
    detailArtifactContent: document.getElementById('detailArtifactContent'),
    detailCuratorNote: document.getElementById('detailCuratorNote'),
    detailBoxPath: document.getElementById('detailBoxPath'),
    detailCopyBtn: document.getElementById('detailCopyBtn'),
    detailReviveBtn: document.getElementById('detailReviveBtn'),
    // Add modal
    addModal: document.getElementById('addModal'),
    addForm: document.getElementById('addExhibitForm'),
    inputTitle: document.getElementById('inputTitle'),
    inputCategory: document.getElementById('inputCategory'),
    inputDate: document.getElementById('inputDate'),
    inputMedium: document.getElementById('inputMedium'),
    inputStory: document.getElementById('inputStory'),
    formError: document.getElementById('formError'),
    submitExhibitBtn: document.getElementById('submitExhibitBtn'),
    // Ceremony overlay
    revivalOverlay: document.getElementById('revivalOverlay'),
    ceremonyMotes: document.getElementById('ceremonyMotes'),
    ceremonyRitual: document.getElementById('ceremonyRitual'),
    ceremonyHeading: document.getElementById('ceremonyHeading'),
    ceremonySubtext: document.getElementById('ceremonySubtext'),
    ritualProgressFill: document.getElementById('ritualProgressFill'),
    ceremonyReveal: document.getElementById('ceremonyReveal'),
    revealCatalog: document.getElementById('revealCatalog'),
    revealCategory: document.getElementById('revealCategory'),
    revealExhibitTitle: document.getElementById('revealExhibitTitle'),
    revealArtifactType: document.getElementById('revealArtifactType'),
    revealArtifactTime: document.getElementById('revealArtifactTime'),
    revealArtifactTitle: document.getElementById('revealArtifactTitle'),
    revealArtifactContent: document.getElementById('revealArtifactContent'),
    revealCuratorNote: document.getElementById('revealCuratorNote'),
    revealBoxPath: document.getElementById('revealBoxPath'),
    revealCopyBtn: document.getElementById('revealCopyBtn'),
    revealHangBtn: document.getElementById('revealHangBtn'),
    // Toast
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(dateStr) {
    if (!dateStr) return 'Undated';
    const parts = String(dateStr).slice(0, 10).split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC'
      });
    }
    return dateStr;
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function categoryLabel(catId) {
    return (state.categories[catId] && state.categories[catId].label) || catId;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function copyText(text, label = 'Artifact copied to clipboard') {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(`✦ ${label}`);
    } catch (_err) {
      showToast('Select the text to copy.');
    }
  }

  function bumpStat(node) {
    node.classList.remove('bump');
    void node.offsetWidth;
    node.classList.add('bump');
    setTimeout(() => node.classList.remove('bump'), 340);
  }

  function renderStats(animate = false) {
    const { total, almost, revived, completionRate } = state.stats;
    el.statTotal.textContent = total;
    el.statAlmostNote.textContent = `${almost} awaiting revival`;
    el.statRevived.textContent = revived;
    el.statRate.textContent = `${completionRate}%`;
    el.statRateFill.style.width = `${completionRate}%`;
    el.statRateBar.setAttribute('aria-valuenow', String(completionRate));

    if (animate) {
      bumpStat(el.statTotal);
      bumpStat(el.statRevived);
      bumpStat(el.statRate);
    }

    const dailyPick = state.exhibits.find((e) => e.id === state.dailyPickId && e.status !== 'revived');
    if (dailyPick) {
      el.reviveTodayBtn.disabled = false;
      el.dailyWhisper.textContent = `Today’s spotlight rests on ${dailyPick.catalogNumber}: “${dailyPick.title}”`;
    } else {
      el.reviveTodayBtn.disabled = true;
      el.dailyWhisper.textContent = 'Every exhibit in the gallery has been revived — donate a new almost to begin again.';
    }
  }

  function renderFilters() {
    const almostExhibits = state.exhibits.filter((e) => e.status !== 'revived');
    const items = [
      { id: 'all', label: 'All Exhibits', count: almostExhibits.length },
      ...Object.values(state.categories).map((cat) => ({
        id: cat.id,
        label: cat.label,
        count: almostExhibits.filter((e) => e.category === cat.id).length
      }))
    ];

    el.categoryFilters.innerHTML = items
      .map((item) => {
        const active = state.activeCategory === item.id ? 'active' : '';
        return `
          <button type="button" role="tab" aria-selected="${state.activeCategory === item.id}" class="filter-pill ${active}" data-cat="${escapeHtml(item.id)}">
            <span>${escapeHtml(item.label)}</span>
            <span class="filter-count">${item.count}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderMainGallery() {
    const almostExhibits = state.exhibits.filter((e) => e.status !== 'revived');
    const filtered = state.activeCategory === 'all'
      ? almostExhibits
      : almostExhibits.filter((e) => e.category === state.activeCategory);

    // Keep today's pick gently highlighted first when viewing all
    const ordered = [...filtered].sort((a, b) => {
      if (a.id === state.dailyPickId) return -1;
      if (b.id === state.dailyPickId) return 1;
      return 0;
    });

    if (ordered.length === 0) {
      el.mainGalleryGrid.innerHTML = '';
      el.mainGalleryEmpty.classList.remove('hidden');
      el.mainGalleryEmptyText.textContent = state.activeCategory === 'all'
        ? 'Every exhibit in the museum has been revived! Donate a new unfinished moment to keep the gallery growing.'
        : `No unrevived exhibits remain in ${categoryLabel(state.activeCategory)}. Switch categories or donate a new almost.`;
      return;
    }

    el.mainGalleryEmpty.classList.add('hidden');
    el.mainGalleryGrid.innerHTML = ordered
      .map((ex) => {
        const isPick = ex.id === state.dailyPickId;
        const isNew = ex.id === state.newlyAddedId;
        return `
          <article class="exhibit-card ${isPick ? 'is-daily-pick' : ''} ${isNew ? 'just-added' : ''}" data-exhibit-id="${escapeHtml(ex.id)}" tabindex="0" role="button" aria-label="Inspect exhibit ${escapeHtml(ex.title)}">
            <div class="card-top">
              <div class="card-tags">
                <span class="catalog-tag">${escapeHtml(ex.catalogNumber)}</span>
                <span class="category-pill">${escapeHtml(categoryLabel(ex.category))}</span>
              </div>
              <span class="status-pill ${isPick ? 'status-pick' : ''}">
                ${isPick ? '✦ Today’s Pick' : 'Almost'}
              </span>
            </div>
            <h3 class="card-title">${escapeHtml(ex.title)}</h3>
            <p class="card-date">Almost finished · ${escapeHtml(formatDate(ex.dateAlmostDone))}</p>
            <p class="card-story">${escapeHtml(ex.story)}</p>
            <div class="card-footer">
              <span class="card-medium" title="${escapeHtml(ex.medium)}">${escapeHtml(ex.medium)}</span>
              <span class="card-inspect">Inspect Plaque →</span>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCompletedWing() {
    const revivedExhibits = state.exhibits
      .filter((e) => e.status === 'revived' && e.artifact)
      .sort((a, b) => new Date(b.revivedAt || 0) - new Date(a.revivedAt || 0));

    if (revivedExhibits.length === 0) {
      el.completedWingGrid.innerHTML = '';
      el.completedEmpty.classList.remove('hidden');
      return;
    }

    el.completedEmpty.classList.add('hidden');
    el.completedWingGrid.innerHTML = revivedExhibits
      .map((ex) => {
        const isFresh = ex.id === state.lastRevivedId;
        return `
          <article class="completed-card ${isFresh ? 'newly-revived' : ''}" id="completed-${escapeHtml(ex.id)}">
            <div class="card-top">
              <div class="card-tags">
                <span class="catalog-tag">${escapeHtml(ex.catalogNumber)}</span>
                <span class="category-pill">${escapeHtml(categoryLabel(ex.category))}</span>
              </div>
              <span class="status-pill status-revived">✦ Revived</span>
            </div>
            <h3 class="card-title">${escapeHtml(ex.title)}</h3>
            <p class="completed-story-brief">Almost finished ${escapeHtml(formatDate(ex.dateAlmostDone))} — “${escapeHtml(ex.story.slice(0, 128))}${ex.story.length > 128 ? '…' : ''}”</p>

            <div class="artifact-frame">
              <div class="artifact-showcase-head">
                <span class="artifact-type-badge">${escapeHtml(ex.artifact.artifactType)}</span>
                <span class="artifact-time">${escapeHtml(ex.artifact.estimatedTime || '')}</span>
              </div>
              <h4 class="artifact-title">${escapeHtml(ex.artifact.title)}</h4>
              <div class="artifact-content">${escapeHtml(ex.artifact.content)}</div>
              <p class="curator-note">“${escapeHtml(ex.artifact.curatorNote)}”</p>
            </div>

            <div class="completed-footer">
              <span class="revived-date">Revived ${escapeHtml(formatDateTime(ex.revivedAt))}</span>
              <div class="completed-actions">
                <button type="button" class="btn btn-ghost btn-sm" data-copy-id="${escapeHtml(ex.id)}">Copy Artifact</button>
                <button type="button" class="btn btn-outline btn-sm" data-open-id="${escapeHtml(ex.id)}">Full Plaque</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderAll(animateStats = false) {
    renderStats(animateStats);
    renderFilters();
    renderMainGallery();
    renderCompletedWing();
  }

  // Modal helpers
  function openModal(node) {
    node.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(node) {
    node.classList.add('hidden');
    if (
      el.detailModal.classList.contains('hidden') &&
      el.addModal.classList.contains('hidden') &&
      el.revivalOverlay.classList.contains('hidden')
    ) {
      document.body.style.overflow = '';
    }
  }

  function openDetailModal(exhibitId) {
    const ex = state.exhibits.find((item) => item.id === exhibitId);
    if (!ex) return;

    state.activeDetailId = ex.id;
    el.detailCatalog.textContent = ex.catalogNumber;
    el.detailCategory.textContent = categoryLabel(ex.category);
    el.detailTitle.textContent = ex.title;
    el.detailDate.textContent = `Almost completed · ${formatDate(ex.dateAlmostDone)}`;
    el.detailMedium.textContent = ex.medium || 'Personal Archive';
    el.detailStory.textContent = ex.story;

    const isRevived = ex.status === 'revived' && ex.artifact;
    el.detailStatus.textContent = isRevived ? '✦ REVIVED' : 'IN THE ARCHIVE';
    el.detailStatus.className = `status-pill ${isRevived ? 'status-revived' : ''}`;

    if (isRevived) {
      el.detailArtifactBox.classList.remove('hidden');
      el.detailReviveBtn.classList.add('hidden');
      el.detailArtifactType.textContent = ex.artifact.artifactType;
      el.detailArtifactTime.textContent = ex.artifact.estimatedTime || '';
      el.detailArtifactTitle.textContent = ex.artifact.title;
      el.detailArtifactContent.textContent = ex.artifact.content;
      el.detailCuratorNote.textContent = `“${ex.artifact.curatorNote}”`;
      el.detailBoxPath.textContent = `Box Archive: ${ex.artifact.boxPath || 'Queued via Sprite Connector'}`;
    } else {
      el.detailArtifactBox.classList.add('hidden');
      el.detailReviveBtn.classList.remove('hidden');
    }

    openModal(el.detailModal);
  }

  function openAddModal() {
    el.formError.classList.add('hidden');
    el.addForm.reset();
    el.inputDate.value = new Date().toISOString().slice(0, 10);
    openModal(el.addModal);
    setTimeout(() => el.inputTitle.focus(), 60);
  }

  function spawnGoldenMotes() {
    el.ceremonyMotes.innerHTML = '';
    for (let i = 0; i < 24; i++) {
      const mote = document.createElement('span');
      mote.className = 'mote';
      mote.style.left = `${8 + Math.random() * 84}%`;
      mote.style.top = `${35 + Math.random() * 55}%`;
      mote.style.animationDelay = `${Math.random() * 1.4}s`;
      mote.style.animationDuration = `${2.0 + Math.random() * 1.6}s`;
      el.ceremonyMotes.appendChild(mote);
    }
  }

  // Delightful Revival Ceremony
  async function runRevivalCeremony(targetId = null) {
    if (state.isReviving) return;
    const unrevived = state.exhibits.filter((e) => e.status !== 'revived');
    if (unrevived.length === 0) {
      showToast('All exhibits have been revived! Donate a new almost to continue.');
      return;
    }

    state.isReviving = true;
    closeModal(el.detailModal);

    // Prepare overlay in ritual phase
    el.ceremonyRitual.classList.remove('hidden');
    el.ceremonyReveal.classList.add('hidden');
    el.ritualProgressFill.style.width = '12%';
    el.ceremonyHeading.textContent = 'Walking the quiet halls…';
    el.ceremonySubtext.textContent = 'Your personal curator is choosing an exhibit ready to become real today.';
    spawnGoldenMotes();
    openModal(el.revivalOverlay);

    // Start API call in parallel with theatrical pacing
    const payload = targetId ? { id: targetId } : {};
    const apiPromise = fetch('/api/revive', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to revive exhibit');
      return data;
    });

    try {
      await sleep(650);
      el.ritualProgressFill.style.width = '48%';
      const data = await apiPromise;
      const revived = data.exhibit;

      el.ceremonyHeading.textContent = `Illuminating ${revived.catalogNumber}…`;
      el.ceremonySubtext.textContent = `“${revived.title}”`;
      await sleep(750);

      el.ritualProgressFill.style.width = '86%';
      el.ceremonyHeading.textContent = 'Framing a small finished version…';
      el.ceremonySubtext.textContent = `Crafting your ${revived.artifact.artifactType.toLowerCase()} for today.`;
      await sleep(700);
      el.ritualProgressFill.style.width = '100%';
      await sleep(220);

      // Update local state
      const idx = state.exhibits.findIndex((e) => e.id === revived.id);
      if (idx !== -1) {
        state.exhibits[idx] = revived;
      }
      state.stats = data.stats;
      state.dailyPickId = data.dailyPickId;
      state.lastRevivedId = revived.id;

      // Populate reveal card
      el.revealCatalog.textContent = revived.catalogNumber;
      el.revealCategory.textContent = categoryLabel(revived.category);
      el.revealExhibitTitle.textContent = revived.title;
      el.revealArtifactType.textContent = revived.artifact.artifactType;
      el.revealArtifactTime.textContent = revived.artifact.estimatedTime || '';
      el.revealArtifactTitle.textContent = revived.artifact.title;
      el.revealArtifactContent.textContent = revived.artifact.content;
      el.revealCuratorNote.textContent = `“${revived.artifact.curatorNote}”`;
      el.revealBoxPath.textContent = `Box Connector Gateway → ${revived.artifact.boxPath} (zero keys inside Sprite)`;

      // Unveil!
      spawnGoldenMotes();
      el.ceremonyRitual.classList.add('hidden');
      el.ceremonyReveal.classList.remove('hidden');

      renderAll(true);
    } catch (err) {
      closeModal(el.revivalOverlay);
      showToast(err.message || 'Could not revive exhibit right now.');
    } finally {
      state.isReviving = false;
    }
  }

  // Handle adding a new almost
  async function handleAddSubmit(event) {
    event.preventDefault();
    el.formError.classList.add('hidden');

    const payload = {
      title: el.inputTitle.value.trim(),
      category: el.inputCategory.value,
      dateAlmostDone: el.inputDate.value,
      medium: el.inputMedium.value.trim(),
      story: el.inputStory.value.trim()
    };

    if (payload.title.length < 2) {
      el.formError.textContent = 'Please give your exhibit a title.';
      el.formError.classList.remove('hidden');
      return;
    }
    if (payload.story.length < 10) {
      el.formError.textContent = 'Please share a brief emotional story (at least 10 characters).';
      el.formError.classList.remove('hidden');
      return;
    }

    el.submitExhibitBtn.disabled = true;
    try {
      const res = await fetch('/api/exhibits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not catalog exhibit.');
      }

      state.exhibits.unshift(data.exhibit);
      state.stats = data.stats;
      state.dailyPickId = data.dailyPickId;
      state.newlyAddedId = data.exhibit.id;
      state.activeCategory = 'all';

      renderAll(true);
      closeModal(el.addModal);
      showToast(`✦ Cataloged as ${data.exhibit.catalogNumber} in the Main Gallery`);
      document.getElementById('main-gallery').scrollIntoView({ behavior: 'smooth', block: 'start' });

      setTimeout(() => {
        state.newlyAddedId = null;
      }, 1500);
    } catch (err) {
      el.formError.textContent = err.message;
      el.formError.classList.remove('hidden');
    } finally {
      el.submitExhibitBtn.disabled = false;
    }
  }

  // Spotlight cursor tracking on gallery cards
  el.mainGalleryGrid.addEventListener('mousemove', (event) => {
    const card = event.target.closest('.exhibit-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  });

  // Event delegation
  el.categoryFilters.addEventListener('click', (event) => {
    const btn = event.target.closest('.filter-pill');
    if (!btn) return;
    state.activeCategory = btn.dataset.cat;
    renderFilters();
    renderMainGallery();
  });

  el.mainGalleryGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.exhibit-card');
    if (!card) return;
    openDetailModal(card.dataset.exhibitId);
  });

  el.mainGalleryGrid.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.exhibit-card');
    if (!card) return;
    event.preventDefault();
    openDetailModal(card.dataset.exhibitId);
  });

  el.completedWingGrid.addEventListener('click', (event) => {
    const copyBtn = event.target.closest('[data-copy-id]');
    if (copyBtn) {
      const ex = state.exhibits.find((e) => e.id === copyBtn.dataset.copyId);
      if (ex && ex.artifact) {
        copyText(`${ex.artifact.title}\n\n${ex.artifact.content}`);
      }
      return;
    }
    const openBtn = event.target.closest('[data-open-id]');
    if (openBtn) {
      openDetailModal(openBtn.dataset.openId);
    }
  });

  el.reviveTodayBtn.addEventListener('click', () => runRevivalCeremony(null));
  el.detailReviveBtn.addEventListener('click', () => {
    if (state.activeDetailId) {
      runRevivalCeremony(state.activeDetailId);
    }
  });

  el.detailCopyBtn.addEventListener('click', () => {
    const ex = state.exhibits.find((e) => e.id === state.activeDetailId);
    if (ex && ex.artifact) {
      copyText(`${ex.artifact.title}\n\n${ex.artifact.content}`);
    }
  });

  el.revealCopyBtn.addEventListener('click', () => {
    const ex = state.exhibits.find((e) => e.id === state.lastRevivedId);
    if (ex && ex.artifact) {
      copyText(`${ex.artifact.title}\n\n${ex.artifact.content}`);
    }
  });

  el.revealHangBtn.addEventListener('click', () => {
    closeModal(el.revivalOverlay);
    const targetCard = document.getElementById(`completed-${state.lastRevivedId}`);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      document.getElementById('completed-wing').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  ['navAddBtn', 'heroAddBtn', 'galleryAddBtn', 'emptyAddBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', openAddModal);
  });

  el.addForm.addEventListener('submit', handleAddSubmit);

  // Close modal triggers
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.close);
      if (modal) closeModal(modal);
    });
  });

  [el.detailModal, el.addModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!el.detailModal.classList.contains('hidden')) closeModal(el.detailModal);
    if (!el.addModal.classList.contains('hidden')) closeModal(el.addModal);
    if (!el.revivalOverlay.classList.contains('hidden') && !state.isReviving) {
      closeModal(el.revivalOverlay);
    }
  });

  // Initial load
  async function loadMuseum() {
    try {
      const res = await fetch('/api/museum');
      if (!res.ok) throw new Error('Failed to load museum archive');
      const data = await res.json();
      state.categories = data.categories || {};
      state.exhibits = data.exhibits || [];
      state.stats = data.stats || state.stats;
      state.dailyPickId = data.dailyPickId || null;

      if (data.sprite && el.footerRuntime) {
        el.footerRuntime.textContent = `Zero-dependency Node.js (${data.sprite.runtime}) · Port ${data.sprite.port} · JSON Archive · Box Connector Gateway Ready`;
      }
      renderAll(false);
    } catch (_err) {
      showToast('Could not connect to the museum curator server.');
    }
  }

  loadMuseum();
})();
