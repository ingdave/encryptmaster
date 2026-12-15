const d = document;

//seccion del preloader: se muestra durante `tiempo` ms y luego aparece el contenido
function ocultarPreloader(tiempo) {
    setTimeout(() => {
        d.getElementById('preloader').style.display = 'none';
        d.getElementById('contenido').classList.remove('ocultar');
    }, tiempo);
}
ocultarPreloader(2000);

//seccion del encriptador:

const btnEncriptar = d.getElementById('btnEncriptar');
const btnDesencriptar = d.getElementById('btnDesencriptar');
const btnCopiar = d.getElementById('btn__copiar');
const textArea = d.getElementById('caja__Texto');
const cargador = d.getElementById('cargador');
const contenedorCopiar = d.getElementById('btnCopiarDisable');
const textoResultado = d.getElementById('parrafo__Resultado');

//reutiliza los hexágonos del preloader como animación de espera del panel
d.querySelectorAll('#preloader .hexagon__group').forEach((grupo) => {
    cargador.append(grupo.cloneNode(true));
});

let ultimaAccionFueEncriptar = false;
let temporizadorCopiado;

//diccionario reemplazable para mejores cifrados.
//Cada letra necesita un código distinto, formado solo por letras o números.
const llaves = {
    a: "1aEs", b: "v", c: "w", d: "x", e: "y", f: "z", g: "c", h: "d", i: "e",
    j: "f", k: "g", l: "h", m: "i", n: "j", o: "k", p: "l", q: "m", r: "n",
    s: "o", t: "p", u: "q", v: "r", w: "b", x: "s", y: "t", z: "a"
};

//tabla inversa (código -> letra)
const llavesInversas = Object.fromEntries(
    Object.entries(llaves).map(([letra, codigo]) => [codigo, letra])
);

const patronLetras = new RegExp(Object.keys(llaves).join('|'), 'g');
//los códigos más largos van primero para que "1aEs" se reconozca completo
const patronCodigos = new RegExp(
    Object.keys(llavesInversas).sort((a, b) => b.length - a.length).join('|'),
    'g'
);

//Logica para encriptar mensaje
function encriptarMensaje(mensaje) {
    return mensaje.replace(patronLetras, (letra) => llaves[letra]);
}

//Logica para desencriptar mensaje
function desencriptarMensaje(mensaje) {
    return mensaje.replace(patronCodigos, (codigo) => llavesInversas[codigo]);
}

//un solo lugar decide qué se ve en el panel derecho: 'vacio', 'escribiendo' o 'resultado'
function mostrarPanel(estado, texto = '') {
    const hayResultado = estado === 'resultado';

    //grande mientras está vacío, pequeño al escribir y oculto con el resultado
    cargador.classList.toggle('ocultarInfo', hayResultado);
    cargador.classList.toggle('contenedor__dos__cargador--pequeno', estado === 'escribiendo');
    //solo se reescribe si cambia, para que el lector de pantalla no lo repita en cada tecla
    if (textoResultado.textContent !== texto) textoResultado.textContent = texto;
    contenedorCopiar.classList.toggle('contenedor__btnCopiarEnable', hayResultado);
    contenedorCopiar.classList.toggle('contenedor__btnCopiarDisable', !hayResultado);
}

function procesar(transformar, mensaje) {
    if (!mensaje.trim()) {
        mostrarPanel('vacio');
        return;
    }
    mostrarPanel('resultado', transformar(mensaje));
}

async function copiarAlPortapapeles() {
    let aviso = '¡Copiado!';
    try {
        await navigator.clipboard.writeText(textoResultado.textContent);
    } catch (error) {
        console.error('No se pudo copiar:', error);
        aviso = 'No se pudo copiar';
    }
    btnCopiar.textContent = aviso;
    clearTimeout(temporizadorCopiado);
    temporizadorCopiado = setTimeout(() => {
        btnCopiar.textContent = 'Copiar';
    }, 1500);
}

textArea.addEventListener('input', () => {
    if (!textArea.value.trim()) {
        mostrarPanel('vacio');
        return;
    }
    mostrarPanel('escribiendo', ultimaAccionFueEncriptar ? 'Descifrando texto' : 'Cifrando texto');
});

btnEncriptar.addEventListener('click', () => {
    ultimaAccionFueEncriptar = true;
    procesar(encriptarMensaje, textArea.value.toLowerCase());
});

btnDesencriptar.addEventListener('click', () => {
    ultimaAccionFueEncriptar = false;
    //sin toLowerCase: el código "1aEs" distingue mayúsculas
    procesar(desencriptarMensaje, textArea.value);
});

btnCopiar.addEventListener('click', copiarAlPortapapeles);
