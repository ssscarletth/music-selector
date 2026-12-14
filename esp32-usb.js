/* ESP32 music panel serial adapter. A page owns the port until Disconnect USB is clicked. */
window.createEsp32Usb = function ({button,onValue,onLevels,onTryAnother,onConnection}) {
 let port=null, reader=null, loop=null, busy=false, stopping=false;
 let calibrated=false,low=4095,high=0,samples=[],stage=0,pendingLow;
 try {const v=JSON.parse(localStorage.getItem('music-slider-calibration-v1'));if(v&&Number.isFinite(v.low)&&Number.isFinite(v.high)&&Math.abs(v.low-v.high)>=100){low=v.low;high=v.high;calibrated=true}}catch{}
 const controls=document.createElement('div');controls.className='usb-controls';controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12px';
 controls.innerHTML='<button type="button" data-calibrate>Calibrate slider</button><button type="button" data-capture hidden>Record bottom</button><button type="button" data-cancel hidden>Cancel</button><span role="status" aria-live="polite"></span>';
 document.getElementById('manualDemo').after(controls);
 const cal=controls.querySelector('[data-calibrate]'),capture=controls.querySelector('[data-capture]'),cancel=controls.querySelector('[data-cancel]'),status=controls.querySelector('[role=status]');
 function paint(){button.disabled=busy;button.textContent=busy?'Please wait…':port?'Disconnect USB':'Connect USB';button.setAttribute('aria-pressed',String(!!port));cal.hidden=false;cal.disabled=busy||!port}
 function resetCalibration(){stage=0;capture.hidden=cancel.hidden=true}
 function deliver(raw){const f=Math.max(0,Math.min(1,(raw-low)/(high-low)));const room=f<=.015?0:f>=.985?1:f;onValue(Math.round((1-room)*4095))}
 let receivedLevels=false;
 function handleLine(line){
  const levels=/^Target=\d+ total=\d+ levels=([1-5]),([1-4]),([1-4])$/.exec(line);
  if(levels){
   receivedLevels=true;
   onLevels({history:Number(levels[1])-1,agency:Number(levels[2])-1,retention:Number(levels[3])-1});
   return;
  }
  if(line==='Button=TryAnother'){onTryAnother();return}
  const match=/^A0=(\d+)\s+position=\d+%$/.exec(line);
  if(!match||Number(match[1])>4095)return;
  const raw=Number(match[1]),t=performance.now();
  samples.push({raw,t});
  samples=samples.filter(s=>t-s.t<700);
  deliver(raw);
  if(stage)return;
  const room=Math.round(100*Math.max(0,Math.min(1,(raw-low)/(high-low))));
  const message=receivedLevels?'Panel connected · Room '+room+'%':'Waiting for panel positions. Move main or press Try Another.';
  if(status.textContent!==message)status.textContent=message;
 }
 async function read(active){
  let pending='';
  const decoder=new TextDecoder();
  try{
   reader=active.readable.getReader();
   while(!stopping){
    const {value,done}=await reader.read();
    if(done)break;
    pending+=decoder.decode(value,{stream:true});
    let i;
    while((i=pending.indexOf('\n'))>=0){
     handleLine(pending.slice(0,i).trim());
     pending=pending.slice(i+1);
    }
    if(pending.length>8192)pending='';
   }
  }catch{
   if(!stopping)status.textContent='USB disconnected. Reconnect to continue.';
  }finally{reader?.releaseLock();reader=null}
 }
 async function disconnect(){stopping=true;try{await reader?.cancel();await loop;await port?.close()}finally{port=null;loop=null;stopping=false;samples=[];resetCalibration();onConnection(false);paint()}}
 button.onclick=async()=>{if(busy)return;busy=true;paint();try{if(port){await disconnect();status.textContent='Disconnected. You can connect the other page now.';return}if(!navigator.serial){status.textContent='Open this page in Chrome or Edge to connect USB.';return}const selected=await navigator.serial.requestPort();await selected.open({baudRate:115200});port=selected;samples=[];receivedLevels=false;onConnection(true);status.textContent=calibrated?'Connected — calibration restored.':'Connected. Click Calibrate slider, then record bottom and top.';loop=read(selected);loop.then(async()=>{if(!stopping&&port===selected){try{await selected.close()}catch{}port=null;resetCalibration();onConnection(false);paint()}})}catch(e){if(e.name!=='NotFoundError')status.textContent='Cannot open USB. Disconnect the visual or close the serial monitor, then retry.'}finally{busy=false;paint()}};
 cal.onclick=()=>{stage=1;capture.hidden=cancel.hidden=false;capture.textContent='Record bottom';status.textContent='Move to the bottom, hold still for one second, then record.'};
 cancel.onclick=()=>{resetCalibration();status.textContent='Calibration cancelled.'};
 capture.onclick=()=>{const recent=samples.filter(s=>performance.now()-s.t<700).map(s=>s.raw).sort((a,b)=>a-b);if(recent.length<3||recent.at(-1)-recent[0]>80){status.textContent='Hold the slider still for one second, then retry.';return}const value=recent[Math.floor(recent.length/2)];if(stage===1){pendingLow=value;stage=2;capture.textContent='Record top';status.textContent='Move to the top, hold still for one second, then record.';return}if(Math.abs(value-pendingLow)<100){status.textContent='Endpoints too close. Move to the opposite end.';return}low=pendingLow;high=value;calibrated=true;try{localStorage.setItem('music-slider-calibration-v1',JSON.stringify({low,high}))}catch{}resetCalibration();deliver(value);status.textContent='Calibration saved.'};
 status.textContent='Connect USB to calibrate this page.';paint();return {disconnect};
};
