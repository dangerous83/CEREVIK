/* The language switch preserves the current page, query and section. No geographic redirects. */
(() => {
 'use strict';
 const link=document.querySelector('[data-language-switch]');
 if(link){const u=new URL(link.href);u.search=location.search;u.hash=location.hash;link.href=u.href;}
 if(document.documentElement.lang!=='ar')return;
 const copy=window.CEREVIK_AR || {};
 const t=text=>{const n=String(text).replace(/\s+/g,' ').trim();if(Object.hasOwn(copy,n))return copy[n];const patterns=[[/^Next: (.+)$/,'التالي: $1'],[/^Showing (\d+) of (\d+) designs?$/,'عرض $1 من $2 تصميم'],[/^Explore more designs \((\d+) more\)$/,'استكشف المزيد من التصاميم ($1 إضافية)'],[/^Thank you, (.+)!$/,'شكراً لك، $1!'],[/^Your enquiry has been received\. A strategist will reply to (.+) within one business day\.$/,'تم استلام استفسارك. سنرد عبر $1 خلال يوم عمل واحد.'],[/^Get access to (.+)\.$/,'اطلب الدخول إلى $1.'],[/^(\d+) of (\d+)$/,'$1 من $2'],[/^(\d+) designs? found$/,'تم العثور على $1 تصميم'],[/^Step (\d) of 4$/,'الخطوة $1 من 4'],[/^(\d+) more$/,'$1 إضافية'],[/^Almost done$/,'أوشكت على الانتهاء'],[/^A little more detail, please \((\d+) more characters\)\.$/,'يرجى إضافة المزيد من التفاصيل ($1 حرفاً إضافياً).']];for(const [p,r]of patterns)if(p.test(n))return n.replace(p,r).replace(/About you|Your project|Budget & timing|Review/g,k=>copy[k]||k);return text;};
 window.CEREVIK_TRANSLATE=t;
 const translateNode=node=>{
  if(node.nodeType===3){if(node.parentElement?.closest('script,style,svg,textarea,input,.msg--user,.review dd,[data-no-translate]'))return;const raw=node.nodeValue,next=t(raw);if(next!==raw&&next!==raw.trim())node.nodeValue=raw.match(/^\s*/)[0]+next+(raw.trim()?raw.match(/\s*$/)[0]:'');}
  else if(node.nodeType===1){if(node.matches('script,style,svg,textarea,input,.msg--user,.review dd,[data-no-translate]'))return;node.childNodes.forEach(translateNode);}
 };
 const observer=new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')translateNode(record.target);else record.addedNodes.forEach(translateNode);}});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
})();
