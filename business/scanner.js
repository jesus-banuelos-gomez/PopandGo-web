export function setupScanner(signal) {
    const mode = document.querySelector('.scan-tools').dataset.mode;
    const start = document.querySelector('#scanStart');
    const photo = document.querySelector('#scanPhoto');
    const file = document.querySelector('#scanFile');
    const status = document.querySelector('#scanStatus');
    const dialog = document.querySelector('#scanDialog');
    const video = dialog.querySelector('video');
    const search = document.querySelector('#search');
    const Z = window.ZXing;
    if (!Z) {
        photo.hidden = true;
        status.textContent = 'Lector no disponible. Escribe el código manualmente.';
        return;
    }
    const hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS,[
        Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A
    ]]]);
    const reader = new Z.MultiFormatOneDReader(hints);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    function decode(source, width, height, rotate=false) {
        const scale = Math.min(1,1600/Math.max(width,height));
        canvas.width = Math.round((rotate?height:width)*scale);
        canvas.height = Math.round((rotate?width:height)*scale);
        if(rotate) {
            ctx.translate(canvas.width,0);
            ctx.rotate(Math.PI/2);
        }
        ctx.drawImage(source,0,0,width*scale,height*scale);
        const image = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
        try {
            return reader.decode(image,hints).getText();
        } catch {
            return null;
        } finally {
            reader.reset();
        }
    }

    function useCode(code) {
        if (mode==='register') {
            const input = document.querySelector('input[name=barcode]');
            input.value = code;
            status.textContent = 'Código leído · '+code+'. Guarda la ficha para conservarlo.';
            return;
        }
        const rows = [...document.querySelectorAll('[data-barcode]')];
        // UPC-A may also be printed as EAN-13 with a leading zero.
        const upc = value => value.replace(/^0(?=\d{12}$)/,'');
        const matches = rows.filter(row=>upc(row.dataset.barcode)===upc(code));
        if(matches.length!==1) {
            status.textContent = matches.length ? 'Código ambiguo. Revisa el producto manualmente.' :
                code+(mode==='sale'?' · Sin producto disponible en exhibición.':' · Código no registrado en esta sucursal.');
            return;
        }
        const row = matches[0];
        search.value = row.dataset.barcode;
        search.dispatchEvent(new Event('input',{bubbles:true}));
        if(mode!=='sale') {
            status.textContent = 'Producto encontrado · '+code;
            return;
        }
        const qty = row.querySelector('[data-name]');
        if(Number(qty.value)>=Number(qty.max)) {
            status.textContent = 'Ya agregaste todas las piezas disponibles de '+qty.dataset.name+'.';
            return;
        }
        qty.stepUp();
        qty.dispatchEvent(new Event('input',{bubbles:true}));
        status.textContent = '+1 '+qty.dataset.name+' · En el ticket: '+qty.value;
    }

    let generation = 0, timer, timeout;
    function stop() {
        generation++;
        clearTimeout(timer);
        clearTimeout(timeout);
        video.srcObject?.getTracks().forEach(track=>track.stop());
        video.srcObject = null;
        if(dialog.open) dialog.close();
    }
    document.querySelector('#scanClose').onclick = stop;
    dialog.addEventListener('cancel',stop);
    window.addEventListener('pagehide',stop,{signal});
    signal.addEventListener("abort",stop,{once:true});
    document.addEventListener('visibilitychange',()=>{
        if(document.hidden && dialog.open) stop();
    },{signal});
    const live = window.isSecureContext && navigator.mediaDevices?.getUserMedia && dialog.showModal;
    start.hidden = !live;
    if(!live) {
        photo.textContent = mode==='sale'?'Tomar foto y agregar':'Tomar foto del código';
        status.textContent = 'Para lectura en vivo abre la tienda con HTTPS. También puedes usar una foto centrada.';
    }
    start.onclick = async () => {
        const current = ++generation;
        status.textContent = '';
        dialog.showModal();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false
            });
            if(current!==generation) return stream.getTracks().forEach(track=>track.stop());
            video.srcObject = stream;
            await video.play();
            if(current!==generation) return;
            timeout = setTimeout(()=>{
                stop();
                status.textContent = 'No se detectó el código. Acerca la cámara o toma una foto.';
            },25000);
            function tick() {
                if(current!==generation) return;
                const code = video.readyState>=2 && decode(video,video.videoWidth,video.videoHeight);
                if(code) {
                    stop();
                    useCode(code);
                } else timer=setTimeout(tick,180);
            }
            tick();
        } catch {
            if(current!==generation) return;
            stop();
            status.textContent = 'No se pudo abrir la cámara. Revisa el permiso o usa una foto.';
        }
    };
    photo.onclick = ()=>file.click();
    file.onchange = async () => {
        const picture = file.files[0];
        if(!picture) return;
        file.value = '';
        const current = ++generation;
        const url = URL.createObjectURL(picture);
        status.textContent = 'Leyendo código…';
        try {
            const img = new Image();
            img.src=url;
            await img.decode();
            if(current!==generation) return;
            const code = decode(img,img.naturalWidth,img.naturalHeight) ||
                decode(img,img.naturalWidth,img.naturalHeight,true);
            if(code) useCode(code);
            else status.textContent='No se reconoció el código. Centra las barras con buena luz o escribe el número.';
        } catch {
            status.textContent='No se pudo leer la foto. Escribe el código manualmente.';
        } finally {
            URL.revokeObjectURL(url);
        }
    };
}
