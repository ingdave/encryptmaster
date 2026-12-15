// Logo en SVG: con el puntero encima se "encripta" (morph de GSAP) y al quitarlo se restaura.
// Usa encriptarMensaje() de controler.js, así que se carga después de él.
(() => {
    const contenedor = document.getElementById('logo');
    const svg = contenedor.querySelector('svg');
    const grupo = svg.querySelector('g');

    const ALTO = 36;
    const ESPACIO = 9;

    // letra: [ancho, trazo] sobre una rejilla de 36 de alto
    const LETRAS = {
        1: [10, 'M0,9 L9,0 L9,36'],
        a: [32, 'M0,36 L14,0 L19,0 L32,36 M8,25 L27,25'],
        c: [30, 'M30,0 L9,0 Q0,0 0,9 L0,27 Q0,36 9,36 L30,36'],
        e: [30, 'M0,0 L30,0 M0,18 L27,18 M0,36 L30,36'],
        i: [4, 'M2,0 L2,36'],
        j: [24, 'M5,0 L24,0 L24,27 Q24,36 15,36 L9,36 Q0,36 0,27'],
        l: [24, 'M0,0 L0,36 L24,36'],
        m: [36, 'M0,36 L0,0 L18,23 L36,0 L36,36'],
        n: [30, 'M0,36 L0,0 L4,0 L26,36 L30,36 L30,0'],
        o: [30, 'M9,0 L21,0 Q30,0 30,9 L30,27 Q30,36 21,36 L9,36 Q0,36 0,27 L0,9 Q0,0 9,0 Z'],
        p: [30, 'M0,36 L0,0 L22,0 Q30,0 30,8 L30,13 Q30,21 22,21 L0,21'],
        r: [30, 'M0,36 L0,0 L22,0 Q30,0 30,8 L30,12 Q30,20 22,20 L0,20 M16,20 L30,36'],
        s: [30, 'M30,0 L9,0 Q0,0 0,9 Q0,18 9,18 L21,18 Q30,18 30,27 Q30,36 21,36 L0,36'],
        t: [30, 'M0,0 L30,0 M15,0 L15,36'],
        w: [42, 'M0,0 L9,36 L21,10 L33,36 L42,0'],
        y: [32, 'M0,0 L16,18 L32,0 M16,18 L16,36'],
    };

    // rasgos propios del logo, solo en el texto sin encriptar
    const E_CON_ESTELA = [30, 'M4,0 L30,0 M-5,18 L27,18 M-14,36 L30,36'];
    const T_ALTA = [30, 'M-4,-9 L34,-9 M15,-9 L15,36'];
    const S_BAJA = [30, 'M30,0 L9,0 Q0,0 0,9 Q0,18 9,18 L20,18 Q29,18 28,27 L27,36 Q26,45 17,45 L-3,45'];

    const palabra = [...'encryptmaster'];
    const codigos = palabra.map((letra) => encriptarMensaje(letra));

    // cada posición es una lista de glifos: la "a" encriptada ocupa cuatro ("1aEs")
    const normal = palabra.map((letra, i) => {
        if (i === 0) return [E_CON_ESTELA];
        if (letra === 't') return [T_ALTA];
        if (letra === 's') return [S_BAJA];
        return [LETRAS[letra]];
    });
    const cifrado = codigos.map((codigo) => [...codigo].map((signo) => {
        // si cambias las llaves, añade en LETRAS los signos que falten
        const [ancho, trazo] = LETRAS[signo.toLowerCase()] ?? LETRAS.i;
        // dentro de "1aEs" las minúsculas se dibujan más bajas
        const esMinuscula = codigo.length > 1 && signo !== signo.toUpperCase();
        return [ancho, esMinuscula ? escalar(trazo, .72) : trazo];
    }));

    function escalar(trazo, factor) {
        return trazo.replace(/,(-?[\d.]+)/g, (_, y) => `,${ALTO - (ALTO - y) * factor}`);
    }

    function desplazar(trazo, dx) {
        return trazo.replace(/(-?[\d.]+),/g, (_, x) => `${Number(x) + dx},`);
    }

    function anchoDe(posiciones) {
        return posiciones.flat().reduce((suma, [ancho]) => suma + ancho + ESPACIO, -ESPACIO);
    }

    const anchoTotal = Math.max(anchoDe(normal), anchoDe(cifrado));

    // devuelve un trazo por posición, con la palabra centrada
    function componer(posiciones) {
        let x = (anchoTotal - anchoDe(posiciones)) / 2;
        return posiciones.map((glifos) => glifos.map(([ancho, trazo]) => {
            const colocado = desplazar(trazo, x);
            x += ancho + ESPACIO;
            return colocado;
        }).join(' '));
    }

    svg.setAttribute('viewBox', `-32 -15 ${anchoTotal + 46} 64`);

    const trazosCifrados = componer(cifrado);
    const paths = componer(normal).map((trazo) => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', trazo);
        grupo.append(path);
        return path;
    });

    // sin GSAP (p. ej. sin conexión) el logo se queda fijo
    if (!window.gsap || !window.MorphSVGPlugin) return;
    gsap.registerPlugin(MorphSVGPlugin);

    const animacion = gsap.timeline({ paused: true });
    paths.forEach((path, i) => {
        animacion.to(path, { morphSVG: trazosCifrados[i], duration: .5, ease: 'power2.inOut' }, i * .035);
    });

    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    contenedor.addEventListener('pointerenter', () => {
        if (sinMovimiento.matches) animacion.progress(1);
        else animacion.play();
    });
    contenedor.addEventListener('pointerleave', () => {
        if (sinMovimiento.matches) animacion.progress(0);
        else animacion.reverse();
    });
})();
