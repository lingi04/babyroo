import { BabyrooEvent } from './events';
import { visitInformation } from './visitorGuide';

test('shows same-day and future closures in Seoul and deduplicates reminder lines', () => {
  const event = {
    visitPolicy: {
      version: 1,
      closedDates: ['2026-12-08', '2026-12-06', '2026-12-07', '2026-02-30'],
      confirmationRequired: ['증빙 확인'],
    },
    visitNotes: [' 증빙 확인 ', '현장 발권 불가'],
  } as BabyrooEvent;
  expect(visitInformation(event, '2026-12-07').reminders).toEqual([
    '2026-12-07 휴무', '2026-12-08 휴무', '증빙 확인', '현장 발권 불가',
  ]);
});

test('uses legacy flags and notes when a policy version is unsupported', () => {
  const event = {
    guardianRequired: true,
    visitPolicy: { version: 2, booking: 'required' },
    visitNotes: ['현장 안내 확인'],
  } as BabyrooEvent;
  expect(visitInformation(event, '2026-12-07')).toMatchObject({
    guardian: true,
    booking: undefined,
    reminders: ['현장 안내 확인'],
  });
});
