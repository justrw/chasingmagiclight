const BASE = '/planner-api'

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    credentials: 'same-origin',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  me: () => request('/me'),
  logout: () => request('/logout', { method: 'POST' }),

  listTrips: () => request('/trips'),
  createTrip: (data) => request('/trips', { method: 'POST', body: JSON.stringify(data) }),

  list: (tripId, type) => request(`/trips/${tripId}/${type}`),
  create: (tripId, type, data) => request(`/trips/${tripId}/${type}`, { method: 'POST', body: JSON.stringify(data) }),
  update: (type, id, data) => request(`/${type}/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (type, id) => request(`/${type}/${id}`, { method: 'DELETE' }),

  listGearCatalog: () => request('/gear-catalog'),
  createGearCatalog: (data) => request('/gear-catalog', { method: 'POST', body: JSON.stringify(data) }),
  updateGearCatalog: (id, data) => request(`/gear-catalog/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  removeGearCatalog: (id) => request(`/gear-catalog/${id}`, { method: 'DELETE' }),
}
