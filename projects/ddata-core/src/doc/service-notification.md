# Notification Service

The `NotificationService` created for handle in-app notifications - especially, but not just error messages.

## How to use?

In your **app.module.ts**:

```typescript
import { Injector, NgModule } from '@angular/core';
import { DdataCoreModule, NotificationService } from '@netdjw/ddata-core';
import { environment } from 'src/environments/environment';

@NgModule({
  imports: [
    DdataCoreModule.forRoot(environment),
  ],
  providers: [
    NotificationService,
  ],
})
export class AppModule {
    static InjectorInstance: Injector;

  constructor(private injector: Injector) {
    AppModule.InjectorInstance = injector;
  }
}
```

Then in your service or component TypeScript file:
```typescript
export class MyClass {
  notificationService: NotificationServiceInterface = AppModule.InjectorInstance.get(NotificationService);

  myMethod() {
    // add a notification to the queue; it returns the created NotificationInterface
    const notification: NotificationInterface = this.notificationService.add(
      'Huston!',
      'We have a problem!',
      'danger'
    );
  }
}
```

## Notification options

| Name | Type | Default value | Description |
|------|------|---------------|---|
| `title` | `string` | | Title of the notification. |
| `text`  | `string` | | Message body of the notification. |
| `type`  | `NotificationType` | | Type of the message. For example: success, warning, info, danger. |
| `options.autoDeleteMs` | `number \| null` | `NOTIFICATION_CONFIG.autoDeleteMs` (`null`) | Milliseconds after which the notification is deleted automatically; `null` or `0` keeps it until it is removed. |
| `options.action` | `{ label: string; handler: () => void }` | | An optional action button; the displaying layer runs the handler, the service never does. |

Notifications are **not** deleted automatically by default. Enable it application-wide:

```typescript
providers: [{ provide: NOTIFICATION_CONFIG, useValue: { autoDeleteMs: 5000 } }]
```

Type possible values (based on Bootstrap):

- primary
- secondary
- success
- danger
- warning
- info
- light
- dark

## Notification service methods

### `add()`

You can add a new notifications to the service:

```typescript
this.notificationService.add('...', '...', 'danger', { autoDeleteMs: 2000 });
```

### `added()`

Emits every added notification exactly once:

```typescript
this.notificationService.added().subscribe((notification: NotificationInterface) => {
  // ...
});
```

### `remove()`

Deletes the given notification by identity:

```typescript
this.notificationService.remove(notification);
```

### `delete()`

You can delete a notification from the queue by index:

```typescript
this.notificationService.delete(5);
```

### `watch()` (deprecated)

Emits the whole, cumulated list after every change; prefer `added()`:

```typescript
this.notificationService.watch().pipe(
  map((notifications: Array<NotificationInterface>) => {
    // ...
  })
).subscribe();
```

## See also

If you want to use a fully-implemented notifiaction component based on this service, check the `@netdjw/ddata-ui-common` package.
