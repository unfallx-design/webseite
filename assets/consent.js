(() => {
'use strict';
const key='unfallx-consent-v1',age=180*86400000;
const publicSite = ['unfallx.com','www.unfallx.com'].includes(location.hostname) && location.protocol==='https:';
const measurePage = publicSite && ['/', '/ueber-uns', '/ueber-uns/'].includes(location.pathname) && !location.search && !location.hash;
const id='G-SF16M921LH';
let running=false, expiry;
function syncAnalytics(){
  if(!publicSite)return;
  clearTimeout(expiry);
  const remaining = saved?.at + age - Date.now();
  if(saved?.analytics!==true || saved.statsVersion!==2 || !(remaining>0 && remaining<=age)){
    window['ga-disable-'+id]=true;
    if(running)window.gtag('consent','update',{analytics_storage:'denied'});
    for(const name of ['_ga','_ga_SF16M921LH']){
      document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax';
    }
    return;
  }
  expiry=setTimeout(syncAnalytics,Math.min(remaining,86400000));
  if(!measurePage || location.search || location.hash)return;
  window['ga-disable-'+id]=false;
  if(running){ window.gtag('consent','update',{analytics_storage:'granted'});return; }
  running=true;
  window.dataLayer=window.dataLayer||[];
  const tag=window.gtag=function(){window.dataLayer.push(arguments);};
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  tag('js',new Date());
  tag('config',id,{
    cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure',cookie_expires:Math.floor(remaining/1000),cookie_update:false,
    page_location:location.origin+location.pathname,page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false
  });
  const script=document.createElement('script');
  script.async=true;
  script.referrerPolicy='no-referrer';
  script.src='https://www.googletagmanager.com/gtag/js?id='+id;
  document.head.appendChild(script);
}
// Only fixed event names leave the site. No URLs, message text or form fields.
function measureContact(name){
  if(!running || !measurePage || saved?.analytics!==true || saved?.statsVersion!==2 ||
     Date.now()-saved.at>=age || window['ga-disable-'+id] || location.search)return;
  window.gtag('event',name,{page_location:location.origin+location.pathname,page_referrer:''});
}
if(measurePage){
  document.addEventListener('click',e=>{
    if(!e.isTrusted || e.defaultPrevented)return;
    const link=e.target.closest('a[href]');
    if(!link)return;
    if(link.protocol==='tel:')measureContact('phone_click');
    if(link.protocol!=='https:')return;
    if(['wa.me','api.whatsapp.com'].includes(link.hostname))measureContact('whatsapp_click');
    if(link.hostname==='www.google.com' && link.pathname.startsWith('/maps/dir/'))measureContact('directions_click');
  },true);
  window.addEventListener('unfallx-contact-accepted',()=>measureContact('generate_lead'));
}
let saved=null,pending=null;try{saved=JSON.parse(localStorage.getItem(key));if(!saved||Date.now()-saved.at>age||saved.version!==1)saved=null;}catch{}
const container=document.createElement('aside');container.className='consent-banner';container.setAttribute('aria-label','Datenschutz-Auswahl');container.innerHTML='<div><strong>Deine Privatsphäre. Deine Entscheidung.</strong><p>Wir nutzen notwendige Funktionen für Anmeldung und Einstellungen. Externe Inhalte von Google Maps und DESAG laden wir nur mit deiner Zustimmung. '+(publicSite?'Mit deiner Einwilligung misst Google Analytics Seitenaufrufe, Scrollvorgänge, Kontaktklicks und erfolgreich übermittelte Anfragen mit Cookies. Dabei können Daten in die USA übermittelt werden.':'')+' <a href="/datenschutz#cookies">Mehr erfahren</a></p></div><div class="consent-actions"><button type="button" data-choice="false">Nur notwendige</button><button type="button" data-settings>Einstellungen</button><button type="button" data-choice="true">Alle erlauben</button></div>';container.hidden=!!saved && (!publicSite || (typeof saved.analytics==='boolean' && (!saved.analytics || saved.statsVersion===2)));document.body.appendChild(container);
const dialog=document.createElement('dialog');dialog.className='consent-dialog';dialog.setAttribute('aria-labelledby','consent-title');dialog.innerHTML='<h2 id="consent-title">Datenschutz-Einstellungen</h2><p>Du kannst diese Auswahl jederzeit im Seitenfuß ändern.</p><div class="consent-option"><strong>Notwendige Funktionen · immer aktiv</strong><p>Geschützte Anmeldung, Sicherheit, deine Datenschutz-Auswahl und von dir gewählte Darstellung. Ohne diese Funktionen arbeitet die App nicht zuverlässig.</p></div><label class="consent-option"><input type="checkbox" id="consent-media"><span><strong>Externe Inhalte erlauben</strong><span>Google Maps (Google Ireland / ggf. USA) und das DESAG-Zertifikat (DESAG). Beim Laden werden insbesondere IP-Adresse und Browserinformationen an den Anbieter übermittelt. Google kann Cookies verwenden. Einzelheiten im Datenschutz.</span></span></label><div class="consent-actions"><button type="button" data-choice="false">Nur notwendige</button><button type="button" data-save>Auswahl speichern</button><button type="button" data-choice="true">Alle erlauben</button></div><button type="button" class="consent-close">Schließen</button>';document.body.appendChild(dialog);
if(publicSite){
  dialog.querySelector('.consent-actions').insertAdjacentHTML('beforebegin','<label class="consent-option"><input type="checkbox" id="consent-analytics"><span><strong>Google Analytics erlauben</strong><span>Google Ireland verarbeitet auf der Startseite und unter „Über uns“ Seitenaufrufe, Scrollvorgänge, Klicks auf Telefon, WhatsApp und Routenplanung, bestätigte Anfragen ohne Formularinhalte, Cookie-Kennungen und Gerätedaten zur Reichweitenmessung. Eine Verarbeitung in den USA ist möglich. Du kannst jederzeit über die Datenschutz-Einstellungen widerrufen. <a href="/datenschutz#cookies">Details</a></span></span></label>');
  window.addEventListener('storage',e=>{
    if(e.key!==key && e.key!==null)return;
    try{saved=JSON.parse(localStorage.getItem(key));if(saved?.version!==1)saved=null;}catch{saved=null;}
    syncAnalytics();
  });
  syncAnalytics();
}
function allowed(){return saved?.media===true;}
function media(){document.querySelectorAll('img[data-external-src]').forEach(img=>{if(allowed())img.src=img.dataset.externalSrc;else img.removeAttribute('src');img.hidden=!allowed();});document.querySelectorAll('[data-external-placeholder]').forEach(p=>p.hidden=allowed());}
function choose(value,stats=value){saved={version:1,at:Date.now(),media:value,...(publicSite?{analytics:stats,statsVersion:2}:{})};syncAnalytics();try{localStorage.setItem(key,JSON.stringify(saved));}catch{}container.hidden=true;dialog.close();media();window.dispatchEvent(new CustomEvent('unfallx-consent-change',{detail:{media:value}}));if(value&&pending){const callback=pending;pending=null;callback();}else pending=null;}
function open(){dialog.querySelector('#consent-media').checked=allowed();if(publicSite)dialog.querySelector("#consent-analytics").checked=saved?.analytics===true && saved.statsVersion===2;dialog.showModal();}
[container,dialog].forEach(el=>el.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice==='true'))));container.querySelector('[data-settings]').addEventListener('click',open);dialog.querySelector('[data-save]').addEventListener('click',()=>choose(dialog.querySelector('#consent-media').checked,publicSite && dialog.querySelector('#consent-analytics').checked));dialog.querySelector('.consent-close').addEventListener('click',()=>{pending=null;dialog.close();});dialog.addEventListener('cancel',()=>pending=null);
document.querySelectorAll('[data-cookie-settings]').forEach(b=>b.addEventListener('click',open));document.querySelectorAll('[data-enable-media]').forEach(b=>b.addEventListener('click',open));
window.UnfallxConsent={allowed,requestMedia(callback){if(allowed())callback();else{pending=callback;open();}}};media();
})();
