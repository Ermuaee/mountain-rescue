'use client';
import { useCallback, useEffect, useState } from 'react';
import { DEMO_ROUTES, type Route } from '@/lib/routes';
import { listRoutes } from '@/lib/store';

export function useRoutes() {
  const [routes, setRoutes] = useState<Route[]>(DEMO_ROUTES);
  const [source, setSource] = useState<'db' | 'builtin'>('builtin');
  const reload = useCallback(async () => {
    const r = await listRoutes();
    setRoutes(r.routes.filter((x) => x.is_published !== false));
    setSource(r.source);
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { routes, source, reload };
}
