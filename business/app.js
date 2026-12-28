export function setupPage(){
const normalizeSearch = text => text.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
document.querySelector('#search')?.addEventListener('input', event => {
    const term = normalizeSearch(event.target.value);
    let found = false;
    for (const item of document.querySelectorAll('[data-search]')) {
        item.hidden = !normalizeSearch(item.dataset.search).includes(term);
        if (!item.hidden) found = true;
    }
    const empty = document.querySelector('#emptySearch');
    if (empty) empty.hidden = found;
});
for (const select of document.querySelectorAll('select[name=kind]')) {
    const toggle = () => select.form.elements.location.closest('label').hidden = select.value !== 'Merma';
    select.addEventListener('change',toggle);
    toggle();
}

}
