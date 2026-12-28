// All store records stay on this origin. The cache holds only public application files.
const week = 7*86400000;
const utf = new TextEncoder();
const bytes = size => crypto.getRandomValues(new Uint8Array(size));
function base64(input) {
    const data = new Uint8Array(input);
    let binary='';
    for(let i=0;i<data.length;i+=8192) binary+=String.fromCharCode(...data.subarray(i,i+8192));
    return btoa(binary);
}
const decode = text => Uint8Array.from(atob(text), c=>c.charCodeAt(0));
const dataKey = raw => crypto.subtle.importKey('raw',decode(raw),'AES-GCM',false,['encrypt','decrypt']);
async function derive(password,salt){
    const key=await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:decode(salt),iterations:600000,hash:'SHA-256'},
        key,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function seal(key,value){
    const iv=bytes(12);
    const payload=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,utf.encode(JSON.stringify(value)));
    return {iv:base64(iv),payload:base64(payload)};
}
async function unseal(key,record){
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)},key,decode(record.payload));
    return JSON.parse(new TextDecoder().decode(plain));
}
async function wrap(secret,raw){
    const salt=base64(bytes(16));
    return {salt,...await seal(await derive(secret,salt),raw)};
}
export async function createVault(password){
    const raw=base64(bytes(32));
    return {raw,key:await dataKey(raw),owner:await wrap(password,raw),access:[]};
}
export async function shiftAccess(session,id,code){
    return {id,wrapped:await wrap(code,session.raw)};
}
export async function unlock(box,secret,employee=false){
    if(box?.format!=='pop-business-1') throw Error('El respaldo no es compatible con Business.');
    const candidates=employee?box.access:[{wrapped:box.owner}];
    for(const {id,wrapped} of candidates){
        try{
            const raw=await unseal(await derive(secret,wrapped.salt),wrapped);
            const key=await dataKey(raw);
            const data=await unseal(key,box);
            if(!data.owner?.email || !data.stores?.length || data.saved!==box.saved) throw Error();
            if(employee && !data.stores.some(s=>s.shifts[0]?.id===id && !s.shifts[0].closed_at)) continue;
            return {raw,key,owner:box.owner,access:box.access||[],data,employee:id,revision:box.revision};
        }catch{ /* Invalid password or authenticated data. */ }
    }
    throw Error(employee?'Código incorrecto o turno cerrado.':'Datos de acceso incorrectos o copia dañada.');
}
let db;
export async function openDB(){
    db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('pop-and-go-business',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('vault');
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>reject(req.error);
    });
}
export function read(name){
    return new Promise((resolve,reject)=>{
        const req=db.transaction('vault').objectStore('vault').get(name);
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>reject(req.error);
    });
}
export function write(values,expected){
    return new Promise((resolve,reject)=>{
        const tx=db.transaction('vault','readwrite');
        const table=tx.objectStore('vault');
        let conflict=false;
        tx.oncomplete=resolve;
        tx.onabort=()=>reject(Error(conflict?'Otro turno o pestaña modificó los datos. Recarga antes de continuar.':
            'No se guardó la operación. Revisa el espacio disponible y descarga una copia.'));
        const req=table.get('current');
        req.onsuccess=()=>{
            if(expected!==undefined && (req.result?.revision||null)!==expected){
                conflict=true;
                tx.abort();
                return;
            }
            for(const [k,v] of Object.entries(values)) v===null?table.delete(k):table.put(v,k);
        };
    });
}
export const backup = box=>({...box,access:[]});
export async function encodeVault(session){
    session.data.saved=Date.now();
    const box={format:'pop-business-1',revision:crypto.randomUUID(),saved:session.data.saved,
        owner:session.owner,access:session.access,...await seal(session.key,session.data)};
    return box;
}
export async function save(session,expected,restoring=false){
    const box=await encodeVault(session);
    const previous=await read('current');
    const changes={current:box,latest:backup(box)};
    if(restoring){
        if(previous) changes.before=backup(previous);
        changes.weekly={...backup(box),created:Date.now()};
        changes.exported=null;
        changes.directory=null;
        changes.mirrored=null;
        changes.folderDate=null;
    }
    await write(changes,expected);
    session.revision=box.revision;
}
export async function weekly(force=false){
    const current=await read('current');
    if(!current) return;
    const now=Date.now();
    const previous=await read('weekly');
    if(force || !previous || now-previous.created>=week){
        const changes={weekly:{...backup(current),created:now}};
        if(previous && previous.revision!==current.revision) changes.older=previous;
        await write(changes,current.revision);
    }
}
async function saveFile(handle,name,content){
    const target=await handle.getFileHandle(name,{create:true});
    const output=await target.createWritable();
    try{
        await output.write(content);
        await output.close();
    }catch(error){
        await output.abort().catch(()=>{});
        throw error;
    }
}
async function mirror(handle,force){
    const current=await read('current');
    if(!current || !handle) return false;
    if(await handle.queryPermission({mode:'readwrite'})!=='granted') throw Error('Renueva el permiso de la carpeta.');
    const due=force || Date.now()-(await read('folderDate')||0)>=week;
    const changed=force || await read('mirrored')!==current.revision;
    if(!due && !changed) return false;
    const contents=JSON.stringify(backup(current));
    if(changed) await saveFile(handle,'Tienda-actual.popgo',contents);
    const values={mirrored:current.revision};
    if(due){
        const folder=await handle.getDirectoryHandle('Respaldos',{create:true});
        const filename='PopBusiness-'+new Date().toISOString().slice(0,10)+'-'+current.revision.slice(0,8)+'.popgo';
        await saveFile(folder,filename,contents);
        values.folderDate=values.exported=Date.now();
    }
    if(force) values.directory=handle;
    await write(values,current.revision);
    return true;
}
let pending=Promise.resolve();
export function saveFolder(handle,force=false){
    const job=()=>navigator.locks ? navigator.locks.request('business-disk',()=>mirror(handle,force)) : mirror(handle,force);
    pending=pending.catch(()=>{}).then(job);
    return pending;
}
export async function maintenance(){
    await weekly();
    await saveFolder(await read('directory'));
}
