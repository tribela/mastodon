import { apiCreate, apiUpdate, apiGetLists } from '@/flavours/legacy/api/lists';
import type { List } from '@/flavours/legacy/models/list';
import { createDataLoadingThunk } from '@/flavours/legacy/store/typed_functions';

export const createList = createDataLoadingThunk(
  'list/create',
  (list: Partial<List>) => apiCreate(list),
);

export const updateList = createDataLoadingThunk(
  'list/update',
  (list: Partial<List>) => apiUpdate(list),
);

export const fetchLists = createDataLoadingThunk('lists/fetch', () =>
  apiGetLists(),
);
