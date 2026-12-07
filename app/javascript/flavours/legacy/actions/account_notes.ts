import { apiSubmitAccountNote } from '@/flavours/legacy/api/accounts';
import { createDataLoadingThunk } from '@/flavours/legacy/store/typed_functions';

export const submitAccountNote = createDataLoadingThunk(
  'account_note/submit',
  ({ accountId, note }: { accountId: string; note: string }) =>
    apiSubmitAccountNote(accountId, note),
  (relationship) => ({ relationship }),
);
