import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async loader and tracks loading/error state.
 * `load` must be stable (wrap it in useCallback) and is re-run when its identity changes.
 */
export default function useAsyncData(load) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [state, setState] = useState({ data: null, error: null, loaded: null });

  const reload = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let active = true;

    load()
      .then((data) => {
        if (active) {
          setState({ data, error: null, loaded: { load, refreshKey } });
        }
      })
      .catch((error) => {
        if (!active || error.code === 'ERR_CANCELED') return;
        setState({ data: null, error, loaded: { load, refreshKey } });
      });

    return () => {
      active = false;
    };
  }, [load, refreshKey]);

  const loading =
    state.loaded === null ||
    state.loaded.load !== load ||
    state.loaded.refreshKey !== refreshKey;

  return { data: state.data, error: state.error, loading, reload };
}
