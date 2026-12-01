import test from 'node:test';
import assert from 'node:assert/strict';
import { AdminSessionStore, verifyAdminCredentials } from './auth';

test('verifyAdminCredentials accepts exact admin credentials and rejects invalid ones', () => {
  assert.equal(verifyAdminCredentials('admin', 'senha@12', {}), true);
  assert.equal(verifyAdminCredentials(' admin ', 'senha@12', {}), true);
  assert.equal(verifyAdminCredentials('admin', 'wrong', {}), false);
  assert.equal(verifyAdminCredentials('user', 'senha@12', {}), false);
  assert.equal(verifyAdminCredentials('', '', {}), false);
});

test('verifyAdminCredentials supports env override', () => {
  const customEnv = { ADMIN_USERNAME: 'gerente', ADMIN_PASSWORD: 'nova@99' };
  assert.equal(verifyAdminCredentials('gerente', 'nova@99', customEnv), true);
  assert.equal(verifyAdminCredentials('admin', 'senha@12', customEnv), false);
});

test('AdminSessionStore creates, validates, and revokes tokens', () => {
  const store = new AdminSessionStore(5000);
  const token = store.createSession();
  assert.equal(store.isValid(token), true);
  assert.equal(store.isValid('invalid-token'), false);
  store.revoke(token);
  assert.equal(store.isValid(token), false);
});
