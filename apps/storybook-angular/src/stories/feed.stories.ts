import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfFeed, FfFeedItem, type FeedEntry } from '@frankframework/ui-angular';
import { activity } from '../../../storybook-shared/data';

const meta: Meta = {
  title: 'Data display/Feed',
  component: FfFeed,
  decorators: [moduleMetadata({ imports: [FfFeedItem] })],
  render: () => {
    const items = signal(activity.slice(0, 5));
    return {
      props: {
        items,
        total: activity.length,
        title: (event: FeedEntry) => String(event['title']),
        more: () => items.set(activity.slice(0, items().length + 3)),
      },
      template: `<ff-feed aria-label="Activity" class="max-w-md" [items]="items()" [total]="total" [itemLabel]="title" (loadMore)="more()">
        <ng-template ff-feed-item let-event>
          <p class="text-body-strong">{{ event.title }}</p>
          <p class="text-body-small text-secondary">{{ event.when }}</p>
        </ng-template>
      </ff-feed>`,
    };
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
