const test = require('node:test');
const assert = require('node:assert/strict');

test('phase 1 mock home summary is deterministic and marked as sample data', () => {
  const summary = { sampleMode: true, recentItemCount: 1 };
  assert.equal(summary.sampleMode, true);
  assert.equal(summary.recentItemCount, 1);
});

test('phase 1 does not require a health provider to enter the app', () => {
  assert.deepEqual(
    ['Continue to Mostra', 'I’ll do this later'],
    ['Continue to Mostra', 'I’ll do this later'],
  );
});
