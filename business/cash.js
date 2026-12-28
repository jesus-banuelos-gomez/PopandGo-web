export function setupCash(){
const money = cents => (cents/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'});
const counted = document.querySelector('[data-expected]');
counted?.addEventListener('input',()=>{
    document.querySelector('#difference').textContent = 'Diferencia '+money(Math.round(counted.value*100)-counted.dataset.expected);
});
const pos = document.querySelector('#pos');
if(pos){
    const items = [...pos.querySelectorAll('[data-name]')];
    const {received,method} = pos.elements;
    const pay = document.querySelector('#pay');
    const cart = document.querySelector('#cart');
    const refresh = () => {
        let total = 0, units = 0;
        cart.replaceChildren();
        for(const input of items) {
            const qty = Number(input.value);
            if(!qty) continue;
            const subtotal = qty*input.nextElementSibling.value;
            units += qty;
            total += subtotal;
            const line = document.createElement('p');
            line.textContent = qty+' × '+input.dataset.name+' · '+money(subtotal);
            cart.append(line);
        }
        const cash = method.value==='Efectivo';
        document.querySelector('#cashLabel').hidden = !cash;
        received.disabled = !cash;
        const delta = Math.round(received.value*100)-total;
        document.querySelector('#summary').textContent = units+' piezas · '+money(total);
        document.querySelector('#change').textContent = cash ? (delta<0?'Falta '+money(-delta):'Cambio '+money(delta)) :
            'Confirma el pago externo antes de registrarlo.';
        pay.disabled = !total || (cash && delta<0);
        pay.textContent = 'Registrar cobro · '+money(total);
    };
    pos.addEventListener('input',refresh);
    pos.addEventListener('click',e=>{
        const button = e.target.closest('[data-step]');
        if(!button) return;
        const input = button.parentElement.querySelector('[data-name]');
        if(button.dataset.step==='1') input.stepUp();
        else input.stepDown();
        refresh();
    });
    pos.addEventListener('submit',()=>{ pay.disabled=true; });
    pos.addEventListener('formdata',e=>{
        for(const input of items) if(!Number(input.value)){
            e.formData.delete(input.name);
            e.formData.delete(input.nextElementSibling.name);
        }
    });
    document.querySelector('#search').addEventListener('keydown',e=>{
        if(e.key==='Enter') e.preventDefault();
    });
    refresh();
}

}
