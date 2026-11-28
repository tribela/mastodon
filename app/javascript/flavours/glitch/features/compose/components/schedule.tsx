import type React from 'react';
import { useCallback, useId, useState } from 'react';

import { FormattedMessage } from 'react-intl';

import { Button } from '@/flavours/glitch/components/button';
import { TextInput } from '@/flavours/glitch/components/form_fields';
import { PopoverMenuCard } from '@/flavours/glitch/components/menu/card';
import { useToggle } from '@/flavours/glitch/hooks/useToggle';
import CalendarTodayIcon from '@/material-icons/400-24px/calendar_today.svg?react';

import classes from '../styles.module.scss';

const MIN_OFFSET_MINUTES = 5;

function getMinDatetime() {
  const d = new Date();
  d.setMinutes(d.getMinutes() + MIN_OFFSET_MINUTES);
  d.setSeconds(0, 0);
  return d;
}

function toDatetimeLocal(isoString?: string | null) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getDefaultScheduleDatetime() {
  return toDatetimeLocal(getMinDatetime().toISOString());
}

function fromDatetimeLocal(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

interface ScheduleButtonProps {
  scheduledAt?: string | null;
  onScheduleChange: (scheduledAt: string | null) => void;
}

export const ScheduleButton: React.FC<ScheduleButtonProps> = ({
  scheduledAt,
  onScheduleChange,
}) => {
  const scheduledLabel = scheduledAt
    ? new Date(scheduledAt).toLocaleString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : '';

  const [isOpen, { onToggle, onFalse: close }] = useToggle(false);
  const [triggerElement, setTriggerElement] =
    useState<HTMLButtonElement | null>(null);

  return (
    <>
      <Button
        ref={setTriggerElement}
        size='sm'
        leadingIcon={CalendarTodayIcon}
        aria-expanded={isOpen}
        tooltip={{
          type: scheduledAt ? 'label' : 'description',
          text: scheduledAt ? (
            scheduledLabel
          ) : (
            <FormattedMessage
              id='compose_form.schedule'
              defaultMessage='Schedule'
            />
          ),
        }}
        onClick={onToggle}
      >
        {scheduledAt ? (
          scheduledLabel
        ) : (
          <FormattedMessage
            id='compose_form.schedule_immediate'
            defaultMessage='Now'
          />
        )}
      </Button>

      <PopoverMenuCard
        isOpen={isOpen}
        placement='bottom-start'
        strategy='fixed'
        reference={triggerElement}
        container={null}
        maxWidth={280}
        onClose={close}
      >
        <ScheduleDropdown
          scheduledAt={scheduledAt}
          onScheduleChange={onScheduleChange}
          onClose={close}
        />
      </PopoverMenuCard>
    </>
  );
};

const ScheduleDropdown: React.FC<{
  scheduledAt?: string | null;
  onScheduleChange: (scheduledAt: string | null) => void;
  onClose: () => void;
}> = ({ scheduledAt, onScheduleChange, onClose }) => {
  const [inputValue, setInputValue] = useState(
    () => toDatetimeLocal(scheduledAt) || getDefaultScheduleDatetime(),
  );

  const minDate = getMinDatetime();
  const minDatetime = toDatetimeLocal(minDate.toISOString());
  const minTimestamp = minDate.getTime();
  const parsedTime = fromDatetimeLocal(inputValue);
  const isTooEarly = parsedTime
    ? new Date(parsedTime).getTime() < minTimestamp
    : false;

  const handleInputChange: React.ChangeEventHandler<HTMLInputElement> =
    useCallback((e) => {
      setInputValue(e.target.value);
    }, []);

  const handleConfirm = useCallback(() => {
    const iso = fromDatetimeLocal(inputValue);
    if (iso && !isTooEarly) {
      onScheduleChange(iso);
    }
    onClose();
  }, [inputValue, isTooEarly, onScheduleChange, onClose]);

  const handleClear = useCallback(() => {
    onScheduleChange(null);
    onClose();
  }, [onScheduleChange, onClose]);

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> =
    useCallback(
      (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (!isTooEarly) handleConfirm();
        }
      },
      [isTooEarly, handleConfirm],
    );

  const inputId = useId();

  return (
    <div className={classes.scheduleDropdown}>
      <label htmlFor={inputId} className={classes.scheduleLabel}>
        <FormattedMessage
          id='compose_form.schedule_for'
          defaultMessage='Schedule for'
        />
      </label>

      <TextInput
        id={inputId}
        type='datetime-local'
        value={inputValue}
        min={minDatetime}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        autoFocus
      />

      {isTooEarly && (
        <span className={classes.scheduleWarning} role='alert'>
          <FormattedMessage
            id='compose_form.schedule_min_warning'
            defaultMessage='Must be at least 5 minutes from now'
          />
        </span>
      )}

      <div className={classes.scheduleActions}>
        <Button size='sm' variant='ghost' onClick={handleClear}>
          <FormattedMessage
            id='compose_form.clear_schedule'
            defaultMessage='Clear'
          />
        </Button>
        <Button
          size='sm'
          variant='solid'
          onClick={handleConfirm}
          disabled={!parsedTime || isTooEarly}
        >
          <FormattedMessage
            id='compose_form.set_schedule'
            defaultMessage='Set'
          />
        </Button>
      </div>
    </div>
  );
};
