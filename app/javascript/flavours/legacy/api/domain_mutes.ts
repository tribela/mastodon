import api, { getLinks } from '@/flavours/legacy/api';
import type { ApiDomainMuteJSON } from '@/flavours/legacy/api_types/domain_mute';

export const apiGetDomainmutes = async (url?: string) => {
  const response = await api().request<ApiDomainMuteJSON[]>({
    method: 'GET',
    url: url ?? '/api/v1/domain_mutes',
  });

  return {
    domains: response.data,
    links: getLinks(response),
  };
};
