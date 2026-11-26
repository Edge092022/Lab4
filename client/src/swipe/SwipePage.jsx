import { useEffect, useState } from 'react';
import SwipeDeck from './SwipeDeck.jsx';
import { fetchProfiles, postSwipe, deleteSwipe } from './api.js';

const API = { postSwipe, deleteSwipe };

export default function SwipePage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    (async () => {
      try {
        const data = await fetchProfiles(signal);
        if (!signal.aborted) setProfiles(data);
      } catch (err) {
        if (!signal.aborted) setError(err.message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, []);

  return (
    <section aria-labelledby="swipe-heading">
      <h2 id="swipe-heading">Hẹn Hò Nhưng Không Yêu</h2>
      {loading ? (
        <p aria-busy="true" aria-live="polite">
          Đang tải hồ sơ…
        </p>
      ) : error ? (
        <p role="alert">Không tải được hồ sơ: {error}</p>
      ) : (
        <SwipeDeck profiles={profiles} api={API} />
      )}
    </section>
  );
}
