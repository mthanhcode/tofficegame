/*! Văn phòng đáng sợ (tofficegame)
 *  Copyright (C) 2026 mthanhcode
 *
 *  Chương trình này là phần mềm tự do: bạn được phát hành lại và/hoặc sửa đổi
 *  theo các điều khoản của GNU Affero General Public License, do Free Software
 *  Foundation công bố, phiên bản 3 hoặc (tuỳ bạn chọn) bất kỳ phiên bản sau nào.
 *  Chương trình được phát hành với hy vọng có ích, nhưng KHÔNG CÓ BẢO HÀNH.
 *  Xem GNU Affero General Public License để biết chi tiết: tệp LICENSE trong
 *  dự án, hoặc <https://www.gnu.org/licenses/>.
 *
 *  Mã nguồn: https://github.com/mthanhcode/tofficegame
 */
{
const $=id=>document.getElementById(id);
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= ÂM THANH (tổng hợp, nhẹ nhàng) ================= */
const AU={ctx:null,m:null,on:true,nb:null,
  init(){
    if(this.ctx)return;
    try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();}catch(e){return;}
    const c=this.ctx;this.m=c.createGain();this.m.gain.value=this.on?0.7:0;this.m.connect(c.destination);
    const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.nb=b;
    const bl=c.createBuffer(1,len*2,c.sampleRate),bd=bl.getChannelData(0);let last=0;
    for(let i=0;i<bd.length;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;bd[i]=last*3.5;}
    const s=c.createBufferSource();s.buffer=bl;s.loop=true;
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;
    const g=c.createGain();g.gain.value=0.05;s.connect(lp);lp.connect(g);g.connect(this.m);s.start();
  },
  resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();},
  setOn(v){this.on=v;if(this.m)this.m.gain.setTargetAtTime(v?0.7:0,this.ctx.currentTime,0.05);},
  noise(dur,f,q,vol,type,t0){
    if(!this.ctx)return;const c=this.ctx,t=c.currentTime+(t0||0);
    const s=c.createBufferSource();s.buffer=this.nb;const fl=c.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q;
    const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(fl);fl.connect(g);g.connect(this.m);s.start(t,Math.random()*1.5,dur+0.05);
  },
  tone(f,dur,vol,type,t0,f2){
    if(!this.ctx)return;const c=this.ctx,t=c.currentTime+(t0||0);
    const o=c.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(this.m);o.start(t);o.stop(t+dur+0.05);
  },
  key(){this.noise(0.03,rand(2200,4200),3,0.05);},
  step(){this.noise(0.05,170,1,0.03,'lowpass');},
  ping(){this.tone(880,0.18,0.045);this.tone(1320,0.25,0.035,'sine',0.09);},
  click(){this.tone(600,0.05,0.035,'triangle');},
  good(){this.tone(523,0.2,0.045);this.tone(659,0.2,0.045,'sine',0.08);this.tone(784,0.35,0.045,'sine',0.16);},
  bad(){this.tone(220,0.45,0.055,'triangle',0,150);},
  ring(){for(let i=0;i<6;i++)this.tone(1180+(i%2)*160,0.07,0.008,'square',i*0.1);},
  printer(){for(let i=0;i<10;i++)this.noise(0.09,900+(i%2)*300,2,0.03,'bandpass',i*0.11);},
  coffee(){for(let i=0;i<14;i++)this.noise(0.06,rand(300,700),4,0.035,'bandpass',i*0.09+Math.random()*0.03);},
  chord(){[392,494,587].forEach((f,i)=>this.tone(f,1.2,0.04,'sine',i*0.06));}
};

/* ================= NHÂN VẬT ================= */
const PEOPLE={
  boss:{trait:'Nhiệt tình, hứa nhiều. Bị kẹp giữa sếp trên và nhân viên dưới.',name:'Anh Long',role:'Trưởng phòng',col:'#3a4d73',look:{shirt:0x34466b,pants:0x23272f,hair:0x1b1b1b,skin:0xe2b48c,tie:0xc0392b},seat:[11.5,-9.2,0],mobile:true},
  minh:{trait:'Xởi lởi, hay nhờ vả, nhưng không ác ý bao giờ.',name:'Minh',role:'Đồng nghiệp "nhờ tí"',col:'#e67e22',look:{shirt:0xe67e22,pants:0x34495e,hair:0x3b2416,skin:0xe8c09a},seat:[5,-0.5,0],mobile:true},
  linh:{trait:'Nguyên tắc đến mức cứng nhắc. Và chị có lý do.',name:'Chị Linh',role:'Kế toán',col:'#d9577e',look:{shirt:0xd9577e,pants:0x2c2c34,hair:0x2a1a10,skin:0xf0c9a6,long:1},seat:[-4,-0.5,0],mobile:true},
  na:{trait:'Hồn nhiên, hỏi nhiều, học rất nhanh.',name:'Bé Na',role:'Thực tập sinh',col:'#e5b800',look:{shirt:0xf2c94c,pants:0x5d7aa8,hair:0x4a2e1c,skin:0xf3d0ae,long:1},seat:[-1,-0.5,0],mobile:true},
  hanh:{trait:'Lúc nào cũng mỉm cười. Lúc nào cũng "ghi nhận".',name:'Chị Hạnh',role:'Nhân sự (HR)',col:'#8e5cc4',look:{shirt:0x8e5cc4,pants:0x2e2a36,hair:0x161010,skin:0xeec5a0,long:1},seat:[-4,5.5,Math.PI],mobile:true},
  khoa:{trait:'Nói cộc lốc nhưng tử tế hơn tất cả.',name:'Anh Khoa',role:'IT',col:'#27ae60',look:{shirt:0x27ae60,pants:0x2b2b2b,hair:0x101010,skin:0xd9a77f},seat:[12.5,7.6,0],mobile:true},
  mai:{trait:'Luôn đang gọi khách. Luôn thiếu 2 hợp đồng.',name:'Chị Mai',role:'Sales',col:'#16a3b5',look:{shirt:0x16a3b5,pants:0x30343c,hair:0x5a3420,skin:0xf0c9a6,long:1},seat:[-1,5.5,Math.PI]},
  duc:{trait:'Luôn "online". Nghĩa là đừng hỏi gì.',name:'Anh Đức',role:'Sales',col:'#7f8c8d',look:{shirt:0xbdc3c7,pants:0x2c3e50,hair:0x222222,skin:0xe0b088,tie:0x2c3e50},seat:[5,5.5,Math.PI]},
  ngan:{name:'Chị Ngân',role:'Marketing',col:'#9b5de5',trait:'Sắc sảo, châm chọc nhẹ. Chỉ làm việc qua email, vì email có lưu vết.',look:{shirt:0x9b5de5,pants:0x24262c,hair:0x1c1410,skin:0xf2cba8,long:1},seat:[11,-0.5,0],mobile:true},
  nam:{trait:'Kiệm lời. Biết mọi chuyện trong công ty, kể rất ít.',name:'Anh Nam',role:'Nhân viên 12 năm',col:'#6b7b8c',look:{shirt:0x6b7b8c,pants:0x3a3f46,hair:0x2a2a2a,skin:0xd8a87f},seat:[2,5.5,Math.PI],mobile:true},
  phong:{trait:'Nói to, tự tin, sống bằng những lời hứa với khách.',name:'Anh Phong',role:'Sales top',col:'#c79a1e',look:{shirt:0xf4f4f4,pants:0x1f2630,hair:0x171717,skin:0xe8bb8e,tie:0xd4af37},seat:[8,-0.5,0],mobile:true},
  tu:{trait:'Buông một câu rồi đi. Câu nào cũng đúng một cách khó chịu.',name:'Cô Tư',role:'Lao công, 20 năm ở đây',col:'#3f7f5f',look:{shirt:0x4a8f6d,pants:0x3b4650,hair:0x9aa0a6,skin:0xd2a87e,long:1},seat:[-12.5,8.3,Math.PI],mobile:true},
  bay:{trait:'Hoài niệm thời công ty chỉ có sáu người.',name:'Chú Bảy',role:'Bảo vệ',col:'#2f4a6b',look:{shirt:0x2f4a6b,pants:0x23272f,hair:0x8a8f95,skin:0xcfa078},seat:[2.4,9.0,Math.PI]},
  tung:{trait:'Nói ít. Mỗi câu nghe như một câu trích dẫn.',name:'Sếp Tùng',role:'Giám đốc',col:'#1c2432',look:{shirt:0x1c2432,pants:0x15171c,hair:0x33332f,skin:0xdcae86,tie:0x8e2b2b},seat:[-3,9.3,Math.PI],mobile:true,ghost:true},
  hai:{name:'Anh Hải',role:'Đã nghỉ việc',col:'#5b6270'},
  phone:{name:'Điện thoại',role:'Tin nhắn mới',col:'#14181f'},
  sys:{name:'Văn phòng',role:'Chuyện thường ngày',col:'#5b6270'}
};
const CHAT={
  boss:['Cố lên em, công ty là gia đình mà.','Anh tin em làm được. Anh chưa biết là việc gì, nhưng anh tin.','Em nhớ cập nhật tiến độ lên group nhé, cả tối qua anh không thấy ai nói gì.','Sếp Tùng vừa hỏi anh về tiến độ. Anh bảo "đang chạy tốt". Em giúp anh làm nó thành sự thật nhé.'],
  minh:['Ê nghe đồn sắp tái cấu trúc đấy. Đừng nói ai nhé. Tớ mới kể có 9 người thôi.','Tối nay tớ chạy deadline, nhưng giờ thì đi cà phê đã.','Bạn có sạc Type-C không? Tớ mượn từ tháng trước rồi trả luôn một thể.'],
  linh:['Em nhớ nộp chứng từ trước ngày 25. Ngày 26 là chị không quen em nữa.','Hóa đơn phải có mã số thuế em ạ. Hóa đơn trà sữa thì không tính.','Điều hòa lạnh quá, em có thấy lạnh không? Không à? Lạ nhỉ.'],
  na:['Anh/chị ơi, ở công ty có được mang mèo đi làm không ạ?','Em vừa lỡ bấm "Trả lời tất cả"... Chắc không sao đâu nhỉ?','Em đi thực tập để học hỏi, mà hôm nay em học được cách thay mực máy in.'],
  hanh:['Em nhớ chấm công nhé, hôm qua em quên rồi đó.','Tuần sau có buổi workshop "Hạnh phúc nơi công sở", bắt buộc tham gia nha em.','Chị đang cập nhật sơ đồ tổ chức. Em là ô nhỏ nhất bên trái nhé.'],
  khoa:['Em thử tắt đi bật lại chưa?','Mật khẩu wifi đổi rồi. Mật khẩu mới dán ở... à anh quên dán.','Đừng cắm cái quạt mini vào ổ của máy chủ nữa nhé. Anh nói Minh đấy.'],
  mai:['Chị đang gọi khách, em nói nhỏ thôi nhé.','KPI tháng này chị còn thiếu 2 hợp đồng và 1 phép màu.','Ai ăn mất hộp bánh của chị thế nhỉ.'],
  duc:['Anh đang "online", nghĩa là anh không muốn nói chuyện.','Thứ Sáu rồi à? À không, mới thứ Ba.','Họp xong anh mới biết họp để làm gì.'],
  ngan:['Caption chị viết ba tiếng. Sếp sửa thành "Hãy liên hệ ngay hôm nay!!!".','Chị không trao đổi miệng với phòng Sales. Chị gửi email. Có lưu vết.','Em cần gì cứ nói thẳng. Chị dị ứng câu "chị ơi em hỏi tí".','Bên đó bảo "cứ làm đi rồi tính". Chị nghe câu đó 400 lần rồi.'],
  nam:['Cái máy in này anh thay mực từ hồi nó còn bảo hành.','Em mới vào à? Ừ. Anh cũng từng mới vào.','Đừng hỏi anh vì sao. Hỏi nhiều mệt lắm.','Anh ngồi chỗ này 12 năm. Cái ghế biết anh rõ hơn vợ anh.'],
  phong:['Chốt deal là phải lì. Lì hơn cả khách.','Tháng này anh đạt 140% KPI. Em hỏi cách à? Không có cách đâu.','Anh vừa gọi 47 cuộc. Hai cuộc người ta nghe máy.'],
  tu:['Cô lau cái bàn kia 20 năm rồi. Đã có 9 người ngồi đó.','Tối qua cô thấy đèn phòng này còn sáng lúc 11 giờ. Ai mà khổ vậy không biết.','Mấy đứa cứ ngồi mãi không đứng dậy, lưng hỏng hết con ạ.','Công ty đổi tên ba lần rồi đó. Cái chổi của cô thì vẫn vậy.'],
  bay:['Chú tắt đèn lúc 8 giờ nhé. Đừng để chú đợi.','Cháu là người thứ ba về muộn tuần này.','Hồi xưa 5 giờ là cả tòa nhà trống trơn. Giờ thì…'],
  tung:['Em làm ở đây lâu chưa? À, anh hỏi vậy thôi.','Công ty mình năm nay sẽ bứt phá. Anh cảm nhận được điều đó.','Em cứ làm việc bình thường đi, đừng để ý đến anh.']
};

/* ================= KỊCH BẢN 5 NGÀY ================= */
const DAYS=[
 {name:'Thứ Hai',sub:'Đầu tuần, việc gì cũng "gấp".',tasks:[
   {id:'d1',type:'desk',name:'Viết báo cáo tuần',need:100},
   {id:'p1',type:'zone',zone:'printer',name:'In tài liệu cho cuộc họp',ev:'printer_jam'},
   {id:'m1',type:'meet',zone:'meeting',at:600,name:'Họp giao ban lúc 10:00 (phòng họp)',ev:'meeting_long'}],
  script:[[495,'boss_emoi'],[565,'minh_help'],[705,'lunch'],[1035,'boss_late']]},
 {name:'Thứ Ba',sub:'Ngày của giấy tờ và máy móc.',tasks:[
   {id:'d2',type:'desk',name:'Sửa slide cho khách hàng',need:90},
   {id:'l2',type:'npc',npc:'linh',name:'Nộp chứng từ cho chị Linh',ev:'linh_invoice'},
   {id:'i2',type:'zone',zone:'it',name:'Mang laptop ra góc IT',ev:'it_laptop'}],
  script:[[530,'reply_all'],[690,'birthday'],[900,'aircon']]},
 {name:'Thứ Tư',sub:'Khách hàng "góp ý nhẹ".',tasks:[
   {id:'d3',type:'desk',name:'Hoàn thiện báo cáo FINAL',need:110},
   {id:'m3',type:'meet',zone:'meeting',at:840,name:'Họp online với khách lúc 14:00',ev:'mic_on'},
   {id:'s3',type:'zone',zone:'boss',name:'Xin chữ ký ở phòng sếp',ev:'boss_sign'}],
  script:[[580,'client_change'],[960,'wifi']]},
 {name:'Thứ Năm',sub:'Mùa đánh giá. Ai cũng cười hơi gượng.',tasks:[
   {id:'d4',type:'desk',name:'Tổng hợp số liệu quý',need:110},
   {id:'p4',type:'zone',zone:'printer',name:'In hợp đồng 3 bản',ev:'printer_jam'},
   {id:'k4',type:'meet',zone:'boss',at:900,name:'Đánh giá KPI lúc 15:00 (phòng sếp)',ev:'kpi'}],
  script:[[545,'hr_survey'],[1030,'boss_late']]},
 {name:'Thứ Sáu',sub:'Cuối tuần ở rất gần. Rất gần thôi.',tasks:[
   {id:'d5',type:'desk',name:'Chốt số liệu tuần',need:100},
   {id:'n5',type:'npc',npc:'na',name:'Kèm bé Na viết email cho khách',ev:'intern_na'},
   {id:'m5',type:'meet',zone:'meeting',at:960,name:'Họp tổng kết lúc 16:00',ev:'meeting_fri'}],
  script:[[560,'teambuilding'],[1040,'boss_late']]}
];
const RANDOM=['minh_help','aircon','reply_all','wifi','intern_q','hr_survey','birthday','client_change'];
const DESK=['excel_crash','final_v7','client_change'];

