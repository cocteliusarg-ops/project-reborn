/* PROJECT REBORN · ficha de un clan compartido: solo lectura, con la clave pública */
(()=>{const b=document.getElementById('clp');if(!b)return;
const SB='https://hrwvksklxkgzjzmatklm.supabase.co/rest/v1/rpc/web_clan',KEY='sb_publishable_LhD9tvgPQ65jcSwHYIC-aQ_nO5Xyi7y',APK='https://github.com/cocteliusarg-ops/project-reborn/releases/latest/download/ProjectReborn.apk',RK=['E','D','C','B','A','S'];
const n=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},nf=v=>Math.round(+v||0).toLocaleString('es-ES',{useGrouping:'always'});
const baja=()=>{const a=n('a','bt p xl','Descargar el juego');a.href=APK;return a};
const falla=(h,p)=>b.replaceChildren(n('h1','',h),n('p','lead',p),baja());
const id=new URLSearchParams(location.search).get('c')||'';
if(!/^\d{1,9}$/.test(id)){falla('Este enlace no es válido','Pídele a tu amigo que lo comparta otra vez desde su clan.');return}
fetch(SB,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p_id:+id})}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(c=>{
 if(!c||!c.n){falla('Este clan ya no existe','Puede que se haya disuelto. Dentro del juego encontrarás otros.');return}
 const e=+c.e||0,k=+c.c||0,em=n('div','clem'),sy=n('i');em.style.backgroundPosition=k*100/7+'% 0';sy.style.backgroundPosition=(e%4)*33.333+'% '+Math.floor(e/4)*50+'%';em.append(sy);
 const d=n('dl');[['Nivel',c.niv],['Miembros',c.m+' de '+c.max],['Ejército',nf(c.w)]].forEach(([a,v])=>{const x=n('div');x.append(n('dt','',a),n('dd','',v));d.append(x)});
 const lleno=c.m>=c.max,cer=c.modo==='cerrado',ol=n('ol');['Abre Project Reborn y toca Clan. Se abre al llegar a Rango D.','Busca '+c.t+' en la lista de clanes.',c.modo==='libre'?'Toca Entrar.':'Toca Pedir. El líder o un oficial aceptará tu solicitud.'].forEach(x=>ol.append(n('li','',x)));
 const R=[n('p','inv','Te invitan a un clan'),n('h1','',c.n),n('p','sg','['+c.t+']')];if(c.lema)R.push(n('p','lead',c.lema));R.push(d);
 if(lleno)R.push(n('p','av','Ahora mismo el clan está lleno.'));else if(cer)R.push(n('p','av','Este clan solo recibe a quien el líder invita por su nombre. Dile cómo te llamas en el juego.'));else R.push(n('h2','','Cómo entrar'),ol);
 if(c.min>1)R.push(n('p','mu','Pide Rango '+(RK[c.min]||'D')+' o más.'));
 R.push(n('p','mu','¿Todavía no juegas? Es gratis para Android.'),baja());const t=n('div');t.append(...R);b.replaceChildren(em,t);document.title=c.n+' · Project Reborn'
}).catch(()=>falla('No se pudo cargar el clan','Revisa tu conexión y vuelve a abrir el enlace.'))})();
