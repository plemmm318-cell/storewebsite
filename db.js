// ฐานข้อมูลจำลองด้วย localStorage (ข้อมูลอยู่ในเบราว์เซอร์)
const $=s=>document.querySelector(s);
const DB={get(k,d){try{const v=localStorage.getItem('kmk_'+k);return v?JSON.parse(v):d}catch{return d}},set(k,v){localStorage.setItem('kmk_'+k,JSON.stringify(v))}};
const MENU=[
 {id:'boil',name:'ข้าวมันไก่ต้ม',price:50,e:'🍗',desc:'ไก่ต้มนุ่ม ข้าวมันหอม น้ำจิ้มเต้าเจี้ยวสูตรเด็ด',use:{rice:.15,chicken:.25,cucumber:.05}},
 {id:'fry',name:'ข้าวมันไก่ทอด',price:50,e:'🍤',desc:'ไก่ทอดกรอบนอกนุ่มใน ราดน้ำจิ้มหวานเปรี้ยว',use:{rice:.15,chicken:.25,cucumber:.05}},
 {id:'mix',name:'ข้าวมันไก่รวม',price:60,e:'🍚',desc:'ไก่ต้มและไก่ทอดในจานเดียว',use:{rice:.15,chicken:.35,cucumber:.05}},
 {id:'extra',name:'ไก่ต้มเพิ่ม',price:40,e:'🥘',desc:'ไก่ต้มสับ เสิร์ฟพร้อมน้ำจิ้ม',use:{chicken:.25}},
 {id:'soup',name:'น้ำซุปฟักเขียว',price:15,e:'🍲',desc:'ซุปใสร้อน ๆ ต้มจากกระดูกไก่',use:{}},
 {id:'tea',name:'น้ำเก๊กฮวย',price:20,e:'🍵',desc:'หอมหวาน ดับกระหาย',use:{chrys:1}}
];
const INIT_STOCK=[
 {id:'rice',name:'ข้าวสาร',unit:'กก.',qty:20,min:5,cost:40},
 {id:'chicken',name:'ไก่',unit:'กก.',qty:15,min:5,cost:80},
 {id:'cucumber',name:'แตงกวา',unit:'กก.',qty:4,min:1,cost:30},
 {id:'chrys',name:'น้ำเก๊กฮวย',unit:'ขวด',qty:30,min:8,cost:12}
];
if(!DB.get('stock'))DB.set('stock',INIT_STOCK);
const AVATARS=['🐔','🍗','🍚','🥢','🧑‍🍳','😋'];
const session=()=>DB.get('session',null);
const monthKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const thMonth=k=>new Date(k+'-01T00:00:00').toLocaleDateString('th-TH',{year:'numeric',month:'long'});
const fmt=n=>Number(n).toLocaleString('th-TH');
const LOGO=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#b3201f" stroke="#f2b632" stroke-width="4"/><path d="M18 52h64a32 28 0 0 1-64 0z" fill="#fff6e0"/><path d="M24 52c4-14 14-20 26-20s22 6 26 20z" fill="#f2b632"/><circle cx="62" cy="30" r="9" fill="#fff"/><path d="M68 28l9 3-9 3z" fill="#f2b632"/><circle cx="64" cy="28" r="1.8" fill="#222"/><path d="M58 22c2-6 7-6 8 0-3-2-5-2-8 0z" fill="#b3201f"/></svg>`;
function header(active){
 const u=session(),pages=[['index.html','เมนู'],['order.html','สั่งซื้อ/รับของ'],['member.html','สมาชิก'],['inventory.html','คลังสินค้า'],['report.html','รายงาน']];
 document.body.insertAdjacentHTML('afterbegin',`<header><a class="brand" href="index.html">${LOGO}<span>ข้าวมันไก่เจ๊แดง</span></a>
 <nav>${pages.map(p=>`<a href="${p[0]}" class="${p[0]==active?'on':''}">${p[1]}</a>`).join('')}</nav>
 <div class="user">${u?`<span class="av">${u.avatar}</span><span>${u.name}</span><button class="btn sm" onclick="logout()">ออกจากระบบ</button>`:`<a class="btn sm" href="member.html">เข้าสู่ระบบ</a>`}</div></header>`);
}
function logout(){DB.set('session',null);location.href='index.html'}
function needManager(){
 if(sessionStorage.getItem('mgr'))return true;
 const m=document.querySelector('main');if(m)m.style.display='none';
 document.body.insertAdjacentHTML('beforeend',`<main><div class="card" style="max-width:380px;margin:auto"><h2>🔒 สำหรับผู้จัดการร้าน</h2><form id="mf"><input id="mp" type="password" inputmode="numeric" placeholder="รหัสผู้จัดการ" required autofocus><button class="btn red">เข้าสู่ระบบผู้จัดการ</button></form><div id="me"></div></div></main>`);
 $('#mf').onsubmit=e=>{e.preventDefault();if($('#mp').value===getPin()){sessionStorage.setItem('mgr','1');location.reload()}else $('#me').innerHTML='<div class="msg err">รหัสไม่ถูกต้อง ลองอีกครั้ง</div>'};
 return false;
}
function mgrBar(){
 $('main').insertAdjacentHTML('afterbegin',`<div class="card noprint" style="margin-bottom:1rem"><div class="row"><b>โหมดผู้จัดการ</b><span><button class="btn sm" onclick="$('#pf').style.display=$('#pf').style.display=='grid'?'none':'grid'">เปลี่ยนรหัส</button> <button class="btn sm gray" onclick="sessionStorage.removeItem('mgr');location.reload()">ออกจากโหมดผู้จัดการ</button></span></div>
 <form id="pf" style="display:none"><input id="po" type="password" placeholder="รหัสเดิม" required><input id="pn" type="password" inputmode="numeric" placeholder="รหัสใหม่ (อย่างน้อย 4 ตัว)" minlength="4" required><input id="pc" type="password" placeholder="ยืนยันรหัสใหม่" required><button class="btn red">บันทึกรหัสใหม่</button><div id="pm"></div></form></div>`);
 $('#pf').onsubmit=e=>{e.preventDefault();const say=(t,x)=>$('#pm').innerHTML=`<div class="msg ${x?'err':''}">${t}</div>`;
  if($('#po').value!==getPin())return say('รหัสเดิมไม่ถูกต้อง',1);
  if($('#pn').value.length<4)return say('รหัสใหม่ต้องมีอย่างน้อย 4 ตัว',1);
  if($('#pn').value!==$('#pc').value)return say('ยืนยันรหัสไม่ตรงกัน',1);
  DB.set('pin',$('#pn').value);e.target.reset();say('เปลี่ยนรหัสเรียบร้อย')};
}