/* Mỗi tình huống: who = người nói; ch = lựa chọn; fx: e năng lượng, s stress, r uy tín, t phút, w tiến độ việc ở bàn */
const EV={
 boss_emoi:{who:'phone',emoi:1,text:'Anh Long: "Em ơi"\n(đang nhập…)\n(ngừng nhập)\n(đang nhập…)',ch:[
  {t:'"Dạ anh ơi?"',fx:{s:6,t:15},r:'15 phút sau: "À thôi, anh tự làm rồi." Bạn vừa lo lắng 15 phút miễn phí.'},
  {t:'Giả vờ chưa đọc',fx:{s:3,r:-5},r:'Sếp thấy dòng "Đã xem" từ 15 phút trước. Không khí trong group bỗng lạnh hơn điều hòa.'},
  {t:'Gọi điện luôn cho nhanh',fx:{s:4,r:2},r:'Sếp không nghe máy. Rồi nhắn: "Sao gọi anh? Có gì nhắn đi em."'}]},
 printer_jam:{who:'sys',text:'Máy in báo: "Kẹt giấy ở khay 2."\nMáy in này không có khay 2.',ch:[
  {t:'Mở hết các nắp ra lục',fx:{t:15,e:-5,s:3},r:'Bạn rút ra một tờ giấy nhàu… và một tờ menu trà sữa từ năm 2019. Máy in chạy lại.'},
  {t:'Gọi anh Khoa IT',fx:{t:25,s:4},r:'Anh Khoa đến, vỗ vào máy in đúng một cái. Nó chạy. Bạn thấy mình hơi vô dụng.'},
  {t:'Đá nhẹ vào máy in',rnd:[[0.5,{s:-5,t:2},'Máy in rùng mình rồi in ngoan ngoãn. Bạo lực đôi khi là câu trả lời.'],[0.5,{s:8,t:15},'Máy in kêu "bíp bíp" và in ra 40 trang giấy trắng. Bạn in lại, lần này nhẹ nhàng hơn.']]}]},
 meeting_long:{who:'boss',meet:1,text:'Cuộc họp "15 phút thôi" bắt đầu.\nMàn hình chiếu: Slide 1/87.',ch:[
  {t:'Ghi chép thật chăm chỉ',fx:{t:105,e:-15,r:8,s:4},r:'Bạn ghi được 3 trang. Kết luận cuộc họp: "Tuần sau mình họp tiếp để chốt nhé."'},
  {t:'Gật gù, lén làm báo cáo trên laptop',fx:{t:105,e:-8,w:35},rnd:[[0.6,{},'Không ai phát hiện. Bạn làm được kha khá việc trong lúc sếp nói về "tầm nhìn".'],[0.4,{r:-10,s:8},'Sếp hỏi: "Em thấy sao?" Bạn trả lời "Dạ em đồng ý" cho một câu hỏi không phải có/không.']]},
  {t:'Đề xuất: "Việc này gửi email là được ạ"',fx:{t:25,r:-6,s:-10},r:'Cả phòng im lặng. Cuộc họp kết thúc sớm. Bạn là anh hùng thầm lặng của 7 người.'}]},
 lunch:{who:'minh',text:'11:45. Team gọi cơm chung.\nMinh: "Ai ứng tiền trước đi, tí tớ chuyển lại liền!"',ch:[
  {t:'Mình ứng cho',fx:{e:18,r:2,s:3,t:45},r:'Cuối tuần, 3/7 người đã chuyển lại. Minh vẫn đang "tí chuyển".'},
  {t:'Ăn cơm nhà mang theo ở pantry',fx:{e:18,s:-4,t:40},r:'Bạn ăn một mình, bình yên đến lạ. Không ai hỏi "chiều nay xong chưa".'},
  {t:'Nhịn ăn, làm cho xong việc',fx:{e:-12,s:5,w:25},r:'Bụng bạn sôi to đúng lúc cả phòng im lặng.'}]},
 boss_late:{who:'boss',emoi:1,text:'Đồng hồ chỉ gần 17:30.\nAnh Long: "Trước khi về em làm giúp anh cái này nhé. Nhanh thôi."',ch:[
  {t:'"Dạ vâng ạ"',fx:{t:70,e:-15,s:10,r:8},r:'"Nhanh thôi" của sếp kéo dài đến tối. Ngoài cửa sổ, thành phố đã lên đèn.'},
  {t:'"Dạ em có việc gia đình ạ"',fx:{r:-6,s:-5},r:'Sếp: "Ừ, không sao." Giọng nói thì bảo "có sao".'},
  {t:'"Sáng mai em làm đầu giờ được không anh?"',fx:{r:-2,s:3},r:'Sếp đồng ý. 7:55 sáng mai sếp nhắn: "Xong chưa em?"'}]},
 reply_all:{who:'phone',text:'Nhóm "TOÀN CÔNG TY (312 thành viên)":\nAi đó hỏi: "Ai để quên hộp cơm trong tủ lạnh?"\n40 người trả lời: "Không phải em."',ch:[
  {t:'Tắt thông báo nhóm',fx:{s:-3},r:'Yên tĩnh. Bạn có thể bỏ lỡ thông báo nghỉ lễ. Nhưng yên tĩnh.'},
  {t:'Trả lời: "Mọi người đừng reply all nữa ạ"',fx:{r:-2,s:6},r:'Bạn trở thành người reply-all thứ 41. Có 12 người trả lời lại bạn.'},
  {t:'Thả tim tất cả',fx:{r:1,t:5},r:'Bạn được HR ghi nhận là "nhân viên tích cực tương tác".'}]},
 birthday:{who:'hanh',text:'Chị Hạnh: "Em ơi góp quỹ sinh nhật anh Tùng nhé, mỗi người 200k. Bánh 3 tầng!"',ch:[
  {t:'Góp luôn',fx:{r:3,s:3},r:'Ví bạn nhẹ đi. Còn 11 ngày nữa mới có lương.'},
  {t:'"Tháng trước góp rồi mà chị?"',fx:{r:-3,s:3},r:'Chị Hạnh: "Đó là sinh nhật chị Linh. Tháng này có 4 sinh nhật em ạ."'},
  {t:'Góp 50k kèm lời chúc thật lòng',fx:{r:-1,s:-1},r:'Chị Hạnh ghi tên bạn vào sổ, kèm một dấu sao nhỏ đầy ẩn ý.'}]},
 aircon:{who:'sys',text:'Cuộc chiến điều hòa: phe "Lạnh quá" (chị Linh, áo khoác) đối đầu phe "Nóng quá" (Minh, quạt mini).\nCả hai cùng nhìn bạn.',ch:[
  {t:'Chỉnh lên 26°C',fx:{r:1,s:4},r:'Chị Linh mỉm cười. Minh không nói chuyện với bạn đến trưa.'},
  {t:'Chỉnh xuống 20°C',fx:{r:1,s:4},r:'Minh vui. Chị Linh lặng lẽ duyệt chứng từ của bạn chậm hơn.'},
  {t:'Giả vờ nghe điện thoại rồi lánh đi',fx:{s:-2,t:5},r:'Kỹ năng sinh tồn văn phòng +1.'}]},
 linh_invoice:{who:'linh',text:'Chị Linh: "Chứng từ của em thiếu chữ ký, sai mã số thuế, và… đây là hóa đơn trà sữa."',ch:[
  {t:'Về sửa lại cho đúng',fx:{t:25,s:4,r:2},r:'Bạn sửa, in lại, ký lại. Chị Linh đóng dấu với vẻ mặt "lần này thôi đấy".'},
  {t:'Năn nỉ: "Chị duyệt giúp em lần này"',rnd:[[0.5,{r:0,s:-2},'Chị Linh thở dài, đóng dấu. Bạn nợ chị một cốc trà sữa (có hóa đơn).'],[0.5,{t:35,s:7},'Chị Linh: "Quy trình là quy trình em." Bạn làm lại từ đầu.']]}]},
 it_laptop:{who:'khoa',text:'Anh Khoa: "Laptop em bị gì?"\n"Nó chậm ạ."\n"Em mở bao nhiêu tab Chrome?"\n"…87 ạ."',ch:[
  {t:'Đóng bớt tab',fx:{s:4,t:5},r:'Bạn đóng 80 tab. 7 tab còn lại là "đọc sau". Bạn sẽ không bao giờ đọc.'},
  {t:'Xin laptop mới',fx:{r:-1,s:4,t:10},r:'Anh Khoa đưa bạn mẫu đơn 4 trang, cần 3 chữ ký. Laptop mới dự kiến về… quý sau.'},
  {t:'Nhờ anh Khoa cài lại Windows',fx:{t:60,s:-3},r:'Laptop nhanh như mới. Toàn bộ bookmark và mật khẩu đã lưu cũng mới tinh.'}]},
 client_change:{who:'phone',text:'Email khách hàng (góp ý lần thứ 5):\n"Làm cho nó sang hơn nhưng tối giản hơn. Màu đỏ nhưng nhìn xanh hơn một chút. Logo to ra nhưng nhỏ lại."',ch:[
  {t:'Gửi lại bản số 1, đổi tên thành v6',rnd:[[0.7,{r:5,s:-5},'Khách: "Tuyệt vời! Đây đúng là cái anh muốn từ đầu!"'],[0.3,{r:-8,s:8},'Khách: "Sao giống hệt bản đầu thế em?"']]},
  {t:'Làm lại từ đầu',fx:{w:-35,e:-10,r:3,s:8},r:'Bạn làm lại. Khách xem xong: "Anh thấy bản cũ ổn hơn."'},
  {t:'Xin họp để làm rõ',fx:{t:45,s:3},r:'Cuộc họp kết luận: "Em cứ làm đi, anh xem rồi tính."'}]},
 mic_on:{who:'sys',meet:1,text:'Họp online với khách. Bạn vừa quay sang nói với Minh: "Ông khách này khó chiều thật"…\nrồi nhận ra mic đang bật.',ch:[
  {t:'Giả vờ mạng lag: "Alo… alo… em bị rớt mạng"',fx:{t:60},rnd:[[0.6,{s:6},'Khách: "Ok em, nãy anh không nghe gì cả." Bạn thở ra một hơi dài.'],[0.4,{r:-14,s:14},'Khách: "Anh nghe rõ mà em."']]},
  {t:'Thú nhận và xin lỗi',fx:{t:60,r:-4,s:8},r:'Khách cười: "Vợ anh cũng nói vậy." Không khí bỗng dễ chịu một cách kỳ lạ.'},
  {t:'Tắt camera và im lặng mãi mãi',fx:{t:60,r:-8,s:5},r:'Cuộc họp kết thúc. Không ai nhắc lại chuyện đó. Nhưng ai cũng nhớ.'}]},
 boss_sign:{who:'boss',text:'Sếp đang họp online, giơ một ngón tay ra hiệu "đợi chút".',ch:[
  {t:'Đứng đợi',fx:{t:40,s:5},r:'"Chút" của sếp là 40 phút. Sếp ký mà không đọc. Bạn hơi buồn vì đã đọc kỹ.'},
  {t:'Để giấy lên bàn, dán giấy note',rnd:[[0.5,{t:5,r:1},'Sếp ký xong để lại một mặt cười trên giấy note. Hiếm có.'],[0.5,{t:20,s:6},'Sếp ký… nhưng ký nhầm vào ô "Người lập biểu". Bạn in lại.']]},
  {t:'Thôi, lát quay lại',fx:{t:3},fail:1,r:'Bạn rút lui. Việc vẫn còn đó, đợi bạn.'}]},
 wifi:{who:'sys',text:'Wifi sập toàn văn phòng.\nMọi người đồng loạt ngẩng đầu lên lần đầu tiên trong ngày.',ch:[
  {t:'Đi hỏi anh Khoa IT',fx:{t:15,s:2},r:'"Em restart modem chưa?" "Modem ở phòng anh mà." "À ừ." Wifi trở lại.'},
  {t:'Phát 4G từ điện thoại',fx:{e:-3,s:3,w:10},r:'Bạn làm tiếp. Sáu đồng nghiệp xin mật khẩu hotspot.'},
  {t:'Tận hưởng 20 phút tự do',fx:{s:-8,r:-3,t:20},r:'Bạn nhìn ra cửa sổ. Hóa ra ngoài kia có trời.'}]},
 hr_survey:{who:'hanh',text:'Chị Hạnh: "Khảo sát mức độ hạnh phúc của nhân viên nhé. Bắt buộc, hạn hôm nay. 84 câu thôi em."',ch:[
  {t:'Điền thật lòng',fx:{t:30,s:-5,r:-2},r:'Câu 84: "Bạn có thấy công ty lắng nghe bạn?" Bạn chọn "Rất không đồng ý". Tuần sau có buổi họp về "thái độ".'},
  {t:'Chọn hết "Rất hài lòng"',fx:{t:5,r:2,s:2},r:'Hệ thống báo: "Phát hiện câu trả lời bất thường."'},
  {t:'Để mai làm',fx:{s:4},r:'Chị Hạnh nhắc bạn 4 lần trước giờ về.'}]},
 minh_help:{who:'minh',text:'Minh: "Ơi giúp tớ tí, nhanh lắm, 5 phút thôi!"',ch:[
  {t:'Ok, giúp',fx:{t:60,e:-10,s:5,r:3},r:'5 phút của Minh bằng 1 tiếng của bạn. Chiều đó Minh được sếp khen "báo cáo đẹp".'},
  {t:'"Tớ đang dí deadline, để sau nhé"',fx:{s:2},r:'Minh gật đầu, quay sang nhờ bé Na.'},
  {t:'"Cụ thể là việc gì?"',rnd:[[0.5,{s:3},'Hóa ra là cả cái báo cáo quý. Bạn rút lui an toàn.'],[0.5,{r:4,s:-3,t:5},'Đúng là việc nhỏ thật! Xong trong 5 phút. Một kỳ tích văn phòng.']]}]},
 kpi:{who:'boss',meet:1,text:'Đánh giá KPI giữa kỳ.\nSếp: "Em làm tốt, nhưng chưa có sự đột phá. Em cần chủ động hơn, nhưng đừng tự ý quá."',ch:[
  {t:'"Dạ, em sẽ cố gắng ạ"',fx:{t:30,s:3,r:3},r:'Sếp gật gù. Bạn không chắc mình vừa hứa điều gì.'},
  {t:'"Đột phá cụ thể là gì ạ?"',fx:{t:30},rnd:[[0.5,{r:6},'Sếp ngẫm nghĩ: "Câu hỏi hay. Em đang đột phá đấy."'],[0.5,{r:-4,s:5},'Sếp: "Cái đó em phải tự tìm ra."']]},
  {t:'Đề xuất tăng lương',fx:{t:30,r:-3,s:6},r:'Sếp: "Quý sau mình xem xét nhé." Đây chính là "quý sau" của quý trước.'}]},
 teambuilding:{who:'hanh',text:'Chị Hạnh: "Teambuilding cuối tuần ở Vũng Tàu nhé, tự nguyện thôi! Ai không đi thì… chị ghi nhận."',ch:[
  {t:'Đăng ký đi',fx:{r:5,s:5},r:'Lịch trình: 5 giờ sáng tập trung, 9 trò chơi tập thể, 1 bài hát chung.'},
  {t:'"Em bận việc gia đình ạ"',fx:{r:-5,s:-5},r:'Chị Hạnh ghi chép gì đó. Rất lâu.'},
  {t:'"Em đi nếu được ở phòng riêng"',fx:{r:-1,s:3},r:'Chị Hạnh: "Phòng 6 người em ạ. Có Minh, Minh ngáy."'}]},
 meeting_fri:{who:'boss',meet:1,text:'Họp tổng kết tuần.\nSếp: "Tuần này team làm tốt. Nhưng tuần sau mình cần cố gắng gấp đôi."',ch:[
  {t:'Vỗ tay',fx:{t:50,r:3,s:2},r:'Cả phòng vỗ tay theo. Không ai hiểu vì sao.'},
  {t:'Hỏi về chế độ tăng ca',fx:{t:50,r:-4,s:-2},r:'Sếp: "Câu hỏi hay. Mình sẽ trao đổi riêng." Buổi trao đổi riêng chưa bao giờ diễn ra.'},
  {t:'Tình nguyện nhận thêm dự án',fx:{t:50,r:10,s:12,e:-5},r:'Sếp nhìn bạn như nhìn một ngôi sao. Ngôi sao thì cháy.'}]},
 intern_na:{who:'na',text:'Na đã soạn email cho khách:\n"Hello anh, em gửi file ạ, anh xem rồi feedback em sớm nha hihi"',ch:[
  {t:'Ngồi sửa kỹ cùng Na',fx:{t:30,r:5,s:2},r:'Bản cuối: "Kính gửi Quý khách…". Na ghi chép cẩn thận. Bạn thấy mình già đi 5 tuổi.'},
  {t:'Cho gửi luôn, khách cũng trẻ mà',rnd:[[0.5,{r:2},'Khách trả lời: "Ok em hihi". Thế giới đã thay đổi.'],[0.5,{r:-8,s:6},'Khách chuyển tiếp email lên anh Long.']]},
  {t:'"Em cứ copy email cũ của anh/chị"',fx:{t:10,r:-3,s:3},r:'Na copy nguyên văn, kể cả dòng "Chúc anh nghỉ Tết vui vẻ". Bây giờ là tháng 12.'}]},
 intern_q:{who:'na',text:'Bé Na: "Anh/chị ơi, sao file Excel của em toàn hiện ######## vậy ạ? Em có làm hỏng gì không?"',ch:[
  {t:'"Kéo rộng cột ra em"',fx:{t:5,r:1,s:-2},r:'Na: "Ôi phép thuật!" Bạn thấy mình là chuyên gia trong 3 giây.'},
  {t:'"Em hỏi anh Khoa nhé"',fx:{s:3},r:'Anh Khoa nhắn bạn: "Sao đẩy sang anh?"'}]},
 final_v7:{who:'phone',text:'Sếp gửi file "Bao_cao_FINAL_v7_sua_lan_cuoi (2).xlsx" kèm lời nhắn: "Em dùng bản mới nhất nhé."\nTrong thư mục còn có "FINAL_v8" của chị Linh.',ch:[
  {t:'Dùng v7 như sếp nói',rnd:[[0.5,{r:3},'Mọi thứ ổn. Lần này.'],[0.5,{w:-30,s:8},'Sếp: "Sao em dùng bản cũ thế?"']]},
  {t:'Hỏi lại cho chắc',fx:{t:20,s:3},r:'Sếp: "Bản nào cũng được em." Bạn mở cả hai. Chúng khác nhau 47 ô.'},
  {t:'Gộp cả hai thành FINAL_v9',fx:{w:-10,s:5,r:2},r:'Bạn vừa tạo thêm một nhánh cho đa vũ trụ báo cáo.'}]},
 excel_crash:{who:'sys',text:'Excel "Không phản hồi".\nLần lưu gần nhất: 2 tiếng trước.',ch:[
  {t:'Ngồi đợi nó tự hồi phục',fx:{t:10},rnd:[[0.5,{s:-2},'Excel sống lại! Bạn bấm Ctrl+S 14 lần liên tiếp.'],[0.5,{w:-45,s:14},'Excel đóng. "Khôi phục tệp?" Bản khôi phục trống trơn.']]},
  {t:'Tắt ngang, làm lại phần mất',fx:{w:-30,s:9},r:'Lần này bạn bấm Ctrl+S sau mỗi ô.'},
  {t:'Đi pha cà phê, không dám nhìn',fx:{t:12,e:8},rnd:[[0.5,{s:-3},'Quay lại thì Excel đã tỉnh. Có lẽ nó chỉ cần không bị nhìn.'],[0.5,{w:-40,s:12},'Quay lại, máy đã tự khởi động lại để cập nhật Windows.']]}]},
 yogurt:{who:'sys',text:'Bạn mở tủ lạnh. Hộp sữa chua có ghi tên bạn đã biến mất.\nChỉ còn cái nắp, được đậy lại rất cẩn thận.',ch:[
  {t:'Dán giấy: "Ai ăn thì tự biết nhé"',fx:{s:-3,r:-1},r:'Hôm sau tủ lạnh có thêm ba tờ giấy tương tự của người khác.'},
  {t:'Điều tra như thám tử',fx:{t:20,s:2},r:'Bạn thấy một chiếc thìa nhựa trên bàn Minh. Chưa đủ bằng chứng.'},
  {t:'Chấp nhận. Đây là văn phòng.',fx:{s:2},r:'Bạn trưởng thành thêm một chút.'}]},
 boss_walkby:{who:'boss',text:'Anh Long đi ngang đúng lúc bạn đang đứng thảnh thơi, cười rất to.',ch:[
  {t:'"Dạ em đang bàn công việc ạ"',fx:{r:-2,s:5},r:'Sếp: "Bàn gì mà vui thế, kể anh nghe với." Bạn bịa ra một dự án.'},
  {t:'Mời sếp một cốc nước',fx:{r:2,s:3,t:5},r:'Sếp nhận. Hai người đứng im 40 giây khó xử.'}]},
 slack_off:{who:'sys',text:'Việc ở bàn đã xong. Bạn mở tab "Báo mới", rồi tab mua sắm, rồi "Top 10 con mèo ngủ gật"…',ch:[
  {t:'Lướt thêm 15 phút',fx:{s:-6,t:15},rnd:[[0.7,{},'Mười lăm phút hạnh phúc nhỏ nhoi.'],[0.3,{r:-5},'Sếp đứng sau lưng bạn từ con mèo thứ 4.']]},
  {t:'Dọn hộp thư email',fx:{t:20,r:2,e:-3},r:'Hộp thư: 1.204 chưa đọc xuống còn 1.198. Một chiến thắng.'}]},
 collapse:{who:'sys',text:'Bạn ngủ gục trên bàn phím.\nMàn hình: "kkkkkkkkkkkkkkkkkkkkkkkk…"',ch:[
  {t:'Tỉnh dậy, lau nước miếng',fx:{e:30,t:30,r:-6,s:5},r:'Sếp đi ngang, chụp ảnh gửi group với chú thích "Nhân viên chăm chỉ nhất tuần".'}]}
};
const GOSSIP=['Nghe nói phòng bên được tăng lương. Phòng mình được tăng… việc.','Chị Mai bảo anh Long sắp lên chức. Thế thì ai lên thay sếp?','Máy pha cà phê là nhân viên được yêu quý nhất công ty.','Hôm qua có người ngủ lại công ty. Không ai biết là ai. Chỉ thấy một cái gối.','Bình nước này là nơi duy nhất trong công ty có tin tức chính xác.'];
/* ================= THIỆN CẢM & HẬU QUẢ ================= */
// a: thay đổi thiện cảm; flag: ghi nhớ lựa chọn để gây hậu quả ở ngày sau
[['boss_emoi',0,{boss:3}],['boss_emoi',1,{boss:-6}],
 ['printer_jam',1,{khoa:3}],
 ['meeting_long',0,{boss:5}],['meeting_long',2,{boss:-5}],
 ['lunch',0,{minh:6},'lunch_paid'],
 ['boss_late',0,{boss:8}],['boss_late',1,{boss:-6},'boss_left'],['boss_late',2,{boss:-2}],
 ['birthday',0,{hanh:6,boss:2}],['birthday',1,{hanh:-7}],['birthday',2,{hanh:-2}],
 ['aircon',0,{linh:8,minh:-8}],['aircon',1,{minh:8,linh:-8}],
 ['linh_invoice',0,{linh:6}],
 ['it_laptop',0,{khoa:3}],['it_laptop',1,{khoa:-4}],['it_laptop',2,{khoa:5}],
 ['mic_on',2,null,'client_heard'],
 ['boss_sign',0,{boss:3}],
 ['wifi',0,{khoa:3}],
 ['hr_survey',0,{hanh:-3}],['hr_survey',1,{hanh:3}],['hr_survey',2,{hanh:-4}],
 ['minh_help',0,{minh:12},'minh_helped'],['minh_help',1,{minh:-10},'minh_refused'],
 ['teambuilding',0,{hanh:8}],['teambuilding',1,{hanh:-6}],['teambuilding',2,{hanh:-2}],
 ['meeting_fri',0,{boss:3}],['meeting_fri',1,{boss:-4}],['meeting_fri',2,{boss:8}],
 ['intern_na',0,{na:10}],['intern_na',2,{na:-3}],
 ['intern_q',0,{na:10}],['intern_q',1,{na:-3,khoa:-3}],
 ['yogurt',1,null,'yog_detective'],
 ['boss_walkby',0,{boss:-3}],['boss_walkby',1,{boss:3}],
 ['kpi',0,{boss:3}]
].forEach(([id,i,a,flag])=>{const c=EV[id].ch[i];if(a)c.a=a;if(flag)c.flag=flag;});
EV.mic_on.ch[0].rnd[1][1].flag='client_heard';
EV.minh_help.ch[2].rnd[0][1].a={minh:-3};EV.minh_help.ch[2].rnd[1][1].a={minh:6};EV.minh_help.ch[2].rnd[1][1].flag='minh_helped';
EV.linh_invoice.ch[1].rnd[0][1].a={linh:-3};EV.linh_invoice.ch[1].rnd[1][1].a={linh:-6};
EV.wifi.ch.push({t:'Nhắn riêng anh Khoa (anh ấy quý bạn)',if:()=>S.aff.khoa>=60,fx:{t:3,s:-3},a:{khoa:1},r:'Anh Khoa: "Đợi anh 1 phút." Wifi chỗ bạn có lại trước cả phòng sếp.'});
EV.kpi.text=()=>'Đánh giá KPI giữa kỳ.\n'+(S.aff.boss>=65?'Sếp cười: "Tuần này em làm được việc đấy." ':'')+(S.flags.boss_left!==undefined?'Sếp lật sổ: "À, anh thấy em hay về đúng giờ nhỉ." ':'')+'\nSếp: "Em làm tốt, nhưng chưa có sự đột phá. Em cần chủ động hơn, nhưng đừng tự ý quá."';
EV.kpi.ch[2].if=()=>S.aff.boss<65;
EV.kpi.ch.push({t:'Đề xuất tăng lương',if:()=>S.aff.boss>=65,fx:{t:30},rnd:[[0.6,{r:4,s:-10},'Sếp: "Được, anh sẽ đề xuất lên trên." Bạn suýt khóc ngay trong phòng.'],[0.4,{s:4},'Sếp: "Anh ủng hộ em. Nhưng ngân sách thì không."']]});
EV.teambuilding.text=()=>'Chị Hạnh: "Teambuilding cuối tuần ở Vũng Tàu nhé, tự nguyện thôi! Ai không đi thì… chị ghi nhận."'+(S.aff.hanh<40?'\nChị nói thêm, rất nhẹ: "Phòng ngủ chị xếp rồi. Em ở với Minh."':'');
Object.assign(EV,{
 minh_revenge:{who:'minh',text:'Minh: "Ơ hôm qua tớ gửi file tổng cho sếp… quên mất phần của cậu. Tớ tưởng cậu bận deadline mà."\n(Hậu quả của việc từ chối "giúp tí" hôm thứ Hai.)',ch:[
  {t:'Nói thẳng: "Lần sau gửi đủ giúp tớ nhé"',fx:{s:3},a:{minh:-3},r:'Minh gật, hơi ngượng. Ít nhất hai người đã hiểu nhau hơn một chút.'},
  {t:'Gửi lại cho sếp, cc cả phòng',fx:{r:3,s:4},a:{minh:-15},r:'Sếp nhận đủ. Minh không chào bạn suốt buổi chiều.'},
  {t:'Thôi, bỏ qua',fx:{s:6,r:-4},a:{minh:6},r:'Minh vui vẻ hẳn. Sếp thì nghĩ bạn chưa làm gì.'}]},
 minh_repay:{who:'minh',text:'Minh đặt lên bàn bạn một ly cà phê sữa đá: "Trả công hôm thứ Hai. Tớ in luôn hợp đồng cho cậu rồi đấy."',ch:[
  {t:'"Cảm ơn Minh nhé!"',fx:{e:15,s:-5},a:{minh:5},r:'Hóa ra "giúp tí" cũng có lúc được trả lại.',act:()=>{const k=S.tasks.find(t=>t.zone==='printer'&&!t.done);if(k)setTimeout(()=>completeTask(k),50);}},
  {t:'"Lần này có định nhờ gì không đấy?"',fx:{e:15,s:2},a:{minh:-3},r:'Minh: "Ờ thì… chiều nay…"',act:()=>{const k=S.tasks.find(t=>t.zone==='printer'&&!t.done);if(k)setTimeout(()=>completeTask(k),50);}}]},
 minh_pay:{who:'minh',text:'Minh: "Tiền cơm thứ Hai nè!"\nChuyển khoản 85.000đ. Nội dung: "tra tien com, thieu 5k mai bu".',ch:[
  {t:'Cười trừ',fx:{s:-2},a:{minh:5},r:'Mai là thứ Bảy.'},
  {t:'"Thiếu 5 nghìn nhé"',a:{minh:-3},r:'Minh chuyển thêm 5.000đ. Nội dung: "het no nhe ban hien".'}]},
 yog_gift:{who:'sys',text:'Sáng nay trên bàn bạn có hai hộp sữa chua, không ghi tên ai.\nMinh ngồi gần đó huýt sáo rất to.',ch:[
  {t:'Ăn luôn, không hỏi gì',fx:{e:8,s:-4},a:{minh:8},r:'Vụ án khép lại. Công lý văn phòng đã được thực thi.'},
  {t:'Nhìn Minh đầy ẩn ý',fx:{s:-2},a:{minh:3},r:'Minh tránh ánh mắt bạn suốt buổi sáng.'}]},
 na_helps:{who:'na',text:'Na: "Anh/chị ơi, em làm giúp phần định dạng bảng rồi nhé! Em học từ hôm trước anh/chị chỉ đó."',ch:[
  {t:'"Giỏi quá, cảm ơn em!"',fx:{w:30,s:-5},a:{na:5},r:'Có ai đó học được điều gì từ bạn. Cảm giác này lạ mà ấm.'},
  {t:'Kiểm tra lại cho chắc',fx:{t:10},rnd:[[0.75,{w:30,s:-3},'Na làm chuẩn từng ô.'],[0.25,{s:4},'Na tô hồng toàn bộ bảng. Rất đẹp. Không dùng được.']]}]},
 client_cc:{who:'phone',text:'Email khách hàng, cc anh Long:\n"Mong bên em cử người khác phụ trách, vì có vẻ bạn này thấy anh khó chiều."\n(Mic hôm thứ Tư vẫn chưa quên bạn.)',ch:[
  {t:'Xin lỗi khách thật lòng',fx:{r:-4,s:8},a:{boss:-3},r:'Khách bớt giận. Sếp nhắn: "Lần sau tắt mic nhé em."'},
  {t:'Nhờ sếp đứng ra xử lý',fx:{r:-8,s:3},a:{boss:-8},r:'Sếp gánh giúp. Sếp sẽ nhớ chuyện này rất lâu.'}]},
 khoa_vip:{who:'khoa',text:'Anh Khoa ghé bàn: "Anh nâng RAM cho máy em rồi. Đừng nói ai nhé, mỗi em thôi."',ch:[
  {t:'"Anh Khoa là nhất!"',fx:{s:-4},a:{khoa:3},r:'Máy bạn chạy nhanh hơn hẳn. Từ giờ làm việc ở bàn sẽ nhanh hơn.',flag:'fastpc'},
  {t:'"Có nâng được lương không anh?"',fx:{s:-6},r:'Anh Khoa: "Cái đó phải restart cả công ty em ạ." Máy bạn vẫn được nâng cấp.',flag:'fastpc'}]},
 linh_cold:{who:'linh',text:'Chị Linh: "Phiếu tạm ứng của em chị để cuối danh sách nhé. Quy trình mà."',ch:[
  {t:'Mua trà sữa tạ lỗi (lấy hóa đơn)',fx:{s:2},a:{linh:15},r:'Chị Linh cầm tờ hóa đơn, mỉm cười lần đầu tiên trong tuần.'},
  {t:'Chấp nhận chờ',fx:{s:6},r:'Tiền tạm ứng của bạn dự kiến về sau Tết.'}]},
 boss_trust:{who:'boss',text:'Anh Long: "Dự án mới anh giao em phụ trách nhé. Anh tin em."',ch:[
  {t:'Nhận ngay',fx:{r:8,s:10},a:{boss:4},r:'Niềm tin của sếp nặng đúng 3 kg tài liệu.'},
  {t:'"Tuần sau em nhận được không anh?"',fx:{r:-2,s:-3},a:{boss:-5},r:'Sếp gật đầu. Dự án chuyển sang Minh. Minh nhìn bạn đầy biết ơn và oán giận.'}]}
});
Object.assign(EV,{
 nam_secret:{who:'nam',text:'Anh Nam đột nhiên quay sang, giọng rất khẽ:\n"Em biết vì sao anh ngồi đây 12 năm không?"\nAnh hất đầu về phía cái bàn trống cuối phòng. "Hồi đó anh với cậu Hải cùng vào. Cậu ấy giỏi hơn anh nhiều."',ch:[
  {t:'"Anh Hải giờ đâu rồi ạ?"',fx:{s:5},flag:'hai_nam',r:'Anh Nam im một lúc hơi lâu: "Nghỉ rồi."\nRồi anh quay lại màn hình, gõ tiếp như chưa có gì xảy ra.'},
  {t:'"Vậy sao anh không đi ạ?"',fx:{s:4},a:{nam:-3},r:'"Đi đâu em? Anh 41 rồi." Anh cười. Nụ cười không lên tới mắt.'},
  {t:'Không hỏi gì, ngồi im cùng anh',fx:{s:-6,t:10},a:{nam:10},r:'Hai người ngồi im nhìn ra cửa sổ chừng một phút.\nĐó là cuộc trò chuyện tử tế nhất tuần này, dù chẳng ai nói gì.'}]},
 phong_truth:{who:'phong',text:'Anh Phong tắt máy, giọng khác hẳn lúc đứng trên sàn:\n"Em biết anh chốt được deal tháng này bằng cách nào không? Anh hứa với khách cái mà bên mình chưa làm được."',ch:[
  {t:'"Rồi sao nữa anh?"',fx:{s:3},r:'"Rồi team kỹ thuật làm. Họ ghét anh lắm. Anh biết chứ."\nAnh nhún vai. "Nhưng tháng này anh có tiền đóng học cho con."'},
  {t:'"Anh nên nói thật với anh Long"',fx:{r:3,s:4},a:{phong:-8},r:'Anh Phong nhìn bạn rất lâu. "Em còn trẻ."\nCâu đó không phải lời khen.'},
  {t:'"Em không nghe thấy gì cả"',a:{phong:12},r:'Anh vỗ vai bạn. Từ hôm đó sáng nào bàn bạn cũng có một ly cà phê.'}]},
 linh_secret:{who:'linh',text:'Chị Linh bỗng dừng tay: "Em biết sao chị khó tính không?\nNăm 2019 chị duyệt nhanh một bộ chứng từ cho sếp cũ. Sai. Chị chịu trách nhiệm."',ch:[
  {t:'"Thế sếp cũ đâu rồi chị?"',fx:{s:3},r:'"Thăng chức."\nChị Linh đóng dấu. Rất mạnh.'},
  {t:'"Em hiểu rồi chị ạ"',fx:{s:-4},a:{linh:12},r:'Chị Linh gật đầu. Từ hôm đó chứng từ của bạn luôn nằm trên cùng.'}]},
 hanh_secret:{who:'hanh',text:'Chị Hạnh gập laptop hơi vội. Bạn kịp thấy tên file: "DS_tinh_gian_Q1.xlsx".\nChị cười: "À… chị đang làm danh sách khen thưởng ấy mà."',ch:[
  {t:'Giả vờ không thấy gì',fx:{s:8},r:'Cả buổi chiều bạn không tập trung nổi. Bạn đọc lại một dòng Excel bảy lần.'},
  {t:'"Có tên em trong đó không chị?"',fx:{s:10,r:-2},r:'Chị Hạnh im lặng đúng hai giây.\nHai giây đó dài hơn cuộc họp sáng nay.'},
  {t:'"Chắc chị cũng mệt lắm nhỉ"',fx:{s:-5},a:{hanh:12},r:'Chị Hạnh bỗng đỏ mắt, quay đi lau kính.\n"Em là người đầu tiên hỏi chị câu đó."'}]},
 khoa_secret:{who:'khoa',text:'Anh Khoa hạ giọng: "Tuần trước anh được giao chuẩn bị thu hồi ba cái laptop.\nNgười ta còn chưa báo nghỉ, mà anh đã phải chuẩn bị rồi."',ch:[
  {t:'"Của ai vậy anh?"',fx:{s:8},r:'"Anh không được nói đâu."\nAnh liếc về phía dãy bàn. Bạn không dám nhìn theo.'},
  {t:'"Anh giữ kín giúp em nhé"',fx:{s:4},a:{khoa:8},r:'"Yên tâm, không có tên em."\nBạn thở phào. Rồi thấy mình tệ vì đã thở phào.'}]},
 na_secret:{who:'na',text:'12 giờ trưa, bạn thấy Na ngồi ở cầu thang bộ ăn bánh mì không.\n"Dạ em no rồi ạ… Em thực tập không lương, nhà lại xa, đi xe buýt một tiếng."',ch:[
  {t:'Rủ Na đi ăn cùng',fx:{e:16,s:-6,t:40},a:{na:12},r:'Na ăn hết hai bát, kể huyên thuyên về con mèo ở nhà.\nBạn nhớ ra mình cũng từng như vậy, cách đây không lâu lắm.'},
  {t:'Đề xuất chị Hạnh hỗ trợ cơm cho thực tập sinh',fx:{r:3,t:20},a:{na:8,hanh:6},r:'Chị Hạnh: "Để chị xem."\nHai tuần sau công ty có phiếu cơm cho thực tập sinh. Không ai biết là nhờ bạn.'},
  {t:'Hôm sau lặng lẽ để lên bàn Na một hộp cơm',fx:{s:-5},a:{na:15},r:'Na không hỏi của ai. Nhưng từ đó em gọi bạn là "sư phụ".'}]},
 long_secret:{who:'boss',text:'21:40. Bạn quay lại lấy điện thoại bỏ quên.\nCả tầng tối, chỉ còn đèn bàn anh Long.\nMàn hình anh sáng lên một tin nhắn: "Long ơi".\nNgười gửi: Sếp Tùng.',ch:[
  {t:'Lặng lẽ đi về',fx:{s:6},r:'Sáng hôm sau anh Long vẫn nhắn bạn "Em ơi" như thường lệ.\nNhưng bạn nghe hai chữ đó khác đi rồi.'},
  {t:'"Anh về sớm đi anh"',fx:{s:-3},a:{boss:8},r:'Anh Long ngẩng lên, hơi bối rối: "Ừ… anh làm nốt cái này."\nAnh không làm nốt. Anh ngồi tới 11 giờ đêm.'},
  {t:'Pha cho anh một ly cà phê rồi về',fx:{e:-5,s:-5,t:15},a:{boss:14},r:'Anh cầm ly cà phê, không nói gì.\nHôm sau anh duyệt mọi thứ bạn gửi mà không sửa một chữ nào.'}]},
 tung_visit:{who:'tung',text:'Cả phòng bỗng im. Tiếng gõ phím to gấp đôi bình thường.\nSếp Tùng — giám đốc — xuống tầng, và dừng lại ngay cạnh bàn bạn.\n"Em là nhân viên mới hả? Em thấy ở đây thế nào?"',ch:[
  {t:'"Dạ em thấy mọi người nhiệt tình lắm ạ"',fx:{r:4},a:{boss:3},r:'Sếp gật gù rồi đi tiếp. Anh Long thở phào.\nCả phòng thở phào. Tiếng gõ phím trở lại bình thường.'},
  {t:'"Dạ… hơi nhiều việc ạ"',rnd:[[0.5,{r:2,a:{boss:-10}},'Sếp quay sang: "Long, xem lại khối lượng cho em nó."\nAnh Long cười rất tươi. Anh sẽ nhớ chuyện này rất lâu.'],[0.5,{r:-6,s:6},'Sếp cười: "Nhiều việc là tốt chứ em. Công ty đang phát triển mà."']]},
  {t:'Chỉ cười, không nói gì',fx:{s:5},r:'Sếp đi. Bạn không biết mình vừa làm đúng hay sai.\nCảm giác đó theo bạn suốt cả ngày.'}]},
 bay_night:{who:'bay',text:'Chú Bảy ló đầu vào: "Cháu còn làm à? Chú tắt đèn dãy ngoài nhé."\nCả tầng chỉ còn đèn bàn bạn sáng.',ch:[
  {t:'"Dạ chú cứ tắt ạ"',fx:{s:6},r:'Tiếng cầu dao tắt lần lượt. Tạch. Tạch. Tạch.\nBóng bạn in dài trên sàn.'},
  {t:'"Chú ngồi nghỉ chút không?"',fx:{s:-8,t:20},r:'Chú Bảy kể hồi 2008 công ty chỉ có 6 người, ai cũng biết tên con của nhau.\nBạn làm chậm hơn 20 phút, nhưng dễ thở hơn nhiều.'}]},
 hai_truth:{who:'tu',text:'Bạn hỏi cô Tư về cái bàn trống.\nCô lau kính, không nhìn bạn: "Cậu Hải hả? Cậu ấy ngồi đó bốn năm. Tháng trước cô vẫn thấy cậu ấy về muộn nhất phòng."\n"Rồi một hôm cậu ấy không đến nữa. Công ty không nói gì. Cái bàn cũng không ai dọn."',ch:[
  {t:'"Anh ấy nghỉ việc hay sao ạ?"',fx:{s:6},r:'Cô Tư: "Cô chỉ lau bàn thôi con."\nCô đẩy xe đi tiếp, để lại mùi lau sàn chanh.'},
  {t:'Dọn bàn giúp anh ấy',fx:{t:20,s:-4},flag:'hai_cleaned',r:'Bạn xếp lại cuốn sổ, rửa cái cốc, úp lên giá.\nHôm sau cái cốc biến mất. Cô Tư gật đầu với bạn một cái, rất nhẹ.'},
  {t:'Ngồi thử vào chiếc ghế đó',fx:{s:10},r:'Ghế vẫn còn lún đúng dáng một người.\nBạn đứng dậy ngay.'}]}
});
Object.assign(EV,{
 ex_project:{who:'boss',text:'Anh Long kéo ghế lại gần, hạ giọng:\n"Dự án này em làm cầu nối giữa chị Ngân với anh Phong nhé. Hai người đó… trao đổi qua email thôi."\n"Dạ vì sao ạ?"\n"Em mới vào. Đừng hỏi."',ch:[
  {t:'"Dạ em nhận ạ"',fx:{s:4},flag:'ex_known',a:{boss:4},r:'Anh Long vỗ vai bạn như vừa trao một huân chương.\nThực ra anh vừa trao một quả bom.'},
  {t:'"Sao anh không tự nói với hai người ạ?"',fx:{s:3},flag:'ex_known',r:'Anh Long nhìn xa xăm: "Anh thử rồi. Một lần."\nAnh không kể thêm.'},
  {t:'"Em sợ em không đủ khéo ạ"',fx:{r:-4},a:{boss:-4},r:'Anh Long: "Ừ thôi để anh nhờ Minh."\nBa ngày sau dự án chậm hai tuần.'}]},
 ex_email:{who:'phone',text:'Chị Ngân chuyển tiếp email của anh Phong cho bạn, thêm đúng hai chữ: "Em xem."\nAnh Phong trả lời email đó, cc bạn: "Anh xem rồi."\nHai người ngồi cách nhau ba mét.',ch:[
  {t:'Đi nói chuyện trực tiếp với từng người',fx:{t:30,s:4},a:{ngan:6,phong:6},r:'Cả hai đều dễ chịu khi nói riêng. Vấn đề được giải quyết trong 10 phút.\nRồi họ lại tiếp tục gửi email cho nhau.'},
  {t:'Cứ làm trung gian, khỏi hỏi',fx:{r:3,s:6,t:15},r:'Bạn trở thành đường truyền giữa hai người. Băng thông thấp, độ trễ cao, chi phí tinh thần lớn.'},
  {t:'Lập group chat ba người',rnd:[[0.5,{s:8,r:-2},'Group im lặng suốt hai ngày. Rồi chị Ngân rời nhóm.'],[0.5,{s:-4},'Bất ngờ là họ nói chuyện bình thường. Hóa ra chỉ cần một người thứ ba ngồi giữa.']]}]},
 ngan_side:{who:'ngan',text:'Chị Ngân gập laptop: "Em biết vì sao chị không nói chuyện với anh Phong chứ gì. Cả phòng biết mà, chỉ giả vờ không biết thôi."\n"Chị với anh ấy từng… thôi, chuyện cũ."\n"Chị chỉ bực đúng một điều: anh ấy hứa với khách những thứ chị phải đi dọn. Hồi đó cũng y như vậy."',ch:[
  {t:'Im lặng nghe hết',fx:{s:-4,t:10},a:{ngan:12},r:'Chị kể thêm mười phút nữa, rồi dừng lại: "Xin lỗi em. Chị ít khi nói nhiều thế này."'},
  {t:'"Em hiểu rồi chị ạ"',a:{ngan:6},r:'Chị Ngân gật, quay lại màn hình. Nhưng hôm đó chị duyệt bài của bạn rất nhanh.'},
  {t:'"Anh Phong kể hơi khác cơ ạ"',fx:{s:5},a:{ngan:-6},flag:'both_sides',r:'Chị Ngân cười nhạt: "Ừ. Lúc nào anh ấy chẳng có một phiên bản hay hơn."'}]},
 phong_side:{who:'phong',text:'Anh Phong xoay ly cà phê: "Chị Ngân kể gì với em rồi đúng không. Không sao đâu."\n"Anh không trách chị ấy. Hồi đó anh đi gặp khách 25 ngày một tháng. Ai mà chịu được."\nAnh im một lúc. "Mà giờ anh vẫn đi 25 ngày."',ch:[
  {t:'"Anh có tiếc không ạ?"',fx:{s:4},a:{phong:4},r:'Anh Phong bật cười: "Em hỏi câu đó với một thằng sales à?"\nRồi anh không trả lời.'},
  {t:'Không nói gì, rót thêm cho anh ly nước',fx:{s:-4,t:8},a:{phong:12},r:'Anh gật đầu. Từ hôm đó anh gọi bạn bằng tên, không gọi "em ơi" nữa.'},
  {t:'"Chị Ngân nói anh hay hứa quá tay"',fx:{s:6},a:{phong:-8},flag:'both_sides',r:'Anh Phong im. "Ừ. Chị ấy nói đúng."\nCâu đó anh nói nhỏ đến mức bạn suýt không nghe thấy.'}]},
 ex_truce:{who:'boss',meet:1,text:'Họp chốt dự án. Chị Ngân ngồi đầu này, anh Phong đầu kia.\nAnh Long: "Thôi hai em trao đổi trực tiếp đi, có em đây rồi."\nPhòng họp im lặng đúng bốn giây.',ch:[
  {t:'Mở lời: "Em tóm tắt hai bên nhé"',fx:{t:45,r:8,s:-5},a:{ngan:8,phong:8,boss:5},r:'Hai người cùng gật. Cuộc họp trôi qua bình thường một cách kỳ lạ.\nLúc ra về, anh Phong nói nhỏ với bạn: "Cảm ơn em."\nChị Ngân không nói gì, nhưng giữ cửa thang máy cho bạn.'},
  {t:'Ngồi im cho hai người tự xử',fx:{t:45},rnd:[[0.45,{s:-6,r:2},'Họ trao đổi đúng việc, gọn gàng, lạnh lùng. Xong sớm 20 phút.'],[0.55,{s:12,r:-5},'Mười lăm phút đầu không ai nói. Anh Long bắt đầu nói về "tầm nhìn".']]},
  {t:'Giả vờ có điện thoại rồi ra ngoài',fx:{t:45,r:-6,s:-3},a:{boss:-5},r:'Bạn đứng ngoài hành lang 20 phút. Khi quay vào, không ai nhìn ai.\nDự án lùi thêm một tuần.'}]}
});
const CHAIN=[
 {ev:'minh_revenge',day:2,at:620,cond:()=>F('minh_refused')&&!F('minh_helped')},
 {ev:'linh_cold',day:2,at:840,cond:()=>S.aff.linh<38},
 {ev:'khoa_vip',day:2,at:900,cond:()=>S.aff.khoa>=62},
 {ev:'minh_repay',day:3,at:560,cond:()=>F('minh_helped')&&S.aff.minh>=58},
 {ev:'yog_gift',day:3,at:600,cond:()=>F('yog_detective')},
 {ev:'client_cc',day:3,at:660,cond:()=>F('client_heard')},
 {ev:'boss_trust',day:3,at:520,cond:()=>S.aff.boss>=70},
 {ev:'minh_pay',day:4,at:600,cond:()=>F('lunch_paid')},
 {ev:'na_helps',day:4,at:800,cond:()=>S.aff.na>=65},
 {ev:'tung_visit',day:2,at:700,cond:()=>true},
 {ev:'nam_secret',day:1,at:880,cond:()=>S.aff.nam>=62},
 {ev:'linh_secret',day:2,at:770,cond:()=>S.aff.linh>=66},
 {ev:'hanh_secret',day:2,at:930,cond:()=>S.aff.hanh>=64},
 {ev:'khoa_secret',day:3,at:870,cond:()=>S.aff.khoa>=68},
 {ev:'phong_truth',day:3,at:990,cond:()=>S.aff.phong>=62},
 {ev:'na_secret',day:3,at:700,cond:()=>S.aff.na>=68},
 {ev:'long_secret',day:2,at:1105,cond:()=>S.ot&&S.aff.boss>=66},
 {ev:'bay_night',day:0,at:1120,cond:()=>S.ot},
 {ev:'ex_project',day:1,at:540,cond:()=>true},
 {ev:'ex_email',day:2,at:820,cond:()=>F('ex_known')},
 {ev:'ngan_side',day:3,at:620,cond:()=>S.aff.ngan>=64},
 {ev:'phong_side',day:3,at:950,cond:()=>S.aff.phong>=64},
 {ev:'ex_truce',day:4,at:880,cond:()=>F('ex_known')&&S.aff.ngan>=55&&S.aff.phong>=55}
];
const CHAT_HI={boss:'Em làm tốt lắm. Đừng kể ai là anh khen nhé.',minh:'Cậu là người tốt nhất phòng này. Tớ nói thật đấy, không nhờ gì đâu.',linh:'Chứng từ của em chị duyệt trước nhé.',hanh:'Em đang dẫn đầu bình chọn "nhân viên thân thiện" đó.',khoa:'Có gì cần cứ nhắn anh, ưu tiên em.',na:'Em muốn sau này giỏi như anh/chị!',nam:'Có gì khó cứ hỏi anh. Anh ở đây lâu nhất rồi.',phong:'Em mà làm sales thì giàu to.',ngan:'Em làm việc tử tế. Ở đây hiếm đấy.'};
const CHAT_LO={boss:'Ừ. Em làm việc của em đi.',minh:'Ờ. (Minh đeo tai nghe lên.)',linh:'Chị đang bận. Rất bận. Với em.',hanh:'Chị sẽ ghi nhận.',khoa:'Em tự restart đi.',na:'Dạ… em đi hỏi chị Mai ạ.',nam:'(Anh Nam gật đầu rồi quay lại màn hình.)',phong:'Anh bận chốt deal.',ngan:'Em gửi email cho chị.'};
const MOOD=v=>v>=75?'Quý bạn':v>=58?'Thân thiện':v>=40?'Bình thường':v>=22?'Hơi khó chịu':'Ghét ra mặt';
const EPI={
 boss:['Anh Long bắt đầu nhắn "Em ơi" cho bạn lúc 22:00.','Anh Long thỉnh thoảng vẫn gọi nhầm tên bạn.','Anh Long đề cử bạn làm "Nhân viên của tháng". Ảnh bạn sẽ treo cạnh chậu cây.'],
 minh:['Minh chuyển sang nhờ người khác, và kể xấu bạn với họ.','Minh vẫn đang giữ cục sạc của bạn.','Minh coi bạn là bạn thân. Bạn chưa chắc đó là tin tốt.'],
 linh:['Phiếu tạm ứng của bạn nằm dưới đáy chồng giấy.','Chị Linh vẫn trả lại hóa đơn trà sữa của bạn.','Chị Linh duyệt chứng từ của bạn trong 5 phút. Kỷ lục công ty.'],
 hanh:['Chị Hạnh có một thư mục riêng mang tên bạn.','Chị Hạnh vẫn nhắc bạn chấm công mỗi sáng.','Chị Hạnh mời bạn vào ban tổ chức teambuilding. Một vinh dự đáng sợ.'],
 khoa:['Máy bạn luôn tự cập nhật Windows lúc 16:59.','Anh Khoa vẫn hỏi: "Em restart chưa?"','Anh Khoa cho bạn mật khẩu wifi tầng sếp.'],
 na:['Na học được từ bạn cách giả vờ bận.','Na vẫn hỏi bạn vì sao Excel hiện ####.','Na viết trong nhật ký thực tập: "Người hướng dẫn tốt nhất."'],
 nam:['Anh Nam vẫn ngồi đúng chỗ đó. Không ai biết anh nghĩ gì.','Anh Nam gật đầu với bạn mỗi sáng. Chỉ vậy thôi.','Anh Nam dạy bạn mọi mánh trong 12 năm của anh. Rồi tháng sau anh nộp đơn.'],
 phong:['Anh Phong kể với khách rằng bạn làm chậm.','Anh Phong vẫn chốt deal bằng những lời hứa.','Anh Phong rủ bạn sang công ty mới của anh. Lương gấp đôi. Bạn đang suy nghĩ.'],
 ngan:['Chị Ngân chỉ gửi email cho bạn. Không bao giờ nhắn tin.','Chị Ngân thỉnh thoảng gửi bạn một cái meme, không kèm chữ nào.','Chị Ngân rủ bạn làm chung một dự án riêng: "Em là người duy nhất ở đây chị tin."']
};
function tier(v){return v>=65?2:v>=38?1:0;}
const WINDOW=['Bạn nhìn ra ngoài. Một con chim bay qua, không có KPI.','Trời đẹp quá. Thật lãng phí khi nó đẹp vào ngày thường.','Bạn tự hỏi mình đi làm để sống, hay sống để đi làm. Rồi điện thoại rung.'];

