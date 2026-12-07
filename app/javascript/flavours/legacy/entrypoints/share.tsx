import { createRoot } from 'react-dom/client';

import { Provider } from 'react-redux';

import { fetchServer } from '@/flavours/legacy/actions/server';
import { hydrateStore } from '@/flavours/legacy/actions/store';
import { Router } from '@/flavours/legacy/components/router';
import { initializeEmoji } from '@/flavours/legacy/features/emoji';
import { Compose } from '@/flavours/legacy/features/standalone/compose';
import { initialState } from '@/flavours/legacy/initial_state';
import { IntlProvider } from '@/flavours/legacy/locales';
import { loadPolyfills } from '@/flavours/legacy/polyfills';
import ready from '@/flavours/legacy/ready';
import { store } from '@/flavours/legacy/store';

async function loaded() {
  const mountNode = document.getElementById('mastodon-compose');

  if (!mountNode) {
    return;
  }

  if (initialState) {
    store.dispatch(hydrateStore(initialState));
  }

  await store.dispatch(fetchServer());
  await initializeEmoji();

  const root = createRoot(mountNode);

  root.render(
    <IntlProvider>
      <Provider store={store}>
        <Router>
          <Compose />
        </Router>
      </Provider>
    </IntlProvider>,
  );
}

function main() {
  ready(loaded).catch((error: unknown) => {
    console.error(error);
  });
}

loadPolyfills()
  .then(main)
  .catch((error: unknown) => {
    console.error(error);
  });
