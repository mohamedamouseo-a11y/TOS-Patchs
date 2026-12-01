from pathlib import Path
import os, tempfile, subprocess, hashlib, sys, fcntl
ROOT=Path('/opt/apps/tamiyouz-front/build').resolve()
A=ROOT/'assets'
P=Path('/var/www/TOS/frontend/public/assets')
JS=r"""
function premiumDecorate(){
 if(tab==='overview')return;
 const main=document.querySelector('.main');if(!main)return;
 const en=shell.lang==='en', tr=(ar,eng)=>en?eng:ar;
 main.classList.add('mcp-premium','mcp-premium-'+tab);
 const make=(tag,cls,html='')=>{const e=realDocument.createElement(tag);e.className=cls;e.innerHTML=html;return e};
 const icon=(kind)=>overviewIcon(kind);
 const keys=Array.isArray(current.sshKeys)?current.sshKeys:[], all=Array.isArray(current.connections)?current.connections:[], profiles=Array.isArray(current.profiles)?current.profiles:[];
 const ssh=all.filter(c=>c.type==='ssh'),ftp=all.filter(c=>c.type==='ftp');
 const kind={ssh:'server',ftp:'folder',connections:'link',oauth:'link',profiles:'profile',gtm:'link',youtube:'profile',contra:'link',meta:'link',security:'profile'}[tab];
 const top=main.querySelector('.top');
 if(top){
  top.prepend(make('div','mcp-p-crumb',tr('الإعدادات','Settings')+' <span>›</span> MCP Center'));
  top.append(make('div','mcp-p-art','<span class="mcp-p-art-base"></span><span class="mcp-p-art-tile">'+icon(kind)+'</span><span class="mcp-p-art-badge">'+icon('link')+'</span>'));
 }
 const kpis=(items)=>{
  const el=make('section','mcp-p-kpis');
  el.style.setProperty('--cols',Math.min(4,items.length));
  items.forEach(([label,val,k])=>{const c=make('article','mcp-p-kpi','<span class="mcp-p-kpi-icon">'+icon(k)+'</span><div><strong>'+esc(String(val))+'</strong><span>'+esc(label)+'</span></div>');el.append(c)});
  top.after(el);return el;
 };
 const conn=tab==='ssh'?ssh:tab==='ftp'?ftp:all;
 if(tab==='ssh')kpis([[tr('سيرفرات مسجلة','Registered servers'),ssh.length,'server'],[tr('مفاتيح محفوظة','Stored keys'),keys.length,'profile'],[tr('قراءة وكتابة','Read / write'),ssh.filter(c=>!c.readOnly).length,'link']]);
 if(tab==='ftp')kpis([[tr('مواقع مسجلة','Registered sites'),ftp.length,'folder'],[tr('اتصالات SFTP','SFTP connections'),ftp.filter(c=>String(c.protocol||'').toLowerCase()==='sftp').length,'link'],[tr('قراءة وكتابة','Read / write'),ftp.filter(c=>!c.readOnly).length,'profile']]);
 if(tab==='connections')kpis([[tr('إجمالي الاتصالات','Total connections'),all.length,'total'],['SSH',ssh.length,'server'],['FTP / SFTP',ftp.length,'folder'],[tr('قراءة وكتابة','Read / write'),all.filter(c=>!c.readOnly).length,'profile']]);
 if(tab==='profiles')kpis([[tr('ملفات الصلاحيات','Access profiles'),profiles.length,'profile'],[tr('الاتصالات المسجلة','Registered connections'),all.length,'link']]);
 if(tab==='gtm'){const s=current.gtm||{};kpis([[tr('حالة الربط','Connection'),s.connected?tr('متصل','Connected'):tr('غير متصل','Not connected'),'link'],[tr('أدوات MCP','MCP tools'),s.fullAccess?104:16,'profile'],[tr('نوع الوصول','Access mode'),s.fullAccess?tr('كامل','Full access'):tr('قراءة فقط','Read only'),'server']]);}
 if(tab==='youtube'){const s=current.youtube||{},ch=Array.isArray(s.channels)?s.channels:[];kpis([[tr('حالة الربط','Connection'),s.connected?tr('متصل','Connected'):tr('غير متصل','Not connected'),'link'],[tr('القنوات المرتبطة','Linked channels'),ch.length,'profile'],[tr('القنوات المفعلة','Enabled channels'),ch.filter(c=>c.enabled).length,'server']]);}
 if(tab==='meta'){const m=current.meta||{},cs=m.connections||[],rq=m.requestedAccounts||[];kpis([[tr('الحسابات المرتبطة','Linked accounts'),cs.reduce((n,c)=>n+(c.accounts||[]).length,0),'profile'],[tr('الاتصالات','Connections'),cs.length,'link'],[tr('بانتظار التفويض','Awaiting authorization'),rq.filter(c=>c.state!=='connected').length,'server']]);}
 if(tab==='security')kpis([[tr('مفاتيح SSH المحفوظة','Stored SSH keys'),keys.length,'profile'],[tr('ملفات الصلاحيات','Access profiles'),profiles.length,'link'],[tr('الاتصالات المسجلة','Registered connections'),all.length,'server']]);
 // Keep original section markup and handlers; add presentation only.
 main.querySelectorAll('.panel-head').forEach(h=>{
  const title=h.querySelector('h2');if(title){title.classList.add('mcp-p-section-title');title.prepend(make('span','mcp-p-section-icon',icon(kind)))}
 });
 if(tab==='ssh'){
  main.querySelectorAll('.ssh-key-card').forEach(card=>{
   const row=card.querySelector('.row-between');if(row){row.classList.add('mcp-p-key-top');row.prepend(make('span','mcp-p-key-icon',icon('profile')))}
   // Preserve full public key, fingerprint, use/copy controls and server associations.
  });
 }
 if(['ssh','ftp','connections'].includes(tab)){
  const wrap=main.querySelector('.table-wrap');
  if(wrap){
   const table=wrap.querySelector('table'), rows=Array.from(table.querySelectorAll('tbody tr')), headers=Array.from(table.querySelectorAll('thead th')).map(h=>h.textContent.trim());
   wrap.classList.add('mcp-p-tablewrap');wrap.parentElement.classList.add('mcp-p-list-panel');table.classList.add('mcp-p-table');
   rows.forEach((r,i)=>{r.dataset.kind=conn[i]?.type||'';Array.from(r.cells).forEach((td,j)=>td.dataset.label=headers[j]||'')});
   const toolbar=make('div','mcp-p-table-toolbar');
   const search=make('label','mcp-p-filter','<span>'+tr('بحث في الاتصالات','Search connections')+'</span><input type="search" class="control" placeholder="'+tr('الاسم أو المضيف أو المستخدم…','Name, host or username…')+'">');
   toolbar.append(search);
   let type;
   if(tab==='connections'){type=make('label','mcp-p-filter','<span>'+tr('نوع الاتصال','Connection type')+'</span><select class="control"><option value="all">'+tr('كل الأنواع','All types')+'</option><option value="ssh">SSH</option><option value="ftp">FTP / SFTP</option></select>');toolbar.append(type)}
   const size=make('label','mcp-p-filter','<span>'+tr('عدد الصفوف','Rows per page')+'</span><select class="control"><option>5</option><option>10</option><option>20</option><option value="all">'+tr('الكل','All')+'</option></select>');toolbar.append(size);
   wrap.before(toolbar);
   const foot=make('footer','mcp-p-table-foot'), note=make('span','mcp-p-page-note'), controls=make('div','mcp-p-page-buttons');
   const prev=make('button','btn tiny',tr('السابق','Previous')),next=make('button','btn tiny',tr('التالي','Next'));prev.type=next.type='button';
   const pageText=make('span','mcp-p-page-label');controls.append(prev,pageText,next);foot.append(note,controls);wrap.after(foot);
   let page=0;const searchInput=search.querySelector('input'),sizeSelect=size.querySelector('select'),typeSelect=type?.querySelector('select');
   function draw(){
    const q=searchInput.value.trim().toLocaleLowerCase(), t=typeSelect?.value||'all';
    const matching=rows.filter(r=>(t==='all'||r.dataset.kind===t)&&r.textContent.toLocaleLowerCase().includes(q));
    const n=sizeSelect.value==='all'?Math.max(1,matching.length):Number(sizeSelect.value);
    const pages=Math.max(1,Math.ceil(matching.length/n));page=Math.max(0,Math.min(page,pages-1));const visible=new Set(matching.slice(page*n,page*n+n));
    rows.forEach(r=>{r.hidden=!visible.has(r)});
    note.textContent=tr('عرض ','Showing ')+(matching.length?page*n+1:0)+' – '+Math.min((page+1)*n,matching.length)+tr(' من ',' of ')+matching.length;
    pageText.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page>=pages-1;
   }
   [searchInput,sizeSelect,typeSelect].filter(Boolean).forEach(e=>e.addEventListener(e===searchInput?'input':'change',()=>{page=0;draw()}));prev.onclick=()=>{page--;draw()};next.onclick=()=>{page++;draw()};draw();
  }
 }
 if(tab==='oauth'){
  const connect=main.querySelector('#oauth-connect')?.closest('.panel');connect?.classList.add('mcp-p-connect-hero');
  const hero=main.querySelector('.oauth-hero');if(hero){hero.classList.add('mcp-p-oauth-kpis');hero.querySelectorAll('.oauth-kpis>div').forEach((e,i)=>e.prepend(make('span','mcp-p-kpi-icon',icon(['profile','link','server','total'][i]))))}
 }
 if(tab==='contra'){
  const panel=main.querySelector('.panel');panel?.classList.add('mcp-p-contra-panel');
  panel?.querySelectorAll('.select-grid>.profile-card').forEach((c,i)=>c.prepend(make('span','mcp-p-policy-icon',icon(['server','link','profile'][i]))));
 }
 if(tab==='security'){
  const panel=main.querySelector('.panel');panel?.classList.add('mcp-p-security-panel');
  panel?.querySelectorAll('.select-grid>.profile-card').forEach((c,i)=>c.prepend(make('span','mcp-p-policy-icon',icon(['profile','server','link','server'][i]))));
 }
 // Empty states: use existing text, not fabricated health or authorization.
 main.querySelectorAll('.empty').forEach(e=>{
  if(e.closest('.oauth-list')||tab==='profiles'||tab==='contra'||tab==='meta'||tab==='youtube'){
   e.classList.add('mcp-p-empty');e.prepend(make('span','mcp-p-empty-icon',icon(kind)));
   const target=tab==='profiles'?'add-profile':tab==='oauth'?'oauth-connect':null;
   if(target&&main.querySelector('#'+target)){
    const b=make('button','btn btn-gold mcp-p-empty-action',tab==='profiles'?tr('＋ إنشاء ملف صلاحيات','＋ Create access profile'):tr('＋ ربط حساب ChatGPT','＋ Connect ChatGPT'));b.type='button';b.onclick=()=>main.querySelector('#'+target)?.click();e.append(b);
   }
  }
 });
}
"""
CSS=r"""
/* MCP premium content, scoped to the ten non-Overview pages. */
.mcp-premium{--p-navy:#0c2436;--p-navy2:#17394d;--p-gold:#f0cc87;--p-on:#f7f9fb;--p-sub:#d0dce5;min-width:0;container-type:inline-size}
.mcp-premium .top{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"crumb crumb" "title art" "actions art";gap:8px 18px;min-height:145px;padding:18px 20px;margin:0 0 16px;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 12% 100%,color-mix(in srgb,var(--gold) 13%,transparent),transparent 65%),var(--card);box-shadow:var(--shadow)}
.mcp-premium .top>div:not([class]){grid-area:title;min-width:0}.mcp-premium .top h1{font-size:clamp(22px,3vw,31px);line-height:1.35;letter-spacing:0;color:var(--text)}.mcp-premium .top p{font-size:13px;max-width:720px}
.mcp-premium .top .eyebrow{font-size:10px;letter-spacing:.7px}.mcp-premium .top-actions{grid-area:actions}.mcp-p-crumb{grid-area:crumb;font-size:11px;font-weight:650;color:var(--muted)}.mcp-p-crumb span{color:var(--gold);padding:0 5px}
.mcp-p-art{grid-area:art;position:relative;display:grid;place-items:center;width:132px;height:100px;align-self:center;margin:0 15px}.mcp-p-art-base{position:absolute;width:110px;height:54px;bottom:2px;border-radius:17px;background:linear-gradient(145deg,#f7e5c0,#b68b3c);transform:rotate(-9deg);box-shadow:0 9px 18px #0002}.mcp-p-art-tile{position:relative;display:grid;place-items:center;width:82px;height:76px;transform:rotate(-7deg);border:1px solid #fff6;border-radius:18px;color:#82520c;background:linear-gradient(145deg,#fff8e8,#e6c17b);box-shadow:4px 8px 0 #bd9045,0 12px 26px #0002}.mcp-p-art-tile svg{width:38px;height:38px}.mcp-p-art-badge{position:absolute;bottom:1px;inset-inline-end:4px;display:grid;place-items:center;width:37px;height:37px;border:2px solid #f9e3ac;border-radius:50%;background:#aa7425;color:#fff6dc;box-shadow:0 4px 12px #0003}.mcp-p-art-badge svg{width:19px;height:19px}
.mcp-p-kpis{display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:12px;margin-bottom:16px}
.mcp-p-kpi,.mcp-premium .mcp-p-connect-hero,.mcp-premium .gtm-hero,.mcp-premium .meta-hero,.mcp-premium .mcp-p-security-panel .select-grid>.profile-card,.mcp-premium .mcp-p-contra-panel .select-grid>.profile-card,.mcp-premium .oauth-kpis>div,.mcp-premium .mcp-p-key-top{background:radial-gradient(ellipse at 0% 0%,#23465a,transparent 75%),linear-gradient(140deg,var(--p-navy2),var(--p-navy))!important;color:var(--p-on)!important;border:1px solid #9e80504d!important;box-shadow:0 7px 16px #10233712}
.mcp-p-kpi{display:flex;align-items:center;gap:13px;padding:16px;min-height:91px;border-radius:15px;min-width:0}.mcp-p-kpi>div{min-width:0}.mcp-p-kpi strong{display:block;font-size:clamp(17px,2.2vw,28px);font-weight:850;line-height:1.2;overflow-wrap:anywhere}.mcp-p-kpi div>span{display:block;color:var(--p-sub);font-size:11px;margin-top:5px;line-height:1.5}
.mcp-p-kpi-icon,.mcp-p-policy-icon,.mcp-p-key-icon{flex:none;display:grid;place-items:center;width:42px;height:42px;background:#ffffff0c;border:1px solid #c5a46980;color:var(--p-gold);border-radius:12px}.mcp-p-kpi-icon svg,.mcp-p-policy-icon svg,.mcp-p-key-icon svg{width:23px;height:23px}
.mcp-premium .panel{border-radius:18px;margin-bottom:16px;min-width:0;box-shadow:var(--shadow);background:var(--card)}
.mcp-premium .panel-head{padding:16px 18px;gap:12px;flex-wrap:wrap}.mcp-premium .panel-head>div:first-child{flex:1 1 220px;min-width:0}.mcp-premium .panel-head h2,.mcp-premium .mcp-p-section-title{display:flex;align-items:center;gap:10px;font-size:17px;line-height:1.5;font-weight:800;letter-spacing:0}.mcp-premium .panel-head p{line-height:1.7;font-size:12px}.mcp-p-section-icon{flex:none;display:inline-grid;place-items:center;width:33px;height:33px;border-radius:10px;background:var(--soft);color:var(--gold);border:1px solid var(--line)}.mcp-p-section-icon svg{width:19px;height:19px}
.mcp-premium .panel-body{padding:16px 18px;min-width:0}.mcp-premium .btn{border-radius:9px;min-height:36px;font-size:12px;white-space:normal}.mcp-premium .btn.tiny{min-height:30px;font-size:11px;padding:5px 9px}.mcp-premium .btn-gold{background:linear-gradient(135deg,#f3d39a,#c69a4d)!important;color:#241905!important;border:1px solid #b98b45!important}.mcp-premium .control{min-width:0;min-height:40px;font-size:12px}.mcp-premium .hint{margin:12px 0 0;overflow-wrap:anywhere}
.mcp-premium .gtm-hero,.mcp-premium .meta-hero{padding:20px!important;gap:15px;min-height:118px;border-radius:17px}.mcp-premium .gtm-hero h2,.mcp-premium .meta-hero h2,.mcp-premium .mcp-p-connect-hero h2{color:var(--p-on)!important;font-size:20px}.mcp-premium .gtm-hero p,.mcp-premium .meta-hero p,.mcp-premium .mcp-p-connect-hero p,.mcp-premium .mcp-p-connect-hero .muted{color:var(--p-sub)!important}.mcp-premium .gtm-hero .eyebrow,.mcp-premium .meta-hero .eyebrow,.mcp-premium .mcp-p-connect-hero .eyebrow{color:var(--p-gold)!important}.mcp-premium .gtm-hero .tag,.mcp-premium .meta-hero .tag{color:#f4dfb5!important;background:#ffffff12!important;border-color:#e6bd7270!important}.mcp-premium .gtm-orb,.mcp-premium .meta-hero-symbol{background:#f9e9c9!important;color:#80510e!important;border:1px solid #d4af6e!important;border-radius:18px}
.mcp-premium .gtm-grid,.mcp-premium .meta-grid{gap:14px;align-items:start}.mcp-premium .gtm-grid>* , .mcp-premium .meta-grid>*{min-width:0}.mcp-premium .gtm-copy{min-width:0;max-width:100%}.mcp-premium code,.mcp-premium .gtm-copy code,.mcp-premium .ssh-key-code,.mcp-premium .ssh-key-fingerprint{overflow-wrap:anywhere;word-break:break-word;max-width:100%}
.mcp-premium .ssh-keys-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))}.mcp-premium .ssh-key-card{background:var(--soft);padding:14px;min-width:0}.mcp-premium .mcp-p-key-top{display:flex;justify-content:flex-start;gap:10px;border-radius:12px;padding:12px;flex-wrap:wrap}.mcp-p-key-top strong{flex:1;overflow-wrap:anywhere}.mcp-p-key-top .tag{background:#ffffff12!important;color:#f4dfb5!important;border-color:#e6bd7270!important}.mcp-premium .ssh-key-code,.mcp-premium .ssh-key-fingerprint{background:var(--input);color:var(--text);border-color:var(--line)}
.mcp-p-table-toolbar{display:flex;align-items:end;flex-wrap:wrap;gap:10px;padding:12px 16px;background:var(--soft);border-bottom:1px solid var(--line)}.mcp-p-filter{display:flex;flex-direction:column;gap:5px;min-width:100px;font-size:11px;font-weight:650;color:var(--muted)}.mcp-p-filter:first-child{flex:1 1 220px}.mcp-p-filter .control{width:100%}
.mcp-premium .mcp-p-tablewrap{padding:0 12px;max-width:100%;overflow-x:auto}.mcp-premium .mcp-p-table{font-size:12px;width:100%;min-width:0;table-layout:auto}.mcp-premium .mcp-p-table th{padding:11px 8px;background:var(--soft);text-align:start;letter-spacing:0;font-size:11px;color:var(--muted)}.mcp-premium .mcp-p-table td{padding:10px 8px;white-space:normal;text-align:start;overflow-wrap:anywhere}.mcp-premium .mcp-p-table .sub{font-size:10px;overflow-wrap:anywhere;text-align:start;line-height:1.45}.mcp-premium .mcp-p-table .actions{gap:4px;flex-wrap:wrap}.mcp-premium .mcp-p-table .tag{font-size:10px;padding:4px 7px;border-radius:8px;white-space:nowrap}.mcp-premium .mcp-p-table tr[hidden]{display:none!important}.mcp-premium .mcp-p-table tr:hover td{background:color-mix(in srgb,var(--soft) 65%,transparent)}.mcp-p-table-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:11px 16px;border-top:1px solid var(--line)}.mcp-p-page-note,.mcp-p-page-label{color:var(--muted);font-size:11px}.mcp-p-page-buttons{display:flex;align-items:center;gap:8px}
.mcp-premium .mcp-p-connect-hero .panel-head{border-color:#ffffff20}.mcp-premium .mcp-p-connect-hero .mcp-p-section-icon{color:var(--p-gold);background:#ffffff0c;border-color:#e6bd7270}.mcp-premium .mcp-p-connect-hero .panel-body{padding-top:12px}
.mcp-premium .mcp-p-oauth-kpis{display:block;padding:0;background:none;border:0;box-shadow:none;margin-bottom:16px}.mcp-premium .mcp-p-oauth-kpis>div:first-child{display:none}.mcp-premium .oauth-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.mcp-premium .oauth-kpis>div{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:start;padding:13px;border-radius:14px;min-width:0}.mcp-premium .oauth-kpis>div strong{color:var(--p-on)!important;font-size:26px;line-height:1.2}.mcp-premium .oauth-kpis>div span:not(.mcp-p-kpi-icon){color:var(--p-sub)!important;font-size:11px}.mcp-premium .oauth-toolbar{padding:13px 16px;gap:10px}.mcp-premium .oauth-card,.mcp-premium .profile-card{border-radius:13px;min-width:0}
.mcp-premium .mcp-p-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:160px;padding:20px 14px;color:var(--muted);font-size:13px;line-height:1.8;text-align:center}.mcp-p-empty-icon{display:grid;place-items:center;width:68px;height:62px;margin:0 auto 6px;border:1px solid #c79b53;border-radius:18px;background:linear-gradient(145deg,#fff7e5,#e8c686);color:#80510e;box-shadow:0 5px 0 #c99c54,0 10px 18px #0001}.mcp-p-empty-icon svg{width:30px;height:30px}.mcp-p-empty-action{margin-top:4px}
.mcp-premium .mcp-p-contra-panel .select-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.mcp-premium .mcp-p-security-panel .select-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.mcp-premium .mcp-p-security-panel .select-grid>.profile-card,.mcp-premium .mcp-p-contra-panel .select-grid>.profile-card{margin:0;display:flex;flex-direction:column;align-items:flex-start;gap:9px;padding:15px;min-width:0}.mcp-premium .mcp-p-security-panel .profile-card h3,.mcp-premium .mcp-p-contra-panel .profile-card h3{color:var(--p-on)!important;font-size:15px}.mcp-premium .mcp-p-security-panel .profile-card p,.mcp-premium .mcp-p-contra-panel .profile-card p{color:var(--p-sub)!important;margin:0!important}.mcp-premium .mcp-p-contra-panel .profile-card .tag{background:#ffffff12!important;color:#f4dfb5!important;border-color:#e6bd7270!important}
.mcp-premium #passkey-settings>.panel-body{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.mcp-premium #passkey-settings .profile-card{margin:0}.mcp-premium .passkey-form{flex-wrap:wrap}.mcp-premium .passkey-form .field{flex-basis:100%;margin:0}.mcp-premium .meta-requested-account{border-radius:12px;padding:11px 14px;min-width:0}.mcp-premium .meta-requested-account small{overflow-wrap:anywhere}
@container(max-width:820px){.mcp-p-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.mcp-premium .mcp-p-security-panel .select-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mcp-premium .mcp-p-tablewrap{padding:0 10px}.mcp-premium .mcp-p-table thead{display:none}.mcp-premium .mcp-p-table,.mcp-premium .mcp-p-table tbody{display:block}.mcp-premium .mcp-p-table tbody{display:grid;gap:8px;padding:10px 0}.mcp-premium .mcp-p-table tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 10px;border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--soft);min-width:0}.mcp-premium .mcp-p-table td{display:block;border:0;padding:0!important;min-width:0;text-align:start!important}.mcp-premium .mcp-p-table td:before{content:attr(data-label);display:block;color:var(--muted);font-size:10px;margin-bottom:3px}.mcp-premium .mcp-p-table td:first-child,.mcp-premium .mcp-p-table td:last-child{grid-column:1/-1}.mcp-premium .mcp-p-table td:first-child{border-bottom:1px solid var(--line);padding-bottom:8px!important}.mcp-premium .mcp-p-table td:last-child{padding-top:5px!important}.mcp-premium .mcp-p-table td:first-child:before,.mcp-premium .mcp-p-table td:last-child:before{display:none}.mcp-premium .mcp-p-table .actions{flex-wrap:wrap}.mcp-premium .mcp-p-table .btn{min-height:35px}.mcp-premium .mcp-p-table .name-cell{font-size:14px}}
@container(max-width:600px){.mcp-premium .top{min-height:0;padding:14px;gap:7px;grid-template-columns:minmax(0,1fr) 64px}.mcp-p-art{width:60px;height:66px;margin:0}.mcp-p-art-tile{width:50px;height:48px;border-radius:12px}.mcp-p-art-tile svg{width:24px;height:24px}.mcp-p-art-base{width:60px;height:29px}.mcp-p-art-badge{width:24px;height:24px;inset-inline-end:0}.mcp-p-art-badge svg{width:12px;height:12px}.mcp-premium .top h1{font-size:21px}.mcp-premium .top p{font-size:11px}.mcp-p-kpis{gap:8px}.mcp-p-kpi{padding:10px;gap:7px;min-height:78px}.mcp-p-kpi strong{font-size:18px}.mcp-p-kpi div>span{font-size:10px}.mcp-p-kpi-icon{width:30px;height:30px;border-radius:9px}.mcp-p-kpi-icon svg{width:17px;height:17px}.mcp-premium .panel-head{padding:13px;gap:9px}.mcp-premium .panel-body{padding:12px}.mcp-premium .panel-head h2{font-size:15px}.mcp-premium .gtm-grid,.mcp-premium .meta-grid,.mcp-premium #passkey-settings>.panel-body,.mcp-premium .mcp-p-contra-panel .select-grid{grid-template-columns:1fr}.mcp-premium .oauth-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mcp-premium .oauth-toolbar{grid-template-columns:1fr}.mcp-premium .oauth-filter-meta{flex-wrap:wrap}.mcp-premium .gtm-hero,.mcp-premium .meta-hero{padding:14px!important}.mcp-premium .gtm-hero h2,.mcp-premium .meta-hero h2{font-size:17px}.mcp-premium .gtm-copy{flex-wrap:wrap}.mcp-premium .mcp-p-security-panel .select-grid>.profile-card{padding:11px}.mcp-premium .meta-requested-account{flex-wrap:wrap}.mcp-premium .mcp-p-table-toolbar{padding:10px}.mcp-premium .mcp-p-filter:first-child{flex-basis:100%}}
@media(prefers-reduced-motion:reduce){.mcp-premium *{transition:none!important}}
"""
def atomic(p,d):
 st=p.stat() if p.exists() else None
 fd,tmp=tempfile.mkstemp(prefix='.mcp-premium-',dir=p.parent)
 try:
  os.fchmod(fd,st.st_mode&0o777 if st else 0o644)
  if st:os.fchown(fd,st.st_uid,st.st_gid)
  with os.fdopen(fd,'wb') as f:f.write(d);f.flush();os.fsync(f.fileno())
  os.replace(tmp,p)
 except:
  Path(tmp).unlink(missing_ok=True);raise