/* ================= TRẠNG THÁI ================= */
const TS=3; // 1 giây thật = 3 phút trong game
const S={day:0,min:480,e:80,s:20,r:50,mode:'menu',ot:false,tasks:[],fired:new Set(),used:new Set(),queue:[],
  st:{coffee:0,meet:0,emoi:0,ot:0,ev:0},coffeeToday:0,nextRand:540,deskEv:0,walkby:false,collapsed:false,paused:false,dlg:null,yog:false,haiN:0,
  aff:{boss:50,minh:50,linh:50,hanh:50,khoa:50,na:50,nam:50,phong:50,ngan:50},aff0:{},flags:{},talked:{}};
const AFFN=['boss','minh','linh','hanh','khoa','na','nam','phong','ngan'];
const F=x=>x in S.flags&&S.flags[x]<S.day;

/* ================= THREE.JS ================= */
const canvas=$('c');
const R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.75:2));
R.shadowMap.enabled=true;R.shadowMap.type=isTouch?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1d2733);scene.fog=new THREE.Fog(0x1d2733,32,62);
const cam=new THREE.PerspectiveCamera(46,1,0.1,120);
scene.add(new THREE.HemisphereLight(0xfffaf0,0x6a7480,0.62));
const sun=new THREE.DirectionalLight(0xfff1dc,0.75);sun.position.set(-7,20,8);sun.castShadow=true;
sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
Object.assign(sun.shadow.camera,{left:-18,right:18,top:14,bottom:-14,near:1,far:50});sun.shadow.bias=-0.0006;scene.add(sun);
const fill=new THREE.DirectionalLight(0xc9dcff,0.25);fill.position.set(10,8,-6);scene.add(fill);

