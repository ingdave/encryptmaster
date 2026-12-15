# EncryptMaster

Aplicación web para encriptar y desencriptar texto desde el navegador. Todo se procesa en tu equipo: el texto no se envía a ningún servidor.

**[Abrir la aplicación](https://ingdave.github.io/EncryptMaster/)**

> [!WARNING]
> EncryptMaster es un proyecto de práctica. Usa una sustitución de letras fija y visible en el código, así que **no protege información sensible** como contraseñas o datos personales.

## Características

- Encriptado y desencriptado de texto.
- Botón para copiar el resultado, con aviso de confirmación.
- Animación de hexágonos al cargar y mientras escribes.
- Logo en SVG que se encripta al pasar el puntero.
- Diseño adaptable a escritorio y móvil.
- Etiquetas para lectores de pantalla.

## Cómo se usa

1. Escribe o pega tu texto en el cuadro.
2. Pulsa **Encriptar** o **Desencriptar**.
3. Pulsa **Copiar** para llevar el resultado al portapapeles.

## Cómo funciona el cifrado

Cada letra se reemplaza por un código:

| a | b | c | d | e | f | g | h | i | j | k | l | m |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `1aEs` | v | w | x | y | z | c | d | e | f | g | h | i |

| n | o | p | q | r | s | t | u | v | w | x | y | z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| j | k | l | m | n | o | p | q | r | b | s | t | a |

Ejemplo:

```text
hola mundo  →  dkh1aEs iqjxk
```

Ten en cuenta que:

- Al encriptar, las mayúsculas se convierten en minúsculas.
- Los espacios, números, signos, la `ñ` y las letras con acento no cambian.
- Al desencriptar sí se distinguen mayúsculas: el código `1aEs` debe escribirse exactamente así.

## Tecnologías

- HTML5
- CSS3
- JavaScript, sin frameworks ni paso de compilación
- [Bootstrap 5.3.8](https://getbootstrap.com/) (solo CSS, cargado desde CDN)
- [GSAP 3.15.1](https://gsap.com/) con MorphSVGPlugin, para la animación del logo (desde CDN)