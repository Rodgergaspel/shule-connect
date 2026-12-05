/* ===== v3.1: every print and PDF can also be sent inside Daro School Online (no third-party apps) ===== */
(function(){
 if(window.__shuleSharePrint)return;window.__shuleSharePrint=true;
 const nativePrint=window.print.bind(window);
 const origClick=HTMLAnchorElement.prototype.click;
 const origRevoke=URL.revokeObjectURL.bind(URL);
 // keep PDF links alive long enough to share them
 URL.revokeObjectURL=u=>setTimeout(()=>origRevoke(u),120000);

 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const appLink=()=>{try{if(typeof linksReady==='function'&&linksReady())return APP_LINKS.app+(location.hash||'')}catch(e){}return location.href};
 const pageTitle=()=>{const t=document.querySelector('#sheetBg.show #sheet h3')||document.querySelector('#title');return(t&&t.textContent.trim())||'Daro School Online'};
 const toPhone=v=>{const d=String(v).replace(/[^\d+]/g,'');if(!d)return'';try{if(window.SVC&&SVC.e164)return SVC.e164(d).replace('+','')}catch(e){}return d.replace(/^\+/,'').replace(/^0/,'254')};
 const tip=m=>{try{toast(m,'send')}catch(e){}};

 const css=document.createElement('style');
 css.textContent=`#shOv{position:fixed;inset:0;z-index:80;background:rgba(10,25,40,.5);display:flex;align-items:flex-end;justify-content:center}
#shOv .box{background:#fff;color:#14212B;width:100%;max-width:480px;border-radius:22px 22px 0 0;padding:18px 18px calc(20px + env(safe-area-inset-bottom));max-height:90vh;overflow:auto;animation:shUp .25s ease-out}
@keyframes shUp{from{transform:translateY(40px);opacity:0}}
@media(min-width:700px){#shOv{align-items:center}#shOv .box{border-radius:22px}}
#shOv h3{font-size:18px;font-weight:800;margin-bottom:4px}
#shOv .opts{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:14px 0 10px}
#shOv .opt2{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;border-radius:16px;background:#F3F6F9;font-weight:800;font-size:13.5px;text-align:center;min-height:88px;justify-content:center;border:2px solid transparent}
#shOv .opt2 span{font-size:26px}
#shOv .opt2.wa{background:#E7F8EE;color:#0B6E3A}
#shOv .opt2:focus-visible{border-color:#0E3B5C;outline:0}
#shOv .to{display:flex;gap:8px;align-items:center;margin-top:4px}
#shOv .to input{flex:1;padding:12px 14px;border:1px solid #E2E8ED;border-radius:12px;font-size:16px;min-width:0}
#shOv .note{font-size:12.5px;color:#5D6B76;margin-top:8px}
#shOv .done{background:#E3F5EC;color:#0E5C3D;border-radius:12px;padding:10px 12px;font-size:13.5px;font-weight:600;margin-top:10px;display:none}`;
 document.head.appendChild(css);

 function close(){const o=document.getElementById('shOv');if(o)o.remove()}
 function show({title,file,onPrint,onDownload}){
  close();
  title=title||pageTitle();
  const link=appLink();
  const msg=file?`${title} (PDF) from Daro School Online`:`${title} — from Daro School Online`;
  const canFile=!!(file&&navigator.canShare&&(()=>{try{return navigator.canShare({files:[file]})}catch(e){return false}})());
  const o=document.createElement('div');o.id='shOv';o.setAttribute('role','dialog');o.setAttribute('aria-label','Print or share');
  o.innerHTML=`<div class="box"><h3>${file?'📄 PDF ready':'🖨️ Print or share'}</h3><div class="mut" style="font-size:13.5px">${esc(title)}</div>
  <div class="opts">
   ${onPrint?'<button class="opt2" data-a="print"><span>🖨️</span>Print or save as PDF</button>':''}
   ${onDownload?'<button class="opt2" data-a="download"><span>⬇️</span>Download PDF</button>':''}
   <button class="opt2 wa" data-a="inapp" style="${onPrint||onDownload?'':'grid-column:1/-1'}"><span>💬</span>Send in Daro School Online</button>
  </div>
  <div class="done" id="shDone"></div>
  <button class="btn ghost full" style="margin-top:12px" data-a="close">Close</button></div>`;
  document.body.appendChild(o);
  const done=t=>{const d=o.querySelector('#shDone');d.textContent=t;d.style.display='block'};
  const to=()=>o.querySelector('#shTo').value.trim();
  const ensureFile=()=>{if(file&&!canFile&&onDownload){onDownload();return true}return false};
  o.addEventListener('click',async e=>{
   if(e.target===o)return close();
   const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
   if(a==='close')return close();
   if(a==='print'){close();setTimeout(onPrint,150);return}
   if(a==='download'){onDownload();done('✅ PDF downloaded.');return}
   if(a==='inapp'){if(!window.SO||!SO.sendFile){done('Sign in to send inside Daro School Online.');return}close();SO.sendFile(title,file,msg);return}
  });
  setTimeout(()=>{const f=o.querySelector('.opt2');f&&f.focus()},60);
 }
 window.shareOrPrint=show;

 // 1) every print button in the app
 window.print=function(){show({title:pageTitle(),onPrint:nativePrint})};
 // printable pages opened in a new window
 const origOpen=window.open;
 window.open=function(){const w=origOpen.apply(window,arguments);try{if(w&&w.print){const wp=w.print.bind(w);w.print=()=>show({title:(w.document&&w.document.title)||pageTitle(),onPrint:wp})}}catch(e){}return w};

 // 2) every PDF the app saves (certificates, papers, statements…)
 function pdfFromAnchor(a){const n=a.getAttribute('download');if(n==null||a.__shuleOk)return null;const href=a.href||'';
  if(!/\.pdf$/i.test(n)&&!/^data:application\/pdf/i.test(href))return null;
  if(!/^(blob:|data:)/.test(href))return null;return n||'Daro-School-Online.pdf'}
 function intercept(a){const name=pdfFromAnchor(a);if(!name)return false;
  fetch(a.href).then(r=>r.blob()).then(b=>{const f=new File([b],/\.pdf$/i.test(name)?name:name+'.pdf',{type:'application/pdf'});
   show({title:name.replace(/\.pdf$/i,'').replace(/[-_]+/g,' '),file:f,onDownload:()=>{a.__shuleOk=true;origClick.call(a)}})})
  .catch(()=>{a.__shuleOk=true;origClick.call(a)});return true}
 HTMLAnchorElement.prototype.click=function(){if(intercept(this))return;return origClick.call(this)};
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[download]');if(a&&!a.__shuleOk&&pdfFromAnchor(a)){e.preventDefault();intercept(a)}},true);
})();
