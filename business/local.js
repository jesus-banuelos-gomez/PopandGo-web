import * as vault from './storage.js';
import {check,branch,catalog,register,openShift,closeShift,active,sell} from './operations.js';
import {setupPage} from './app.js';
import {setupCash} from './cash.js';
import {setupScanner} from './scanner.js';
import examples from './examples.js';
import {pair,disconnect,linked,send,mobilePay} from './network.js';

const screen=document.querySelector('#screen');
const status=document.querySelector('#offline');
const utilities=document.querySelector('#utilities');
const date=n=>new Date(n).toLocaleString('es-MX');
const mx=n=>Number(n).toLocaleString('es-MX',{style:'currency',currency:'MXN'});
const normalizeName=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const uuid=()=>crypto.randomUUID();
const week=7*86400000;
let session,selected,access,busy=false,controller;
let hosted,remote;
const changes=window.BroadcastChannel && new BroadcastChannel('business-local');
const labels={latest:'Último registro',weekly:'Copia semanal',older:'Semana anterior',before:'Antes de la restauración'};
function template(name,data){
    return window.businessViews[name](data,undefined,(child,extra)=>template(child,{...data,...extra}));
}
function alertUser(err){
    const area=document.querySelector('#alerts')||status;
    area.className='alert';
    area.textContent=err.message||'No se pudo completar la operación.';
    area.scrollIntoView({block:'center'});
}
function lock(){
    disconnect();
    hosted=remote=null;
    session=null;
    access=null;
    selected=null;
    controller?.abort();
    screen.replaceChildren();
}
function locationOf(tab){return './?tab='+tab;}
async function render(path=location.href,success=''){
    const query=new URL(path,location.href).searchParams;
    const tab=query.get('tab')||'inicio';
    const data=session?.data;
    const employee=session?.employee;
    const store=data?.stores.find(s=>s.id===selected)||data?.stores[0];
    const exported=await vault.read('exported');
    const copies=[];
    for(const [key,label] of Object.entries(labels)){
        const item=await vault.read(key);
        if(item) copies.push({key,label,saved:item.saved});
    }
    const common={user:data?.owner,employee,store,success,mx,date,uuid,tab,exported,copies,
        registered:!!(await vault.read('current')),due:!exported || Date.now()-exported>=week};
    let html;
    if(remote) html=template('pos',{...common,user:true,employee:true,...remote});
    else if(!data) html=template('access',common);
    else if(employee){
        const shift=active(store,employee);
        const products=store.products.filter(p=>p.quantity>p.warehouse).map(p=>({...p,available:p.quantity-p.warehouse}));
        html=template('pos',{...common,products,shift:{...shift,name:store.name}});
    }else if(tab==='respaldo'){
        const folder=await vault.read('directory');
        html=template('backups',{...common,saved:data.saved,folder:folder?.name,canPick:!!window.showDirectoryPicker,
            persistent:await navigator.storage?.persisted?.(),weeklyDate:copies.find(x=>x.key==='weekly')?.saved});
    }else if(tab==='caja'){
        const shifts=store.shifts.slice(0,20).map(s=>({...s,closed_at:s.closed_at?new Date(s.closed_at):null}));
        const lines=(shifts[0]?.sales||[]).flatMap(t=>t.lines.map(l=>({...l,id:t.id,method:t.method,created_at:new Date(t.created_at)})));
        html=template('cash',{...common,shifts,lines,code:access?.id===shifts[0]?.id?access?.code:''});
    }else{
        const history=store.history.slice(0,50).map(m=>({...m,created_at:new Date(m.created_at)}));
        html=template('index',{...common,stores:data.stores,products:catalog(store),history,suppliers:store.suppliers,
            normalizeName,examples,edit:query.get('edit')||'',suggestion:examples.find(x=>x===query.get('sugerencia'))});
    }
    controller?.abort();
    controller=new AbortController();
    screen.innerHTML=html;
    screen.querySelector('.mast-tools').prepend(utilities);
    setupPage();
    setupCash();
    if(screen.querySelector('.scan-tools')) setupScanner(controller.signal);
    const source=screen.querySelector('[name=source]');
    if(source){
        const input=screen.querySelector('[name=file]');
        source.onchange=()=>{
            input.required=source.value==='file';
            input.parentElement.hidden=!input.required;
        };
        source.onchange();
    }
    window.scrollTo(0,0);
}
function reportChanges(){
    changes?.postMessage(session.revision);
    if(hosted && !session.access.some(x=>x.id===hosted.shift)){
        disconnect();
        hosted=null;
    }
    vault.maintenance().catch(()=>alertUser(Error('La operación está guardada. Revisa el permiso de la carpeta y descarga un respaldo.')));
}
async function restore(b){
    const old=await vault.read('current');
    let box;
    if(b.source==='file'){
        check(b.file?.size,'Selecciona tu archivo .popgo.');
        try { box=JSON.parse(await b.file.text()); } catch { throw Error('El archivo no es un respaldo válido.'); }
    }else{
        check(Object.hasOwn(labels,b.source));
        box=await vault.read(b.source);
    }
    const recovered=await vault.unlock(box,b.password);
    if(old){
        // An external file cannot replace a different registered business.
        const original=await vault.unlock(old,b.password).catch(async()=>{
            const latest=await vault.read('latest');
            check(latest,'No se puede verificar el negocio actual.');
            return vault.unlock(latest,b.password);
        });
        check(original.data.id===recovered.data.id,'Este respaldo pertenece a otro negocio. Usa otra instalación.');
    }
    const data=recovered.data;
    if(!confirm('¿Restaurar '+data.stores.map(s=>s.name).join(', ')+' del '+date(box.saved)+'? Se reemplazan los registros actuales.')) return;
    recovered.access=[];
    await vault.save(recovered,old?.revision||null,true);
    access=null;
    selected=data.stores[0].id;
    disconnect();
    hosted=null;
    session=recovered;
    reportChanges();
    return navigate('./', 'Respaldo recuperado. Si había un turno abierto, genera su nuevo código en Caja.');
}
async function navigate(path,message='',push=false){
    if(push) history.pushState(null,'',path);
    else history.replaceState(null,'',path);
    await render(path,message);
}
async function issueCode(next,shift){
    const code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
    next.access=next.access.filter(x=>x.id!==shift.id);
    next.access.push(await vault.shiftAccess(next,shift.id,code));
    return {id:shift.id,code};
}
async function submit(path,b){
    if(path==='/salir'){
        lock();
        return navigate('./');
    }
    if(remote){
        check(path==='/cobrar' && b.shift===remote.shift.id);
        mobilePay(b);
        return;
    }
    if(path==='/recuperar' && !session?.employee) return restore(b);
    if(!session){
        const current=await vault.read('current');
        if(path==='/registro'){
            check(!current && !await vault.read('latest'),'Ya existe una tienda en este dispositivo.');
            check(b.password.length>=10 && b.password===b.repeat,'Las contraseñas deben coincidir y tener al menos 10 caracteres.');
            check(b.name.trim());
            const owner={name:b.name.trim(),email:b.email.trim().toLowerCase()};
            const store=branch(b.store,b.address);
            const next=await vault.createVault(b.password);
            next.data={id:uuid(),owner,stores:[store]};
            await vault.save(next,null);
            session=next;
            selected=store.id;
            await vault.weekly();
            navigator.storage?.persist?.().catch(()=>{});
            reportChanges();
            return navigate('./','Negocio creado. Guarda tu primera copia en Mi tienda y respaldos.');
        }
        check(current,'No hay una tienda configurada en este dispositivo.');
        const employee=path==='/empleado';
        const next=await vault.unlock(current,employee?b.code.trim().toUpperCase():b.password,employee);
        if(!employee) check(next.data.owner.email===b.email.trim().toLowerCase(),'Verifica tu correo.');
        selected=employee?next.data.stores.find(s=>s.shifts[0]?.id===next.employee).id:next.data.stores[0].id;
        session=next;
        return navigate('./');
    }
    // Work on a copy. A failed transaction must not change the screen or stock.
    const next={...session,data:structuredClone(session.data)};
    const store=next.data.stores.find(s=>s.id===selected);
    let message='Registro guardado.', tab='inicio', nextCode=access, nextStore=selected;
    if(session.employee){
        check(path==='/cobrar' && b.shift===session.employee);
        const ticket=sell(store,b);
        message='Ticket #'+ticket.id+' · Cobrado '+mx(ticket.total/100)+' · Cambio '+mx(ticket.change/100);
    }else if(path==='/tienda'){
        if(!b.name){
            check(next.data.stores.some(s=>s.id===b.store));
            selected=b.store;
            return navigate('./');
        }
        const added=branch(b.name,b.address);
        next.data.stores.push(added);
        nextStore=added.id;
    }else if(path==='/perfil'){
        check(b.name.trim() && b.store.trim() && b.address.trim());
        next.data.owner={name:b.name.trim(),email:b.email.trim().toLowerCase()};
        store.name=b.store.trim();
        store.address=b.address.trim();
        tab='respaldo';
    }else if(path==='/registrar'){
        check(b.store===store.id);
        if(b.kind==='Conteo' && b.product){
            const previous=store.products.find(p=>p.id===b.product);
            check(previous && String(previous.quantity)===b.balance && String(previous.warehouse)===b.oldWarehouse,
                'Las existencias cambiaron mientras editabas. Vuelve a Inventario y repite el conteo.');
        }
        tab=register(store,b,next.data.owner.name);
    }else if(path==='/caja' || path==='/renovar'){
        tab='caja';
        if(path==='/renovar'){
            disconnect();
            hosted=null;
            nextCode=await issueCode(next,active(store,store.shifts[0]?.id));
            message='Código renovado. El anterior ha caducado.';
        }else{
            check(b.store===store.id);
            if(b.action==='abrir'){
                nextCode=await issueCode(next,openShift(store,b));
                message='Caja abierta. Guarda el código y sal de tu perfil para cobrar.';
            }else{
                check(b.action==='cerrar');
                closeShift(store,b);
                next.access=next.access.filter(x=>x.id!==b.shift);
                nextCode=null;
                message='Caja cerrada. Acceso del cajero desactivado.';
            }
        }
    }else throw Error('Acción no disponible.');
    await vault.save(next,session.revision);
    session=next;
    selected=nextStore;
    access=nextCode;
    reportChanges();
    if(hosted && linked() && path==='/registrar' && selected===hosted.store) sendStock();
    await navigate(locationOf(tab),message);
}

