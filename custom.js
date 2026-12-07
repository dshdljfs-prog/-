(function(){
 function adOpen(){try{var a=document.querySelector('[data-z-pg="advertise"]');if(a){a.click();return true}}catch(e){}return false}
 try{if(location.hash==='#advertise'){setTimeout(adOpen,700)}}catch(e){}
 try{window.addEventListener('hashchange',function(){try{if(location.hash==='#advertise')adOpen()}catch(e){}})}catch(e){}
 try{window.addEventListener('message',function(e){
   if(!e||e.data!=='adchat')return;
   try{if(e.source)e.source.postMessage('adchat-ok','*')}catch(x){}
   try{var c=document.querySelector('#zpg [data-z-pgx]');if(c)c.click()}catch(x){}
   try{var f=document.getElementById('fab');if(f)f.click()}catch(x){}
 })}catch(e){}
})();

window.__cjMark=7;