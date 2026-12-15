import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REPORT_REASONS, isAdminEmail, isReason } from '../lib/reports/reasons';

test('report reasons match the migration check list', () => {
  assert.deepEqual(REPORT_REASONS.map((r) => r.value), ['unclear_question', 'wrong_answer', 'unclear_explanation', 'missing_content', 'typo', 'other']);
  assert.ok(isReason('wrong_answer'));
  assert.ok(!isReason('spam'));
  assert.ok(!isReason(undefined));
});

test('admin emails come from ADMIN_EMAILS, case-insensitive', () => {
  process.env.ADMIN_EMAILS = ' Admin@Example.com , other@example.com';
  assert.ok(isAdminEmail('admin@example.com'));
  assert.ok(isAdminEmail('OTHER@example.com'));
  assert.ok(!isAdminEmail('someone@example.com'));
  assert.ok(!isAdminEmail(null));
  process.env.ADMIN_EMAILS = '';
  assert.ok(!isAdminEmail('admin@example.com'));
});
