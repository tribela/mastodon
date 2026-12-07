import { Link } from 'react-router-dom';

import { Avatar } from '@/flavours/legacy/components/avatar';
import { LinkedDisplayName } from '@/flavours/legacy/components/display_name';
import { EmojiHTML } from '@/flavours/legacy/components/emoji/html';
import { RelativeTimestamp } from '@/flavours/legacy/components/relative_timestamp';
import { onStatusLinksDisabled } from '@/flavours/legacy/components/status/hooks';
import { statusLink } from '@/flavours/legacy/components/status/utils';
import { selectAccountStatus } from '@/flavours/legacy/selectors/statuses';
import { useAppSelector } from '@/flavours/legacy/store';

import classes from './styles.module.scss';

export const ComposeReply: React.FC = () => {
  const replyId = useAppSelector(
    (state) => state.compose.get('in_reply_to') as null | string,
  );
  const status = useAppSelector((state) => selectAccountStatus(state, replyId));

  if (!status) {
    return;
  }

  return (
    <figure className={classes.reply}>
      <figcaption className={classes.replyAccount}>
        <Avatar
          account={status.account}
          className={classes.replyAvatar}
          withLink
        />

        <LinkedDisplayName
          displayProps={{ account: status.account, variant: 'simple' }}
        />

        <span className={classes.replyTime}>
          &nbsp;&bull;&nbsp;
          <Link to={statusLink(status)}>
            <RelativeTimestamp timestamp={status.created_at} />
          </Link>
        </span>
      </figcaption>

      <Link to={statusLink(status)} className={classes.replyText}>
        <EmojiHTML
          as='blockquote'
          cite={status.uri}
          htmlString={status.translation?.contentHtml ?? status.contentHtml}
          extraEmojis={status.emojis}
          lang={status.translation?.language ?? status.language}
          onElement={onStatusLinksDisabled}
        />
      </Link>
    </figure>
  );
};
