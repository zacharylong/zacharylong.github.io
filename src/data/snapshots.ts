// Fictional August headcounts for the portfolio illustration and interactive demo.
export const snapshots = [
  3120, 3131, 3170, 3220, 3242, 3241, 3260, 3310, 3378, 3415,
  3423, 3470, 3395, 3414, 3472, 3540, 3570, 3611, 3660, 3668,
  3680, 3720, 3785, 3801, 3843, 3902, 3948, 3951, 3960, 3980, 4012,
];
export const days = snapshots.map((count, index) => ({
  count: count.toLocaleString('en-US'),
  date: 'Aug ' + (index + 1),
  change: index === 0 ? '—' : (count - snapshots[index-1]).toLocaleString('en-US', { signDisplay:'exceptZero' }),
  x: 100 * index / (snapshots.length - 1),
  y: 100 * (4100 - count) / (4100 - 3000),
}));
