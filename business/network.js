// Offline signaling: exchange the two descriptions in person. No cloud relay.
const el=id=>document.getElementById(id);
const dialog=el('pairing');
const video=el('pairVideo');
const notice=el('pairNotice');
let link;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function stopCamera(){
    video.srcObject?.getTracks().forEach(track=>track.stop());
    video.srcObject=null;
    video.hidden=true;
}
function display(text){
    const bar=el('linkState');
    bar.hidden=!text;
    bar.textContent=text;
    if(text){
        const button=document.createElement('button');
        button.textContent='Desconectar';
        button.onclick=()=>disconnect(true);
        bar.append(button);
    }
}
export function disconnect(notify=false){
    const previous=link;
    if(!previous) return;
    link=null;
    clearTimeout(previous.timeout);
    stopCamera();
    dialog.close();
    el('pairOut').value=el('pairIn').value='';
    previous.pc.close();
    display('');
    if(notify) previous.onEnd(previous.pending);
}
export function linked(){return link?.channel?.readyState==='open';}
export function send(message){
    if(!linked()) throw Error('Se perdió la conexión. Revisa el último ticket en la PC.');
    const text=JSON.stringify(message);
    if(new TextEncoder().encode(text).length>60000) throw Error('Mensaje demasiado grande. Reduce el número de artículos.');
    link.channel.send(text);
}
export function mobilePay(order){
    if(!linked() || link.pending) throw Error('Espera la confirmación de la PC.');
    send({type:'sale',order});
    link.pending=true;
    display('Verificando cobro en la PC…');
    link.timeout=setTimeout(()=>disconnect(true),15000);
}
function connectChannel(current,channel){
    if(link!==current || current.channel) return channel.close();
    current.channel=channel;
    channel.onopen=()=>{
        if(link!==current) return;
        clearTimeout(current.timeout);
        dialog.close();
        stopCamera();
        el('pairOut').value=el('pairIn').value='';
        display(current.host?'Caja móvil vinculada · mantén esta PC activa':'Caja móvil · conectada a la PC');
        try{current.onReady();}catch{disconnect(true);}
    };
    channel.onclose=channel.onerror=()=>{if(link===current) disconnect(true);};
    channel.onmessage=event=>{
        if(link!==current || typeof event.data!=='string' || event.data.length>60000) return;
        try{
            const msg=JSON.parse(event.data);
            if(!current.host && ['receipt','error'].includes(msg.type)){
                clearTimeout(current.timeout);
                current.pending=false;
                display('Caja móvil · conectada a la PC');
            }
            Promise.resolve(current.onMessage(msg)).catch(()=>{if(link===current) disconnect(true);});
        }catch{disconnect(true);}
    };
}
async function pack(description){
    const content=new Blob([description.sdp]).stream().pipeThrough(new CompressionStream('gzip'));
    const bytes=new Uint8Array(await new Response(content).arrayBuffer());
    return 'PG1.'+description.type+'.'+btoa(String.fromCharCode(...bytes));
}
async function unpack(text,expected){
    const [version,type,base]=text.trim().split('.');
    if(version!=='PG1' || type!==expected || !base || base.length>4500) throw Error();
    const source=new Blob([Uint8Array.from(atob(base),c=>c.charCodeAt(0))]);
    const reader=source.stream().pipeThrough(new DecompressionStream('gzip')).getReader();
    let sdp='';
    for(;;){
        const {value,done}=await reader.read();
        if(done) break;
        sdp+=new TextDecoder().decode(value);
        if(sdp.length>24000){await reader.cancel();throw Error();}
    }
    if(!sdp.includes('m=application') || /m=(video|audio)/.test(sdp)) throw Error();
    return {type,sdp};
}
function draw(text){
    const Z=window.ZXing;
    const matrix=new Z.QRCodeWriter().encode(text,Z.BarcodeFormat.QR_CODE,0,0,new Map());
    const canvas=el('pairQR');
    const n=matrix.getWidth();
    canvas.width=canvas.height=n*6;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,n*6,n*6);
    ctx.fillStyle='black';
    for(let x=0;x<n;x++) for(let y=0;y<n;y++) if(matrix.get(x,y)) ctx.fillRect(x*6,y*6,6,6);
    canvas.hidden=false;
}
async function present(current,description){
    const pc=current.pc;
    await pc.setLocalDescription(description);
    for(let i=0;i<80 && pc.iceGatheringState!=='complete';i++) await wait(75);
    if(current!==link) return;
    const text=await pack(pc.localDescription);
    if(current!==link) return;
    el('pairOut').value=text;
    el('pairText').hidden=false;
    draw(text);
    notice.textContent='';
}
async function accept(current){
    stopCamera();
    if(!current || current.working) return;
    current.working=true;
    try{
        const message=await unpack(el('pairIn').value,current.host?'answer':'offer');
        await current.pc.setRemoteDescription(message);
        el('pairInput').hidden=true;
        if(current.host){
            el('pairSteps').textContent='Esperando a la caja móvil…';
            el('pairQR').hidden=true;
        }else{
            el('pairSteps').textContent='En la PC lee este segundo QR o pega el texto de respuesta para autorizar el turno.';
            notice.textContent='Generando respuesta…';
            await present(current,await current.pc.createAnswer());
        }
    }catch{
        notice.textContent='No se pudo vincular. Verifica el QR o cancela y vuelve a empezar.';
    }finally{current.working=false;}
}
el('pairApply').onclick=()=>accept(link);
el('pairCancel').onclick=()=>disconnect();
dialog.oncancel=()=>disconnect();
el('pairCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText(el('pairOut').value);notice.textContent='Texto copiado.';}
    catch{el('pairOut').select();notice.textContent='Copia el texto seleccionado.';}
};
el('pairCamera').onclick=async()=>{
    if(video.srcObject){stopCamera();return;}
    const current=link;
    try{
        const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:current.host?'user':'environment'}},audio:false});
        if(current!==link) return stream.getTracks().forEach(track=>track.stop());
        video.srcObject=stream;
        video.hidden=false;
        video.scrollIntoView({block:'nearest'});
        await video.play();
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
        const Z=window.ZXing,reader=new Z.QRCodeReader();
        const hints=new Map([[Z.DecodeHintType.TRY_HARDER,true]]);
        let detector;
        try{if(window.BarcodeDetector && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) detector=new BarcodeDetector({formats:['qr_code']});}catch{}
        while(link===current && video.srcObject===stream){
            canvas.width=video.videoWidth;canvas.height=video.videoHeight;
            ctx.drawImage(video,0,0);
            try{
                const native=detector && (await detector.detect(canvas))[0]?.rawValue;
                const text=native || reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas))),hints).getText();
                if(current!==link || video.srcObject!==stream) return;
                el('pairIn').value=text;
                return accept(current);
            }catch{await wait(240);}
        }
    }catch{stopCamera();notice.textContent='Cámara no disponible. Pega el texto del otro equipo.';}
};
export async function pair(options){
    if(!window.RTCPeerConnection || !window.CompressionStream || !window.DecompressionStream)
        throw Error('Actualiza el navegador para usar la caja en red.');
    disconnect();
    const pc=new RTCPeerConnection({iceServers:[]});
    const current=link={...options,pc};
    current.timeout=setTimeout(()=>{if(link===current) disconnect(true);},180000);
    pc.onconnectionstatechange=()=>{
        if(link===current && ['failed','disconnected','closed'].includes(pc.connectionState)) disconnect(true);
    };
    const host=options.host;
    el('pairTitle').textContent=host?'Conectar al cajero de este turno':'Vincular con la PC';
    el('pairSteps').textContent=host?
        'En el celular abre Conectar a la PC y lee esta invitación. Después lee aquí el QR de respuesta del cajero. Ambos equipos deben estar en la misma red.':
        'En la PC abre Caja → Vincular caja móvil. Lee la invitación de la pantalla o pega su texto.';
    el('pairCamera').textContent=host?'Leer respuesta con cámara':'Leer invitación con cámara';
    el('pairQR').hidden=el('pairText').hidden=true;
    el('pairInput').hidden=false;
    el('pairText').open=false;
    notice.textContent=host?'Preparando invitación…':'';
    dialog.showModal();
    if(host){
        connectChannel(current,pc.createDataChannel('caja'));
        await present(current,await pc.createOffer());
    }else pc.ondatachannel=e=>connectChannel(current,e.channel);
}
window.addEventListener('pagehide',()=>disconnect(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden) stopCamera();});
