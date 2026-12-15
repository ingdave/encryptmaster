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
const opcionSegura = d.getElementById('modo__Seguro');
const inputContrasena = d.getElementById('contrasena');
const textoAlerta = d.getElementById('texto__Alerta');
const notaResultado = d.getElementById('nota__Resultado');
const guiaVacia = d.getElementById('guia__Vacia');

//reutiliza los hexágonos del preloader como animación de espera del panel
d.querySelectorAll('#preloader .hexagon__group').forEach((grupo) => {
    cargador.append(grupo.cloneNode(true));
});

let temporizadorCopiado;
//cambia con cada acción o tecla, para descartar un resultado del modo seguro que llegue tarde
let turno = 0;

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

//marca invisible que distingue un texto encriptado de uno normal
const MARCA = '⁣';

//Logica para encriptar mensaje: lo que no está en la tabla (ñ, acentos, saltos de línea) se queda igual
function encriptarMensaje(mensaje) {
    return MARCA + Array.from(mensaje, (caracter) => llaves[caracter] ?? caracter).join('');
}

//Logica para desencriptar mensaje: "1aEs" es el único código de varios caracteres
function desencriptarMensaje(mensaje) {
    //sin la marca no está encriptado: se deja tal cual
    if (!mensaje.includes(MARCA)) return mensaje;
    //solo se quita una marca, así un texto encriptado dos veces se desencripta en dos pasos
    return mensaje.replace(MARCA, '').replace(/1aEs|[\s\S]/g, (codigo) => llavesInversas[codigo] ?? codigo);
}

//un solo lugar decide qué se ve en el panel derecho: 'vacio', 'escribiendo' o 'resultado'
function mostrarPanel(estado, texto = '', nota = '') {
    const hayResultado = estado === 'resultado';

    //grande mientras está vacío, pequeño al escribir y oculto con el resultado
    cargador.classList.toggle('ocultarInfo', hayResultado);
    cargador.classList.toggle('contenedor__dos__cargador--pequeno', estado === 'escribiendo');
    guiaVacia.classList.toggle('ocultarInfo', estado !== 'vacio');
    //solo se reescribe si cambia, para que el lector de pantalla no lo repita en cada tecla
    if (notaResultado.textContent !== nota) notaResultado.textContent = nota;
    if (textoResultado.textContent !== texto) textoResultado.textContent = texto;
    contenedorCopiar.classList.toggle('contenedor__btnCopiarEnable', hayResultado);
    contenedorCopiar.classList.toggle('contenedor__btnCopiarDisable', !hayResultado);
}

const hayResultado = () => contenedorCopiar.classList.contains('contenedor__btnCopiarEnable');

//dice cuál es el siguiente paso según lo que haya en el cuadro
function mostrarGuia() {
    const texto = textArea.value.trim();
    if (!texto) {
        mostrarPanel('vacio');
        return;
    }
    const conClave = texto.startsWith(PREFIJO_SEGURO);
    const accion = conClave || texto.includes(MARCA) ? 'Desencriptar' : 'Encriptar';
    const pideClave = conClave || (accion === 'Encriptar' && opcionSegura.checked);
    mostrarPanel('escribiendo', pideClave && !inputContrasena.value
        ? `Escribe la contraseña y pulsa ${accion}`
        : `Ahora pulsa ${accion}`);
}

function pedirTexto() {
    mostrarPanel('escribiendo', 'Primero escribe o pega un texto');
    textArea.focus();
}

function procesar(transformar, mensaje, nota) {
    turno++;
    if (!mensaje.trim()) {
        pedirTexto();
        return;
    }
    mostrarPanel('resultado', transformar(mensaje), nota);
}

