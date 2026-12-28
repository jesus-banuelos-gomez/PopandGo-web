(() => {
    const panel=document.querySelector('#installPanel');
    const help=document.querySelector('#installHelp');
    const installed=matchMedia('(display-mode: standalone)');
    let promptEvent;
    const update=()=>{ panel.hidden=installed.matches || !!navigator.standalone || !window.isSecureContext; };
    update();
    installed.addEventListener('change',update);
    window.addEventListener('beforeinstallprompt',event=>{
        event.preventDefault();
        promptEvent=event;
        update();
    });
    window.addEventListener('appinstalled',()=>{ panel.hidden=true; });
    document.querySelector('#installApp').onclick=async()=>{
        if(!promptEvent){help.hidden=!help.hidden;return;}
        const event=promptEvent;
        promptEvent=null;
        try{
            await event.prompt();
            if((await event.userChoice).outcome==='accepted') panel.hidden=true;
        }catch{ help.hidden=false; }
    };
})();
