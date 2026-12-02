document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'northstar_admin_key';
  const STATUSES = ['new', 'contacted', 'archived'];
  const baseUrl = window.APP_CONFIG?.API_BASE_URL ?? '';

  const authCard = document.getElementById('admin-auth-card');
  const loginForm = document.getElementById('admin-login-form');
  const keyInput = document.getElementById('admin-key-input');
  const toggleKeyBtn = document.getElementById('toggle-key-btn');
  const eyeSlash = document.getElementById('eye-slash');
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

  const getSavedKey = () => sessionStorage.getItem(STORAGE_KEY) || '';
  const saveKey = (key) => sessionStorage.setItem(STORAGE_KEY, key);
  const clearKey = () => sessionStorage.removeItem(STORAGE_KEY);

  /** Build DOM nodes safely without raw HTML interpolation. */
  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'className') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    });
    children.forEach((child) => {
      if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  };

  const setBanner = (type, text) => {
    statusMsg.hidden = !text;
    statusMsg.className = text ? `form-status is-${type}` : 'form-status';
    statusMsg.textContent = text;
  };

  const setLocked = (errorText = '') => {
    authCard.hidden = false;
    dashboard.hidden = true;
    actionsBar.hidden = true;
    authError.textContent = errorText;
    requestsList.textContent = '';
  };

  const setUnlocked = () => {
    authCard.hidden = true;
    dashboard.hidden = false;
    actionsBar.hidden = false;
    authError.textContent = '';
  };

  const formatDate = (iso) => {
    if (!iso) return 'Unknown date';
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const updateStats = (items) => {
    document.getElementById('stat-total').textContent = String(items.length);
    STATUSES.forEach((s) => {
      document.getElementById(`stat-${s}`).textContent = String(
        items.filter((item) => item.status === s).length
      );
    });
  };

  const createRequestCard = (item) => {
    const currentStatus = item.status || 'new';
    const badge = el('span', {
      className: `status-badge status-${currentStatus}`,
      text: currentStatus.toUpperCase()
    });

    const select = el(
      'select',
      {
        className: 'status-select',
        'aria-label': `Update status for ${item.name || 'request'}`
      },
      STATUSES.map((s) => {
        const opt = el('option', { value: s, text: s.charAt(0).toUpperCase() + s.slice(1) });
        if (s === currentStatus) opt.selected = true;
        return opt;
      })
    );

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
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update status.');

        item.status = nextStatus;
        badge.className = `status-badge status-${nextStatus}`;
        badge.textContent = nextStatus.toUpperCase();
        setBanner('success', `Updated "${item.name}" to ${nextStatus}.`);
        await loadRequests(false);
      } catch (err) {
        select.value = item.status || 'new';
        setBanner('error', err.message || 'Could not update status.');
      } finally {
        select.disabled = false;
      }
    });

    return el('article', { className: 'request-card' }, [
      el('div', { className: 'request-card-top' }, [
        el('div', {}, [
          el('h2', { className: 'request-name', text: item.name || 'Unnamed' }),
          el('p', { className: 'request-date', text: `Submitted ${formatDate(item.createdAt)}` })
        ]),
        el('div', { className: 'request-status-wrap' }, [badge, select])
      ]),
      el('ul', { className: 'request-meta' }, [
        el('li', {}, [
          el('strong', { text: 'Email: ' }),
          el('a', { href: `mailto:${item.email}`, text: item.email })
        ]),
        el('li', {}, [
          el('strong', { text: 'Phone: ' }),
          item.phone ? el('a', { href: `tel:${item.phone}`, text: item.phone }) : el('span', { text: 'Not provided' })
        ])
      ]),
      el('p', { className: 'request-message', text: item.message || '' })
    ]);
  };

  const renderRequests = (items) => {
    requestsList.textContent = '';
    updateStats(items);

    if (!items.length) {
      requestsList.appendChild(
        el('div', { className: 'admin-empty', text: 'No contact requests found for the current filter.' })
      );
      return;
    }

    items.forEach((item) => requestsList.appendChild(createRequestCard(item)));
  };

  const loadRequests = async (clearNotice = true) => {
    const adminKey = getSavedKey();
    if (!adminKey) {
      setLocked();
      return;
    }
    if (clearNotice) setBanner('', '');

    const params = new URLSearchParams();
    if (statusFilter.value) params.set('status', statusFilter.value);
    if (searchInput.value.trim()) params.set('search', searchInput.value.trim());

    const qs = params.toString();
    const url = `${baseUrl}/api/admin/requests${qs ? `?${qs}` : ''}`;

    try {
      const response = await fetch(url, { headers: { 'x-admin-key': adminKey } });
      const result = await response.json();

      if (response.status === 401) {
        clearKey();
        setLocked(result.error || 'Invalid Admin Key. Please try again.');
        return;
      }
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to load contact requests.');
      }

      setUnlocked();
      renderRequests(result.data || []);
    } catch (err) {
      setUnlocked();
      setBanner('error', err.message || 'Network error while fetching contact requests.');
    }
  };

  const setKeyVisibility = (visible) => {
    keyInput.type = visible ? 'text' : 'password';
    if (toggleKeyBtn) {
      toggleKeyBtn.classList.toggle('is-active', visible);
      toggleKeyBtn.setAttribute('aria-pressed', String(visible));
      toggleKeyBtn.setAttribute('aria-label', visible ? 'Hide admin key' : 'Show admin key');
    }
    if (eyeSlash) eyeSlash.hidden = !visible;
  };

  if (toggleKeyBtn) {
    toggleKeyBtn.addEventListener('click', () => {
      setKeyVisibility(keyInput.type === 'password');
    });
  }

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

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadRequests(true);
  });
  statusFilter.addEventListener('change', () => loadRequests(true));
  refreshBtn.addEventListener('click', () => loadRequests(true));
  logoutBtn.addEventListener('click', () => {
    clearKey();
    keyInput.value = '';
    setKeyVisibility(false);
    setLocked();
  });

  if (getSavedKey()) loadRequests(true);
  else setLocked();
});