def once(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b,1)
def main():
 changes={}
 def stage(p,s):changes[p]=s.encode() if isinstance(s,str) else s
 css=(A/'tos-mcp-ui-native-overview-v4.css').read_text()+CSS
 for p in [A,P]:stage(p/'tos-mcp-ui-native-premium-v5.css',css)
 for lang in ['ar','en']:
  s=(A/f'tos-mcp-ui-native-{lang}-v4.js').read_text()
  s=once(s,'function render(){',JS+'\nfunction render(){')
  s=once(s,'</main></div>'+chr(96)+';wireDashboard();}', '</main></div>'+chr(96)+';premiumDecorate();wireDashboard();}')
  s=once(s,'/assets/tos-mcp-ui-native-overview-v4.css','/assets/tos-mcp-ui-native-premium-v5.css')
  for p in [A,P]:stage(p/f'tos-mcp-ui-native-{lang}-v5.js',s)
 settings={}
 for p in sorted(A.glob('SettingsPage-*-native-i18n-v9-overview-v2.js')):
  n=p.name.replace('native-i18n-v9-overview-v2','native-i18n-v10-premium-v1');s=p.read_text()
  for lang in ['ar','en']:s=once(s,f'/assets/tos-mcp-ui-native-{lang}-v4.js',f'/assets/tos-mcp-ui-native-{lang}-v5.js')
  stage(A/n,s);settings[p.name]=n
 assert len(settings)==2
 apps={}
 for p in sorted(A.glob('App-*-mcp-overview-v11.js')):
  n=p.name.replace('mcp-overview-v11','mcp-premium-v12');s=p.read_text();old=s
  for a,b in settings.items():s=s.replace(a,b)
  assert s!=old,p
  restored=s
  for a,b in settings.items():restored=restored.replace(b,a)
  assert restored==old
  stage(A/n,s);apps[p.name]=n
 assert len(apps)==3
 for rel in ['index.html','settings/index.html','social-media/index.html','media-buyer/index.html']:
  p=ROOT/rel;s=p.read_text();old=s
  for a,b in apps.items():s=s.replace(a,b)
  if s==old:assert any(v in s for v in apps.values()),p
  stage(p,s)
 for p,d in changes.items():
  if p.suffix=='.js':subprocess.run(['node','--check','--input-type=module'],input=d.decode(),text=True,check=True)
  if p.exists() and p.suffix!='.html':assert p.read_bytes()==d,('existing mismatch',p)
 original={p:p.read_bytes() if p.exists() else None for p in changes}
 written=[]
 try:
  for p,d in changes.items():
   if original[p]==d:continue
   assert (p.read_bytes() if p.exists() else None)==original[p]
   atomic(p,d);written.append(p)
 except:
  for p in reversed(written):
   if p.read_bytes()==changes[p]:
    if original[p] is None:p.unlink()
    else:atomic(p,original[p])
  raise
 print('published',len(written),'files; sidebar and backend unchanged')
 for p in [A/'tos-mcp-ui-native-ar-v5.js',A/'tos-mcp-ui-native-en-v5.js',A/'tos-mcp-ui-native-premium-v5.css']:print(p.name,hashlib.sha256(p.read_bytes()).hexdigest())
if __name__=='__main__':
 with open('/run/lock/tos-production-deploy.lock','a') as lock:
  fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB);main()