//igual que procesar, pero con contraseña y esperando al navegador
async function procesarSeguro(transformar, mensaje) {
    const miTurno = ++turno;
    const encriptando = transformar === cifrarConContrasena;
    if (!mensaje.trim()) {
        pedirTexto();
        return;
    }
    //los avisos usan el estado 'escribiendo' para que no aparezca el botón Copiar
    if (!window.crypto?.subtle) {
        mostrarPanel('escribiendo', 'Para el modo Seguro, abre la página con HTTPS');
        return;
    }
    if (!inputContrasena.value) {
        mostrarPanel('escribiendo', `Escribe la contraseña y pulsa ${encriptando ? 'Encriptar' : 'Desencriptar'}`);
        inputContrasena.focus();
        return;
    }
    mostrarPanel('escribiendo', encriptando ? 'Encriptando…' : 'Desencriptando…');
    try {
        const resultado = await transformar(mensaje, inputContrasena.value);
        const nota = encriptando ? 'Listo. Envía la contraseña por otro medio' : 'Texto desencriptado';
        if (miTurno === turno) mostrarPanel('resultado', resultado, nota);
    } catch (error) {
        const aviso = encriptando
            ? 'No se pudo encriptar. Inténtalo de nuevo'
            : 'No se abrió: revisa la contraseña o el texto';
        console.error(aviso, error);
        if (miTurno === turno) mostrarPanel('escribiendo', aviso);
    }
}

function actualizarModo() {
    const seguro = opcionSegura.checked;
    inputContrasena.classList.toggle('ocultarInfo', !seguro);
    textoAlerta.textContent = seguro
        ? 'Sin la contraseña nadie podrá leerlo, ni tú'
        : 'No guardes secretos: cualquiera puede leerlo';
}

async function copiarAlPortapapeles() {
    let aviso = '¡Copiado!';
    try {
        await navigator.clipboard.writeText(textoResultado.textContent);
    } catch (error) {
        console.error('No se pudo copiar:', error);
        aviso = 'Cópialo a mano';
    }
    btnCopiar.textContent = aviso;
    clearTimeout(temporizadorCopiado);
    temporizadorCopiado = setTimeout(() => {
        btnCopiar.textContent = 'Copiar';
    }, 1500);
}

textArea.addEventListener('input', () => {
    turno++;
    mostrarGuia();
});

inputContrasena.addEventListener('input', () => {
    if (!hayResultado()) mostrarGuia();
});

btnEncriptar.addEventListener('click', () => {
    if (opcionSegura.checked) {
        procesarSeguro(cifrarConContrasena, textArea.value);
    } else {
        procesar(encriptarMensaje, textArea.value, 'Listo. Cópialo y envíalo');
    }
});

btnDesencriptar.addEventListener('click', () => {
    //para desencriptar manda el formato del texto, no el modo elegido
    if (textArea.value.trim().startsWith(PREFIJO_SEGURO)) {
        opcionSegura.checked = true;
        actualizarModo();
        procesarSeguro(descifrarConContrasena, textArea.value);
    } else {
        const nota = textArea.value.includes(MARCA) ? 'Texto desencriptado' : 'Este texto no está encriptado';
        procesar(desencriptarMensaje, textArea.value, nota);
    }
});

btnCopiar.addEventListener('click', copiarAlPortapapeles);
d.querySelectorAll('input[name="modo"]').forEach((opcion) => {
    opcion.addEventListener('change', () => {
        actualizarModo();
        if (!hayResultado()) mostrarGuia();
    });
});
//el navegador puede recordar el modo elegido al recargar la página
actualizarModo();

//brinco al pulsar: se aplasta, salta y cae con un segundo rebote más corto
const BRINCO = [
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(3px) scale(1.08, .86)', offset: .18 },
    { transform: 'translateY(-14px) scale(.94, 1.08)', offset: .45 },
    { transform: 'translateY(0) scale(1.05, .94)', offset: .68 },
    { transform: 'translateY(-5px) scale(.99, 1.02)', offset: .84 },
    { transform: 'translateY(0) scale(1)' },
];
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

[btnEncriptar, btnDesencriptar, btnCopiar].forEach((boton) => {
    boton.addEventListener('click', () => {
        if (sinMovimiento.matches) return;
        //'add' suma el brinco a la posición que ya tenga el botón, así no da un tirón
        boton.animate(BRINCO, { duration: 550, easing: 'ease-out', composite: 'add' });
    });
});
