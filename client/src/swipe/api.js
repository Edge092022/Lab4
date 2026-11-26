// Gọi API swipe (contract: docs/contracts.md §H3). HTTP lỗi → throw Error(message từ server).
async function request(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

export const fetchProfiles = (signal) => request('/api/profiles', { signal });

export const postSwipe = (profileId, direction) =>
  request('/api/swipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId, direction }),
  });

export const deleteSwipe = (id) => request(`/api/swipe/${encodeURIComponent(id)}`, { method: 'DELETE' });
