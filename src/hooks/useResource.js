import { useEffect, useState } from 'react';
import { request } from '../api.js';

export default function useResource(path) {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    request(path, { signal: controller.signal })
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ loading: false, data: null, error });
      });
    return () => controller.abort();
  }, [path]);

  return state;
}