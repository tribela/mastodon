import { PureComponent } from 'react';

import { Helmet } from '@unhead/react/helmet';
import { Route } from 'react-router-dom';

import { Provider as ReduxProvider } from 'react-redux';

import { checkDeprecatedLocalSettings } from '@/flavours/legacy/actions/local_settings';
import { hydrateStore } from '@/flavours/legacy/actions/store';
import { connectUserStream } from '@/flavours/legacy/actions/streaming';
import { BodyScrollLock } from '@/flavours/legacy/hooks/useBodyScrollLock';
import ErrorBoundary from '@/flavours/legacy/components/error_boundary';
import { FocusTargetProvider } from '@/flavours/legacy/components/navigation_focus_target';
import { Router } from '@/flavours/legacy/components/router';
import UI from '@/flavours/legacy/features/ui';
import { IdentityContext, createIdentityContext } from '@/flavours/legacy/identity_context';
import { initialState, title as siteTitle } from '@/flavours/legacy/initial_state';
import { IntlProvider } from '@/flavours/legacy/locales';
import { store } from '@/flavours/legacy/store';
import { isProduction } from '@/flavours/legacy/utils/environment';

import { ScrollContext } from './scroll_container/scroll_context';

const title = isProduction() ? siteTitle : `${siteTitle} (Dev)`;

const hydrateAction = hydrateStore(initialState);

store.dispatch(hydrateAction);

// check for deprecated local settings
store.dispatch(checkDeprecatedLocalSettings());

export default class Mastodon extends PureComponent {
  identity = createIdentityContext(initialState);

  componentDidMount() {
    if (this.identity.signedIn) {
      this.disconnect = store.dispatch(connectUserStream());
    }
  }

  componentWillUnmount () {
    if (this.disconnect) {
      this.disconnect();
      this.disconnect = null;
    }
  }

  render () {
    return (
      <IdentityContext.Provider value={this.identity}>
        <IntlProvider>
          <ReduxProvider store={store}>
            <ErrorBoundary>
              <Router>
                <ScrollContext>
                  <FocusTargetProvider>
                    <Route path='/' component={UI} />
                  </FocusTargetProvider>
                </ScrollContext>
                <BodyScrollLock />
              </Router>

              <Helmet defaultTitle={title} titleTemplate={`%s - ${title}`} />
            </ErrorBoundary>
          </ReduxProvider>
        </IntlProvider>
      </IdentityContext.Provider>
    );
  }

}
