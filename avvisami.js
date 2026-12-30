/* Moduso · lista "avvisami quando apre". Salva solo l'email e la pagina da cui arriva. */
(function(){
  var URL='https://fqymxbutjwocijusyfkz.supabase.co/rest/v1/avvisami',KEY='sb_publishable_gTbeK06-CqR2S52_l9IEOg_R7EXvQp3';
  var css='.mzav{position:fixed;inset:0;z-index:9500;background:rgba(10,10,10,.86);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,system-ui,sans-serif}.mzav[hidden]{display:none}'+
  '.mzav form{position:relative;width:100%;max-width:400px;background:#151515;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:28px 24px 22px;color:#F5F5F0;text-align:left}'+
  '.mzav .tg{display:inline-block;font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#0A0A0A;background:#C8FF57;border-radius:999px;padding:.3rem .7rem;margin-bottom:.9rem}'+
  '.mzav h2{font-size:1.4rem;line-height:1.15;margin:0 0 .5rem;font-weight:800;letter-spacing:-.02em;color:#F5F5F0}.mzav p{font-size:.92rem;color:rgba(245,245,240,.72);margin:0 0 1rem;line-height:1.5}'+
  '.mzav input{width:100%;box-sizing:border-box;padding:.9rem;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#0A0A0A;color:#F5F5F0;font-size:16px}'+
  '.mzav button.ok{display:block;width:100%;margin-top:.8rem;padding:.95rem;border:0;border-radius:12px;background:#C8FF57;color:#0A0A0A;font:800 1rem Inter,system-ui,sans-serif;cursor:pointer}.mzav button.ok[disabled]{opacity:.6}'+
  '.mzav .x{position:absolute;right:10px;top:8px;background:none;border:0;color:rgba(245,245,240,.6);font-size:1.6rem;line-height:1;cursor:pointer;padding:.3rem .5rem}'+
  '.mzav .m{min-height:1.3em;margin-top:.8rem;font-size:.9rem;color:#C8FF57}.mzav .m.e{color:#ff8a8a}.mzav small{display:block;margin-top:.7rem;font-size:.74rem;color:rgba(245,245,240,.5);line-height:1.4}.mzav small a{color:inherit}';
  var ov,inp,msg,btn,da='';
  function invia(email,origine){
    return fetch(URL,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({email:email.trim().toLowerCase(),origine:origine||''})})
      .then(function(r){if(r.ok||r.status===409)return true;throw new Error('no')})}
  function monta(){if(ov)return;var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    ov=document.createElement('div');ov.className='mzav';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Avvisami quando apre');
    ov.innerHTML='<form novalidate><button type="button" class="x" aria-label="Chiudi">×</button><span class="tg">In arrivo</span><h2>In orbita dal 1° gennaio.</h2><p>Lascia la tua email: ti scriviamo appena puoi acquistare, con il prezzo di lancio.</p><input type="email" required autocomplete="email" placeholder="La tua email" aria-label="La tua email"><button class="ok">Avvisami</button><div class="m" role="status"></div><small>Usiamo la tua email solo per avvisarti dell\'apertura. Puoi cancellarti quando vuoi. <a href="/privacy">Privacy</a></small></form>';
    document.body.appendChild(ov);var f=ov.querySelector('form');inp=f.querySelector('input');msg=f.querySelector('.m');btn=f.querySelector('.ok');
    f.querySelector('.x').onclick=chiudi;ov.addEventListener('click',function(e){if(e.target===ov)chiudi()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov&&!ov.hidden)chiudi()});
    f.onsubmit=function(e){e.preventDefault();msg.className='m';if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim())){msg.className='m e';msg.textContent='Controlla l\'email.';return}
      btn.disabled=true;invia(inp.value,da).then(function(){msg.textContent='Fatto. Ti scriviamo il 1° gennaio.';inp.value='';btn.disabled=false},function(){msg.className='m e';msg.textContent='Non è partita. Riprova o scrivici a info@moduso.it';btn.disabled=false})}}
  function apri(origine){monta();da=origine||location.pathname;msg.textContent='';msg.className='m';ov.hidden=false;setTimeout(function(){inp.focus()},50);return false}
  function chiudi(){ov.hidden=true}
  window.mzAvvisa={apri:apri,invia:invia};
})();
