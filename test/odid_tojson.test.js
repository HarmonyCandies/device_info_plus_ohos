'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dartPath = path.join(__dirname, '..', 'lib', 'src', 'ohos_device_info.dart');

function extractOhosDeviceInfoClass(source) {
  const start = source.indexOf('class OhosDeviceInfo extends');
  const end = source.indexOf('class OhosAccessUDIDInfo');
  assert.ok(start >= 0 && end > start, 'OhosDeviceInfo class not found');
  return source.slice(start, end);
}

function parseFromMapFields(classSrc) {
  const m = classSrc.match(
    /factory OhosDeviceInfo\.fromMap\([\s\S]*?return OhosDeviceInfo\._\(([\s\S]*?)\n    \);/,
  );
  assert.ok(m, 'fromMap factory not found');
  const fields = {};
  for (const match of m[1].matchAll(/(\w+):\s*map\['(\w+)'\][^\n]*/g)) {
    fields[match[1]] = match[2];
  }
  return fields;
}

function parseToJsonEntries(classSrc) {
  const m = classSrc.match(/Map<String, dynamic> toJson\(\) \{\s*return \{([\s\S]*?)\n    \};/);
  assert.ok(m, 'toJson not found');
  const entries = [];
  for (const match of m[1].matchAll(/'([^']+)':\s*(\w+)/g)) {
    entries.push({ key: match[1], field: match[2] });
  }
  return entries;
}

function fromMap(map, fields) {
  const info = {};
  for (const [field, key] of Object.entries(fields)) {
    const raw = map[key];
    info[field] = raw === undefined || raw === null ? '' : raw;
  }
  return info;
}

function toJson(info, entries) {
  const json = {};
  for (const { key, field } of entries) {
    json[key] = info[field];
  }
  return json;
}

test('fromMap with odid → toJson contains odid', () => {
  const classSrc = extractOhosDeviceInfoClass(fs.readFileSync(dartPath, 'utf8'));
  const fields = parseFromMapFields(classSrc);
  const entries = parseToJsonEntries(classSrc);

  assert.equal(fields.odid, 'odid', 'fromMap must read odid');
  assert.ok(
    entries.some((e) => e.key === 'odid' && e.field === 'odid'),
    'toJson must emit odid',
  );

  const odid = 'anon-odid-9f3c2a1b';
  const info = fromMap({ odid }, fields);
  const json = toJson(info, entries);

  assert.equal(info.odid, odid);
  assert.ok(Object.prototype.hasOwnProperty.call(json, 'odid'), 'toJson result missing odid key');
  assert.equal(json.odid, odid);
});
