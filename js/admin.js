document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'northstar_admin_key';
  const baseUrl = window.APP_CONFIG?.API_BASE_URL ?? '';

  const authCard = document.getElementById('admin-auth-card');
  const loginForm = document.getElementById('admin-login-form');
  const keyInput = document.getElementById('admin-key-input');
  const loginBtn = document.getElementById('admin-login-btn');
  const authError = document.getElementById('admin-auth-error');

  const dashboard = document.getElementById('admin-dashboard');
  const actionsBar = document.getElementById('admin-actions');
  const refreshBtn = document.getElementById('refresh-btn');
  const logoutBtn = document.getElementById('logout-btn');

  const filterForm = document.getElementById('admin-filter-form');
  const searchInput = document.getElementById('search-input');
  const statusFilter = document.getElementById('status-filter');
  const statusMsg = document.getElementById('admin-status-msg');
  const requestsList = document.getElementById('requests-list');

  const statTotal = document.getElementById('stat-total');
  const statNew = document.getElementById('stat-new');
  const statContacted = document.getElementById('stat-contacted');
  const statArchived = document.getElementById('stat-archived');

  const getSavedKey = () => sessionStorage.getItem(STORAGE_KEY) || '';
  const saveKey = (key) => sessionStorage.setItem(STORAGE_KEY, key);
  const clearKey = () => sessionStorage.removeItem(STORAGE_KEY);

  const showBanner = (type, text) => {
    statusMsg.hidden = false;
    statusMsg.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
    statusMsg.textContent = text;
  };

  const hideBanner = () => {
    statusMsg.hidden = true;
    statusMsg.textContent = '';
  };

  const setLockedState = (errorText = '') => {
    authCard.hidden = false;
    dashboard.hidden = true;
    actionsBar.hidden = true;
    authError.textContent = errorText;
    requestsList.textContent = '';
  };

  const setUnlockedState = () => {
    authCard.hidden = true;
    dashboard.hidden = false;
    actionsBar.hidden = false;
    authError.textContent = '';
  };

  const updateStats = (items) => {
    statTotal.textContent = String(items.length);
    statNew.textContent = String(items.filter((i) => i.status === 'new').length);
    statContacted.textContent = String(items.filter((i) => i.status === 'contacted').length);
    statArchived.textContent = String(items.filter((i) => i.status === 'archived').length);
  };

  const formatDate = (iso) => {
    if (!iso) return 'Unknown date';
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short'
        });
  };

  const createRequestCard = (item) => {
    const card = document.createElement('article');
    card.className = 'request-card';

    const top = document.createElement('div');
    top.className = 'request-card-top';

    const titleWrap = document.createElement('div');
    const nameEl = document.createElement('h2');
    nameEl.className = 'request-name';
    nameEl.textContent = item.name || 'Unnamed';

    const dateEl = document.createElement('p');
    dateEl.className = 'request-date';
    dateEl.textContent = `Submitted ${formatDate(item.createdAt)}`;

    titleWrap.appendChild(nameEl);
    titleWrap.appendChild(dateEl);

    const statusWrap = document.createElement('div');
    statusWrap.className = 'request-status-wrap';

    const badge = document.createElement('span');
    badge.className = `status-badge status-${item.status || 'new'}`;
    badge.textContent = (item.status || 'new').toUpperCase();

    const select = document.createElement('select');
    select.className = 'status-select';
    select.setAttribute('aria-label', `Update status for ${item.name || 'request'}`);
    ['new', 'contacted', 'archived'].forEach((statusOpt) => {
      const opt = document.createElement('option');
      opt.value = statusOpt;
      opt.textContent = statusOpt.charAt(0).toUpperCase() + statusOpt.slice(1);
      if ((item.status || 'new') === statusOpt) opt.selected = true;
      select.appendChild(opt);
    });

    select.addEventListener('change', async () => {
      const nextStatus = select.value;
      select.disabled = true;
      try {
        const res = await fetch(`${baseUrl}/api/admin/requests/${item._id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-key': getSavedKey()
          },
          body: JSON.stringify({ status: nextStatus })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to update status.');
        }
        item.status = nextStatus;
        badge.className = `status-badge status-${nextStatus}`;
        badge.textContent = nextStatus.toUpperCase();
        showBanner('success', `Updated "${item.name}" to ${nextStatus}.`);
        await loadRequests(false);
      } catch (err) {
        select.value = item.status || 'new';
        showBanner('error', err.message || 'Could not update status.');
      } finally {
        select.disabled = false;
      }
    });

    statusWrap.appendChild(badge);
    statusWrap.appendChild(select);
    top.appendChild(titleWrap);
    top.appendChild(statusWrap);

    const metaList = document.createElement('ul');
    metaList.className = 'request-meta';

    const emailLi = document.createElement('li');
    const emailStrong = document.createElement('strong');
    emailStrong.textContent = 'Email: ';
    const emailLink = document.createElement('a');
    emailLink.href = `mailto:${item.email}`;
    emailLink.textContent = item.email;
    emailLi.appendChild(emailStrong);
    emailLi.appendChild(emailLink);
    metaList.appendChild(emailLi);

    const phoneLi = document.createElement('li');
    const phoneStrong = document.createElement('strong');
    phoneStrong.textContent = 'Phone: ';
    phoneLi.appendChild(phoneStrong);
    if (item.phone) {
      const phoneLink = document.createElement('a');
      phoneLink.href = `tel:${item.phone}`;
      phoneLink.textContent = item.phone;
      phoneLi.appendChild(phoneLink);
    } else {
      const naSpan = document.createElement('span');
      naSpan.textContent = 'Not provided';
      phoneLi.appendChild(naSpan);
    }
    metaList.appendChild(phoneLi);

    const msgEl = document.createElement('p');
    msgEl.className = 'request-message';
    msgEl.textContent = item.message || '';

    card.appendChild(top);
    card.appendChild(metaList);
    card.appendChild(msgEl);
    return card;
  };

  const renderRequests = (items) => {
    requestsList.textContent = '';
    updateStats(items);

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'admin-empty';
      empty.textContent = 'No contact requests found for the current filter.';
      requestsList.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      requestsList.appendChild(createRequestCard(item));
    });
  };

  const loadRequests = async (clearNotice = true) => {
    const adminKey = getSavedKey();
    if (!adminKey) {
      setLockedState();
      return;
    }

    if (clearNotice) hideBanner();

    const params = new URLSearchParams();
    if (statusFilter.value) params.set('status', statusFilter.value);
    if (searchInput.value.trim()) params.set('search', searchInput.value.trim());

    const queryString = params.toString();
    const url = `${baseUrl}/api/admin/requests${queryString ? `?${queryString}` : ''}`;

    try {
      const response = await fetch(url, {
        headers: {
          'x-admin-key': adminKey
        }
      });

      const result = await response.json();

      if (response.status === 401) {
        clearKey();
        setLockedState(result.error || 'Invalid Admin Key. Please try again.');
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to load contact requests.');
      }

      setUnlockedState();
      renderRequests(result.data || []);
    } catch (err) {
      setUnlockedState();
      showBanner('error', err.message || 'Network error while fetching contact requests.');
    }
  };

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const enteredKey = keyInput.value.trim();
    if (!enteredKey) {
      authError.textContent = 'Please enter your Admin Key.';
      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'Verifying...';
    saveKey(enteredKey);
    await loadRequests(true);
    loginBtn.disabled = false;
    loginBtn.textContent = 'View Contact Requests';
  });

  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    loadRequests(true);
  });

  statusFilter.addEventListener('change', () => {
    loadRequests(true);
  });

  refreshBtn.addEventListener('click', () => {
    loadRequests(true);
  });

  logoutBtn.addEventListener('click', () => {
    clearKey();
    keyInput.value = '';
    setLockedState('');
  });

  if (getSavedKey()) {
    loadRequests(true);
  } else {
    setLockedState();
  }
});