const MC={};
function mat(c,o){const k=c+JSON.stringify(o||{});if(!MC[k])MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.8,metalness:0.05},o||{}));return MC[k];}
const OB=[];
function box(w,h,d,x,y,z,c,o){
  o=o||{};const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),o.m||mat(c));
  m.position.set(x,y,z);m.castShadow=o.cast!==false;m.receiveShadow=true;(o.p||scene).add(m);
  if(o.solid)OB.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
  return m;
}
function cyl(rt,rb,h,x,y,z,c,o){o=o||{};const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,o.seg||14),o.m||mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(o.p||scene).add(m);return m;}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.lineTo(a+w-r,b);x.quadraticCurveTo(a+w,b,a+w,b+r);x.lineTo(a+w,b+h-r);x.quadraticCurveTo(a+w,b+h,a+w-r,b+h);x.lineTo(a+r,b+h);x.quadraticCurveTo(a,b+h,a,b+h-r);x.lineTo(a,b+r);x.quadraticCurveTo(a,b,a+r,b);x.closePath();}
function texText(lines,o){
  o=Object.assign({w:512,h:128,bg:'#ffffff',fg:'#14181f',size:52,weight:800},o||{});
  const c=document.createElement('canvas');c.width=o.w;c.height=o.h;const x=c.getContext('2d');
  x.fillStyle=o.bg;x.fillRect(0,0,o.w,o.h);x.fillStyle=o.fg;x.font=o.weight+' '+o.size+'px "Be Vietnam Pro",sans-serif';
  x.textAlign='center';x.textBaseline='middle';const L=[].concat(lines);
  L.forEach((s,i)=>x.fillText(s,o.w/2,o.h/2+(i-(L.length-1)/2)*o.size*1.2));
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
function sign(text,x,y,z,ry,w,h,o){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texText(text,o)}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m;}

