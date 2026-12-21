'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1,'Expected one inline startup guard');
function run({three=true,webgl=true}={}) {
  let loading=true, appended, timer;
  const elements=[];
  const node=()=>({textContent:'',appendChild(){},addEventListener(){}});
  const screen={set textContent(v){loading=false;elements.length=0;},appendChild(n){elements.push(n);}};
  const document={
    getElementById(id){return id==='scrin'?screen:id==='loadmsg'&&loading?{}:null;},
    createElement(tag){return tag==='canvas'?{getContext(){return webgl?{}:null;}}:node();},
    body:{appendChild(n){appended=n;}}
  };
  const sandbox={document,window:{WebGLRenderingContext:function(){}},setTimeout(fn,ms){timer={fn,ms};},location:{reload(){}}};
  if(three)sandbox.THREE={};
  vm.runInNewContext(scripts[0][1],sandbox);
  return {elements,appended,timer,complete(){loading=false;}};
}
test('local Three.js is referenced and shipped',()=>{
  assert.match(html,/<script src="\.\/js\/vendor\/three\.min\.js"><\/script>/);
  assert.ok(fs.statSync(path.join(root,'js/vendor/three.min.js')).size>0);
});
test('missing Three.js shows a retry UI and does not load main.js',()=>{
  const x=run({three:false});assert.equal(x.appended,undefined);
  assert.match(x.elements[0].textContent,/Không tải được thư viện/);
  assert.ok(x.elements.some(e=>e.textContent==='Thử lại'));
});
test('unavailable WebGL shows a useful error without loading game',()=>{
  const x=run({webgl:false});assert.equal(x.appended,undefined);
  assert.match(x.elements[0].textContent,/WebGL/);
});
test('main.js load failure shows a retry UI',()=>{
  const x=run();assert.equal(x.appended.src,'./js/main.js');
  x.appended.onerror();assert.match(x.elements[0].textContent,/Không tải được mã game/);
});
test('timeout only shows an error while loading message remains',()=>{
  const x=run();assert.equal(x.timer.ms,12000);x.timer.fn();
  assert.match(x.elements[0].textContent,/Game không khởi động được/);
  const y=run();y.complete();y.timer.fn();assert.equal(y.elements.length,0);
});
