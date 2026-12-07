import { apiRequestPut } from '@/flavours/legacy/api';
import type { ApiMediaAttachmentJSON } from '@/flavours/legacy/api_types/media_attachments';

export const apiUpdateMedia = (
  id: string,
  params?: { description?: string; focus?: string },
) => apiRequestPut<ApiMediaAttachmentJSON>(`v1/media/${id}`, params);