let screens=[],myScreen=null,rackLeds=[];
function buildWorld(){
  // Sàn
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,20),mat(0x6f7f8f));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(90,70),mat(0x18212b));outer.rotation.x=-Math.PI/2;outer.position.y=-0.02;scene.add(outer);
  const patch=(w,d,x,z,c)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(c));p.rotation.x=-Math.PI/2;p.position.set(x,0.012,z);p.receiveShadow=true;scene.add(p);};
  patch(8,7,-11,-6.5,0xa57c55);patch(7,7,11.5,-6.5,0x8d6a4a);patch(6,6,-12,7,0xdcd6c8);patch(5,5,12.5,7.5,0x58697a);
  patch(13,6.6,0.5,2.5,0x5f6e7d);
  // Tường ngoài
  const W=0xe9e5dd;
  box(30.6,2.6,0.3,0,1.3,-10,W,{solid:true});
  box(0.3,2.6,20,-15,1.3,0,W,{solid:true});
  box(0.3,2.6,20,15,1.3,0,W,{solid:true});
  box(30.6,0.5,0.3,0,0.25,10,W,{solid:true});
  // Cửa sổ tường bắc
  const winM=new THREE.MeshBasicMaterial({color:0xbfe3ff});
  [3,6].forEach(x=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),winM);p.position.set(x,1.55,-9.84);scene.add(p);
    box(2.8,0.08,0.1,x,0.88,-9.8,0x444b55,{cast:false});});
  // Phòng họp (kính)
  const glass=new THREE.MeshStandardMaterial({color:0x9fd3e8,transparent:true,opacity:0.22,roughness:0.1,metalness:0.2,depthWrite:false});
  const gw=(w,d,x,z)=>{box(w,2.3,d,x,1.15,z,0,{m:glass,solid:true,cast:false});box(w+0.02,0.08,d+0.02,x,2.3,z,0x39414c,{cast:false});box(w+0.02,0.08,d+0.02,x,0.04,z,0x39414c,{cast:false});};
  gw(3,0.1,-13.5,-3);gw(3,0.1,-8.5,-3);gw(0.1,7,-7,-6.5);
  gw(2.5,0.1,9.25,-3);gw(2.5,0.1,13.75,-3);gw(0.1,7,8,-6.5);
  sign('Phòng họp',-11,2.55,-2.94,0,1.6,0.4,{bg:'#14181f',fg:'#fff',size:56});
  sign('Phòng Trưởng phòng',11.5,2.55,-2.94,0,2.2,0.4,{bg:'#14181f',fg:'#fff',size:46});
  // Bàn họp
  box(4,0.08,1.8,-11,0.76,-6.8,0x5b4636,{solid:true});
  [[-12.7,-7.5],[-9.3,-7.5],[-12.7,-6.1],[-9.3,-6.1]].forEach(p=>box(0.08,0.74,0.08,p[0],0.37,p[1],0x222));
  for(let i=0;i<3;i++){chair(-12.3+i*1.3,-8.2,0);chair(-12.3+i*1.3,-5.4,Math.PI);}
  box(0.06,1.2,2.2,-14.8,1.5,-6.8,0x111);
  const slide=new THREE.Mesh(new THREE.PlaneGeometry(2.05,1.08),new THREE.MeshBasicMaterial({map:texText(['TẦM NHÌN 2027','Slide 1/87'],{w:512,h:270,bg:'#1f4fa8',fg:'#fff',size:46})}));
  slide.position.set(-14.76,1.5,-6.8);slide.rotation.y=Math.PI/2;scene.add(slide);
  // Phòng sếp
  box(2.4,0.08,1.0,11.5,0.76,-8,0x3d2b1f,{solid:true});box(2.3,0.7,0.9,11.5,0.37,-8,0x2c1f16);
  monitor(11.5,-8.1,Math.PI,0x9fd0ff);
  chair(11.5,-9.2,0,0x1a1a1a);
  plant(14.3,-9.3);plant(8.7,-9.3);
  box(0.4,2,1.6,14.7,1,-5,0x6b4f3a,{solid:true});
  sign(['NHÂN VIÊN','CỦA THÁNG'],14.48,1.6,-5,-Math.PI/2,0.9,0.6,{w:256,h:170,bg:'#f5c542',size:30});
  // Khu làm việc
  const deskB={};[-4,-1,2,5,8].forEach(x=>{desk(x,0.5,-1);deskB[x]=desk(x,4.5,1);});
  // Bàn trống của anh Hải: màn hình tắt, cốc còn nguyên, cuốn sổ chưa ai mở
  desk(11,0.5,-1);
  deskB[8].material=new THREE.MeshBasicMaterial({color:0x242931});
  cyl(0.05,0.045,0.11,8.55,0.85,5.2,0xe8e4d8,{seg:8});
  box(0.22,0.03,0.3,7.5,0.8,5.2,0x8e6b3f,{cast:false});
  box(11.6,0.5,0.06,0.5,1.05,2.5,0xb9c3cc,{cast:false});
  // Máy in, kệ sách, cây
  box(1.2,0.9,0.8,0,0.45,-9.3,0xdfe3e6,{solid:true});box(1.0,0.12,0.6,0,0.96,-9.3,0x8a939b);
  box(0.6,0.03,0.4,0,0.6,-8.85,0xffffff,{cast:false});
  sign('Máy in (tính khí thất thường)',0,1.7,-9.84,0,2.2,0.32,{bg:'#14181f',fg:'#fff',size:34});
  box(2.6,2,0.5,-3.8,1,-9.6,0x7a5a3e,{solid:true});
  for(let i=0;i<9;i+=2)box(0.42,0.45,0.32,-4.8+i*0.27,1.5,-9.45,[0xc0392b,0x2980b9,0xf1c40f,0x27ae60,0xecf0f1][i%5],{cast:false});
  for(let i=0;i<7;i+=2)box(0.52,0.4,0.32,-4.55+i*0.32,0.7,-9.45,[0x34495e,0xe67e22,0x95a5a6][i%3],{cast:false});
  plant(-6.4,-9.3);plant(7.4,-9.3);plant(-6.6,9.3);plant(7.6,9.4);
  sign(['CÔNG TY LÀ','GIA ĐÌNH'],4.5,0.5,-9.84,0,1.6,0.5,{w:384,h:120,bg:'#ff3b4f',fg:'#fff',size:40});
  // Đồng hồ treo tường
  const clk=new THREE.Mesh(new THREE.CircleGeometry(0.35,24),new THREE.MeshBasicMaterial({color:0xffffff}));clk.position.set(-1,2.1,-9.84);scene.add(clk);
  clockHand=new THREE.Mesh(new THREE.PlaneGeometry(0.03,0.28),new THREE.MeshBasicMaterial({color:0x111111}));clockHand.position.set(-1,2.1,-9.83);clockHand.geometry.translate(0,0.12,0);scene.add(clockHand);
  // Pantry
  box(0.8,0.9,3.6,-14.5,0.45,6.3,0xe9e3d6,{solid:true});box(0.85,0.05,3.65,-14.5,0.92,6.3,0x7d6a58);
  box(0.5,0.6,0.45,-14.5,1.25,5.8,0x2b2b2b);box(0.3,0.05,0.2,-14.25,1.0,5.8,0x888);
  const coffeeLed=new THREE.Mesh(new THREE.SphereGeometry(0.03),new THREE.MeshBasicMaterial({color:0x33ff88}));coffeeLed.position.set(-14.24,1.4,5.8);scene.add(coffeeLed);
  box(0.9,1.9,0.8,-14.4,0.95,8.9,0xd5dade,{solid:true});box(0.04,0.6,0.05,-13.94,1.2,8.6,0x777);
  sign('Pantry',-14.83,2.0,6.3,Math.PI/2,1.4,0.4,{bg:'#14181f',fg:'#fff',size:60});
  cyl(0.7,0.7,0.06,-11,0.74,5,0xf4f0e8);cyl(0.08,0.12,0.72,-11,0.36,5,0x555);OB.push({x0:-11.7,x1:-10.3,z0:4.3,z1:5.7});
  cyl(0.22,0.22,1.1,-9.8,0.55,9.4,0xf0f0f0);cyl(0.2,0.2,0.5,-9.8,1.35,9.4,0x5dade2,{m:new THREE.MeshStandardMaterial({color:0x7ec8f0,transparent:true,opacity:0.7})});OB.push({x0:-10.1,x1:-9.5,z0:9.1,z1:9.7});
  // Góc IT
  box(2.4,0.08,1.0,12.5,0.76,8.8,0x8b8f94,{solid:true});
  [[11.4,8.4],[13.6,8.4],[11.4,9.2],[13.6,9.2]].forEach(p=>box(0.06,0.74,0.06,p[0],0.37,p[1],0x222));
  monitor(12,8.9,Math.PI,0x33ff99);monitor(13,8.9,Math.PI,0x66b3ff);chair(12.5,7.6,0,0x222);
  box(0.8,2,1,14.4,1,6,0x1c1f24,{solid:true});
  for(let i=0;i<8;i+=2){const l=new THREE.Mesh(new THREE.SphereGeometry(0.035),new THREE.MeshBasicMaterial({color:i%3?0x33ff66:0xffaa22}));l.position.set(13.98,0.4+i*0.2,5.7+(i%2)*0.5);scene.add(l);rackLeds.push(l);}
  sign(['IT','Đã thử tắt/bật chưa?'],14.83,2.05,8.6,-Math.PI/2,1.8,0.5,{w:512,h:140,bg:'#27ae60',fg:'#fff',size:40});
  // Cửa ra vào
  box(2.2,0.02,0.8,0,0.01,9.4,0x3b2f2a,{cast:false});
}
let clockHand=null;
function chair(x,z,ry,c){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(0.5,0.08,0.5,0,0.48,0,c||0x2f3640,{p:g});box(0.5,0.5,0.07,0,0.78,-0.25,c||0x2f3640,{p:g});
  cyl(0.03,0.03,0.42,0,0.24,0,0x777,{p:g,seg:6}).castShadow=false;cyl(0.25,0.25,0.03,0,0.03,0,0x333,{p:g,seg:10}).castShadow=false;
  return g;
}
function monitor(x,z,ry,glow){
  const g=new THREE.Group();g.position.set(x,0.8,z);g.rotation.y=ry;scene.add(g);
  box(0.06,0.25,0.06,0,0.12,0,0x222,{p:g});box(0.3,0.02,0.2,0,0.01,0,0x222,{p:g});
  box(0.85,0.52,0.05,0,0.5,0,0x1a1a1a,{p:g});
  const sm=new THREE.MeshBasicMaterial({color:glow||0x8fc9ff});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(0.78,0.45),sm);s.position.set(0,0.5,0.03);g.add(s);screens.push(s);
  return s;
}
function desk(x,z,side){ // trả về mặt màn hình để tuỳ biến // side -1: ghế ở phía -z (hàng A); 1: ghế ở phía +z (hàng B)
  box(2.4,0.06,1.1,x,0.76,z,0xd2b083,{solid:true});
  [[-1.1,-0.45],[1.1,-0.45],[-1.1,0.45],[1.1,0.45]].forEach(p=>box(0.06,0.74,0.06,x+p[0],0.37,z+p[1],0x3a3a3a,{cast:false}));
  const ry=side<0?Math.PI:0;
  const s=monitor(x,z+side*-0.25,ry);
  box(0.5,0.03,0.16,x,0.8,z+side*0.2,0x2a2a2a,{cast:false});
  if(Math.random()<0.7)cyl(0.05,0.045,0.11,x+0.75,0.85,z+side*0.15,pick([0xffffff,0xe74c3c,0x3498db]),{seg:8});
  if(Math.random()<0.6)box(0.32,0.08+Math.random()*0.15,0.42,x-0.8,0.84,z,0xf6f6f2,{cast:false});
  chair(x,z+side*1.0,side<0?0:Math.PI);
  if(x===2&&side<0)myScreen=s;
  return s;
}
function plant(x,z){cyl(0.22,0.17,0.45,x,0.22,z,0xb6683f);const f=new THREE.Mesh(new THREE.IcosahedronGeometry(0.42,0),mat(0x3f8f4f,{flatShading:true}));f.position.set(x,0.85,z);f.castShadow=true;scene.add(f);OB.push({x0:x-0.25,x1:x+0.25,z0:z-0.25,z1:z+0.25});}

