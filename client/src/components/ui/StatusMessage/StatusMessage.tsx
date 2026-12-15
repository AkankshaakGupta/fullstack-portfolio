
import { Button } from '../Button/Button';
import styles from './StatusMessage.module.css';

type BaseStatusProps = {
  message: string;
  description?: string;
};

type StatusMessageProps =
  BaseStatusProps &
    (
      | {
          status: 'loading';
          onRetry?: never;
        }
      | {
          status: 'error';
          onRetry?: () => void;
        }
      | {
          status: 'empty';
          onRetry?: never;
        }
    );

export function StatusMessage(
  props: StatusMessageProps
) {
  const {
    status,
    message,
    description,
  } = props;

  return (
    <div
      className={[
        styles.container,
        styles[status],
      ].join(' ')}
    >
      {status === 'loading' && (
        <span
          className={styles.spinner}
          aria-hidden="true"
        />
      )}

      {status === 'error' && (
        <span
          className={styles.errorIcon}
          aria-hidden="true"
        >
          !
        </span>
      )}

      {status === 'empty' && (
        <span
          className={styles.emptyIcon}
          aria-hidden="true"
        >
          —
        </span>
      )}

      <div
        role={
          status === 'error'
            ? 'alert'
            : status === 'loading'
              ? 'status'
              : undefined
        }
        aria-live={
          status === 'error'
            ? 'assertive'
            : status === 'loading'
              ? 'polite'
              : undefined
        }
        aria-atomic={
          status === 'error' || status === 'loading'
            ? true
            : undefined
        }
      >
        <p className={styles.message}>
          {message}
        </p>

        {description && (
          <p className={styles.description}>
            {description}
          </p>
        )}
      </div>

      {props.status === 'error' &&
        props.onRetry && (
          <Button
            variant="primary"
            onClick={props.onRetry}
          >
            Try Again
          </Button>
        )}
    </div>
  );
}
