window.businessViews=Object.create(null);
window.businessViews["access"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append( include('head') )
    ; __append("\n<div class=\"access\">\n<div><small>ABARROTES · DATOS EN ESTE EQUIPO</small>\n<h1>Tu tienda, incluso sin internet.</h1>\n<p>Usa este dispositivo por separado o conecta la caja móvil a la PC de tu tienda.</p></div>\n<section>\n<button type=\"button\" id=\"joinPC\">Conectar a la PC de la tienda</button>\n<p>Para cobrar en la misma red no necesitas registrar otra tienda.</p>\n")
    ;  if(registered){ 
    ; __append("\n<h2>Entra a cobrar</h2>\n<form method=\"post\" action=\"/empleado\">\n<label>Código del turno<input required name=\"code\" maxlength=\"16\" autocomplete=\"off\" autocapitalize=\"characters\"></label>\n<button>Entrar a cobrar</button></form>\n<h2>Propietario</h2>\n<form method=\"post\" action=\"/acceso\">\n<label>Correo electrónico<input required type=\"email\" name=\"email\" autocomplete=\"username\"></label>\n<label>Contraseña<input required type=\"password\" name=\"password\" autocomplete=\"current-password\"></label>\n<button>Iniciar sesión</button>\n</form>\n")
    ;  } else { 
    ; __append("\n<h2>Configura este equipo</h2>\n<p class=\"alert\">")
    ; __append(escapeFn( copies.length?'Hay un respaldo local. Recupéralo antes de empezar de nuevo.':'Si ya usabas Business, recupera tu archivo .popgo antes de registrar otra tienda.' ))
    ; __append("</p>\n")
    ;  } 
    ; __append("\n")
    ; __append( include('restore') )
    ; __append("\n")
    ;  if(!registered && !copies.length){ 
    ; __append("\n<details open><summary>Registrar mi negocio</summary>\n<form method=\"post\" action=\"/registro\">\n<label>Nombre del propietario<input required maxlength=\"100\" name=\"name\"></label>\n<label>Nombre del establecimiento<input required maxlength=\"120\" name=\"store\"></label>\n<label>Dirección del establecimiento<input required name=\"address\" maxlength=\"500\"></label>\n<label>Correo del propietario<input required type=\"email\" maxlength=\"100\" name=\"email\" autocomplete=\"username\"></label>\n<label>Contraseña · mínimo 10 caracteres<input required minlength=\"10\" type=\"password\" name=\"password\" autocomplete=\"new-password\"></label>\n<label>Confirma tu contraseña<input required type=\"password\" name=\"repeat\" autocomplete=\"new-password\"></label>\n<p>Guarda tu contraseña. Sin ella no se puede abrir el respaldo.</p>\n<button>Crear cuenta local</button></form></details>\n")
    ;  } 
    ; __append("\n</section></div></main>")
  }
  return __output;

};
window.businessViews["backups"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append( include('head') )
    ; __append("\n<nav><a href=\"./\">← Inicio</a><a href=\"./?tab=tiendas\">Sucursales</a></nav>\n<h1>")
    ; __append(escapeFn( store.name ))
    ; __append("</h1>\n<p>")
    ; __append(escapeFn( store.address ))
    ; __append("</p>\n<section>\n<h2>Datos del propietario</h2>\n<form method=\"post\" action=\"/perfil\"><div class=\"grid\">\n<label>Propietario<input name=\"name\" value=\"")
    ; __append(escapeFn( user.name ))
    ; __append("\" required maxlength=\"100\"></label>\n<label>Correo<input name=\"email\" type=\"email\" value=\"")
    ; __append(escapeFn( user.email ))
    ; __append("\" required maxlength=\"100\"></label>\n<label>Establecimiento<input name=\"store\" value=\"")
    ; __append(escapeFn( store.name ))
    ; __append("\" required maxlength=\"120\"></label>\n<label>Dirección<input name=\"address\" value=\"")
    ; __append(escapeFn( store.address ))
    ; __append("\" required maxlength=\"500\"></label>\n</div><button>Guardar datos</button></form>\n</section>\n<section>\n<h2>Respaldos de este negocio</h2>\n<p>Incluye todas tus sucursales, productos, movimientos, proveedores, ventas, turnos y datos del propietario. Tu contraseña protege cada archivo.</p>\n<p>Última operación guardada · ")
    ; __append(escapeFn( date(saved) ))
    ; __append("</p>\n<p>Copia semanal local · ")
    ; __append(escapeFn( weeklyDate ? date(weeklyDate) : 'Pendiente' ))
    ; __append("</p>\n<p>Última descarga solicitada o copia en carpeta · ")
    ; __append(escapeFn( exported ? date(exported) : 'Pendiente' ))
    ; __append("</p>\n<p>Almacenamiento persistente · ")
    ; __append(escapeFn( persistent?'concedido':'sin confirmar' ))
    ; __append("</p>\n<p class=\"alert\">Borrar datos del navegador también puede borrar las copias internas. Conserva un archivo en otro lugar. Verifica que se haya guardado.</p>\n<button id=\"download\">Descargar respaldo cifrado</button>\n")
    ;  if(canPick){ 
    ; __append("<button id=\"chooseFolder\">")
    ; __append(escapeFn( folder?'Renovar permiso o cambiar carpeta':'Crear carpeta de Business en mi disco' ))
    ; __append("</button>\n<p>Selecciona una ubicación. Se creará una carpeta para tu negocio con el archivo cifrado actualizado y una subcarpeta de respaldos semanales. Usa una ubicación fuera de OneDrive si quieres guardarlo solo en este disco.</p>\n")
    ;  if(folder){ 
    ; __append("<p>Carpeta vinculada · ")
    ; __append(escapeFn( folder ))
    ; __append("</p><button id=\"unlink\">Desvincular carpeta</button>")
    ;  } 
    ; __append("\n")
    ;  } 
    ; __append("\n<p>La copia semanal se hace al usar la app. Si está cerrada, se realiza al volver a abrirla. Guardar en carpeta requiere un navegador compatible y permiso vigente.</p>\n")
    ; __append( include('restore') )
    ; __append("</section></main>")
  }
  return __output;

};
window.businessViews["cash"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append( include('head') )
    ; __append("\n<nav><a href=\"./\">← Inicio</a><a class=\"active\" href=\"./?tab=caja\">Caja</a><a href=\"./?tab=inventario\">Inventario</a></nav>\n<small>")
    ; __append(escapeFn( store.name ))
    ; __append(" · PROPIETARIO</small>\n<h1>Control de caja</h1>\n")
    ;  const current=shifts[0]; const open=current && !current.closed_at; const money=n=>mx(n/100); 
    ; __append("\n")
    ;  if(!open){ 
    ; __append("\n<section><h2>Abrir turno</h2>\n<form method=\"post\" action=\"/caja\" class=\"grid\">")
    ; __append( include('token') )
    ; __append("\n<label>Nombre del cajero<input required name=\"employee\" maxlength=\"80\"></label>\n<label>Fondo inicial en efectivo<input name=\"opening\" required type=\"number\" inputmode=\"decimal\" min=\"0\" step=\".01\" placeholder=\"0.00\"></label>\n<button name=\"action\" value=\"abrir\">Abrir caja</button></form></section>\n")
    ;  } else { 
    ; __append("\n<section><small>TURNO #")
    ; __append(escapeFn( current.number ))
    ; __append(" · ABIERTO</small><h2>")
    ; __append(escapeFn( current.employee ))
    ; __append("</h2>\n<button id=\"hostPC\" type=\"button\">Vincular caja móvil</button>\n<p>Para trabajar por Wi-Fi deja Business abierto en esta PC. Comparte la invitación únicamente con el cajero de este turno.</p>\n")
    ;  if(code){ 
    ; __append("<details><summary>Ver código del cajero</summary><h2 class=\"code\">")
    ; __append(escapeFn( code ))
    ; __append("</h2>\n<p>Entrega el código al cajero y cierra tu sesión. El cajero debe entrar en este mismo equipo. El código vence al cerrar caja.</p></details>\n")
    ;  }else{ 
    ; __append("<form method=\"post\" action=\"/renovar\"><button>Generar nuevo acceso para este turno</button></form>")
    ;  } 
    ; __append("\n</section>")
    ;  } 
    ; __append("\n")
    ;  if(current){ 
    ; __append("\n<h2>")
    ; __append(escapeFn( open?'Ventas del turno':'Último corte' ))
    ; __append("</h2>\n<div class=\"stats\">\n<a href=\"#tickets\"><small>")
    ; __append(escapeFn( current.tickets ))
    ; __append(" tickets</small><strong>")
    ; __append(escapeFn( money(current.total) ))
    ; __append("</strong>Ventas</a>\n<a href=\"#corte\"><small>Fondo + ventas en efectivo</small><strong>")
    ; __append(escapeFn( money(current.expected) ))
    ; __append("</strong>Efectivo esperado</a>\n</div>\n<section id=\"corte\">\n")
    ;  for(const [label,value] of [['Fondo inicial',current.opening],['Efectivo',current.cash],['Tarjeta',current.card],['Transferencia',current.transfer]]){ 
    ; __append("\n<div class=\"row\">")
    ; __append(escapeFn( label ))
    ; __append("<b>")
    ; __append(escapeFn( money(value) ))
    ; __append("</b></div>")
    ;  } 
    ; __append("\n")
    ;  if(open){ 
    ; __append("\n<details><summary>Hacer corte y cerrar caja</summary>\n<form method=\"post\" action=\"/caja\">")
    ; __append( include('token') )
    ; __append("\n<input type=\"hidden\" name=\"shift\" value=\"")
    ; __append(escapeFn( current.id ))
    ; __append("\">\n<input type=\"hidden\" name=\"tickets\" value=\"")
    ; __append(escapeFn( current.tickets ))
    ; __append("\">\n<label>Efectivo contado, incluido el fondo<input name=\"counted\" data-expected=\"")
    ; __append(escapeFn( current.expected ))
    ; __append("\" type=\"number\" inputmode=\"decimal\" required step=\".01\" min=\"0\"></label>\n<p id=\"difference\"></p><p>El cajero perderá el acceso al confirmar.</p>\n<button name=\"action\" value=\"cerrar\">Confirmar cierre</button></form></details>")
    ;  } 
    ; __append("\n</section>\n<h2 id=\"tickets\">Detalle de ventas</h2>\n<section>")
    ;  if(!lines.length){ 
    ; __append("Sin ventas en este turno.")
    ;  } 
    ; __append("\n")
    ;  for(const line of lines){ 
    ; __append("<div class=\"row\"><div><small>#")
    ; __append(escapeFn( line.id ))
    ; __append(" · ")
    ; __append(escapeFn( line.method ))
    ; __append(" · ")
    ; __append(escapeFn( line.created_at.toLocaleTimeString('es-MX') ))
    ; __append("</small><br>")
    ; __append(escapeFn( line.qty ))
    ; __append(" × ")
    ; __append(escapeFn( line.name ))
    ; __append("</div><b>")
    ; __append(escapeFn( money(line.qty*line.cents) ))
    ; __append("</b></div>")
    ;  } 
    ; __append("</section>\n<h2>Cortes recientes</h2>\n")
    ;  for(const s of shifts.filter(x=>x.closed_at)){ 
    ; __append("\n<section><small>#")
    ; __append(escapeFn( s.number ))
    ; __append(" · ")
    ; __append(escapeFn( s.closed_at.toLocaleString('es-MX') ))
    ; __append("</small><h3>")
    ; __append(escapeFn( s.employee ))
    ; __append(" · ")
    ; __append(escapeFn( money(s.total) ))
    ; __append(" en ventas</h3>\nEsperado ")
    ; __append(escapeFn( money(s.expected) ))
    ; __append(" · Contado ")
    ; __append(escapeFn( money(s.counted) ))
    ; __append(" · Diferencia <b>")
    ; __append(escapeFn( money(s.counted-s.expected) ))
    ; __append("</b></section>\n")
    ;  } } 
    ; __append("</main>")
  }
  return __output;

};
window.businessViews["head"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<header><div><a href=\"./\" class=\"logo\" aria-label=\"pop&amp;go Business · Inicio\">\n<img src=\"./business/cart.svg\" alt=\"\" width=\"42\" height=\"42\"><span>pop&amp;go</span><small>Business</small>\n</a>\n<div class=\"mast-tools\">\n")
    ;  if(user){ 
    ; __append("<form method=\"post\" action=\"/salir\"><button>Salir</button></form>")
    ;  } 
    ; __append("\n</div></div></header>\n<main>\n<div id=\"alerts\" role=\"alert\"></div>\n")
    ;  if(success){ 
    ; __append("<p class=\"ok\" role=\"status\">")
    ; __append(escapeFn( success ))
    ; __append("</p>")
    ;  } 
    ; __append("\n")
    ;  if(user && !employee){ 
    ; __append("\n<div class=\"row local-banner\"><span>Propietario · ")
    ; __append(escapeFn( user.name ))
    ; __append("</span><a href=\"./?tab=respaldo\">Mi tienda y respaldos</a></div>\n")
    ;  if(due){ 
    ; __append("<p class=\"alert\">Guarda una copia fuera del navegador. <a href=\"./?tab=respaldo\">Respaldar ahora</a></p>")
    ;  } 
    ; __append("\n")
    ;  } 
  }
  return __output;

};
window.businessViews["index"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append( include('head') )
    ; __append("\n")
    ; 
const tabs = {inicio:'Inicio', caja:'Caja', catalogo:'Catálogo', inventario:'Inventario', surtido:'Surtido', proveedores:'Proveedores', historial:'Movimientos', tiendas:'Sucursales'};
const page = Object.hasOwn(tabs,tab) ? tab : tab==='producto' ? tab : 'inicio';
const ready = products.filter(p=>p.buy);
const available = ready.filter(p=>p.is_available && p.quantity>p.warehouse && Number(p.price)>0)
.sort((a,b)=>(b.quantity-b.warehouse)-(a.quantity-a.warehouse));
const names = new Set(products.map(p=>normalizeName(p.name)));
const ideas = examples.filter(name=>!names.has(normalizeName(name)));
const low = ready.filter(p=>p.quantity<=p.low_stock_threshold);
const list = ready.filter(p=>p.buy.pieces);
const total = items=>mx(items.reduce((sum,p)=>sum+p.buy.cents,0)/100);

    ; __append("\n<nav>")
    ;  for(const [key,label] of Object.entries(tabs)){ 
    ; __append("<a class=\"")
    ; __append(escapeFn( page===key?'active':'' ))
    ; __append("\" href=\"./?tab=")
    ; __append(escapeFn( key ))
    ; __append("\">")
    ; __append(escapeFn( label ))
    ; __append("</a>")
    ;  } 
    ; __append("</nav>\n<div class=\"row\"><div><small>")
    ; __append(escapeFn( store.name ))
    ; __append(" · MXN</small><h1>")
    ; __append(escapeFn( page==='inicio'?'Resumen de la tienda':tabs[page] || (edit?'Editar y contar':'Nuevo producto') ))
    ; __append("</h1></div>\n")
    ;  if(page!=='producto'){ 
    ; __append("<a class=\"btn\" href=\"./?tab=producto\">+ Producto</a>")
    ;  } 
    ; __append("</div>\n")
    ;  if(page==='inicio'){ 
    ; __append("\n<div class=\"stats\">\n<a href=\"./?tab=surtido\"><small>Compra sugerida</small><strong>")
    ; __append(escapeFn( total(list) ))
    ; __append("</strong>")
    ; __append(escapeFn( list.length ))
    ; __append(" productos por surtir</a>\n<a href=\"./?tab=inventario\"><small>En el mínimo o menos</small><strong>")
    ; __append(escapeFn( low.length ))
    ; __append("</strong>")
    ; __append(escapeFn( low.filter(p=>!p.quantity).length ))
    ; __append(" agotados</a>\n<a href=\"./?tab=inventario\"><small>Valor a costo</small><strong>")
    ; __append(escapeFn( mx(ready.reduce((sum,p)=>sum+p.quantity*p.cost,0)) ))
    ; __append("</strong>")
    ; __append(escapeFn( ready.length ))
    ; __append(" productos contados</a>\n</div>\n")
    ;  if(!products.length){ 
    ; __append("<section><h2>Prepara tu primer surtido</h2><p>Registra a quien te vende la mercancía. Después agrega un producto, cuenta las piezas y define cuántas quieres tener.</p><a href=\"./?tab=proveedores\">Agregar proveedor →</a></section>")
    ;  } 
    ; __append("\n<section>\n<div class=\"row\"><h2>Productos para ofrecer hoy</h2><a href=\"./?tab=catalogo\">Ver catálogo →</a></div>\n")
    ;  if(available.length){ 
    ; __append("\n<p>Los que tienen más piezas en exhibición.</p>\n<div class=\"grid\">")
    ;  for(const p of available.slice(0,4)){ 
    ; __append("\n<a class=\"offer\" href=\"./?tab=producto&edit=")
    ; __append(escapeFn( p.id ))
    ; __append("\"><b>")
    ; __append(escapeFn( p.name ))
    ; __append("</b><span>")
    ; __append(escapeFn( mx(p.price) ))
    ; __append(" · ")
    ; __append(escapeFn( p.quantity-p.warehouse ))
    ; __append(" en exhibición</span></a>\n")
    ;  } 
    ; __append("</div>\n")
    ;  } else { 
    ; __append("<p>No hay productos listos para vender en exhibición. <a href=\"./?tab=inventario\">Revisar existencias</a></p>")
    ;  } 
    ; __append("\n")
    ;  if(ideas.length){ 
    ; __append("<h3>Ideas para tu tienda</h3>\n<div class=\"ideas\">")
    ;  for(const name of ideas.slice(0,4)){ 
    ; __append("<a href=\"./?tab=producto&sugerencia=")
    ; __append(escapeFn( encodeURIComponent(name) ))
    ; __append("\">+ ")
    ; __append(escapeFn( name ))
    ; __append("</a>")
    ;  } 
    ; __append("</div>\n")
    ;  } 
    ; __append("</section>\n<h2>Atención hoy</h2>\n")
    ;  } 
    ; __append("\n")
    ;  if(page==='catalogo'){ 
    ; __append("\n<input id=\"search\" type=\"search\" placeholder=\"Buscar por nombre o código de barras\" aria-label=\"Buscar en el catálogo\">\n")
    ; __append( include('scanner',{mode:'search'}) )
    ; __append("\n<section><h2>Registrados en esta sucursal (")
    ; __append(escapeFn( products.length ))
    ; __append(")</h2>\n")
    ;  if(!products.length){ 
    ; __append("<p>Todavía no has registrado productos.</p>")
    ;  } 
    ; __append("\n")
    ;  for(const p of products){ 
    ; __append("\n<div class=\"row\" data-search=\"")
    ; __append(escapeFn( p.name+' '+(p.barcode||'') ))
    ; __append("\" data-barcode=\"")
    ; __append(escapeFn( p.barcode||'' ))
    ; __append("\">\n<div><b>")
    ; __append(escapeFn( p.name ))
    ; __append("</b> · ")
    ; __append(escapeFn( mx(p.price) ))
    ; __append("<br>\n<small>")
    ; __append(escapeFn( !p.buy?'Pendiente de conteo':!p.is_available?'Inactivo':Number(p.price)<=0?'Revisar precio':!p.quantity?'Agotado':p.quantity===p.warehouse?'Solo en bodega':(p.quantity-p.warehouse)+' en exhibición' ))
    ; __append("</small></div>\n<a href=\"./?tab=producto&edit=")
    ; __append(escapeFn( p.id ))
    ; __append("\">Ver ficha →</a></div>\n")
    ;  } 
    ; __append("</section>\n<section><h2>Sugerencias para agregar (")
    ; __append(escapeFn( ideas.length ))
    ; __append(")</h2>\n<p>Elige una presentación para completar su precio y conteo. Solo se registrará al guardar.</p>\n<div class=\"ideas\">")
    ;  for(const name of ideas){ 
    ; __append("\n<a data-search=\"")
    ; __append(escapeFn( name ))
    ; __append("\" href=\"./?tab=producto&sugerencia=")
    ; __append(escapeFn( encodeURIComponent(name) ))
    ; __append("\">+ ")
    ; __append(escapeFn( name ))
    ; __append("</a>\n")
    ;  } 
    ; __append("</div></section>\n<p id=\"emptySearch\" hidden>Sin coincidencias. Puedes usar + Producto para registrar otra presentación.</p>\n")
    ;  } 
    ; __append("\n")
    ;  if(['inicio','inventario','surtido'].includes(page) && ready.length<products.length){ 
    ; __append("\n<p class=\"alert\">")
    ; __append(escapeFn( products.length-ready.length ))
    ; __append(" productos pendientes de conteo. Se excluyen del cálculo de compra y del valor a costo. <a href=\"./?tab=inventario\">Revisar inventario</a></p>\n")
    ;  } 
    ; __append("\n")
    ;  if(page==='inventario'||page==='inicio'){ 
    ; __append("\n")
    ;  if(page==='inventario'){ 
    ; __append("<input id=\"search\" type=\"search\" placeholder=\"Buscar por nombre o código de barras\" aria-label=\"Buscar producto\">")
    ; __append( include('scanner',{mode:'search'}) )
    ;  } 
    ; __append("\n")
    ;  const items=page==='inicio'?products.filter(p=>!p.buy||low.includes(p)||p.quantity===p.warehouse):products; 
    ; __append("\n")
    ;  if(!items.length){ 
    ; __append("<p>Sin productos para mostrar.</p>")
    ;  } 
    ; __append("\n")
    ;  for(const p of items){ 
    ; __append("\n<section class=\"item\" data-search=\"")
    ; __append(escapeFn( p.name+' '+(p.barcode||'') ))
    ; __append("\" data-barcode=\"")
    ; __append(escapeFn( p.barcode||'' ))
    ; __append("\">\n<div class=\"row\"><div><small>")
    ; __append(escapeFn( p.supplier||'Sin proveedor' ))
    ; __append(" · ")
    ; __append(escapeFn( p.barcode||'Sin código' ))
    ; __append("</small>\n<h3>")
    ; __append(escapeFn( p.name ))
    ; __append("</h3>")
    ; __append(escapeFn( mx(p.price) ))
    ; __append(" por pieza</div>\n<a href=\"./?tab=producto&edit=")
    ; __append(escapeFn( p.id ))
    ; __append("\">")
    ; __append(escapeFn( p.buy?'Editar y contar':'Confirmar conteo' ))
    ; __append(" →</a></div>\n")
    ;  if(p.buy){ 
    ; __append("\n<p>Exhibición <b>")
    ; __append(escapeFn( p.quantity-p.warehouse ))
    ; __append("</b> · Bodega <b>")
    ; __append(escapeFn( p.warehouse ))
    ; __append("</b> · Total <b>")
    ; __append(escapeFn( p.quantity ))
    ; __append("</b> / ")
    ; __append(escapeFn( p.target ))
    ; __append(" objetivo</p>\n")
    ;  if(p.quantity<=p.low_stock_threshold){ 
    ; __append("<mark>")
    ; __append(escapeFn( p.quantity?'Existencias bajas':'Agotado' ))
    ; __append("</mark>")
    ;  } 
    ; __append("\n")
    ;  if(p.warehouse && p.warehouse===p.quantity){ 
    ; __append("<mark>Reponer desde bodega</mark>")
    ;  } 
    ; __append("\n<details><summary>Registrar movimiento</summary>\n<form method=\"post\" action=\"/registrar\" class=\"grid\">\n")
    ; __append( include('token') )
    ; __append("<input type=\"hidden\" name=\"product\" value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\">\n<label>Movimiento<select name=\"kind\">\n<option value=\"Recepción\">Recibir en bodega</option>\n<option value=\"Exhibir\">Bodega → Exhibición</option><option value=\"Guardar\">Exhibición → Bodega</option>\n<option>Merma</option></select></label>\n<label>Piezas<input name=\"qty\" type=\"number\" min=\"1\" required value=\"1\"></label>\n<label hidden>Origen de merma<select name=\"location\"><option>exhibición</option><option>bodega</option></select></label>\n<button>Registrar</button></form></details>\n")
    ;  } else { 
    ; __append("<p>Último total registrado · ")
    ; __append(escapeFn( p.quantity ?? 'Sin dato' ))
    ; __append("</p>")
    ;  } 
    ; __append("</section>\n")
    ;  } } 
    ; __append("\n")
    ;  if(page==='producto'){ const p=products.find(x=>String(x.id)===edit)||{}; 
    ; __append("\n<section><form method=\"post\" action=\"/registrar\">\n")
    ; __append( include('token') )
    ; __append("\n<input type=\"hidden\" name=\"kind\" value=\"Conteo\"><input type=\"hidden\" name=\"product\" value=\"")
    ; __append(escapeFn( p.id||'' ))
    ; __append("\">\n<input type=\"hidden\" name=\"balance\" value=\"")
    ; __append(escapeFn( p.quantity??0 ))
    ; __append("\"><input type=\"hidden\" name=\"oldWarehouse\" value=\"")
    ; __append(escapeFn( p.warehouse??'' ))
    ; __append("\">\n<div class=\"grid\">\n<label>Producto y presentación<input required name=\"name\" value=\"")
    ; __append(escapeFn( p.name || suggestion || '' ))
    ; __append("\" placeholder=\"Refresco 600 ml\" ")
    ; __append(escapeFn( !p.id?'list=ideas':'' ))
    ; __append("></label>\n")
    ;  if(!p.id){ 
    ; __append("<datalist id=\"ideas\">")
    ;  for(const name of ideas){ 
    ; __append("<option value=\"")
    ; __append(escapeFn( name ))
    ; __append("\"></option>")
    ;  } 
    ; __append("</datalist>")
    ;  } 
    ; __append("\n<div><label>Código de barras<input name=\"barcode\" maxlength=\"64\" value=\"")
    ; __append(escapeFn( p.barcode ))
    ; __append("\"></label>\n")
    ; __append( include('scanner',{mode:'register'}) )
    ; __append("</div>\n<label>Proveedor<select name=\"supplier\"><option value=\"\">Sin asignar</option>")
    ;  for(const s of suppliers){ 
    ; __append("<option value=\"")
    ; __append(escapeFn( s.id ))
    ; __append("\" ")
    ; __append(escapeFn( s.id===p.supplier_id?'selected':'' ))
    ; __append(">")
    ; __append(escapeFn( s.name ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n</div>\n<h3>Precios y surtido</h3>\n<div class=\"grid\">\n")
    ;  for(const [key,label,value] of [['cost','Costo por pieza',p.cost],['price','Venta por pieza',p.price],['pack','Piezas por paquete',p.pack??1],['minimum','Mínimo',p.low_stock_threshold??0],['target','Objetivo en piezas',p.target]]){ const money=['cost','price'].includes(key); 
    ; __append("\n<label>")
    ; __append(escapeFn( label ))
    ; __append("<input name=\"")
    ; __append(escapeFn( key ))
    ; __append("\" type=\"number\" min=\"")
    ; __append(escapeFn( key==='pack'?1:0 ))
    ; __append("\" step=\"")
    ; __append(escapeFn( money?'0.01':1 ))
    ; __append("\" required value=\"")
    ; __append(escapeFn( value ))
    ; __append("\"></label>\n")
    ;  } 
    ; __append("</div>\n<h3>Conteo físico</h3><p>Indica las piezas reales en cada ubicación. Al guardar se reemplaza el total anterior (")
    ; __append(escapeFn( p.quantity??'sin dato' ))
    ; __append(").</p>\n<div class=\"grid\"><label>En exhibición<input required min=\"0\" type=\"number\" name=\"display\" value=\"")
    ; __append(escapeFn( p.buy?p.quantity-p.warehouse:'' ))
    ; __append("\"></label>\n<label>En bodega<input required min=\"0\" type=\"number\" name=\"warehouse\" value=\"")
    ; __append(escapeFn( p.buy?p.warehouse:'' ))
    ; __append("\"></label></div>\n<button>Guardar conteo</button> <a href=\"./?tab=inventario\">Cancelar</a></form></section>\n")
    ;  } 
    ; __append("\n")
    ;  if(page==='proveedores'){ 
    ; __append("\n<section><form method=\"post\" class=\"grid\" action=\"/registrar\">")
    ; __append( include('token') )
    ; __append("\n<input type=\"hidden\" name=\"kind\" value=\"Proveedor\">\n<label>Proveedor<input required name=\"name\"></label><label>Teléfono<input type=\"tel\" name=\"phone\"></label>\n<label>Días de visita<input name=\"visits\" placeholder=\"Lunes y jueves\"></label><button>Agregar proveedor</button></form></section>\n")
    ;  for(const s of suppliers){ 
    ; __append("<section><h3>")
    ; __append(escapeFn( s.name ))
    ; __append("</h3>")
    ; __append(escapeFn( s.phone ))
    ; __append(" · ")
    ; __append(escapeFn( s.visits ))
    ; __append(" · ")
    ; __append(escapeFn( total(list.filter(p=>p.supplier_id===s.id)) ))
    ; __append(" sugerido</section>")
    ;  } } 
    ; __append("\n")
    ;  if(page==='surtido'){ 
    ; __append("\n<p>Para llegar al objetivo se redondea al paquete completo. Confirma solo las piezas entregadas. Entran a bodega.</p>\n")
    ;  if(!list.length){ 
    ; __append("<p>No hay compras sugeridas para los productos contados.</p>")
    ;  } 
    ; __append("\n")
    ;  for(const s of [...suppliers,{id:null,name:'Sin proveedor'}]){const group=list.filter(p=>p.supplier_id===s.id); if(!group.length)continue; 
    ; __append("\n<h2>")
    ; __append(escapeFn( s.name ))
    ; __append(" · ")
    ; __append(escapeFn( total(group) ))
    ; __append("</h2>\n")
    ;  for(const p of group){ 
    ; __append("<section>\n<h3>")
    ; __append(escapeFn( p.name ))
    ; __append(" · ")
    ; __append(escapeFn( mx(p.buy.cents/100) ))
    ; __append("</h3>\n<p>Hay ")
    ; __append(escapeFn( p.quantity ))
    ; __append(" de ")
    ; __append(escapeFn( p.target ))
    ; __append(" piezas. Compra sugerida de <b>")
    ; __append(escapeFn( p.buy.packs ))
    ; __append(" × ")
    ; __append(escapeFn( p.pack ))
    ; __append(" piezas</b>.</p>\n<form method=\"post\" class=\"grid\" action=\"/registrar\">")
    ; __append( include('token') )
    ; __append("\n<input type=\"hidden\" name=\"product\" value=\"")
    ; __append(escapeFn( p.id ))
    ; __append("\"><input type=\"hidden\" name=\"kind\" value=\"Recepción\">\n<label>Piezas recibidas<input type=\"number\" name=\"qty\" min=\"1\" required value=\"")
    ; __append(escapeFn( p.buy.pieces ))
    ; __append("\"></label><button>Confirmar recepción</button></form>\n</section>")
    ;  } } } 
    ; __append("\n")
    ;  if(page==='historial'){ 
    ; __append("<p>Últimos 50 movimientos · hora del dispositivo</p>\n")
    ;  for(const m of history){ 
    ; __append("<section><small>")
    ; __append(escapeFn( m.created_at.toLocaleString('es-MX') ))
    ; __append(" · ")
    ; __append(escapeFn( m.employee ))
    ; __append("</small>\n<h3>")
    ; __append(escapeFn( m.kind ))
    ; __append(" · ")
    ; __append(escapeFn( m.name ))
    ; __append("</h3>\nCambio total ")
    ; __append(escapeFn( m.delta ))
    ; __append(" · Exhibición ")
    ; __append(escapeFn( m.balance-m.warehouse ))
    ; __append(" · Bodega ")
    ; __append(escapeFn( m.warehouse ))
    ; __append(" · Total ")
    ; __append(escapeFn( m.balance ))
    ; __append("\n")
    ;  if(m.unit_price!=null){ 
    ; __append(" · ")
    ; __append(escapeFn( mx(Math.abs(m.delta)*m.unit_price) ))
    ;  } 
    ; __append("</section>")
    ;  } } 
    ; __append("\n")
    ;  if(page==='tiendas'){ 
    ; __append( include('stores') )
    ;  } 
    ; __append("\n</main>")
  }
  return __output;

};
window.businessViews["pos"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append( include('head') )
    ; __append("\n<small>")
    ; __append(escapeFn( shift.name ))
    ; __append(" · TURNO #")
    ; __append(escapeFn( shift.number ))
    ; __append("</small><h1>Caja de ")
    ; __append(escapeFn( shift.employee ))
    ; __append("</h1>\n<form id=\"pos\" method=\"post\" action=\"/cobrar\">\n<input type=\"hidden\" name=\"shift\" value=\"")
    ; __append(escapeFn( shift.id ))
    ; __append("\">\n<input type=\"hidden\" name=\"requestId\" value=\"")
    ; __append(escapeFn( uuid() ))
    ; __append("\">\n<input type=\"search\" id=\"search\" placeholder=\"Nombre o código de barras\" aria-label=\"Buscar producto\">\n")
    ; __append( include('scanner',{mode:'sale'}) )
    ; __append("\n")
    ;  if(!products.length){ 
    ; __append("<p>No hay piezas en exhibición. Pide al dueño que revise el inventario.</p>")
    ;  } 
    ; __append("\n<div class=\"shelf\">\n")
    ;  for(const p of products){ 
    ; __append("\n<section data-search=\"")
    ; __append(escapeFn( p.name+' '+(p.barcode||'') ))
    ; __append("\" data-barcode=\"")
    ; __append(escapeFn( p.barcode||'' ))
    ; __append("\">\n<div class=\"row\"><b>")
    ; __append(escapeFn( p.name ))
    ; __append("</b><small>")
    ; __append(escapeFn( p.available ))
    ; __append(" disponibles</small></div>\n<div class=\"row\"><b>")
    ; __append(escapeFn( mx(p.price) ))
    ; __append("</b>\n<div class=\"stepper\">\n<button type=\"button\" data-step=\"-1\" aria-label=\"Quitar pieza\">−</button>\n<input type=\"number\" inputmode=\"numeric\" min=\"0\" max=\"")
    ; __append(escapeFn( p.available ))
    ; __append("\" value=\"0\" data-name=\"")
    ; __append(escapeFn( p.name ))
    ; __append("\" aria-label=\"Cantidad de ")
    ; __append(escapeFn( p.name ))
    ; __append("\" name=\"qty_")
    ; __append(escapeFn( p.id ))
    ; __append("\">\n<input type=\"hidden\" name=\"price_")
    ; __append(escapeFn( p.id ))
    ; __append("\" value=\"")
    ; __append(escapeFn( Math.round(p.price*100) ))
    ; __append("\">\n<button type=\"button\" data-step=\"1\" aria-label=\"Agregar pieza\">+</button>\n</div></div></section>")
    ;  } 
    ; __append("</div>\n<section class=\"checkout\"><details><summary id=\"summary\">Ticket vacío</summary><div id=\"cart\"></div></details>\n<label>Forma de pago<select name=\"method\"><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option></select></label>\n<label id=\"cashLabel\">Efectivo recibido<input type=\"number\" inputmode=\"decimal\" min=\"0\" step=\".01\" required name=\"received\"></label>\n<p id=\"change\" aria-live=\"polite\"></p><button id=\"pay\" disabled>Registrar cobro</button></section>\n</form></main>")
  }
  return __output;

};
window.businessViews["restore"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<details id=\"recovery\" ")
    ; __append(escapeFn( !registered && copies.length?'open':'' ))
    ; __append(">\n<summary>Recuperar un respaldo</summary>\n<form method=\"post\" action=\"/recuperar\">\n<label>Origen de la copia<select name=\"source\">\n")
    ;  for(const item of copies){ 
    ; __append("<option value=\"")
    ; __append(escapeFn( item.key ))
    ; __append("\">")
    ; __append(escapeFn( item.label ))
    ; __append(" · ")
    ; __append(escapeFn( date(item.saved) ))
    ; __append("</option>")
    ;  } 
    ; __append("\n<option value=\"file\">Archivo externo .popgo</option>\n</select></label>\n<label>Archivo externo<input type=\"file\" name=\"file\" accept=\".popgo,application/json\"></label>\n<label>Contraseña del propietario<input required type=\"password\" name=\"password\" autocomplete=\"off\"></label>\n<p>Restaurar reemplaza los datos de esta instalación. No combina ventas de dispositivos distintos. Los códigos del turno se renovarán.</p>\n<button>Revisar respaldo</button></form></details>")
  }
  return __output;

};
window.businessViews["scanner"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<div class=\"scan-tools\" data-mode=\"")
    ; __append(escapeFn( mode ))
    ; __append("\">\n<button type=\"button\" id=\"scanStart\" hidden>")
    ; __append(escapeFn( mode==='sale'?'Escanear y agregar':'Escanear código' ))
    ; __append("</button>\n<button type=\"button\" class=\"photo\" id=\"scanPhoto\">Leer código con foto</button>\n<input type=\"file\" id=\"scanFile\" accept=\"image/*\" capture=\"environment\" hidden>\n</div>\n<output class=\"scan-status\" id=\"scanStatus\" aria-live=\"polite\"></output>\n<dialog class=\"scanner\" id=\"scanDialog\" aria-labelledby=\"scanHeading\">\n<h3 id=\"scanHeading\">Centra las barras en la imagen</h3>\n<p>Mantén el código horizontal y evita reflejos.")
    ; __append(escapeFn( mode==='sale'?' Cada lectura agrega una pieza.':'' ))
    ; __append("</p>\n<video muted playsinline autoplay></video>\n<button type=\"button\" id=\"scanClose\">Cancelar</button>\n</dialog>")
  }
  return __output;

};
window.businessViews["stores"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ;  if (!store) { 
    ; __append( include('head') )
    ; __append("<h1>Registra tu tienda</h1>")
    ;  } 
    ; __append("\n<section>\n")
    ;  if (stores.length > 1) { 
    ; __append("\n<form method=\"post\" action=\"/tienda\">\n<label>Sucursal<select name=\"store\">")
    ;  for(const s of stores) { 
    ; __append("<option value=\"")
    ; __append(escapeFn( s.id ))
    ; __append("\" ")
    ; __append(escapeFn( store.id===s.id?'selected':'' ))
    ; __append(">")
    ; __append(escapeFn( s.name ))
    ; __append("</option>")
    ;  } 
    ; __append("</select></label>\n<button>Cambiar de tienda</button></form>\n")
    ;  } 
    ; __append("\n<form method=\"post\" action=\"/tienda\">\n<label>Nombre de la nueva sucursal<input required name=\"name\" maxlength=\"120\"></label>\n<label>Dirección de la sucursal<input required name=\"address\" maxlength=\"500\"></label>\n<button>Agregar tienda</button></form></section>\n")
    ;  if (!store) { 
    ; __append("</main>")
    ;  } 
  }
  return __output;

};
window.businessViews["token"]=function anonymous(locals, escapeFn, include, rethrow
) {
escapeFn = escapeFn || function (markup) {
  return markup == undefined
    ? ''
    : String(markup)
      .replace(_MATCH_HTML, encode_char);
};
var _ENCODE_HTML_RULES = {
      "&": "&amp;"
    , "<": "&lt;"
    , ">": "&gt;"
    , '"': "&#34;"
    , "'": "&#39;"
    }
  , _MATCH_HTML = /[&<>'"]/g;
function encode_char(c) {
  return _ENCODE_HTML_RULES[c] || c;
};
;
  var __output = "";
  function __append(s) { if (s !== undefined && s !== null) __output += s }
  with (locals || {}) {
    ; __append("<input type=\"hidden\" name=\"store\" value=\"")
    ; __append(escapeFn( store.id ))
    ; __append("\">\n<input type=\"hidden\" name=\"requestId\" value=\"")
    ; __append(escapeFn( uuid() ))
    ; __append("\">")
  }
  return __output;

};
