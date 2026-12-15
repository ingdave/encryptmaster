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

Se encriptan los caracteres imprimibles de ASCII: letras, números y signos. Cada uno se reemplaza por un código.

Minúsculas:

| a | b | c | d | e | f | g | h | i | j | k | l | m |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `1aEs` | v | w | x | y | z | c | d | e | f | g | h | i |

| n | o | p | q | r | s | t | u | v | w | x | y | z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| j | k | l | m | n | o | p | q | r | b | s | t | a |

Mayúsculas, números y signos:

```text
letra   A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
código  } ~ ! " # $ % & ' ( ) * + , - . / 0 2 3 4 5 6 7 8 9

número  0 1 2 3 4 5 6 7 8 9
código  S T U V W X Y Z [ \

signo   ! " # $ % & ' ( ) * + , - . / : ; < = > ? @ [ \ ] ^ _ ` { | } ~
código  D E F G H I J K L M N O P Q R ] ^ _ ` u { | : ; < = > ? @ A B C
```

Ejemplos:

```text
hola mundo        →  dkh1aEs iqjxk
Hola Mundo 2026!  →  &kh1aEs +qjxk USUYD
```

Ten en cuenta que:

- Se distinguen mayúsculas y minúsculas.
- El espacio, la `ñ`, las letras con acento y los saltos de línea no cambian.
- El `1` no es código de ningún carácter por sí solo, para que `1aEs` no se confunda al desencriptar.

## Tecnologías

- HTML5
- CSS3
- JavaScript, sin frameworks ni paso de compilación
- [Bootstrap 5.3.8](https://getbootstrap.com/) (solo CSS, cargado desde CDN)
- [GSAP 3.15.1](https://gsap.com/) con MorphSVGPlugin, para la animación del logo (desde CDN)