/* ---- Nhân vật 3D ---- */
function makeTag(name,col){
  const c=document.createElement('canvas');c.width=320;c.height=72;const x=c.getContext('2d');
  x.font='600 30px "Be Vietnam Pro",sans-serif';const tw=x.measureText(name).width;const w=Math.min(312,tw+70);const ox=(320-w)/2;
  x.fillStyle='rgba(16,20,26,0.82)';rr(x,ox,8,w,56,28);x.fill();
  x.fillStyle=col;x.beginPath();x.arc(ox+30,36,10,0,7);x.fill();
  x.fillStyle='#fff';x.textBaseline='middle';x.fillText(name,ox+50,37);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false}));sp.scale.set(1.6,0.36,1);sp.position.y=2.12;return sp;
}
function markTex(bg,fg){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle=bg;x.beginPath();x.arc(48,48,40,0,7);x.fill();x.fillStyle=fg;x.font='800 60px "Be Vietnam Pro",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',48,52);return new THREE.CanvasTexture(c);}
let MK_Y,MK_R;
function makeChar(L,name,col){
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);
  const leg=(sx)=>{const p=new THREE.Group();p.position.set(sx,0.8,0);b.add(p);box(0.19,0.74,0.21,0,-0.37,0,L.pants,{p,cast:false});box(0.2,0.1,0.3,0,-0.76,0.05,0x1d1d1d,{p,cast:false});return p;};
  const legL=leg(-0.12),legR=leg(0.12);
  const torso=cyl(0.23,0.27,0.64,0,1.12,0,L.shirt,{p:b,seg:12});
  if(L.tie)box(0.07,0.4,0.03,0,1.2,0.25,L.tie,{p:b,cast:false});
  const arm=(sx)=>{const p=new THREE.Group();p.position.set(sx,1.38,0);b.add(p);box(0.13,0.66,0.15,0,-0.33,0,L.shirt,{p,cast:false});return p;};
  const armL=arm(-0.33),armR=arm(0.33);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.21,16,12),mat(L.skin));head.position.y=1.66;head.castShadow=true;b.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(0.225,16,10,0,Math.PI*2,0,Math.PI*0.55),mat(L.hair));hair.position.set(0,1.69,-0.015);hair.castShadow=true;b.add(hair);
  if(L.long)box(0.38,0.42,0.12,0,1.5,-0.15,L.hair,{p:b,cast:false});
  const tag=makeTag(name,col);g.add(tag);
  const mk=new THREE.Sprite(new THREE.SpriteMaterial({map:MK_Y,depthWrite:false}));mk.scale.set(0.5,0.5,1);mk.position.y=2.6;mk.visible=false;g.add(mk);
  scene.add(g);
  return {g,b,legL,legR,armL,armR,mk,tag,ph:Math.random()*6};
}
function animChar(C,dt,mode,t){
  // mode: walk | stand | sit | type
  if(mode==='walk'){C.ph+=dt*9;const s=Math.sin(C.ph);C.legL.rotation.x=s*0.6;C.legR.rotation.x=-s*0.6;C.armL.rotation.x=-s*0.5;C.armR.rotation.x=s*0.5;C.b.position.y=Math.abs(Math.cos(C.ph))*0.04;}
  else if(mode==='sit'||mode==='type'){C.b.position.y=-0.3;C.legL.rotation.x=C.legR.rotation.x=-1.45;
    if(mode==='type'){C.armL.rotation.x=-1.05+Math.sin(t*22+C.ph)*0.08;C.armR.rotation.x=-1.05+Math.sin(t*19+C.ph+1)*0.08;}
    else{C.armL.rotation.x=C.armR.rotation.x=-0.5;}}
  else{C.b.position.y=Math.sin(t*2+C.ph)*0.01;C.legL.rotation.x*=0.8;C.legR.rotation.x*=0.8;C.armL.rotation.x*=0.8;C.armR.rotation.x*=0.8;}
}

/* ---- Tìm đường cho tác nhân (NPC) ---- */
const NODES=[[-11,-2],[-6.5,-2],[0,-2],[7.5,-2],[11.5,-2],[-6.5,2.5],[0.5,2.5],[7.5,2.5],[-12.3,7.5],[-6.5,7],[0,7],[7.5,7],[12,6.5],[0,-6.5],[-11,-4.5],[11.5,-4.2],[11.5,-6.2],[14,-7],[14,-9.2]];
const EDGES=[[0,1],[1,2],[2,3],[3,4],[1,5],[5,9],[3,7],[7,11],[5,6],[6,7],[9,10],[10,11],[11,12],[9,8],[0,8],[2,13],[13,1],[0,14],[4,15],[15,16],[16,17],[17,18],[4,12]];
const ADJ=NODES.map(()=>[]);EDGES.forEach(([a,b])=>{ADJ[a].push(b);ADJ[b].push(a);});
function segBox(ax,az,bx,bz,x0,z0,x1,z1){let t0=0,t1=1;const dx=bx-ax,dz=bz-az,p=[-dx,dx,-dz,dz],q=[ax-x0,x1-ax,az-z0,z1-az];
  for(let i=0;i<4;i++){if(p[i]===0){if(q[i]<0)return false;}else{const t=q[i]/p[i];if(p[i]<0){if(t>t1)return false;if(t>t0)t0=t;}else{if(t<t0)return false;if(t<t1)t1=t;}}}return true;}
function blocked(ax,az,bx,bz){for(const o of OB){if(segBox(ax,az,bx,bz,o.x0-0.12,o.z0-0.12,o.x1+0.12,o.z1+0.12))return true;}return false;}
function nearNode(x,z){const order=NODES.map((n,i)=>[i,Math.hypot(n[0]-x,n[1]-z)]).sort((a,b)=>a[1]-b[1]);for(const [i] of order){if(!blocked(x,z,NODES[i][0],NODES[i][1]))return i;}return order[0][0];}
function findPath(fx,fz,tx,tz){
  if(Math.hypot(tx-fx,tz-fz)<7&&!blocked(fx,fz,tx,tz))return [[tx,tz]];
  const a=nearNode(fx,fz),b=nearNode(tx,tz);const dist=NODES.map(()=>Infinity),prev=NODES.map(()=>-1),done=new Set();dist[a]=0;
  while(true){let u=-1,best=Infinity;for(let i=0;i<NODES.length;i++)if(!done.has(i)&&dist[i]<best){best=dist[i];u=i;}if(u<0||u===b)break;done.add(u);
    for(const v of ADJ[u]){const d=best+Math.hypot(NODES[u][0]-NODES[v][0],NODES[u][1]-NODES[v][1]);if(d<dist[v]){dist[v]=d;prev[v]=u;}}}
  const path=[[tx,tz]];let c=b;while(c>=0){path.unshift(NODES[c]);if(c===a)break;c=prev[c];}
  return path.map(p=>[p[0],p[1]]);
}
const SPOTS={coffee:[-13.2,5.9],water:[-9.8,8.3],printer:[0.9,-8],window:[3,-8.9],pantry:[-11.8,6.6],meet:[-11,-4.8],it:[12.3,6.6],aisle:[0.5,2.5],corr:[0,-2],corr2:[0,7]};

class NPC{
  constructor(id){const p=PEOPLE[id];this.id=id;this.p=p;this.C=makeChar(p.look,p.name,p.col);this.home=p.seat;this.ghost=!!p.ghost;if(this.ghost)this.C.g.visible=false;this.reset();}
  reset(){this.x=this.home[0];this.z=this.home[1];this.ry=this.home[2];this.state='sit';this.timer=rand(10,40);this.path=[];this.carry=null;this.repath=0;this.atime=0;}
  goTo(x,z,then){this.path=findPath(this.x,this.z,x,z);this.state='walk';this.then=then;}
  goHome(){this.goTo(this.home[0],this.home[1],'sit');}
  update(dt,t){
    const C=this.C;
    if(this.ghost){if(!this.shown){C.g.visible=false;return;}if(this.state==='sit'){this.shown=false;C.g.visible=false;return;}C.g.visible=true;}
    let anim=this.state==='sit'?(this.id==='boss'?'sit':(this.id==='bay'||this.id==='tu'?'stand':'type')):'stand';
    if(this.state==='sit'||this.state==='stand'){
      if(this.state==='sit'){this.x=this.home[0];this.z=this.home[1];this.ry=lerpA(this.ry,this.home[2],0.2);}
      if(this.p.mobile&&!this.carry&&!this.ghost){this.timer-=dt;if(this.timer<=0){
        if(this.state==='stand'&&Math.random()<0.65)this.goHome();
        else{let s;if(this.id==='boss')s=pick(['corr','aisle','corr2','printer','window','corr']);
          else if(this.id==='khoa')s=pick(['it','it','printer','coffee']);
          else if(this.id==='tu')s=pick(['pantry','water','corr2','aisle','corr','window']);
          else if(this.id==='phong')s=pick(['window','coffee','corr','aisle']);
          else if(this.id==='nam')s=pick(['printer','window','water','corr']);
          else if(this.id==='ngan')s=pick(['coffee','printer','corr','pantry']);
          else s=pick(['coffee','water','printer','window','pantry','corr2','aisle']);
          const sp=SPOTS[s];this.goTo(sp[0]+rand(-0.4,0.4),sp[1]+rand(-0.4,0.4),'stand');}
      }}
    }
    if(this.state==='walk'||this.state==='approach'){
      if(this.state==='approach'){this.repath-=dt;this.atime+=dt;
        const d=Math.hypot(P.x-this.x,P.z-this.z);
        if((d<1.5||this.atime>22)&&S.mode!=='dialog'){if(d>=1.5){this.x=P.x+1.2;this.z=P.z+0.4;}this.state='talk';this.ry=Math.atan2(P.x-this.x,P.z-this.z);openEvent(this.carry,{npc:this});return;}
        if(this.repath<=0){this.repath=0.8;this.path=findPath(this.x,this.z,P.x,P.z);}
      }
      if(this.path.length){
        const [tx,tz]=this.path[0];const dx=tx-this.x,dz=tz-this.z,d=Math.hypot(dx,dz);
        const sp=(this.state==='approach'?2.7:1.5)*dt;
        if(d<0.06||d<=sp){this.x=tx;this.z=tz;this.path.shift();}
        else{this.x+=dx/d*sp;this.z+=dz/d*sp;this.ry=lerpA(this.ry,Math.atan2(dx,dz),0.2);}
        anim='walk';
      }else if(this.state==='walk'){this.state=this.then||'stand';this.timer=this.state==='sit'?rand(18,45):rand(4,10);}
    }
    if(this.state==='talk'){anim='stand';this.ry=lerpA(this.ry,Math.atan2(P.x-this.x,P.z-this.z),0.2);}
    C.g.position.set(this.x,0,this.z);C.g.rotation.y=this.ry;animChar(C,dt,anim,t);
    C.tag.visible=Math.abs(P.x-this.x)<8.5&&Math.abs(P.z-this.z)<7;
    // dấu chấm than
    const taskFor=S.tasks.find(k=>k.type==='npc'&&k.npc===this.id&&!k.done&&!k.fail);
    C.mk.visible=!!(this.carry||taskFor);C.mk.material.map=this.carry?MK_R:MK_Y;C.mk.position.y=2.6+Math.sin(t*4)*0.06;
  }
}
function lerpA(a,b,k){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*k;}

/* ---- Người chơi ---- */
const P={x:0,z:8.6,ry:Math.PI,C:null,stepT:0,working:null};
function collide(px,pz,r){for(let k=0;k<2;k++)for(const o of OB){const cx=clamp(px,o.x0,o.x1),cz=clamp(pz,o.z0,o.z1);let dx=px-cx,dz=pz-cz;const d2=dx*dx+dz*dz;
  if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);px=cx+dx/d*r;pz=cz+dz/d*r;}else{const l=px-o.x0,rt=o.x1-px,t=pz-o.z0,b=o.z1-pz,m=Math.min(l,rt,t,b);if(m===l)px=o.x0-r;else if(m===rt)px=o.x1+r;else if(m===t)pz=o.z0-r;else pz=o.z1+r;}}}
  return [clamp(px,-14.5,14.5),clamp(pz,-9.5,9.5)];}

/* ---- Vùng tương tác ---- */
const ZONES={
  desk:{x:2,z:-0.9,r:1.1,mk:[2,2.55,0.6]},
  printer:{x:0,z:-8.2,r:1.4,mk:[0,1.9,-9.3]},
  coffee:{x:-13.4,z:5.8,r:1.2},
  fridge:{x:-13.5,z:8.9,r:1.0},
  water:{x:-9.8,z:8.4,r:1.1},
  window:{x:3,z:-8.9,r:1.3},
  meeting:{x:-11,z:-5.2,r:2.0,mk:[-11,1.9,-6.8]},
  boss:{x:11.5,z:-5.6,r:2.3,mk:[11.5,2.4,-8]},
  it:{x:12.5,z:7,r:1.7,mk:[12.5,2.2,8.8]},
  hai:{x:8,z:6.2,r:1.5}
};
const zoneMarks={};
function pendingAt(zone){return S.tasks.find(k=>!k.done&&!k.fail&&(k.type==='zone'||k.type==='meet'||(k.type==='desk'&&zone==='desk'))&&(k.zone===zone||(k.type==='desk'&&zone==='desk')));}
function zoneLabel(id){
  const k=pendingAt(id);
  switch(id){
    case 'desk':return k?'Làm việc: '+k.name:'Ngồi vào bàn';
    case 'printer':return k?k.name:'Xem máy in';
    case 'coffee':return 'Pha cà phê';
    case 'fridge':return 'Mở tủ lạnh';
    case 'water':return 'Buôn chuyện bên bình nước';
    case 'window':return 'Nhìn xa xăm';
    case 'meeting':return k&&k.type==='meet'?'Vào họp':'Phòng họp';
    case 'boss':return k?k.name.replace(/ \(phòng sếp\)/,''):'Gõ cửa phòng sếp';
    case 'it':return k?k.name:'Hỏi anh Khoa';
    case 'hai':return 'Xem chiếc bàn trống';
  }
}

/* ================= UI ================= */
const hud=$('hud'),scr=$('scr'),scrin=$('scrin'),dlg=$('dlg');
function fmt(m){m=Math.floor(m);const h=Math.floor(m/60)%24,mm=m%60;return String(h).padStart(2,'0')+':'+String(mm).padStart(2,'0');}
let lastHud='';
function drawHud(){
  const key=[Math.floor(S.min),Math.round(S.e),Math.round(S.s),Math.round(S.r),S.ot].join();
  if(key===lastHud)return;lastHud=key;
  $('time').textContent=fmt(S.min);$('dayname').textContent=DAYS[S.day].name;$('clock').classList.toggle('ot',S.ot);
  [['e','e'],['s','s'],['r','r']].forEach(([k])=>{$('v'+k).textContent=Math.round(S[k]);$('b'+k).style.width=clamp(S[k],0,100)+'%';});
}
function drawTasks(){
  $('tlist').innerHTML=S.tasks.map(k=>{let extra='';if(k.type==='desk'&&!k.done)extra='<small>Tiến độ '+Math.floor(k.prog/k.need*100)+'%</small>';
    return '<li class="'+(k.done?'done':k.fail?'fail':'')+'"><div>'+esc(k.name)+extra+'</div></li>';}).join('');
}
$('tmin').onclick=()=>{const t=$('tasks');t.classList.toggle('min');$('tmin').textContent=t.classList.contains('min')?'Mở':'Thu gọn';};
function toast(text,who){
  const p=PEOPLE[who||'sys'];const d=document.createElement('div');d.className='toast card';
  d.innerHTML='<b style="color:'+(who==='phone'||who==='sys'||!who?'#a9b0ba':p.col)+'">'+esc(p.name)+'</b>'+esc(text);
  $('toasts').prepend(d);AU.ping();setTimeout(()=>d.remove(),5200);
  const all=$('toasts').children;while(all.length>3)all[all.length-1].remove();
}
function fxChips(fx){
  const L=[['e','Năng lượng',1],['s','Stress',-1],['r','Uy tín',1]];const out=[];
  L.forEach(([k,n,g])=>{if(fx[k]){const v=fx[k];out.push('<span class="'+(v*g>0?'good':'bad')+'">'+n+' '+(v>0?'+':'−')+Math.abs(v)+'</span>');}});
  if(fx.w)out.push('<span class="'+(fx.w>0?'good':'bad')+'">Tiến độ '+(fx.w>0?'+':'−')+Math.abs(fx.w)+'</span>');
  if(fx.a)for(const n in fx.a){const v=fx.a[n];if(v)out.push('<span class="'+(v>0?'good':'bad')+'">'+PEOPLE[n].name+(v>0?' quý bạn hơn':' khó chịu')+'</span>');}
  if(fx.t)out.push('<span>+'+fx.t+' phút</span>');
  return out.join('');
}

/* ---- Hộp thoại tình huống ---- */
function openEvent(id,ctx){
  const ev=EV[id];if(!ev)return;ctx=ctx||{};
  if(P.working)stopWork(true);
  S.mode='dialog';S.dlg={id,ev,ctx,res:false};S.st.ev++;if(ev.emoi)S.st.emoi++;if(ev.meet)S.st.meet++;
  const who=ctx.npc?ctx.npc.id:ev.who;const p=PEOPLE[who];
  $('wav').style.background=p.col;$('wav').textContent=who==='phone'?'ĐT':who==='sys'?'VP':p.name.split(' ').pop()[0];$('wnm').textContent=p.name;$('wrl').textContent=p.role;
  const txt=typeof ev.text==='function'?ev.text():ev.text;
  $('dtext').textContent=txt;$('dtext').className=who==='phone'?'phone':'';$('fx').innerHTML='';
  const ch=(typeof ev.ch==='function'?ev.ch():ev.ch).filter(c=>!c.if||c.if());S.dlg.ch=ch;
  $('choices').innerHTML=ch.map((c,i)=>'<button data-i="'+i+'">'+esc(c.t)+'</button>').join('');
  dlg.style.display='flex';AU.ping();
  setTimeout(()=>{const b=$('choices').querySelector('button');b&&b.focus({preventScroll:true});},50);
}
$('choices').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!S.dlg)return;AU.resume();AU.click();
  if(S.dlg.res){closeEvent();return;}
  const c=S.dlg.ch[+b.dataset.i];let fx=Object.assign({},c.fx||{}),res=c.r||'';fx.a=Object.assign({},c.a||{});const flags=[].concat(c.flag||[]);
  if(c.rnd){let x=Math.random(),acc=0;for(const [p,f,r] of c.rnd){acc+=p;if(x<=acc){for(const k in f){if(k==='a'){for(const n in f.a)fx.a[n]=(fx.a[n]||0)+f.a[n];}else if(k==='flag')flags.push(f.flag);else fx[k]=(fx[k]||0)+f[k];}res=r;break;}}}
  flags.forEach(f=>{if(!(f in S.flags))S.flags[f]=S.day;});
  if(c.act)c.act();
  applyFx(fx);S.dlg.res=true;S.dlg.fail=!!c.fail;S.dlg.after=c.after;
  $('dtext').textContent=res||'…';$('dtext').className='';$('fx').innerHTML=fxChips(fx);
  $('choices').innerHTML='<button class="next">Tiếp tục</button>';
  const bad=(fx.s||0)>=6||(fx.r||0)<=-5||(fx.w||0)<0;bad?AU.bad():((fx.r||0)>0||(fx.s||0)<0)?AU.good():0;
  $('choices').querySelector('button').focus({preventScroll:true});
});
function applyFx(fx){
  if(fx.a)for(const n in fx.a)S.aff[n]=clamp(S.aff[n]+fx.a[n],0,100);
  if(fx.e)S.e=clamp(S.e+fx.e,0,100);if(fx.s)S.s=clamp(S.s+fx.s,0,100);if(fx.r)S.r=clamp(S.r+fx.r,0,100);
  if(fx.t){S.min+=fx.t;if(S.ot)S.st.ot+=fx.t;}
  if(fx.w){const k=S.tasks.find(t=>t.type==='desk'&&!t.done);if(k){k.prog=clamp(k.prog+fx.w,0,k.need);if(k.prog>=k.need)completeTask(k);}}
  drawTasks();
}
function closeEvent(){
  const d=S.dlg;S.dlg=null;dlg.style.display='none';S.mode='walk';
  if(d.ctx.task&&!d.fail)completeTask(d.ctx.task);
  if(d.ctx.npc){d.ctx.npc.carry=null;d.ctx.npc.goHome();}
  if(d.after)d.after();
  checkOver();
}
function completeTask(k){if(k.done)return;k.done=true;drawTasks();toast('Xong: '+k.name,'sys');AU.good();
  if(S.min>=1050&&S.tasks.every(t=>t.done||t.fail))setTimeout(()=>{if(S.mode==='walk')endDay();},600);}

