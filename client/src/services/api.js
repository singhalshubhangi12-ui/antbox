async function request(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  fetchHealth() {
    return request('/api/health');
  },

  fetchPolicies() {
    return request('/api/policies').then((d) => d.policies);
  },

  fetchTickets({ sourceType = 'all', status = 'All', search = '' } = {}) {
    const params = new URLSearchParams({ sourceType, status, search });
    return request(`/api/tickets?${params.toString()}`);
  },

  fetchTicketById(id) {
    return request(`/api/tickets/${encodeURIComponent(id)}`);
  },

  createTicket(payload) {
    return request('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteTicket(id) {
    return request(`/api/tickets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  analyzeTicketById(ticketId) {
    return request(`/api/ai/analyze/${encodeURIComponent(ticketId)}`, {
      method: 'POST',
    });
  },

  approveTicket(ticketId, payload) {
    return request(`/api/reviews/${encodeURIComponent(ticketId)}/approve`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  rejectTicket(ticketId, payload) {
    return request(`/api/reviews/${encodeURIComponent(ticketId)}/reject`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  correctTicket(ticketId, payload) {
    return request(`/api/reviews/${encodeURIComponent(ticketId)}/correct`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  fetchAuditLogs({
    sourceType = 'all',
    humanAction = 'All',
    ticketId = '',
    dateFrom = '',
    dateTo = '',
    search = '',
  } = {}) {
    const params = new URLSearchParams({
      sourceType,
      humanAction,
      ticketId,
      dateFrom,
      dateTo,
      search,
    });
    return request(`/api/audit-logs?${params.toString()}`);
  },

  fetchDashboardStats(sourceType = 'all') {
    return request(`/api/dashboard/stats?sourceType=${encodeURIComponent(sourceType)}`);
  },

  resetDemoOnly() {
    return request('/api/demo/reset', { method: 'POST' });
  },
};
