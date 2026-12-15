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

//los 95 caracteres imprimibles de ASCII, del espacio a "~"
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));

//diccionario reemplazable para mejores cifrados.
//Cada letra necesita un código distinto.
const letras = {
    a: "1aEs", b: "v", c: "w", d: "x", e: "y", f: "z", g: "c", h: "d", i: "e",
    j: "f", k: "g", l: "h", m: "i", n: "j", o: "k", p: "l", q: "m", r: "n",
    s: "o", t: "p", u: "q", v: "r", w: "b", x: "s", y: "t", z: "a"
};

//mayúsculas, números y signos se reparten entre los símbolos que las letras no usan.
//El "1" se reserva para que "1aEs" no se confunda, y el espacio no cambia.
const resto = ASCII.filter((caracter) => caracter !== ' ' && !(caracter in letras));
const usados = new Set([' ', '1', ...Object.values(letras)]);
const libres = ASCII.filter((caracter) => !usados.has(caracter));

const llaves = {
    ...letras,
    //desplazados media lista para que ninguno quede igual
    ...Object.fromEntries(resto.map((caracter, i) => [caracter, libres[(i + 34) % libres.length]]))
};

//tabla inversa (código -> carácter)
const llavesInversas = Object.fromEntries(
    Object.entries(llaves).map(([caracter, codigo]) => [codigo, caracter])
);

//Logica para encriptar mensaje: lo que no está en la tabla (ñ, acentos, saltos de línea) se queda igual
function encriptarMensaje(mensaje) {
    return Array.from(mensaje, (caracter) => llaves[caracter] ?? caracter).join('');
}

//Logica para desencriptar mensaje: "1aEs" es el único código de varios caracteres
function desencriptarMensaje(mensaje) {
    return mensaje.replace(/1aEs|[\s\S]/g, (codigo) => llavesInversas[codigo] ?? codigo);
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
    procesar(encriptarMensaje, textArea.value);
});

btnDesencriptar.addEventListener('click', () => {
    ultimaAccionFueEncriptar = false;
    procesar(desencriptarMensaje, textArea.value);
});

btnCopiar.addEventListener('click', copiarAlPortapapeles);
