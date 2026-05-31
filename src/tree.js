// 1. Construcción Lógica del Árbol (Se mantiene igual, es muy eficiente)
export function construirArbol(expresion) {
    const tokens = expresion.match(/\d+(\.\d+)?|\+|\-|\*|\/|\(|\)/g);
    if (!tokens) return null;

    let actual = 0;

    function procesarSumaResta() {
        let nodo = procesarMultiplicacionDivision();
        while (actual < tokens.length && (tokens[actual] === '+' || tokens[actual] === '-')) {
            let operador = tokens[actual++];
            let derecha = procesarMultiplicacionDivision();
            nodo = { valor: operador, izquierda: nodo, derecha: derecha };
        }
        return nodo;
    }

    function procesarMultiplicacionDivision() {
        let nodo = procesarFactor();
        while (actual < tokens.length && (tokens[actual] === '*' || tokens[actual] === '/')) {
            let operador = tokens[actual++];
            let derecha = procesarFactor();
            nodo = { valor: operador, izquierda: nodo, derecha: derecha };
        }
        return nodo;
    }

    function procesarFactor() {
        if (actual >= tokens.length) return null;
        let token = tokens[actual++];
        if (token === '(') {
            let nodo = procesarSumaResta();
            actual++; 
            return nodo;
        }
        return { valor: token, izquierda: null, derecha: null };
    }

    return procesarSumaResta();
}

// 2. NUEVO DIBUJO DEL ÁRBOL (Ultra Mejorado HD)
export function dibujarArbol(canvas, nodoRaiz) {
    const ctx = canvas.getContext('2d');
    
    // Soporte HD para celulares (evita que el canvas se vea borroso)
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    
    // Limpiar el lienzo
    ctx.clearRect(0, 0, rect.width, rect.height);

    function dibujarEnlaceCurvo(x1, y1, x2, y2) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        // Crear una curva suave tipo Bezier
        ctx.bezierCurveTo(x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2);
        
        ctx.strokeStyle = document.body.classList.contains('light-mode') ? '#cbd5e1' : '#334155';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();
    }

    function dibujarNodo(nodo, x, y, level, horizontalSpacing) {
        if (!nodo) return;

        const verticalSpacing = 75; // Distancia hacia abajo entre niveles
        const childY = y + verticalSpacing;

        // Primero dibujamos las rutas (líneas curvas)
        if (nodo.izquierda) {
            dibujarEnlaceCurvo(x, y, x - horizontalSpacing, childY);
            dibujarNodo(nodo.izquierda, x - horizontalSpacing, childY, level + 1, horizontalSpacing / 2);
        }
        if (nodo.derecha) {
            dibujarEnlaceCurvo(x, y, x + horizontalSpacing, childY);
            dibujarNodo(nodo.derecha, x + horizontalSpacing, childY, level + 1, horizontalSpacing / 2);
        }

        // Luego dibujamos el círculo para que quede encima de las líneas
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);

        const isOperador = ['+', '-', '*', '/'].includes(nodo.valor);
        
        // Sombra paralela elegante
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;

        // Gradientes para dar efecto 3D/Volumen
        const gradient = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, 22);
        if (isOperador) {
            gradient.addColorStop(0, '#34d399'); // Verde claro
            gradient.addColorStop(1, '#059669'); // Verde oscuro
        } else {
            gradient.addColorStop(0, '#818cf8'); // Azul claro
            gradient.addColorStop(1, '#4338ca'); // Azul oscuro
        }

        ctx.fillStyle = gradient;
        ctx.fill();

        // Quitar sombra para el texto
        ctx.shadowColor = 'transparent';

        // Bordes del círculo
        ctx.strokeStyle = document.body.classList.contains('light-mode') ? '#ffffff' : '#1e1e1e';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Texto HD centrado
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nodo.valor, x, y);
    }

    if (nodoRaiz) {
        // Comenzamos a dibujar desde arriba al centro
        dibujarNodo(nodoRaiz, rect.width / 2, 40, 1, rect.width / 3.5);
    }
}