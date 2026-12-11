import { expect, it, vi } from 'vitest';
import { deliverGrowthEvent } from '../src/lib/growth-events';
it('requires both deployment opt-in and explicit consent', () => {
  const send = vi.fn();
  const context = {
    enabled: false,
    consent: true,
    url: 'https://stainora.com/invite/#secret',
    send,
  };
  expect(deliverGrowthEvent('referred_landing', {}, context)).toBe(false);
  expect(
    deliverGrowthEvent('referred_landing', {}, { ...context, enabled: true, consent: false }),
  ).toBe(false);
  expect(send).not.toHaveBeenCalled();
});
it('strips tokens, identifiers, geometry, query parameters and referrers', () => {
  const send = vi.fn();
  const context = {
    enabled: true,
    consent: true,
    url: 'https://stainora.com/invite/?recovery=secret#invite-token',
    send,
  };
  expect(
    deliverGrowthEvent(
      'share_initiated',
      {
        channel: 'email',
        format: 'secret',
        token: 'secret',
        principal: 'person',
        geometry: [[1, 2]],
      } as any,
      context,
    ),
  ).toBe(true);
  expect(send).toHaveBeenCalledWith('share_initiated', {
    event_category: 'stainora',
    page_location: 'https://stainora.com/invite/',
    page_referrer: '',
    channel: 'email',
  });
  expect(deliverGrowthEvent('unknown-secret-event', {}, context)).toBe(false);
});
it('does not break product operations when an analytics adapter throws', () => {
  expect(
    deliverGrowthEvent(
      'credit_awarded',
      {},
      {
        enabled: true,
        consent: true,
        url: 'https://stainora.com/referrals/',
        send: () => {
          throw Error('offline');
        },
      },
    ),
  ).toBe(false);
});
