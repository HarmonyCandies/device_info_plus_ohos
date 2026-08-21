'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { getAccessUDIDInfo } = require('./standin/get_access_udid_info');

const etsPath = path.join(
  __dirname,
  '..',
  'ohos',
  'src',
  'main',
  'ets',
  'components',
  'plugin',
  'DeviceInfoPlusOhosPlugin.ets',
);

function throwingDeviceInfo() {
  const err = new Error('Permission denied. Required permission: ohos.permission.sec.ACCESS_UDID');
  err.code = 201;
  err.name = 'BusinessError';
  return {
    get serial() {
      throw err;
    },
    get udid() {
      throw err;
    },
  };
}

function captureResult() {
  const state = { completed: null };
  const result = {
    success(payload) {
      state.completed = { type: 'success', payload };
    },
    error(code, message) {
      state.completed = { type: 'error', code, message };
    },
  };
  return { state, result };
}

test('getAccessUDIDInfo completes MethodResult with error when serial/udid throw', () => {
  const { state, result } = captureResult();

  getAccessUDIDInfo(throwingDeviceInfo(), result);

  assert.notEqual(state.completed, null, 'MethodResult must be completed (Future must not hang)');
  assert.equal(state.completed.type, 'error');
  assert.equal(state.completed.code, '201');
  assert.match(state.completed.message, /ACCESS_UDID/);
});

test('getAccessUDIDInfo result.success on the happy path', () => {
  const { state, result } = captureResult();

  getAccessUDIDInfo({ serial: 'SN-1', udid: 'UDID-1' }, result);

  assert.notEqual(state.completed, null, 'MethodResult must be completed');
  assert.equal(state.completed.type, 'success');
  assert.deepEqual(state.completed.payload, { serial: 'SN-1', udid: 'UDID-1' });
});

test('ETS getAccessUDIDInfo wraps getters so MethodResult always completes', () => {
  const ets = fs.readFileSync(etsPath, 'utf8');
  const start = ets.indexOf('getAccessUDIDInfo');
  assert.ok(start >= 0, 'getAccessUDIDInfo not found');
  const end = ets.indexOf('else {', start);
  const block = ets.slice(start, end);

  assert.match(block, /try\s*\{/);
  assert.match(block, /catch\s*\(/);
  assert.match(block, /result\.success/);
  assert.match(block, /result\.error/);
  assert.match(block, /deviceInfo\.serial/);
  assert.match(block, /deviceInfo\.udid/);
});
