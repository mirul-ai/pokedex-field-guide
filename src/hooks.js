import { useEffect, useState } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title + ' | Pokédex Field Guide';
  }, [title]);
}

export function useAsync(task, keys) {
  const key = JSON.stringify(keys);

  const [state, set] = useState({
    status: 'loading',
    key
  });

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    set({
      status: 'loading',
      key
    });

    const timer = setTimeout(
      () => controller.abort(),
      15000
    );

    task(controller.signal)
      .then(data => {
        if (active) {
          set({
            status: 'ready',
            data,
            key
          });
        }
      })
      .catch(error => {
        if (active) {
          set({
            status: 'error',
            error,
            key
          });
        }
      })
      .finally(() => {
        clearTimeout(timer);
      });

    return () => {
      active = false;

      clearTimeout(timer);

      controller.abort();
    };
  }, keys);

  return state.key === key
    ? state
    : { status: 'loading' };
}