/* ---- Giao sự kiện ---- */
function busy(){return S.mode==='dialog'||Object.values(NPCS).some(n=>n.carry||n.state==='talk');}
// Trả về true nếu sự kiện thật sự bắt đầu; false nghĩa là đang xếp hàng, lát nữa thử lại.
function deliver(id){
  if(busy()){if(S.queue.indexOf(id)<0&&S.queue.length<5)S.queue.push(id);return true;}
  const ev=EV[id];const n=NPCS[ev.who];
  if(n&&n.p.mobile){
    if(n.ghost){n.shown=true;n.C.g.visible=true;}
    n.carry=id;n.state='approach';n.atime=0;n.repath=0;toast(n.p.name+' đang đi về phía bạn…',ev.who);}
  else openEvent(id);
  return true;
}
function pumpQueue(){if(S.mode!=='walk'&&S.mode!=='work')return;if(busy())return;const id=S.queue.shift();if(id)deliver(id);}

/* ---- Tương tác ---- */
let target=null;
function findTarget(){
  let best=null,bd=9;
  for(const id in ZONES){const z=ZONES[id];const d=Math.hypot(P.x-z.x,P.z-z.z);if(d<z.r&&d<bd){bd=d;best={kind:'zone',id,label:zoneLabel(id)};}}
  for(const id in NPCS){const n=NPCS[id];if(n.carry||n.state==='talk'||(n.ghost&&!n.shown))continue;const d=Math.hypot(P.x-n.x,P.z-n.z);
    if(d<1.6&&d<bd+0.4){bd=d;const k=S.tasks.find(t=>t.type==='npc'&&t.npc===id&&!t.done&&!t.fail);best={kind:'npc',id,label:k?k.name:'Nói chuyện với '+n.p.name};}}
  return best;
}
function interact(){
  AU.resume();
  if(S.mode==='work'){stopWork();return;}
  if(S.mode!=='walk'||!target)return;
  if(target.kind==='npc'){const n=NPCS[target.id];const k=S.tasks.find(t=>t.type==='npc'&&t.npc===n.id&&!t.done&&!t.fail);
    if(k){n.state='talk';openEvent(k.ev,{task:k,npc:n});}
    else{const v=S.aff[n.id];const line=v===undefined?pick(CHAT[n.id]):v>=70&&Math.random()<0.6?CHAT_HI[n.id]:v<35&&Math.random()<0.7?CHAT_LO[n.id]:pick(CHAT[n.id]);
      toast(line,n.id);const a={};if(v!==undefined&&!S.talked[n.id]){S.talked[n.id]=1;a[n.id]=3;}applyFx({s:-1,t:3,a});}
    return;}
  const id=target.id,k=pendingAt(id);
  if(id==='desk'){if(k)startWork(k);else openEvent('slack_off');return;}
  if(k&&k.type==='zone'){if(id==='printer')AU.printer();openEvent(k.ev,{task:k});return;}
  if(k&&k.type==='meet'){
    if(S.min<k.at-25){toast(id==='boss'?'Chưa đến giờ. Sếp đang "suy nghĩ chiến lược" (đang ngủ trưa).':'Chưa đến giờ họp. Phòng họp đang có người… ngồi ăn bánh mì.','sys');return;}
    openEvent(k.ev,{task:k});return;}
  switch(id){
    case 'coffee':AU.coffee();S.coffeeToday++;S.st.coffee++;
      if(S.coffeeToday>=4){applyFx({e:8,s:6,t:8});toast('Ly thứ '+S.coffeeToday+'. Tim bạn đập theo nhịp bàn phím.','sys');}
      else{applyFx({e:22,s:-3,t:8});toast(pick(['Cà phê đen, không đường, như tương lai.','Máy pha cà phê là đồng nghiệp tốt nhất. Nó chưa bao giờ nhờ tí.','Năng lượng đã được nạp. Tạm thời.']),'sys');}break;
    case 'water':applyFx({s:-5,t:10});toast(pick(GOSSIP),pick(['mai','minh','na','duc']));break;
    case 'window':applyFx({s:-4,t:5});toast(pick(WINDOW),'sys');break;
    case 'fridge':if(!S.yog){S.yog=true;openEvent('yogurt');}else toast('Tủ lạnh: 14 hộp cơm vô chủ và một quả chanh từ thời tiền sử.','sys');break;
    case 'printer':AU.printer();toast('Máy in đang in 200 trang của ai đó. Không phải của bạn.','sys');break;
    case 'it':toast(pick(CHAT.khoa),'khoa');break;
    case 'boss':toast(pick(CHAT.boss),'boss');break;
    case 'hai':S.haiN++;
      if(S.haiN===1)toast('Một chiếc bàn không ai ngồi. Màn hình tắt hẳn. Trên bàn còn một cái cốc in chữ "HẢI" và một cuốn sổ.','sys');
      else if(S.haiN===2)toast('Bạn mở cuốn sổ. Trang cuối ghi: "T4 - họp 9h. T5 - nộp báo cáo. T6 -" Hết.','sys');
      else if(S.haiN===3)openEvent('hai_truth');
      else toast(S.flags.hai_cleaned!==undefined?'Cái bàn đã sạch. Vẫn chưa ai ngồi.':'Lớp bụi trên bàn mỏng thôi. Chứng tỏ chưa lâu lắm.','sys');
      applyFx({t:4});break;
    case 'meeting':toast('Phòng họp trống. Trên bảng vẫn còn chữ "Q3 – ƯU TIÊN" từ quý trước nữa.','sys');break;
  }
}
function startWork(k){S.mode='work';P.working=k;P.x=2;P.z=-0.5;P.ry=0;$('work').style.display='block';$('wname').textContent=k.name;$('whelp').textContent=isTouch?'Chạm "Đứng dậy" hoặc kéo cần điều khiển':'Nhấn E hoặc di chuyển để đứng dậy';}
function stopWork(silent){P.working=null;if(S.mode==='work')S.mode='walk';$('work').style.display='none';P.z=-1.0;}

/* ---- Thời gian & lịch ---- */
function tick(gm){
  const prev=S.min;S.min+=gm;if(S.ot)S.st.ot+=gm;
  const work=S.mode==='work';
  S.e=clamp(S.e-gm*(work?0.075:0.04),0,100);
  S.s=clamp(S.s+gm*(0.008+(S.e<20?0.05:0)+(S.ot?0.03:0)),0,100);
  if(work&&P.working){const k=P.working;k.prog+=gm*(S.e<15?0.5:1)*(S.flags.fastpc!==undefined?1.25:1);$('wbar').style.width=(k.prog/k.need*100)+'%';
    if(Math.random()<gm*0.012&&S.deskEv<2){const pool=DESK.filter(id=>!S.used.has(id));if(pool.length){const id=pick(pool);S.used.add(id);S.deskEv++;openEvent(id);}}
    if(k.prog>=k.need){stopWork();completeTask(k);}
    if(Math.floor(prev/10)!==Math.floor(S.min/10))drawTasks();}
  // kịch bản theo giờ
  DAYS[S.day].script.forEach(([at,id])=>{const key=S.day+':'+id+':'+at;if(S.min>=at&&!S.fired.has(key)&&S.min<1100&&deliver(id)){S.fired.add(key);S.used.add(id);}});
  CHAIN.forEach(c=>{const key='chain:'+c.ev;if(S.day>=c.day&&S.min>=c.at&&S.min<1030&&!S.used.has(key)&&c.cond()&&deliver(c.ev))S.used.add(key);});
  // lịch họp
  S.tasks.forEach(k=>{if(k.type!=='meet'||k.done||k.fail)return;
    if(!k.rem&&S.min>=k.at-20){k.rem=1;toast('Nhắc lịch: '+k.name,'phone');}
    if(!k.late&&S.min>=k.at+10){k.late=1;applyFx({r:-6,s:4});toast(k.zone==='boss'?'Sếp: "Em đâu rồi? Anh đợi em 10 phút rồi đấy."':'Sếp: "Mọi người đợi em đấy nhé."','boss');}
    if(S.min>=k.at+60){k.fail=true;applyFx({r:-10,s:5});toast('Bạn đã lỡ: '+k.name,'sys');AU.bad();drawTasks();}
  });
  // tình huống ngẫu nhiên
  if(S.min>=S.nextRand&&S.min<1020){S.nextRand=S.min+rand(45,80);
    if(Math.random()<0.5){const pool=RANDOM.filter(id=>!S.used.has(id));if(pool.length){const id=pick(pool);if(deliver(id))S.used.add(id);}}}
  // sếp bắt gặp đang "thư giãn"
  const b=NPCS.boss;if(!S.walkby&&!b.carry&&S.mode==='walk'&&(S.min<690||S.min>780)){
    const chill=['water','coffee','window','fridge'].some(z=>Math.hypot(P.x-ZONES[z].x,P.z-ZONES[z].z)<ZONES[z].r+0.3);
    if(chill&&Math.hypot(b.x-P.x,b.z-P.z)<4.5){S.walkby=true;b.state='talk';openEvent('boss_walkby',{npc:b});}}
  if(S.e<=0&&!S.collapsed&&S.mode!=='dialog'){S.collapsed=true;openEvent('collapse');}
  if(Math.random()<gm*0.004)AU.ring();
  // hết giờ
  if(!S.ot&&S.min>=1050&&S.mode!=='dialog'){goHomePrompt();}
  if(S.ot&&S.min>=1200&&S.mode!=='dialog'){toast('Bác bảo vệ tắt đèn. Bạn bị "mời" về.','sys');endDay();}
  checkOver();
}
EV.go_home={who:'sys',text:()=>{const n=S.tasks.filter(k=>!k.done&&!k.fail).length;return '17:30. Đồng hồ điểm giờ về.\nBạn còn '+n+' việc chưa xong. Cả phòng bắt đầu thu dọn… trừ sếp.';},
  ch:()=>[{t:'Tăng ca cho xong (tối đa đến 20:00)',fx:{s:5},r:'Bạn ở lại. Đèn văn phòng tắt dần từng dãy, chỉ còn bàn bạn sáng.',act:()=>{S.ot=true;}},
    {t:'Về đúng giờ, mai tính',r:'Bạn bước ra cửa với cảm giác vừa tội lỗi vừa tự do.',after:()=>endDay()}]};
function goHomePrompt(){
  if(S.tasks.every(k=>k.done||k.fail)){endDay();return;}
  if(S.mode==='work')stopWork();openEvent('go_home');
}
function checkOver(){
  if(S.mode==='menu'||S.mode==='summary'||S.mode==='end')return;
  if(S.s>=100)return finale('burnout');
  if(S.r<=0)return finale('fired');
}

/* ---- Ngày mới / Tổng kết ---- */
const NPCS={};
function startDay(){
  const D=DAYS[S.day];S.min=480;S.ot=false;S.coffeeToday=0;S.deskEv=0;S.walkby=false;S.collapsed=false;S.nextRand=S.day===0?rand(640,700):rand(520,560);S.talked={};S.aff0=Object.assign({},S.aff);
  S.tasks=D.tasks.map(k=>Object.assign({},k,{done:false,fail:false,prog:0,rem:0,late:0}));
  P.x=0;P.z=8.6;P.ry=Math.PI;P.working=null;$('work').style.display='none';
  Object.values(NPCS).forEach(n=>n.reset());
  drawTasks();lastHud='';drawHud();
}
function showIntro(){
  const D=DAYS[S.day];S.mode='menu';hud.hidden=true;scr.style.display='flex';
  scrin.innerHTML='<p class="sub">Ngày '+(S.day+1)+'/5 · 08:00</p><h2>'+D.name+'</h2><p class="sub">'+D.sub+'</p><p><b>Việc phải xong hôm nay:</b></p><ul>'+D.tasks.map(k=>'<li>'+esc(k.name)+'</li>').join('')+'</ul><p class="sub">Cẩn thận: sẽ có người "nhờ tí".</p><button class="big" id="go">Vào làm</button>';
  $('go').onclick=()=>{AU.init();AU.resume();AU.click();startDay();scr.style.display='none';hud.hidden=false;S.mode='walk';showControls();save();
    if(S.day===0)setTimeout(()=>toast('Mẹo: lựa chọn của bạn được đồng nghiệp ghi nhớ. Hôm nay bạn đối xử với ai thế nào, vài ngày sau sẽ có hậu quả.','sys'),1200);};
}
let dayStart={};
function endDay(){
  if(S.mode==='summary'||S.mode==='end')return;
  if(P.working)stopWork();
  const left=S.tasks.filter(k=>!k.done&&!k.fail);const pen=left.length*7;S.r=clamp(S.r-pen,0,100);
  S.mode='summary';hud.hidden=true;dlg.style.display='none';scr.style.display='flex';AU.chord();
  if(checkOverSummary())return;
  const done=S.tasks.filter(k=>k.done).length;
  const dayName=DAYS[S.day].name,last=S.day>=DAYS.length-1;
  const shown={e:Math.round(S.e),s:Math.round(S.s),r:Math.round(S.r)};
  // Chốt ngày và ghi checkpoint trước khi vẽ màn hình tổng kết.
  if(!last){S.e=clamp(S.e+(S.ot?30:45),0,100);S.s=clamp(S.s-12,0,100);S.day++;save();}
  const quote=pick(['"Hôm nay là một ngày dài. Ngày mai cũng vậy."','"Tắt máy tính là phần thưởng lớn nhất trong ngày."','"Bạn đã trả lời 47 tin nhắn, đọc 0 cuốn sách."','"Trên đường về, bạn vẫn nghe thấy tiếng thông báo trong đầu."']);
  scrin.innerHTML='<p class="sub">Kết thúc '+dayName+' · '+fmt(S.min)+'</p><h2>'+(done===S.tasks.length?'Xong hết việc!':'Xong '+done+'/'+S.tasks.length+' việc')+'</h2>'+
   '<ul>'+S.tasks.map(k=>'<li>'+(k.done?'Đã xong':'<span class="red">Chưa xong</span>')+' — '+esc(k.name)+'</li>').join('')+'</ul>'+
   (pen?'<p class="red">Việc dở dang: uy tín −'+pen+'</p>':'')+
   '<div class="row"><div>Năng lượng<b>'+shown.e+'</b></div><div>Stress<b>'+shown.s+'</b></div><div>Uy tín<b>'+shown.r+'</b></div></div>'+
   relDelta()+'<p class="sub">'+quote+'</p>'+(last?'':'<p class="sub save">'+(saveOk?'Đã lưu tiến độ. Đóng tab rồi quay lại vẫn chơi tiếp được.':'Trình duyệt này không cho lưu, tiến độ sẽ mất khi đóng tab.')+'</p>')+'<button class="big" id="go">'+(last?'Xem kết quả cả tuần':'Ngủ một giấc, sang '+DAYS[S.day].name)+'</button>';
  $('go').onclick=()=>{AU.click();if(last){finale(pickEnding());return;}showIntro();};
}
function relDelta(){const L=AFFN.map(n=>[n,Math.round(S.aff[n]-(S.aff0[n]??S.aff[n]))]).filter(x=>x[1]);if(!L.length)return '';
  return '<p><b>Quan hệ hôm nay:</b> '+L.map(([n,d])=>'<span class="'+(d>0?'up':'down')+'">'+PEOPLE[n].name+' '+(d>0?'+':'−')+Math.abs(d)+'</span>').join(' · ')+'</p>';}
