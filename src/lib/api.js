const API_BASE = (
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE
)
  || (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.PROD
    ? 'https://backend-aabn-report-mangement-system.onrender.com/api'
    : '/api');

let workspaceId = null;
export function setWorkspaceHeader(id) { workspaceId = id; }

export async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(workspaceId ? { 'X-Workspace-Id': workspaceId } : {}),
      ...headers,
    },
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const message = isJson ? data.message || 'Request failed' : 'Request failed';
    const error = isJson ? data.error : 'request_failed';
    throw Object.assign(new Error(message), { status: res.status, error, details: isJson ? data.details : undefined });
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  forgot: (email) => request('/auth/forgot', { method: 'POST', body: { email } }),
  resetVerify: (email, otp) => request('/auth/reset/verify', { method: 'POST', body: { email, otp } }),
  resetPassword: ({ otp, password, token }) => request('/auth/reset', { method: 'POST', body: { otp, password, token } }),
};

export const workspacesApi = {
  list: () => request('/workspaces'),
  create: (name) => request('/workspaces', { method: 'POST', body: { name } }),
  addMember: (workspace_id, user_id, role) => request('/workspaces/members', { method: 'POST', body: { workspace_id, user_id, role } }),
  listMembers: (workspaceId) => request(`/workspaces/${workspaceId}/members`),
  updateMember: (workspaceId, memberId, role) => request(`/workspaces/${workspaceId}/members/${memberId}`, { method: 'PUT', body: { role } }),
  removeMember: (workspaceId, memberId) => request(`/workspaces/${workspaceId}/members/${memberId}`, { method: 'DELETE' }),
};

export const activitiesApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.platform) qs.set('platform', params.platform);
    if (params.status) qs.set('status', params.status);
    if (params.startDate) qs.set('startDate', params.startDate);
    if (params.endDate) qs.set('endDate', params.endDate);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/activities${suffix}`);
  },
  create: (payload) => request('/activities', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/activities/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/activities/${id}`, { method: 'DELETE' }),
  patchMetrics: (id, metrics) => request(`/activities/${id}/metrics`, { method: 'PATCH', body: metrics }),
  stats: () => request('/activities/stats'),
  export: (format = 'json') => request(`/activities/export?format=${format}`),
  approve: (id) => request(`/activities/${id}/approve`, { method: 'POST' }),
  assign: (id, assignee_id) => request(`/activities/${id}/assign`, { method: 'POST', body: { assignee_id } }),
};

export const commentsApi = {
  list: (activityId) => request(`/activities/${activityId}/comments`),
  create: (activityId, body) => request(`/activities/${activityId}/comments`, { method: 'POST', body: { body } }),
  remove: (activityId, commentId) => request(`/activities/${activityId}/comments/${commentId}`, { method: 'DELETE' }),
};

export const goalsApi = {
  list: () => request('/goals'),
  create: (payload) => request('/goals', { method: 'POST', body: payload }),
  remove: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
  progress: () => request('/goals/progress'),
};

export const invitesApi = {
  list: (workspaceId) => request(`/invites/${workspaceId}/invites`),
  create: (workspaceId, body) => request(`/invites/${workspaceId}/invites`, { method: 'POST', body }),
  resend: (workspaceId, inviteId) => request(`/invites/${workspaceId}/invites/${inviteId}/resend`, { method: 'POST' }),
  revoke: (workspaceId, inviteId) => request(`/invites/${workspaceId}/invites/${inviteId}`, { method: 'DELETE' }),
  accept: (token, name, password) => request('/invites/accept', { method: 'POST', body: { token, name, password } }),
};

export const notificationsApi = {
  list: () => request('/notifications'),
  markRead: (id) => request(`/notifications/${id}/read`, { method: 'POST' }),
};

export function mapActivityFromServer(doc) {
  // Add id and formatted date for UI compatibility
  const timestamp = doc.timestamp ? new Date(doc.timestamp) : (doc.created_at ? new Date(doc.created_at) : null);
  const date = timestamp
    ? timestamp.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : '';
  return {
    ...doc,
    id: doc._id || doc.id,
    date,
  };
}


