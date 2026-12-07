import { apiGetFeaturedTags } from '@/flavours/legacy/api/accounts';
import { createDataLoadingThunk } from '@/flavours/legacy/store/typed_functions';

export const fetchFeaturedTags = createDataLoadingThunk(
  'accounts/featured_tags',
  ({ accountId }: { accountId: string }) => apiGetFeaturedTags(accountId),
);
