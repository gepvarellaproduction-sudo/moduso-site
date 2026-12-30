/* Moduso · accesso e piano per gli strumenti in abbonamento (Nettuno, Terra).
   Le pagine degli strumenti non contengono istruzioni per l'AI né chiavi: parlano solo con le funzioni del sito. */
(function(){
  var me=document.currentScript,TOOL=me.dataset.tool,NOME=me.dataset.nome,ACC=me.dataset.accent||'#C8FF57',UNITA=me.dataset.unita,AZIONE=me.dataset.azione,API=me.dataset.api||'';
  var CFG={url:'https://fqymxbutjwocijusyfkz.supabase.co',key:'sb_publishable_gTbeK06-CqR2S52_l9IEOg_R7EXvQp3'};
  var LIVE=/(^|\.)moduso\.it$|netlify\.app$/.test(location.hostname)&&!/[?&]demo/.test(location.search);
  var ATTESA=LIVE&&!/[?&]prova/.test(location.search);
  var real=window.fetch.bind(window),sb=null,pronto,apri;
  var attesa=new Promise(function(r){apri=r});
  var css='.mz{position:fixed;inset:0;z-index:9000;background:rgba(10,10,10,.94);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,system-ui,sans-serif}.mz[hidden]{display:none}'+
   '.mz form,.mz div.b{width:100%;max-width:380px;background:#151515;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:26px;color:#F5F5F0}'+
   '.mz h2{font-size:1.35rem;margin:0 0 .4rem;font-weight:800}.mz p{font-size:.9rem;color:rgba(245,245,240,.7);margin:0 0 1rem;line-height:1.5}'+
   '.mz label{display:block;font-size:.76rem;font-weight:700;margin:.8rem 0 .3rem;color:rgba(245,245,240,.7)}'+
   '.mz input{width:100%;box-sizing:border-box;padding:.8rem;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#0A0A0A;color:#F5F5F0;font-size:16px}'+
   '.mz button,.mz a.k{display:block;width:100%;box-sizing:border-box;margin-top:1.1rem;padding:.9rem;border:0;border-radius:999px;background:'+ACC+';color:#0A0A0A;font-weight:800;font-size:.95rem;text-align:center;text-decoration:none;cursor:pointer}'+
   '.mz .l{display:block;margin-top:.9rem;font-size:.82rem;color:rgba(245,245,240,.7);text-align:center}.mz .e{color:#ff8a8a;font-size:.84rem;margin-top:.8rem;min-height:1em}'+
   '.mzbar{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:8000;background:#151515;color:#F5F5F0;border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:.45rem .9rem;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}.mzbar b{color:'+ACC+'}.mzbar a{color:rgba(245,245,240,.6);margin-left:.6rem}'+
   '.mzdemo{background:'+ACC+';color:#0A0A0A;font:700 13px Inter,system-ui,sans-serif;text-align:center;padding:8px 12px}@media print{.mz,.mzbar,.mzdemo{display:none!important}}';
  var E=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  var ov,bar;
  function monta(){var st=E('style');st.textContent=css;document.head.appendChild(st);ov=E('div','mz');ov.hidden=true;document.body.appendChild(ov);
    if(!LIVE){var d=E('div','mzdemo','Anteprima del sito: qui '+NOME+' si vede ma non genera. Funziona quando il sito è online, con accesso e abbonamento.');document.body.insertBefore(d,document.body.firstChild)}}
  function login(msg,crea){ov.replaceChildren();var f=E('form');f.append(E('h2','',crea?'Crea il tuo account':NOME),E('p','',msg||(crea?'Un solo account Moduso per corsi e strumenti.':'Accedi con il tuo account Moduso, lo stesso dei corsi.')));
    var l1=E('label','','Email');l1.htmlFor='mz-e';var i1=E('input');i1.id='mz-e';i1.type='email';i1.autocomplete='email';i1.required=true;
    var l2=E('label','',crea?'Scegli una password (almeno 8 caratteri)':'Password');l2.htmlFor='mz-p';var i2=E('input');i2.id='mz-p';i2.type='password';i2.autocomplete=crea?'new-password':'current-password';i2.required=true;if(crea)i2.minLength=8;
    var b=E('button','',crea?'Crea account':'Accedi'),er=E('div','e');er.setAttribute('role','alert');
    var a=E('a','l',crea?'Hai già un account? Accedi':'Non hai un account? Crealo qui');a.href='#';a.onclick=function(ev){ev.preventDefault();login('',!crea)};
    f.append(l1,i1,l2,i2,b,er,a);
    if(!crea){var d=E('a','l','Password dimenticata?');d.href='https://moduso.it/area-corsi';f.append(d)}
    f.onsubmit=async function(ev){ev.preventDefault();er.textContent='';b.disabled=true;var em=i1.value.trim(),r;
      if(crea){r=await sb.auth.signUp({email:em,password:i2.value});b.disabled=false;
        if(r.error){er.textContent=/registered|already/i.test(r.error.message||'')?'Questa email ha già un account: accedi.':'Non è riuscito. Controlla email e password e riprova.';return}
        if(!r.data||!r.data.session){login('Ti abbiamo mandato una mail a '+em+'. Apri il link di conferma, poi torna qui e accedi.');return}}
      else{r=await sb.auth.signInWithPassword({email:em,password:i2.value});b.disabled=false;
        if(r.error){er.textContent=/confirm/i.test(r.error.message||'')?'Devi prima confermare la mail che ti abbiamo mandato.':'Email o password non corretti.';return}}
      ov.hidden=true;stato()};
    ov.append(f);ov.hidden=false}
  function piani(msg){ov.replaceChildren();var d=E('div','b');d.append(E('h2','',NOME+' è in abbonamento'),E('p','',msg||'Il tuo account non ha un piano attivo per questo strumento.'));
    var a=E('a','k','Vedi i piani');a.href='/#strumenti';var x=E('a','l','Esci');x.href='#';x.onclick=function(ev){ev.preventDefault();sb.auth.signOut().then(function(){location.reload()})};d.append(a,x);ov.append(d);ov.hidden=false}
  function arrivo(){ov.replaceChildren();var f=E('form');f.append(E('h2','',NOME+' è in arrivo'),E('p','','In orbita dal 1° gennaio. Lascia la tua email e ti avvisiamo appena puoi abbonarti.'));
    var i=E('input');i.type='email';i.required=true;i.autocomplete='email';i.placeholder='La tua email';i.setAttribute('aria-label','La tua email');var b=E('button','','Avvisami'),er=E('div','e');er.setAttribute('role','status');var h=E('a','l','Torna al sito');h.href='/';
    f.append(i,b,er,h);f.onsubmit=function(ev){ev.preventDefault();b.disabled=true;er.style.color='';real(CFG.url+'/rest/v1/avvisami',{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+CFG.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({email:i.value.trim().toLowerCase(),origine:TOOL})})
      .then(function(r){b.disabled=false;if(r.ok||r.status===409){er.style.color=ACC;er.textContent='Fatto. Ti scriviamo il 1° gennaio.';i.value=''}else er.textContent='Non è partita. Riprova.'},function(){b.disabled=false;er.textContent='Non è partita. Riprova.'})};
    ov.append(f);ov.hidden=false}
  async function token(){if(!LIVE)return null;await pronto;var s=(await sb.auth.getSession()).data.session;return s?s.access_token:null}
  async function stato(){if(!LIVE)return;if(ATTESA){arrivo();return}var s=(await sb.auth.getSession()).data.session;if(!s){login();return}
    var p=await sb.from('tool_plans').select('monthly_limit,active_until').eq('tool',TOOL).maybeSingle();
    var pl=p.data;if(!pl||(pl.active_until&&new Date(pl.active_until)<new Date())){piani();return}
    var d=new Date();d.setUTCDate(1);d.setUTCHours(0,0,0,0);
    var c=await sb.from('tool_usage').select('id',{count:'exact',head:true}).eq('tool',TOOL).eq('action',AZIONE).gte('used_at',d.toISOString());
    if(!bar){bar=E('div','mzbar');document.body.appendChild(bar)}bar.replaceChildren();
    if(pl.monthly_limit>=1000)bar.append(E('b','','Piano Pro'),document.createTextNode(' · senza limiti'));else bar.append(E('b','',String(c.count||0)),document.createTextNode(' di '+pl.monthly_limit+' '+UNITA+' questo mese'));
    var x=E('a','','Esci');x.href='#';x.onclick=function(ev){ev.preventDefault();sb.auth.signOut().then(function(){location.reload()})};bar.append(x);apri()}
  // Chiamata a una funzione del sito. Restituisce l'oggetto, oppure lancia un Error con il messaggio da mostrare.
  async function post(nome,corpo){
    if(!LIVE)throw new Error('Questa è l\'anteprima del sito: qui '+NOME+' non genera.');
    var t=await token();if(!t){login();throw new Error('Accedi per continuare.')}
    var r,d;try{r=await real(API+'/.netlify/functions/'+nome,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify(corpo)});d=JSON.parse((await r.text()).trim()||'{}')}
    catch(_){throw new Error('Connessione non riuscita. Riprova.')}
    var m=d.errore||d.error;
    if(r.status===401){login('Sessione scaduta: accedi di nuovo.');throw new Error(m||'Accedi di nuovo.')}
    if(r.status===403){piani();throw new Error(m||'Serve un abbonamento attivo.')}
    if(!r.ok||m)throw new Error(m||'Non è riuscito. Riprova.');
    stato();return d}
  window.Moduso={tool:TOOL,live:LIVE,post:post,stato:stato,pronto:attesa};
  // Per le pagine che chiamano già le funzioni con fetch (Terra): stesso indirizzo di prima, ma con accesso.
  var MAPPA={'/.netlify/functions/places':'terra-places','/.netlify/functions/analizza':'terra-analizza'};
  window.fetch=function(url,init){
    if(typeof url!=='string'||!MAPPA[url])return real(url,init);
    var corpo={};try{corpo=JSON.parse(init.body)}catch(_){}
    var J=function(o){return new Response(JSON.stringify(o),{status:200,headers:{'Content-Type':'application/json'}})};
    return post(MAPPA[url],corpo).then(J,function(e){return new Response(JSON.stringify({error:e.message}),{status:400,headers:{'Content-Type':'application/json'}})})};
  pronto=(async function(){if(document.readyState==='loading')await new Promise(function(r){document.addEventListener('DOMContentLoaded',r)});monta();
    if(!LIVE)return;if(ATTESA){arrivo();return}try{var m=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');sb=m.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true}});await stato()}
    catch(_){ov.replaceChildren();var d=E('div','b');d.append(E('h2','','Connessione non riuscita'),E('p','','Ricarica la pagina.'));ov.append(d);ov.hidden=false}})();
})();
