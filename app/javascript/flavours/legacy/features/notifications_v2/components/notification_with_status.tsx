import { useMemo } from 'react';

import classNames from 'classnames';

import { replyComposeById } from '@/flavours/legacy/actions/compose_typed';
import { LinkedDisplayName } from '@/flavours/legacy/components/display_name';
import { isRedesignEnabled } from '@/flavours/legacy/utils/environment';
import {
  toggleReblog,
  toggleFavourite,
} from '@/flavours/legacy/actions/interactions';
import {
  navigateToStatus,
  toggleStatusSpoilers,
} from '@/flavours/legacy/actions/statuses';
import { Hotkeys } from '@/flavours/legacy/components/hotkeys';
import type { IconProp } from '@/flavours/legacy/components/icon';
import { Icon } from '@/flavours/legacy/components/icon';
import { Status } from '@/flavours/legacy/components/status';
import { getStatusHidden } from '@/flavours/legacy/selectors/filters';
import { useAppSelector, useAppDispatch } from '@/flavours/legacy/store';

import type { LabelRenderer } from './notification_group_with_status';

export const NotificationWithStatus: React.FC<{
  type: string;
  icon: IconProp;
  iconId: string;
  accountIds: string[];
  statusId: string | undefined;
  count: number;
  labelRenderer: LabelRenderer;
  unread: boolean;
}> = ({
  icon,
  iconId,
  accountIds,
  statusId,
  count,
  labelRenderer,
  type,
  unread,
}) => {
  const dispatch = useAppDispatch();

  const account = useAppSelector((state) =>
    state.accounts.get(accountIds.at(0) ?? ''),
  );
  const label = useMemo(
    () =>
      labelRenderer(
        <LinkedDisplayName displayProps={{ account, variant: 'simple' }} />,
        count,
      ),
    [labelRenderer, account, count],
  );

  const isPrivateMention = useAppSelector(
    (state) => state.statuses.getIn([statusId, 'visibility']) === 'direct',
  );

  const isFiltered = useAppSelector(
    (state) =>
      statusId &&
      getStatusHidden(state, { id: statusId, contextType: 'notifications' }),
  );

  const handlers = useMemo(
    () => ({
      open: () => {
        dispatch(navigateToStatus(statusId));
      },

      reply: () => {
        dispatch(replyComposeById({ statusId }));
      },

      boost: () => {
        dispatch(toggleReblog(statusId));
      },

      favourite: () => {
        dispatch(toggleFavourite(statusId));
      },

      toggleHidden: () => {
        // TODO: glitch-soc is different and needs different handling of CWs
        dispatch(toggleStatusSpoilers(statusId));
      },
    }),
    [dispatch, statusId],
  );

  if (!statusId || isFiltered) return null;

  return (
    <Hotkeys handlers={handlers}>
      <div
        role='button'
        className={classNames(
          `notification-ungrouped focusable notification-ungrouped--${type}`,
          {
            'notification-ungrouped--unread': unread,
            'notification-ungrouped--direct': isPrivateMention,
            'notification-ungrouped--redesign':
              isRedesignEnabled() && isRedesignEnabled(),
          },
        )}
        tabIndex={0}
      >
        <h2 className='notification-ungrouped__header'>
          <div className='notification-ungrouped__header__icon'>
            <Icon icon={icon} id={iconId} />
          </div>
          <span>{label}</span>
        </h2>

        <Status
          id={statusId}
          contextType='notifications'
          withDismiss
          skipPrepend
          avatarSize={40}
          unfocusable
        />
      </div>
    </Hotkeys>
  );
};
