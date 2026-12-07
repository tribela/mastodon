import { apiRequestGet } from '@/flavours/legacy/api';
import type { ApiAsyncRefreshJSON } from '@/flavours/legacy/api_types/async_refreshes';

export const apiGetAsyncRefresh = (id: string) =>
  apiRequestGet<ApiAsyncRefreshJSON>(`v1_alpha/async_refreshes/${id}`);
