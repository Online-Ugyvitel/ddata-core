import { InjectionToken } from '@angular/core';

export interface NotificationConfigInterface {
  /**
   * Milliseconds after which a notification is deleted automatically; `null` or `0` keeps it until it is removed.
   */
  autoDeleteMs: number | null;
}

/**
 * Application-wide notification settings. By default notifications are not deleted automatically
 * (`{ autoDeleteMs: null }`); enable it with e.g. `{ provide: NOTIFICATION_CONFIG, useValue: { autoDeleteMs: 5000 } }`.
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export const NOTIFICATION_CONFIG = new InjectionToken<NotificationConfigInterface>(
  'NOTIFICATION_CONFIG',
  {
    providedIn: 'root',
    factory: (): NotificationConfigInterface => ({ autoDeleteMs: null })
  }
);
