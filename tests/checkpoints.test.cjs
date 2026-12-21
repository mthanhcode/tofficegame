'use strict';
// Exercise the actual Phase 2 functions in isolation without a browser/DOM.
// This is deliberately not a substitute for browser or full gameplay tests.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'js/main.js'), 'utf8');
const from = source.indexOf("const SAVE_KEY=");
const to = source.indexOf('/* ================= ĐIỀU KHIỂN', from);
assert.ok(from >= 0 && to > from, 'Checkpoint code boundaries changed: update test harness');
const KEY = 'tofficegame.save.v1';
const defaults = {
  day: 0, e: 80, s: 20, r: 50, st: {coffee: 0, meet: 0, emoi: 0, ot: 0, ev: 0},
  aff: {boss: 50, minh: 50, linh: 50, hanh: 50, khoa: 50, na: 50, nam: 50, phong: 50, ngan: 50},
  flags: {}, used: new Set(), yog: false, haiN: 0, fired: new Set()
};
const plain = x => JSON.parse(JSON.stringify(x));
function harness({blocked = false} = {}) {
  const data = new Map(), warnings = [], state = {...structuredClone(defaults)};
  const sandbox = {
    S: state, DAYS: Array(5).fill({}), AFFN: Object.keys(defaults.aff),
    clamp: (v,a,b) => Math.max(a, Math.min(b,v)),
    window: {}, toast: s => warnings.push(s),
    localStorage: {
      setItem(k,v) { if (blocked) throw Error('blocked'); data.set(k,v); },
      getItem(k) { if (blocked) throw Error('blocked'); return data.get(k) ?? null; },
      removeItem(k) { if (blocked) throw Error('blocked'); data.delete(k); }
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(source.slice(from,to) + '\nthis.api={snapshot,save,loadSave,clearSave,applySave,validateSave};', sandbox);
  return {api:sandbox.api, state, data, warnings};
}
test('round trip preserves all 10 checkpoint fields, including yog and haiN', () => {
  const {api,state,data} = harness();
  Object.assign(state,{day:2,e:41,s:32,r:63,st:{coffee:3,meet:2,emoi:1,ot:25,ev:5},aff:{...defaults.aff,boss:72},flags:{boss_left:0},used:new Set(['boss_emoi','chain:minh_repay']),yog:true,haiN:3});
  const expected = plain(api.snapshot());
  assert.equal(api.save(),true);
  assert.equal(JSON.parse(data.get(KEY)).v,1);
  const restored=plain(api.loadSave());
  for(const k of ['day','e','s','r','st','aff','flags','used','yog','haiN']) assert.deepEqual(restored[k],expected[k],k);
  api.applySave(restored);
  assert.deepEqual([...state.used],expected.used);
  assert.equal(state.yog,true); assert.equal(state.haiN,3);
});
test('unknown schema version and malformed JSON are ignored', () => {
  const {api,data}=harness();
  for(const raw of ['not-json',JSON.stringify({v:99,day:1})]) {data.set(KEY,raw);assert.equal(api.loadSave(),null);}
});
test('invalid day cannot skip to a later day', () => {
  const {api,data}=harness();
  for(const day of [-1,5,999,1.5,'2',null]) {
    data.set(KEY,JSON.stringify({v:1,day,e:80}));
    assert.equal(api.loadSave(),null,'invalid day '+String(day));
  }
});
test('invalid optional fields have safe defaults', () => {
  const {api}=harness();
  const d=plain(api.validateSave({v:1,day:1,e:'x',s:-5,r:125,aff:null,yog:'false',haiN:'3',used:[4,'boss_emoi']}));
  assert.equal(d.e,80);assert.equal(d.s,0);assert.equal(d.r,100);
  assert.deepEqual(d.aff,defaults.aff);
  assert.equal(d.yog,false);assert.equal(d.haiN,0);
  assert.deepEqual(d.used,['boss_emoi']);
});
test('clear removes checkpoint; blocked storage warns once without throwing', () => {
  const x=harness(); x.api.save(); x.api.clearSave(); assert.equal(x.api.loadSave(),null);
  const y=harness({blocked:true});
  assert.equal(y.api.save(),false);assert.equal(y.api.save(),false);
  assert.equal(y.warnings.length,1);assert.equal(y.api.loadSave(),null);
});
