// Cifrado real con la Web Crypto API del navegador: AES-GCM de 256 bits.
// La clave sale de la contraseña con PBKDF2, así que sin ella no se puede leer el texto.

//identifica los textos del modo seguro; el número permite cambiar el formato más adelante
const PREFIJO_SEGURO = 'EM1:';
//valor que recomienda OWASP para PBKDF2 con SHA-256: hace lento probar contraseñas
const ITERACIONES = 600000;
const LARGO_SAL = 16;
const LARGO_IV = 12;

async function derivarClave(contrasena, sal) {
    const base = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(contrasena), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: ITERACIONES },
        base,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

//devuelve el prefijo seguido de la sal, el iv y el texto cifrado en base64.
//La sal y el iv son nuevos cada vez, por eso el mismo texto nunca sale igual.
async function cifrarConContrasena(texto, contrasena) {
    const sal = crypto.getRandomValues(new Uint8Array(LARGO_SAL));
    const iv = crypto.getRandomValues(new Uint8Array(LARGO_IV));
    const clave = await derivarClave(contrasena, sal);
    const cifrado = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv }, clave, new TextEncoder().encode(texto)
    );
    const bytes = [...sal, ...iv, ...new Uint8Array(cifrado)];
    return PREFIJO_SEGURO + btoa(bytes.map((byte) => String.fromCharCode(byte)).join(''));
}

//lanza un error si la contraseña no es la correcta o si el texto fue modificado
async function descifrarConContrasena(texto, contrasena) {
    const base64 = texto.trim().slice(PREFIJO_SEGURO.length);
    const bytes = Uint8Array.from(atob(base64), (caracter) => caracter.charCodeAt(0));
    const sal = bytes.slice(0, LARGO_SAL);
    const iv = bytes.slice(LARGO_SAL, LARGO_SAL + LARGO_IV);
    const clave = await derivarClave(contrasena, sal);
    const plano = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv }, clave, bytes.slice(LARGO_SAL + LARGO_IV)
    );
    return new TextDecoder().decode(plano);
}
