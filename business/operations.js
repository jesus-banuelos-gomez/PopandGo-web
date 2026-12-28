export function check(ok,message='Revisa los valores del formulario.'){
    if(!ok) throw Error(message);
}
const text=value=>{
    check(typeof value==='string' && value.trim());
    return value.trim();
};
const integer=value=>{
    check(/^\d{1,7}$/.test(value));
    return Number(value);
};
export function cents(value){
    check(/^\d{1,9}(\.\d{1,2})?$/.test(value),'Revisa el importe. Usa hasta dos decimales.');
    return Math.round(Number(value)*100);
}
export function branch(name,address){
    return {id:crypto.randomUUID(),name:text(name),address:text(address),
        products:[],suppliers:[],history:[],shifts:[],nextTicket:1};
}
export function catalog(store){
    return store.products.map(p=>{
        const supplier=store.suppliers.find(s=>s.id===p.supplier_id)?.name;
        const packs=Math.ceil(Math.max(0,p.target-p.quantity)/p.pack);
        const pieces=packs*p.pack;
        return {...p,supplier,is_available:true,buy:{packs,pieces,cents:pieces*Math.round(p.cost*100)}};
    }).sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
function move(store,p,kind,delta,employee,unit_price=null){
    check(p.warehouse>=0 && p.quantity>=p.warehouse && p.quantity<=9999999,
        'No hay suficientes piezas en esa ubicación o se superó el límite de inventario.');
    store.history.unshift({product:p.id,name:p.name,kind,delta,employee,unit_price,
        balance:p.quantity,warehouse:p.warehouse,created_at:Date.now()});
}
export function register(store,b,employee){
    if(b.kind==='Proveedor'){
        const name=text(b.name);
        check(!store.suppliers.some(s=>s.name.toLowerCase()===name.toLowerCase()),'Ya existe ese proveedor.');
        store.suppliers.push({id:crypto.randomUUID(),name,phone:b.phone,visits:b.visits});
        return 'proveedores';
    }
    const p=store.products.find(x=>x.id===b.product);
    if(b.kind==='Conteo'){
        check(!b.product || p,'Producto no disponible.');
        const barcode=b.barcode.trim();
        const canonical=code=>code.replace(/^0(?=\d{12}$)/,'').toLowerCase();
        check(!barcode || !store.products.some(x=>x!==p && canonical(x.barcode)===canonical(barcode)),
            'Código ya registrado. Busca la ficha original en Inventario.');
        const price=cents(b.price)/100, cost=cents(b.cost)/100;
        const pack=integer(b.pack), minimum=integer(b.minimum), target=integer(b.target);
        check(price>0 && pack>0 && minimum<=target,'Verifica el precio, el paquete y el objetivo.');
        check(!b.supplier || store.suppliers.some(s=>s.id===b.supplier));
        const warehouse=integer(b.warehouse), quantity=warehouse+integer(b.display);
        const product={id:p?.id||crypto.randomUUID(),name:text(b.name),price,cost,pack,barcode,
            warehouse,quantity,target,low_stock_threshold:minimum,supplier_id:b.supplier||null};
        move(store,product,b.kind,quantity-(p?.quantity||0),employee);
        if(p) Object.assign(p,product);
        else store.products.push(product);
    }else{
        const qty=integer(b.qty);
        check(p && qty>0);
        const before=p.quantity;
        switch(b.kind){
            case 'Recepción': p.quantity+=qty; p.warehouse+=qty; break;
            case 'Exhibir': p.warehouse-=qty; break;
            case 'Guardar': p.warehouse+=qty; break;
            case 'Merma': p.quantity-=qty; if(b.location==='bodega') p.warehouse-=qty; break;
            default: throw Error('Movimiento no reconocido.');
        }
        move(store,p,b.kind,p.quantity-before,employee,b.kind==='Recepción'?p.cost:null);
    }
    return 'inventario';
}
export function openShift(store,b){
    check(!store.shifts.length || store.shifts[0].closed_at,'La caja ya está abierta.');
    const opening=cents(b.opening);
    const shift={id:crypto.randomUUID(),number:store.shifts.length+1,employee:text(b.employee),
        opened_at:Date.now(),opening,expected:opening,cash:0,card:0,transfer:0,total:0,tickets:0,sales:[]};
    store.shifts.unshift(shift);
    return shift;
}
export function active(store,id){
    const shift=store.shifts[0];
    check(shift && !shift.closed_at && shift.id===id,'El turno está cerrado o cambió.');
    return shift;
}
export function closeShift(store,b){
    const shift=active(store,b.shift);
    check(String(shift.tickets)===b.tickets,'Revisa las ventas del turno antes de cerrar.');
    shift.counted=cents(b.counted);
    shift.closed_at=Date.now();
}
export function sell(store,b){
    const shift=active(store,b.shift);
    const field=new Map([['Efectivo','cash'],['Tarjeta','card'],['Transferencia','transfer']]).get(b.method);
    check(field);
    check(!shift.sales.some(t=>t.request===b.requestId),'Este ticket ya fue registrado.');
    const lines=[];
    let total=0;
    for(const p of store.products){
        const value=b['qty_'+p.id];
        if(!value || value==='0') continue;
        const qty=integer(value);
        check(qty>0 && qty<=p.quantity-p.warehouse,'Existencias insuficientes en exhibición.');
        const price=Math.round(p.price*100);
        check(b['price_'+p.id]===String(price),'Revisa el precio del producto.');
        total+=price*qty;
        lines.push({product:p.id,name:p.name,qty,cents:price});
    }
    check(total>0 && total<1e11,'Verifica el total del ticket.');
    const received=field==='cash'?cents(b.received):total;
    check(received>=total,'Falta efectivo para completar la venta.');
    for(const line of lines){
        const p=store.products.find(x=>x.id===line.product);
        p.quantity-=line.qty;
        move(store,p,'Venta',-line.qty,shift.employee,p.price);
    }
    const ticket={id:store.nextTicket++,request:b.requestId,created_at:Date.now(),
        method:b.method,total,received,change:received-total,lines};
    shift.sales.unshift(ticket);
    shift.tickets++;
    shift[field]+=total;
    shift.total+=total;
    shift.expected=shift.opening+shift.cash;
    return ticket;
}