function checkOverSummary(){if(S.r<=0){finale('fired');return true;}return false;}
function avgAff(){return AFFN.reduce((t,n)=>t+S.aff[n],0)/AFFN.length;}
function pickEnding(){if(avgAff()>=68&&S.r>=40)return 'beloved';if(S.r>=70&&S.s<60)return 'star';if(S.r>=70)return 'flame';if(S.r>=40)return 'survivor';return 'probation';}
const ENDINGS={
  burnout:['Kiệt sức','Bạn ngồi trong nhà vệ sinh 40 phút, nhìn tấm biển "Hãy giữ gìn vệ sinh chung" và thấy nó hiểu mình hơn ai hết. Chị Hạnh gửi bạn bài viết "5 cách cân bằng công việc và cuộc sống".'],
  fired:['Mời lên phòng nhân sự','Chị Hạnh pha cho bạn một ấm trà. Không ai pha trà để báo tin vui cả.'],
  star:['Nhân viên gương mẫu','Sếp khen bạn trước cả phòng. Phần thưởng: thêm ba đầu việc, vì "em làm được mà".'],
  flame:['Ngôi sao đang cháy','Uy tín cao ngất, mí mắt giật liên hồi. Bạn được giao thêm dự án và một chiếc gối tựa lưng.'],
  survivor:['Người sống sót','Bạn đã qua tuần đầu tiên. Chỉ còn khoảng 47 tuần nữa là hết năm.'],
  beloved:['Người cả phòng thương','Chiều thứ Sáu, cả phòng góp tiền mua bánh cho bạn, dù chẳng phải sinh nhật ai. Chị Hạnh bảo đây là lần đầu tiên quỹ được dùng đúng mục đích.'],
  probation:['Gia hạn thử việc','HR thông báo: "Em cần thêm thời gian để chứng minh bản thân." Thêm hai tháng nữa.']
};
function finale(kind){
  if(S.mode==='end')return;S.mode='end';clearSave();SAVED=null;hud.hidden=true;dlg.style.display='none';scr.style.display='flex';
  kind==='burnout'||kind==='fired'||kind==='probation'?AU.bad():AU.chord();
  const [t,d]=ENDINGS[kind];const st=S.st;
  scrin.innerHTML='<p class="sub">Kết thúc · '+DAYS[S.day].name+'</p><h1>'+t+'</h1><p>'+d+'</p>'+
   '<div class="row"><div>Ly cà phê<b>'+st.coffee+'</b></div><div>Cuộc họp<b>'+st.meet+'</b></div><div>Lần "Em ơi"<b>'+st.emoi+'</b></div><div>Phút tăng ca<b>'+Math.round(st.ot)+'</b></div><div>Tình huống<b>'+st.ev+'</b></div><div>Uy tín cuối<b>'+Math.round(S.r)+'</b></div></div>'+
   '<p><b>Một thời gian sau…</b></p><ul class="epi">'+AFFN.map(n=>'<li>'+EPI[n][tier(S.aff[n])]+'</li>').join('')+'</ul>'+
   '<p class="sub">Có 7 kết thúc và 9 chuỗi hậu quả ẩn. Lần sau thử đối xử khác với từng người xem sao.</p><button class="big" id="go">Chơi lại từ thứ Hai</button>';
  $('go').onclick=()=>{AU.click();resetGame();showIntro();};
}
function resetGame(){Object.assign(S,{day:0,e:80,s:20,r:50,fired:new Set(),used:new Set(),st:{coffee:0,meet:0,emoi:0,ot:0,ev:0},yog:false,aff:{boss:50,minh:50,linh:50,hanh:50,khoa:50,na:50,nam:50,phong:50,ngan:50},flags:{},haiN:0});save();}
/* ===== LƯU / KHÔI PHỤC TIẾN ĐỘ =====
   Phạm vi: checkpoint theo NGÀY. Không lưu giữa ngày, vì hai lý do:
   - Kỹ thuật: trạng thái giữa ngày gồm vị trí người chơi, đường đi của 14 NPC,
     hàng đợi sự kiện, hội thoại đang mở và tiến độ việc đang làm. Serialize
     toàn bộ sẽ phức tạp và dễ sai.
   - Thiết kế: lưu giữa ngày cho phép tải lại để thử lại lựa chọn vừa hỏng,
     làm hỏng chính hệ thống hậu quả vốn là cốt lõi của game. */
const SAVE_KEY='tofficegame.save.v1';
let saveWarned=false,saveOk=false;
function snapshot(){
  return {v:1,day:S.day,e:S.e,s:S.s,r:S.r,st:S.st,aff:S.aff,flags:S.flags,
          used:[...S.used],yog:S.yog,haiN:S.haiN,at:Date.now()};
}
function save(){
  const d=snapshot();
  try{window.claude&&window.claude.hot&&window.claude.hot.snapshot(()=>d);}catch(e){}
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(d));saveOk=true;}
  catch(e){
    saveOk=false;
    if(!saveWarned){saveWarned=true;
      toast('Trình duyệt không cho lưu dữ liệu, nên tiến độ sẽ mất khi bạn đóng tab.','sys');}
  }
  return saveOk;
}
function clearSave(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}
function loadSave(){
  try{const raw=localStorage.getItem(SAVE_KEY);return raw?validateSave(JSON.parse(raw)):null;}
  catch(e){clearSave();return null;}
}
/* Dữ liệu lưu có thể hỏng, cũ phiên bản hoặc bị sửa tay.
   Lọc từng trường, sai thì lùi về mặc định thay vì để game crash. */
function validateSave(d){
  if(!d||typeof d!=='object'||d.v!==1||!Number.isInteger(d.day)||d.day<0||d.day>=DAYS.length)return null;
  const n=(x,def)=>typeof x==='number'&&isFinite(x)?clamp(x,0,100):def;
  const o={day:d.day,e:n(d.e,80),s:n(d.s,20),r:n(d.r,50),
           st:{},aff:{},flags:{},used:[],yog:d.yog===true,haiN:0};
  const st=d.st&&typeof d.st==='object'?d.st:{};
  ['coffee','meet','emoi','ot','ev'].forEach(k=>{
    o.st[k]=typeof st[k]==='number'&&isFinite(st[k])?Math.max(0,st[k]):0;});
  const af=d.aff&&typeof d.aff==='object'?d.aff:{};
  AFFN.forEach(k=>{o.aff[k]=typeof af[k]==='number'&&isFinite(af[k])?clamp(af[k],0,100):50;});
  if(d.flags&&typeof d.flags==='object')
    for(const k in d.flags){const v=d.flags[k];
      if(typeof v==='number'&&isFinite(v))o.flags[k]=clamp(Math.floor(v),0,DAYS.length-1);}
  if(Array.isArray(d.used))o.used=d.used.filter(x=>typeof x==='string').slice(0,400);
  o.haiN=typeof d.haiN==='number'&&isFinite(d.haiN)?clamp(Math.floor(d.haiN),0,99):0;
  return o;
}
function applySave(d){
  Object.assign(S,{day:d.day,e:d.e,s:d.s,r:d.r,st:d.st,aff:d.aff,
                   flags:d.flags,used:new Set(d.used),yog:d.yog,haiN:d.haiN,fired:new Set()});
}

/* ================= ĐIỀU KHIỂN ================= */
const keys={};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;
  if((k==='e'||k===' '||k==='enter')&&S.mode!=='dialog'&&S.mode==='walk'||((k==='e'||k===' ')&&S.mode==='work')){e.preventDefault();interact();}
  if(k==='escape'&&(S.mode==='walk'||S.mode==='work'||S.paused))togglePause();
  if(S.mode==='dialog'&&/^[1-4]$/.test(k)){const b=$('choices').querySelectorAll('button')[+k-1];b&&b.click();}
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
const joy={x:0,z:0,id:null};
function showControls(){const t=isTouch;$('joy').style.display=t?'block':'none';}
(function(){const J=$('joy'),K=$('knob');
  const set=(e)=>{const r=J.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy),max=r.width/2-14;if(m>max){dx*=max/m;dy*=max/m;}
    K.style.transform='translate('+dx+'px,'+dy+'px)';joy.x=dx/max;joy.z=dy/max;};
  J.addEventListener('pointerdown',e=>{AU.resume();joy.id=e.pointerId;try{J.setPointerCapture(e.pointerId);}catch(_){}set(e);});
  J.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)set(e);});
  const end=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.z=0;K.style.transform='';};
  J.addEventListener('pointerup',end);J.addEventListener('pointercancel',end);
})();
$('act').addEventListener('pointerdown',e=>{e.preventDefault();interact();});
$('mute').onclick=()=>{AU.init();AU.setOn(!AU.on);$('wave').style.display=AU.on?'':'none';};
$('pause').onclick=togglePause;
$('rel').onclick=()=>{if(S.mode!=='walk'&&S.mode!=='work')return;S.paused=true;scr.style.display='flex';
  scrin.innerHTML='<h2>Quan hệ đồng nghiệp</h2><p class="sub">Mọi người nhớ cách bạn đối xử với họ. Thiện cảm cao hay thấp đều mở ra những tình huống riêng.</p><div class="rel">'+
   AFFN.map(n=>{const p=PEOPLE[n],v=Math.round(S.aff[n]);return '<div><i style="background:'+p.col+'"></i><span><b>'+esc(p.name)+'</b> · '+esc(p.role)+'<small>'+esc(p.trait||'')+'</small></span><em>'+MOOD(v)+'</em><u><s style="width:'+v+'%;background:'+p.col+'"></s></u></div>';}).join('')+
   '</div><button class="big" id="go">Quay lại làm việc</button>';$('go').onclick=togglePause;AU.click();};
function togglePause(){
  if(S.paused){S.paused=false;scr.style.display='none';hud.hidden=false;return;}
  if(S.mode!=='walk'&&S.mode!=='work')return;S.paused=true;scr.style.display='flex';
  scrin.innerHTML='<h2>Tạm dừng</h2><p class="sub">Đi vệ sinh 5 phút là quyền lợi chính đáng của người lao động.</p><button class="big" id="go">Làm tiếp</button>';$('go').onclick=togglePause;
}

/* ================= VÒNG LẶP ================= */
let last=performance.now(),T=0,ambT=0,qn=0,qs=0,qdone=false;
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?56:46;cam.updateProjectionMatrix();}
addEventListener('resize',resize);
const camPos=new THREE.Vector3(0,14,18),look=new THREE.Vector3();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(0.05,(now-last)/1000);last=now;T+=dt;
  if(!qdone&&T>2.5){qn++;qs+=dt;if(qn>=60){qdone=true;if(qs/qn>0.028){R.shadowMap.enabled=false;R.setPixelRatio(1);scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}}}
  const live=(S.mode==='walk'||S.mode==='work')&&!S.paused;
  if(live)tick(dt*TS);
  // di chuyển người chơi
  let ix=0,iz=0;
  if(keys['a']||keys['arrowleft'])ix-=1;if(keys['d']||keys['arrowright'])ix+=1;if(keys['w']||keys['arrowup'])iz-=1;if(keys['s']||keys['arrowdown'])iz+=1;
  ix+=joy.x;iz+=joy.z;const m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m;}
  let pAnim='stand';
  if(live&&S.mode==='work'){if(m>0.35){stopWork();}else{pAnim='type';if(Math.random()<dt*9)AU.key();}}
  if(live&&S.mode==='walk'&&m>0.15){
    const sp=(S.e<15?2.0:3.3)*dt;const [nx,nz]=collide(P.x+ix*sp,P.z+iz*sp,0.33);P.x=nx;P.z=nz;P.ry=lerpA(P.ry,Math.atan2(ix,iz),0.25);pAnim='walk';
    P.stepT-=dt;if(P.stepT<=0){P.stepT=0.36;AU.step();}
  }
  if(P.C){P.C.g.position.set(P.x,0,P.z);P.C.g.rotation.y=P.working?0:P.ry;animChar(P.C,dt,pAnim,T);}
  // NPC
  const npcLive=live||S.mode==='menu';
  for(const id in NPCS){const n=NPCS[id];if(npcLive||n.state==='talk')n.update(live?dt:dt*(S.mode==='menu'?1:0),T);}
  if(live)pumpQueue();
  // đích tương tác
  if(live){target=S.mode==='work'?{label:'Đứng dậy'}:findTarget();}else target=null;
  const showT=!!target&&S.mode!=='dialog';
  if(isTouch){const a=$('act');a.style.display=showT?'block':'none';if(showT)a.textContent=target.label.length>34?target.label.slice(0,32)+'…':target.label;$('hint').style.display='none';}
  else{$('hint').style.display=showT?'block':'none';if(showT)$('hintt').textContent=target.label;}
  // dấu nhiệm vụ
  for(const id in zoneMarks){const k=pendingAt(id);const mk=zoneMarks[id];let vis=!!k;if(k&&k.type==='meet')vis=S.min>=k.at-30;mk.visible=vis;if(vis){mk.rotation.y+=dt*2;mk.position.y=ZONES[id].mk[1]+Math.sin(T*3)*0.08;}}
  // màn hình nhấp nháy
  if(myScreen)myScreen.material.color.setHex(P.working?(Math.sin(T*6)>0?0xbfe6ff:0x9fd6ff):0x8fc9ff);
  rackLeds.forEach((l,i)=>l.visible=Math.sin(T*(3+i)+i)>-0.3);
  if(clockHand)clockHand.rotation.z=-(S.min%720)/720*Math.PI*2;
  // camera
  const portrait=innerWidth<innerHeight;
  const tx=S.mode==='menu'?Math.sin(T*0.1)*4:P.x,tz=S.mode==='menu'?0:P.z;
  const off=portrait?[0,15,11.5]:[0,11.5,9.5];
  camPos.lerp(new THREE.Vector3(tx+off[0],off[1],tz+off[2]),S.mode==='menu'?0.02:0.08);cam.position.copy(camPos);
  look.lerp(new THREE.Vector3(tx,0.8,tz-1.2),0.1);cam.lookAt(look);
  R.render(scene,cam);
  drawHud();
}

/* ================= KHỞI ĐỘNG ================= */
let SAVED=null;
function boot(data){
  // data đến từ window.claude.hot (nạp lại nóng trong claude.ai), nếu không có thì đọc localStorage
  const hot=data&&typeof data.day==='number'?validateSave(data):null;
  MK_Y=markTex('#f5c542','#14181f');MK_R=markTex('#ff3b4f','#ffffff');
  buildWorld();
  for(const id in PEOPLE)if(PEOPLE[id].look)NPCS[id]=new NPC(id);
  P.C=makeChar({shirt:0xf3f1ec,pants:0x2d3e50,hair:0x2b1d14,skin:0xf0c49e,tie:0x4aa3ff},'Bạn','#f5c542');
  for(const id in ZONES){const z=ZONES[id];if(!z.mk)continue;const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.2),new THREE.MeshBasicMaterial({color:0xf5c542}));m.position.set(z.mk[0],z.mk[1],z.mk[2]);m.visible=false;scene.add(m);zoneMarks[id]=m;}
  resize();requestAnimationFrame(loop);
  // Nạp lại nóng trong claude.ai: vào thẳng ngày đang chơi, không cắt ngang người chơi.
  if(hot&&hot.day>0){applySave(hot);showIntro();return;}
  SAVED=loadSave();
  showTitle();
}
function showTitle(){
  S.mode='menu';scr.style.display='flex';
  const cast=['tung','boss','ngan','phong','nam','minh','linh','hanh','khoa','na','tu','bay'].map(id=>'<div><i style="background:'+PEOPLE[id].col+'"></i><span>'+PEOPLE[id].name+'<small>'+PEOPLE[id].role+'</small></span></div>').join('');
  scrin.innerHTML='<p class="sub">Mô phỏng 3D · 5 ngày đầu đi làm</p><h1>Văn phòng đáng sợ</h1><p>Bạn là nhân viên mới. Nhiệm vụ: sống sót từ thứ Hai đến thứ Sáu, làm xong việc và giữ cho mình không gục ngã. Nghe thì đơn giản.</p>'+
   '<div class="row"><div>Năng lượng<b style="color:#c99a00">80</b>Cà phê để nạp</div><div>Stress<b style="color:#d4002a">20</b>Chạm 100 là xong</div><div>Uy tín<b style="color:#1f6fd1">50</b>Về 0 là mất việc</div></div>'+
   '<p><b>Những người bạn sẽ gặp:</b></p><div class="cast">'+cast+'</div>'+
   '<p class="keys">Mỗi lựa chọn được đồng nghiệp ghi nhớ và có thể quay lại "báo" bạn vào ngày sau. Nút hình người ở góc trên cho xem quan hệ.</p><p class="keys">'+(isTouch?'Kéo cần điều khiển bên trái để đi. Bấm nút vàng bên phải để tương tác.':'Di chuyển: W A S D hoặc phím mũi tên. Tương tác: E. Chọn đáp án: phím 1–3. Tạm dừng: Esc.')+' Dấu ! vàng là việc cần làm; dấu ! đỏ là ai đó đang mang rắc rối đến cho bạn.</p>'+
   (SAVED&&SAVED.day>0
     ? '<button class="big" id="cont">Chơi tiếp từ '+esc(DAYS[SAVED.day].name)+'</button>'
       +'<button class="big ghost" id="go">Chơi lại từ thứ Hai</button>'
       +'<p class="sub save">Tiến độ được lưu vào cuối mỗi ngày, ngay trên trình duyệt này.</p>'
     : '<button class="big" id="go">Bắt đầu thứ Hai</button>')
   +'<p class="keys src">Phần mềm tự do theo giấy phép AGPL-3.0. '
   +'<a href="https://github.com/mthanhcode/tofficegame" target="_blank" rel="noopener">Xem mã nguồn</a></p>';
  if(SAVED&&SAVED.day>0)$('cont').onclick=()=>{AU.init();AU.resume();AU.click();applySave(SAVED);showIntro();};
  $('go').onclick=()=>{AU.init();AU.resume();AU.click();if(SAVED)resetGame();showIntro();};
}
const fontsReady=(document.fonts&&document.fonts.ready)?Promise.race([document.fonts.load('800 40px "Be Vietnam Pro"').then(()=>document.fonts.ready).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]):Promise.resolve();
fontsReady.then(()=>{
  const h=window.claude&&window.claude.hot;
  if(h&&h.ready)h.ready(boot);else boot(h&&h.data||{});
});
}
