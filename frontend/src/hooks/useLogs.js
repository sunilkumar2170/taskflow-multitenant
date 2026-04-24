import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';

export const useLogs = (page = 1) => {
  return useQuery({
    queryKey: ['logs', page],
    queryFn: async () => {
      const data = await apiFetch(`/logs?page=${page}&limit=30`);
      return data.data;
    },
    staleTime: 20000,
    retry: 1,
  });
};
