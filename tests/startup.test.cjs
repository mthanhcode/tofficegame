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

// Chạy đúng đoạn script bảo vệ khởi động lấy từ index.html, trong môi trường DOM giả.
// Các bộ hẹn giờ được thu lại thay vì chạy thật, để test tua thời gian theo ý muốn.
function run({three=true,webgl=true}={}) {
  let loading=true, appended, timers=[];
  const elements=[];
  const loadmsg={textContent:'Đang tải văn phòng…'};
  const node=()=>({textContent:'',appendChild(){},addEventListener(){}});
  const screen={set textContent(v){loading=false;elements.length=0;},appendChild(n){elements.push(n);}};
  const document={
    getElementById(id){return id==='scrin'?screen:id==='loadmsg'&&loading?loadmsg:null;},
    createElement(tag){return tag==='canvas'?{getContext(){return webgl?{}:null;}}:node();},
    body:{appendChild(n){appended=n;}}
  };
  const sandbox={document,window:{WebGLRenderingContext:function(){}},
    setTimeout(fn,ms){timers.push({fn,ms});},location:{reload(){}}};
  if(three)sandbox.THREE={};
  vm.runInNewContext(scripts[0][1],sandbox);
  return {
    elements, loadmsg, timers,
    get appended(){return appended;},
    // tua tới đúng bộ hẹn giờ đặt ở mốc ms
    at(ms){const t=timers.find(t=>t.ms===ms);assert.ok(t,'không có bộ hẹn giờ ở mốc '+ms);t.fn();},
    // mã game về tới máy và bắt đầu chạy
    scriptArrived(){assert.ok(appended&&appended.onload,'chưa gắn onload');appended.onload();},
    // game vẽ xong màn hình tiêu đề
    complete(){loading=false;},
    heading(){return elements.length?elements[0].textContent:'';},
    hasRetry(){return elements.some(e=>e.textContent==='Thử lại');}
  };
}

test('local Three.js is referenced and shipped',()=>{
  assert.match(html,/<script src="\.\/js\/vendor\/three\.min\.js"><\/script>/);
  assert.ok(fs.statSync(path.join(root,'js/vendor/three.min.js')).size>0);
});

test('missing Three.js shows a retry UI and does not load main.js',()=>{
  const x=run({three:false});
  assert.equal(x.appended,undefined);
  assert.match(x.heading(),/Không tải được thư viện/);
  assert.ok(x.hasRetry());
});

test('unavailable WebGL shows a useful error without loading game',()=>{
  const x=run({webgl:false});
  assert.equal(x.appended,undefined);
  assert.match(x.heading(),/WebGL/);
});

test('main.js load failure shows a retry UI',()=>{
  const x=run();
  assert.equal(x.appended.src,'./js/main.js');
  x.appended.onerror();
  assert.match(x.heading(),/Không tải được mã game/);
  assert.ok(x.hasRetry());
});

// Hồi quy cho lỗi mạng chậm: bản trước hiện "Game không khởi động được" kèm nút
// Thử lại ngay ở giây 12 trong lúc mã vẫn đang tải. Bấm nút là tải lại 589 KB
// từ đầu rồi lại chậm y hệt, tạo vòng lặp không bao giờ vào được game.
test('slow download only reassures, and never offers retry while still loading',()=>{
  const x=run();
  x.at(12000);
  assert.equal(x.elements.length,0,'không được vẽ màn hình lỗi khi mã còn đang tải');
  assert.match(x.loadmsg.textContent,/vẫn đang tải/);
  assert.equal(x.hasRetry(),false,'không được cho nút Thử lại khi mã còn đang tải');
});

test('slow download that finishes late still boots with no error shown',()=>{
  const x=run();
  x.at(12000);           // mạng chậm, hiện dòng trấn an
  x.scriptArrived();     // mã về muộn
  x.complete();          // game vẽ xong màn hình tiêu đề
  x.at(8000);            // bộ đếm sau khi tải xong
  assert.equal(x.elements.length,0,'game chạy được thì không được hiện lỗi');
});

test('script that never arrives eventually offers retry',()=>{
  const x=run();
  x.at(12000);
  x.at(45000);
  assert.match(x.heading(),/Không tải được mã game/);
  assert.ok(x.hasRetry());
});

test('script that arrives but never boots reports a runtime error',()=>{
  const x=run();
  x.scriptArrived();
  x.at(8000);
  assert.match(x.heading(),/Game không khởi động được/);
  assert.match(x.elements[1].textContent,/đã tải xong nhưng không chạy được/);
  assert.ok(x.hasRetry());
});

test('late timers stay silent once the script arrived in time',()=>{
  const x=run();
  x.scriptArrived();
  x.complete();
  x.at(12000);
  x.at(45000);
  assert.equal(x.elements.length,0);
});
