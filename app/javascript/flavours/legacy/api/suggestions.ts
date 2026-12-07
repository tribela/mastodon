import { apiRequestGet, apiRequestDelete } from '@/flavours/legacy/api';
import type { ApiSuggestionJSON } from '@/flavours/legacy/api_types/suggestions';

export const apiGetSuggestions = (limit: number) =>
  apiRequestGet<ApiSuggestionJSON[]>('v2/suggestions', { limit });

export const apiDeleteSuggestion = (accountId: string) =>
  apiRequestDelete(`v1/suggestions/${accountId}`);
