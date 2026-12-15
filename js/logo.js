// Logo en SVG: con el puntero sobre la palabra se "encripta" (morph de GSAP) con una
// clave distinta cada vez, y al quitarlo se restaura.
(() => {
    const svg = document.querySelector('#logo svg');
    const grupo = svg.querySelector('g');

    const ESPACIO = 9;

    // letra: [ancho, trazo] sobre una rejilla de 36 de alto
    const LETRAS = {
        a: [32, 'M0,36 L14,0 L19,0 L32,36 M8,25 L27,25'],
        b: [30, 'M0,0 L21,0 Q29,0 29,9 Q29,18 21,18 L0,18 M21,18 Q30,18 30,27 Q30,36 21,36 L0,36 L0,0'],
        c: [30, 'M30,0 L9,0 Q0,0 0,9 L0,27 Q0,36 9,36 L30,36'],
        d: [30, 'M0,0 L20,0 Q30,0 30,10 L30,26 Q30,36 20,36 L0,36 Z'],
        e: [30, 'M0,0 L30,0 M0,18 L27,18 M0,36 L30,36'],
        f: [28, 'M28,0 L0,0 L0,36 M0,18 L22,18'],
        g: [30, 'M30,0 L9,0 Q0,0 0,9 L0,27 Q0,36 9,36 L30,36 L30,20 L17,20'],
        h: [30, 'M0,0 L0,36 M30,0 L30,36 M0,18 L30,18'],
        i: [4, 'M2,0 L2,36'],
        j: [24, 'M5,0 L24,0 L24,27 Q24,36 15,36 L9,36 Q0,36 0,27'],
        k: [30, 'M0,0 L0,36 M29,0 L0,21 M11,13 L30,36'],
        l: [24, 'M0,0 L0,36 L24,36'],
        m: [36, 'M0,36 L0,0 L18,23 L36,0 L36,36'],
        n: [30, 'M0,36 L0,0 L4,0 L26,36 L30,36 L30,0'],
        o: [30, 'M9,0 L21,0 Q30,0 30,9 L30,27 Q30,36 21,36 L9,36 Q0,36 0,27 L0,9 Q0,0 9,0 Z'],
        p: [30, 'M0,36 L0,0 L22,0 Q30,0 30,8 L30,13 Q30,21 22,21 L0,21'],
        q: [32, 'M9,0 L21,0 Q30,0 30,9 L30,27 Q30,36 21,36 L9,36 Q0,36 0,27 L0,9 Q0,0 9,0 Z M18,24 L32,39'],
        r: [30, 'M0,36 L0,0 L22,0 Q30,0 30,8 L30,12 Q30,20 22,20 L0,20 M16,20 L30,36'],
        s: [30, 'M30,0 L9,0 Q0,0 0,9 Q0,18 9,18 L21,18 Q30,18 30,27 Q30,36 21,36 L0,36'],
        t: [30, 'M0,0 L30,0 M15,0 L15,36'],
        u: [30, 'M0,0 L0,27 Q0,36 9,36 L21,36 Q30,36 30,27 L30,0'],
        v: [32, 'M0,0 L16,36 L32,0'],
        w: [42, 'M0,0 L9,36 L21,10 L33,36 L42,0'],
        x: [30, 'M0,0 L30,36 M30,0 L0,36'],
        y: [32, 'M0,0 L16,18 L32,0 M16,18 L16,36'],
        z: [30, 'M0,0 L30,0 L0,36 L30,36'],
        0: [28, 'M8,0 L20,0 Q28,0 28,9 L28,27 Q28,36 20,36 L8,36 Q0,36 0,27 L0,9 Q0,0 8,0 Z M7,27 L21,9'],
        1: [10, 'M0,9 L9,0 L9,36'],
        2: [28, 'M0,7 Q0,0 9,0 L19,0 Q28,0 28,9 Q28,18 19,18 L9,18 Q0,18 0,27 L0,36 L28,36'],
        3: [28, 'M0,0 L20,0 Q28,0 28,9 Q28,18 20,18 L7,18 M20,18 Q28,18 28,27 Q28,36 20,36 L0,36'],
        4: [30, 'M22,36 L22,0 L0,25 L30,25'],
        5: [28, 'M28,0 L0,0 L0,17 L19,17 Q28,17 28,26 L28,27 Q28,36 19,36 L0,36'],
        6: [28, 'M26,0 L9,0 Q0,0 0,9 L0,27 Q0,36 9,36 L19,36 Q28,36 28,27 Q28,18 19,18 L0,18'],
        7: [28, 'M0,0 L28,0 L10,36'],
        8: [28, 'M8,0 L20,0 Q28,0 28,9 Q28,18 20,18 L8,18 Q0,18 0,9 Q0,0 8,0 Z M8,18 Q0,18 0,27 Q0,36 8,36 L20,36 Q28,36 28,27 Q28,18 20,18'],
        9: [28, 'M28,18 L9,18 Q0,18 0,9 Q0,0 9,0 L19,0 Q28,0 28,9 L28,27 Q28,36 19,36 L2,36'],
    };

    // rasgos propios del logo, solo en el texto sin encriptar
    const E_CON_ESTELA = [30, 'M4,0 L30,0 M-5,18 L27,18 M-14,36 L30,36'];
    const T_ALTA = [30, 'M-4,-9 L34,-9 M15,-9 L15,36'];
    const S_BAJA = [30, 'M30,0 L9,0 Q0,0 0,9 Q0,18 9,18 L20,18 Q29,18 28,27 L27,36 Q26,45 17,45 L-3,45'];

    const palabra = [...'encryptmaster'];
    const normal = palabra.map((letra, i) => {
        if (i === 0) return E_CON_ESTELA;
        if (letra === 't') return T_ALTA;
        if (letra === 's') return S_BAJA;
        return LETRAS[letra];
    });

    const anchoDe = (glifos) => glifos.reduce((suma, [ancho]) => suma + ancho + ESPACIO, -ESPACIO);
    // margen de sobra: algunas claves dan palabras más anchas que la original
    const ANCHO = anchoDe(normal) + 66;

    // devuelve un trazo por letra, con la palabra centrada
    function componer(glifos) {
        let x = (ANCHO - anchoDe(glifos)) / 2;
        return glifos.map(([ancho, trazo]) => {
            const colocado = trazo.replace(/(-?[\d.]+),/g, (_, n) => `${Number(n) + x},`);
            x += ancho + ESPACIO;
            return colocado;
        });
    }

    // clave al azar: cada letra recibe un signo distinto, nunca ella misma
    function cifrarAlAzar() {
        const disponibles = Object.keys(LETRAS);
        const clave = {};
        for (const letra of new Set(palabra)) {
            let i;
            do {
                i = Math.floor(Math.random() * disponibles.length);
            } while (disponibles[i] === letra);
            [clave[letra]] = disponibles.splice(i, 1);
        }
        return palabra.map((letra) => LETRAS[clave[letra]]);
    }

    function crear(etiqueta, atributos) {
        const elemento = document.createElementNS('http://www.w3.org/2000/svg', etiqueta);
        Object.entries(atributos).forEach(([nombre, valor]) => elemento.setAttribute(nombre, valor));
        grupo.append(elemento);
        return elemento;
    }

    svg.setAttribute('viewBox', `-32 -15 ${ANCHO + 46} 64`);

    const original = componer(normal);
    const paths = original.map((trazo) => crear('path', { d: trazo }));

    // única zona sensible: un rectángulo invisible del tamaño de la palabra
    const zona = crear('rect', {
        x: (ANCHO - anchoDe(normal)) / 2 - 16,
        y: -13,
        width: anchoDe(normal) + 20,
        height: 62,
        fill: 'transparent',
    });

    // sin GSAP (p. ej. sin conexión) el logo se queda fijo
    if (!window.gsap || !window.MorphSVGPlugin) return;
    gsap.registerPlugin(MorphSVGPlugin);

    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

    // parte de la forma que haya en pantalla, aunque la animación anterior no haya terminado
    function transformar(trazos) {
        paths.forEach((path, i) => {
            gsap.to(path, {
                morphSVG: trazos[i],
                duration: sinMovimiento.matches ? 0 : .5,
                delay: sinMovimiento.matches ? 0 : i * .035,
                ease: 'power2.inOut',
                overwrite: true,
                // deja el trazo limpio para que no acumule puntos entre una clave y otra
                onComplete: () => path.setAttribute('d', trazos[i]),
            });
        });
    }

    zona.addEventListener('pointerenter', () => transformar(componer(cifrarAlAzar())));
    zona.addEventListener('pointerleave', () => transformar(original));
})();