// The cashier only receives a sellable catalog. Costs, other branches and keys stay on the PC.
function sendStock(receipt=''){
    const store=session.data.stores.find(s=>s.id===hosted.store);
    const {id,number,employee}=active(store,hosted.shift);
    const products=store.products.filter(p=>p.quantity>p.warehouse).map(p=>({
        id:p.id,name:p.name,barcode:p.barcode,price:p.price,available:p.quantity-p.warehouse
    }));
    send({type:'begin',shift:{id,number,employee,name:store.name}});
    for(let i=0;i<products.length;i+=35) send({type:'items',items:products.slice(i,i+35)});
    send({type:receipt?'receipt':'ready',receipt});
}
async function recordMobile(message){
    if(message.type!=='sale' || !hosted || !session || session.employee) return;
    if(busy) return send({type:'error',message:'PC ocupada. Vuelve a intentar el cobro.'});
    busy=true;
    let saved=false;
    try{
        const b=message.order;
        check(b.shift===hosted.shift && typeof b.requestId==='string' && b.requestId.length===36);
        const next={...session,data:structuredClone(session.data)};
        const store=next.data.stores.find(s=>s.id===hosted.store);
        const shift=active(store,hosted.shift);
        const existing=shift.sales.find(t=>t.request===b.requestId);
        if(existing) return sendStock('Ticket #'+existing.id+' ya registrado. No repitas el cobro.');
        const quantityKeys=Object.keys(b).filter(k=>k.startsWith('qty_'));
        check(quantityKeys.every(k=>store.products.some(p=>'qty_'+p.id===k)),'Revisa los artículos en la PC.');
        const ticket=sell(store,b);
        await vault.save(next,session.revision);
        saved=true;
        session=next;
        reportChanges();
        const receipt='Ticket #'+ticket.id+' · Cobrado '+mx(ticket.total/100)+' · Cambio '+mx(ticket.change/100);
        if(linked()) sendStock(receipt);
        if(new URL(location.href).searchParams.get('tab')==='caja') await render(location.href,receipt);
        else alertUser(Error('Venta móvil confirmada. Actualiza la vista antes de editar existencias.'));
    }catch(error){
        if(linked()) send({type:'error',message:saved?'Verifica el ticket en la PC antes de volver a cobrar.':error.message});
    }finally{busy=false;}
}
function beginLink(host){
    let incoming;
    if(host){
        check(session && !session.employee);
        const store=session.data.stores.find(s=>s.id===selected);
        const shift=active(store,store.shifts[0]?.id);
        hosted={store:selected,shift:shift.id};
    }else check(!session);
    return pair({host,onReady:()=>{if(host) sendStock();},
        onEnd:pending=>{
            hosted=remote=null;
            const message=pending?'Conexión perdida durante el cobro. Verifica el último ticket en la PC antes de repetirlo.':'Vínculo finalizado. Para volver a conectar abre Caja en la PC.';
            if(!host) navigate('./',message).catch(alertUser);
            else alertUser(Error(message));
        },
        onMessage:host?recordMobile:async msg=>{
            if(msg.type==='error'){
                alertUser(Error(msg.message));
                document.querySelector('#pos')?.dispatchEvent(new Event('input',{bubbles:true}));
            }else if(msg.type==='begin') incoming={shift:msg.shift,products:[]};
            else if(msg.type==='items') incoming.products.push(...msg.items);
            else if(['ready','receipt'].includes(msg.type)){
                if(msg.type==='ready' && remote && [...screen.querySelectorAll('[data-name]')].some(el=>Number(el.value)>0)){
                    alertUser(Error('El inventario cambió. Verifica el precio y las existencias o pulsa el logotipo para renovar la lista.'));
                    remote=incoming;
                    return;
                }
                remote=incoming;
                incoming=null;
                await render('/',msg.receipt||'Caja conectada. La PC confirma cada venta.');
            }
        }
    });
}

