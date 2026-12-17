/* AETHERIUM — opt-in holographic inspection controls.
 * Pointer: desktop mouse + mobile finger. DeviceOrientation: permission on
 * tap, never auto-enabled; animation affects the card frame, never artwork.
 */
let disposePrevious=()=>{};
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function enableHolographicInspection(shell){
  disposePrevious();
  disposePrevious=shell?mountInspection(shell):()=>{};
}

// The comparison gallery can mount multiple cards without replacing the Codex controller.
export function mountInspection(shell){
  shell.dataset.tiltControl='';
  const controller=new AbortController(),signal=controller.signal;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x=.5,y=.5,usingSensor=false,zero=null,raf=0,pendingPermission=false;
  let sensor=null,stopSensor=()=>{};
  let pointer=null,lastX,lastY;
  const visible=()=>shell.isConnected&&!document.hidden;
  const update=()=>{
    raf=0;
    if(signal.aborted||!visible())return;
    // Un seul relevé de géométrie par image, même si plusieurs événements arrivent.
    if(pointer){
      const rect=shell.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      x=clamp((pointer.clientX-rect.left)/rect.width,0,1);
      y=clamp((pointer.clientY-rect.top)/rect.height,0,1);
      pointer=null;
    }
    if(x===lastX&&y===lastY)return;
    lastX=x;lastY=y;
    const dx=(x-.5)*2,dy=(y-.5)*2;
    shell.style.setProperty('--holo-x',(x*100).toFixed(2)+'%');
    shell.style.setProperty('--holo-y',(y*100).toFixed(2)+'%');
    shell.style.setProperty('--holo-angle',Math.round(110+dx*75+dy*24)+'deg');
    shell.style.setProperty('--holo-rx',reduced?'0deg':(-dy*10).toFixed(2)+'deg');
    shell.style.setProperty('--holo-ry',reduced?'0deg':(dx*14).toFixed(2)+'deg');
  };
  const schedule=()=>{if(!raf&&!signal.aborted&&visible())raf=requestAnimationFrame(update)};
  const position=(clientX,clientY)=>{
    pointer={clientX,clientY};
    schedule();
  };
  shell.addEventListener('pointermove',e=>{if(!usingSensor)position(e.clientX,e.clientY)},{signal,passive:true});
  shell.addEventListener('pointerdown',e=>{if(!usingSensor)position(e.clientX,e.clientY)},{signal,passive:true});
  shell.addEventListener('pointerleave',e=>{
    if(!usingSensor&&e.pointerType==='mouse'){pointer=null;x=.5;y=.5;schedule()}
  },{signal});
  shell.addEventListener('pointerup',e=>{
    if(!usingSensor&&e.pointerType!=='mouse'){pointer=null;x=.5;y=.5;schedule()}
  },{signal});
  shell.addEventListener('pointercancel',()=>{
    if(!usingSensor){pointer=null;x=.5;y=.5;schedule()}
  },{signal});
  const supported=matchMedia('(pointer:coarse)').matches&&('DeviceOrientationEvent' in window)&&window.isSecureContext;
  if(supported){
    sensor=document.createElement('button');
    sensor.type='button';sensor.className='holo-sensor';
    sensor.textContent='Activer l’inclinaison';
    sensor.setAttribute('aria-pressed','false');
    shell.append(sensor);
    function orient(e){
      if(!usingSensor||!visible()||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
      if(!zero)zero={gamma:e.gamma,beta:e.beta};
      x=.5+clamp((e.gamma-zero.gamma)/25,-1,1)*.5;
      y=.5+clamp((e.beta-zero.beta)/30,-1,1)*.5;
      schedule();
    }
    stopSensor=()=>window.removeEventListener('deviceorientation',orient);
    sensor.addEventListener('click',async()=>{
      if(usingSensor){
        usingSensor=false;zero=null;stopSensor();
        sensor.textContent='Activer l’inclinaison';
        sensor.setAttribute('aria-pressed','false');
        pointer=null;x=.5;y=.5;schedule();return;
      }
      if(pendingPermission||signal.aborted||!visible())return;
      pendingPermission=true;
      try{
        if(typeof window.DeviceOrientationEvent.requestPermission==='function'&&
           await window.DeviceOrientationEvent.requestPermission()!=='granted')return;
        // A permission prompt can outlive the card that opened it.
        if(signal.aborted||!visible())return;
        usingSensor=true;zero=null;pointer=null;
        window.addEventListener('deviceorientation',orient,{signal,passive:true});
        sensor.setAttribute('aria-pressed','true');
        sensor.textContent='Désactiver l’inclinaison';
      }catch{
        if(!signal.aborted)sensor.textContent='Capteur indisponible';
      }finally{pendingPermission=false}
    },{signal});
  }
  update();
  return ()=>{
    controller.abort();
    stopSensor();
    sensor?.remove();
    if(raf)cancelAnimationFrame(raf);
    delete shell.dataset.tiltControl;
  };
}
