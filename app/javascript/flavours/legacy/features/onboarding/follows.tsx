import { useEffect, useState, useCallback, useRef } from 'react';

import { FormattedMessage, useIntl, defineMessages } from 'react-intl';

import classNames from 'classnames';
import { Link } from 'react-router-dom';

import { Helmet } from '@unhead/react/helmet';
import { useDebouncedCallback } from 'use-debounce';

import { Button } from '@/flavours/legacy/components/button/redesign';
import { Column } from '@/flavours/legacy/components/column';
import { ColumnHeader as LegacyColumnHeader } from '@/flavours/legacy/components/column/header';
import { ColumnSearchHeader } from '@/flavours/legacy/components/column/search_header';
import { ColumnHeader } from '@/flavours/legacy/components/column_header';
import { isRedesignEnabled } from '@/flavours/legacy/utils/environment';
import PersonIcon from '@/material-icons/400-24px/person.svg?react';
import { fetchRelationships } from '@/flavours/legacy/actions/accounts';
import { importFetchedAccounts } from '@/flavours/legacy/actions/importer';
import { fetchSuggestions } from '@/flavours/legacy/actions/suggestions';
import { markAsPartial } from '@/flavours/legacy/actions/timelines';
import { apiRequest } from '@/flavours/legacy/api';
import type { ApiAccountJSON } from '@/flavours/legacy/api_types/accounts';
import { Account } from '@/flavours/legacy/components/account';
import ScrollableList from '@/flavours/legacy/components/scrollable_list';
import { useAppSelector, useAppDispatch } from '@/flavours/legacy/store';

const messages = defineMessages({
  title: {
    id: 'onboarding.follows.title',
    defaultMessage: 'Follow people to get started',
  },
  search: { id: 'onboarding.follows.search', defaultMessage: 'Search' },
  back: { id: 'onboarding.follows.back', defaultMessage: 'Back' },
});

type Mode = 'remove' | 'add';

export const Follows: React.FC<{
  multiColumn?: boolean;
}> = ({ multiColumn }) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector((state) => state.suggestions.isLoading);
  const suggestions = useAppSelector((state) => state.suggestions.items);
  const [searchAccountIds, setSearchAccountIds] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>('remove');
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    void dispatch(fetchSuggestions());

    return () => {
      dispatch(markAsPartial('home'));
    };
  }, [dispatch]);

  const handleSearchClick = useCallback(() => {
    setMode('add');
  }, [setMode]);

  const handleDismissSearchClick = useCallback(() => {
    setMode('remove');
    setIsSearching(false);
  }, [setMode, setIsSearching]);

  const searchRequestRef = useRef<AbortController>(null);

  const handleSearch = useDebouncedCallback(
    (value: string) => {
      if (searchRequestRef.current) {
        searchRequestRef.current.abort();
      }

      if (value.trim().length === 0) {
        setIsSearching(false);
        setSearchAccountIds([]);
        return;
      }

      setIsSearching(true);
      setIsLoadingSearch(true);

      searchRequestRef.current = new AbortController();

      void apiRequest<ApiAccountJSON[]>('GET', 'v1/accounts/search', {
        signal: searchRequestRef.current.signal,
        params: {
          q: value,
        },
      })
        .then((data) => {
          dispatch(importFetchedAccounts(data));
          dispatch(fetchRelationships(data.map((a) => a.id)));
          setSearchAccountIds(data.map((a) => a.id));
          setIsLoadingSearch(false);
          return '';
        })
        .catch(() => {
          setIsLoadingSearch(false);
        });
    },
    500,
    { leading: true, trailing: true },
  );

  let displayedAccountIds: string[];

  if (mode === 'add' && isSearching) {
    displayedAccountIds = searchAccountIds;
  } else {
    displayedAccountIds = suggestions.map(
      (suggestion) => suggestion.account_id,
    );
  }

  return (
    <Column
      bindToDocument={!multiColumn}
      label={intl.formatMessage(messages.title)}
    >
      {isRedesignEnabled() ? (
        <ColumnHeader
          withBackButton
          title={intl.formatMessage(messages.title)}
        />
      ) : (
        <LegacyColumnHeader
          title={intl.formatMessage(messages.title)}
          icon='person'
          iconComponent={PersonIcon}
          multiColumn={multiColumn}
        />
      )}

      <ColumnSearchHeader
        placeholder={intl.formatMessage(messages.search)}
        onBack={handleDismissSearchClick}
        onActivate={handleSearchClick}
        active={mode === 'add'}
        onSubmit={handleSearch}
      />

      <ScrollableList
        scrollKey='follow_recommendations'
        trackScroll={!multiColumn}
        bindToDocument={!multiColumn}
        showLoading={
          (isLoading || isLoadingSearch) && displayedAccountIds.length === 0
        }
        hasMore={false}
        isLoading={isLoading || isLoadingSearch}
        footer={
          <>
            {displayedAccountIds.length > 0 && <div className='spacer' />}

            <div className='column-footer'>
              {isRedesignEnabled() ? (
                <Button
                  variant='solid'
                  color='accent'
                  as='link'
                  to='/start/profile'
                >
                  <FormattedMessage
                    id='onboarding.follows.next'
                    defaultMessage='Next: Setup your profile'
                  />
                </Button>
              ) : (
                <Link
                  className={classNames(
                    'button',
                    !isRedesignEnabled() && 'button--block',
                  )}
                  to='/start/profile'
                >
                  <FormattedMessage
                    id='onboarding.follows.next'
                    defaultMessage='Next: Setup your profile'
                  />
                </Link>
              )}
            </div>
          </>
        }
        emptyMessage={
          mode === 'remove' ? (
            <FormattedMessage
              id='onboarding.follows.empty'
              defaultMessage='Unfortunately, no results can be shown right now. You can try using search or browsing the explore page to find people to follow, or try again later.'
            />
          ) : (
            <FormattedMessage
              id='lists.no_results_found'
              defaultMessage='No results found.'
            />
          )
        }
      >
        {displayedAccountIds.map((accountId) => (
          <Account
            id={accountId}
            key={accountId}
            withBio
            withMenu={false}
            reference='onboarding'
          />
        ))}
      </ScrollableList>

      <Helmet>
        <title>{intl.formatMessage(messages.title)}</title>
        <meta name='robots' content='noindex' />
      </Helmet>
    </Column>
  );
};

// eslint-disable-next-line import/no-default-export
export default Follows;
