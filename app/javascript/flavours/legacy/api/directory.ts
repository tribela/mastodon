import { apiRequestGet } from '@/flavours/legacy/api';
import type { ApiAccountJSON } from '@/flavours/legacy/api_types/accounts';

export const apiGetDirectory = (
  params: {
    order: string;
    local: boolean;
    offset?: number;
  },
  limit = 20,
) =>
  apiRequestGet<ApiAccountJSON[]>('v1/directory', {
    ...params,
    limit,
  });
