import { lazy, Suspense, useEffect } from 'react';

import { AlertsController } from '@/flavours/legacy/components/alerts_controller';
import { LoadingIndicator } from '@/flavours/legacy/components/loading_indicator';
import ComposeFormContainer from '@/flavours/legacy/features/compose/containers/compose_form_container';
import LoadingBarContainer from '@/flavours/legacy/features/ui/containers/loading_bar_container';
import ModalContainer from '@/flavours/legacy/features/ui/containers/modal_container';
import { isRedesignEnabled } from '@/flavours/legacy/utils/environment';

const ComposeLazyForm = lazy(() =>
  import('@/flavours/legacy/features/compose/redesign/index').then(
    ({ RedesignComposeForm }) => ({
      default: RedesignComposeForm,
    }),
  ),
);

export const Compose: React.FC = () => {
  return (
    <>
      {isRedesignEnabled() ? (
        <RedesignCompose />
      ) : (
        <ComposeFormContainer autoFocus withoutNavigation redirectOnSuccess />
      )}
      <AlertsController />
      <ModalContainer />
      <LoadingBarContainer className='loading-bar' />
    </>
  );
};

const RedesignCompose: React.FC = () => {
  useEffect(() => {
    document.documentElement.dataset.redesign = 'true';
    return () => {
      document.documentElement.dataset.redesign = 'false';
    };
  }, []);

  return (
    <Suspense fallback={<LoadingIndicator />}>
      <ComposeLazyForm autoFocus headless redirectOnSuccess />
    </Suspense>
  );
};

// eslint-disable-next-line import/no-default-export
export default Compose;