async function run(task){
    if(busy) return;
    busy=true;
    try{await task();}
    catch(error){
        if(error.name!=='AbortError') alertUser(error);
        document.querySelector('#pos')?.dispatchEvent(new Event('input',{bubbles:true}));
    }finally{busy=false;}
}
screen.addEventListener('submit',event=>{
    event.preventDefault();
    const form=event.target;
    const values=Object.fromEntries(new FormData(form));
    if(event.submitter?.name) values[event.submitter.name]=event.submitter.value;
    run(()=>submit(form.getAttribute('action'),values));
});
screen.addEventListener('click',event=>{
    if(event.target.id==='hostPC' || event.target.id==='joinPC'){
        run(()=>beginLink(event.target.id==='hostPC'));
        return;
    }
    const link=event.target.closest('a[href]');
    if(link && !link.getAttribute('href').startsWith('#')){
        event.preventDefault();
        run(()=>navigate(link.href,'',true));
        return;
    }
    if(!session || session.employee) return;
    const id=event.target.id;
    if(id==='download') run(async()=>{
        const box=await vault.read('current');
        const url=URL.createObjectURL(new Blob([JSON.stringify(vault.backup(box))],{type:'application/json'}));
        const a=document.createElement('a');
        a.href=url;
        a.download='PopBusiness-'+new Date().toISOString().slice(0,10)+'-'+box.revision.slice(0,8)+'.popgo';
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        await vault.write({exported:Date.now()},session.revision);
        await render(location.href,'Descarga solicitada. Confirma que el archivo esté guardado fuera de la app.');
    });
    if(id==='chooseFolder') run(async()=>{
        const root=await window.showDirectoryPicker({mode:'readwrite'});
        const folder=await root.getDirectoryHandle('Pop and Go Business - '+session.data.id.slice(0,8),{create:true});
        check(await vault.saveFolder(folder,true),'Autoriza la escritura en la carpeta.');
        await render(location.href,'Copia guardada en la carpeta seleccionada.');
    });
    if(id==='unlink') run(async()=>{
        await vault.write({directory:null,mirrored:null,folderDate:null},session.revision);
        await render(location.href,'Carpeta desvinculada.');
    });
});
window.addEventListener('popstate',()=>run(()=>render()));
if(changes) changes.onmessage=event=>{
    if(session && session.revision!==event.data && !busy){
        lock();
        run(()=>navigate('./','Los datos cambiaron en otra pestaña. Vuelve a entrar.'));
    }
};
async function start(){
    if(!window.isSecureContext || !crypto.subtle || !crypto.randomUUID){
        status.textContent='Abre Business por HTTPS o desde localhost. Esta conexión no permite almacenamiento cifrado.';
        return;
    }
    await vault.openDB();
    status.textContent='Datos locales · preparando uso sin conexión';
    if('serviceWorker' in navigator){
        navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready)
            .then(()=>{status.textContent='Datos locales · disponible sin conexión';})
            .catch(()=>{status.textContent='Datos locales · no se pudo preparar el acceso sin conexión';});
    }
    await render();
    const maintain=()=>vault.maintenance().catch(()=>{status.textContent='Revisa tu respaldo en Mi tienda y respaldos.';});
    maintain();
    setInterval(maintain,3600000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) maintain();});
}
start().catch(err=>{status.textContent='Business no pudo abrir el almacenamiento local. '+err.message;});
