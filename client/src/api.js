async function request(path = '', method = 'GET', body) {
  const res = await fetch(`/api/incidents${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.message || 'Cannot reach the server');
  return data;
}

export const api = {
  list: (filters) => request(`?${new URLSearchParams(filters)}`),
  stats: () => request('/stats'),
  create: (values) => request('', 'POST', values),
  update: (id, values) => request(`/${id}`, 'PUT', values),
  setStatus: (id, status) => request(`/${id}/status`, 'PATCH', { status }),
  remove: (id) => request(`/${id}`, 'DELETE'),
};
