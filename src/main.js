import './style.css';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { construirArbol, dibujarArbol } from './tree.js';
// Importamos SweetAlert2
import Swal from 'sweetalert2';

defineCustomElements(window);

const btnCamera = document.getElementById('btnCamera');
const btnGallery = document.getElementById('btnGallery');
const btnSolve = document.getElementById('btnSolve');
const formulaInput = document.getElementById('formulaInput');
const scanOverlay = document.getElementById('scanOverlay');
const scanStatus = document.getElementById('scanStatus');
const canvas = document.getElementById('treeCanvas');
const btnTheme = document.getElementById('btnTheme');

// Cambiar Tema y redibujar árbol si ya existe
btnTheme.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    btnTheme.querySelector('i').classList.toggle('bx-sun');
    btnTheme.querySelector('i').classList.toggle('bx-moon');
    
    // Si ya hay una fórmula, redibujar el árbol para actualizar los colores
    if (formulaInput.value && !btnSolve.disabled) {
        btnSolve.click(); 
    }
});

// Función de procesamiento
async function procesarImagen(fuente) {
    btnCamera.disabled = true;
    btnGallery.disabled = true;
    btnSolve.disabled = true;

    try {
        const image = await Camera.getPhoto({
            quality: 90,
            allowEditing: false,
            resultType: CameraResultType.Base64,
            source: fuente 
        });

        scanOverlay.classList.remove('hidden');
        scanStatus.innerText = "IA Analizando píxeles...";

        if (!window.Tesseract) throw new Error("Tesseract no cargó");
        const worker = await window.Tesseract.createWorker('eng');
        await worker.setParameters({
            tessedit_char_whitelist: '0123456789+-*/().',
        });

        const { data: { text } } = await worker.recognize(`data:image/jpeg;base64,${image.base64String}`);
        await worker.terminate();

        let cleanText = text.replace(/\s+/g, '')
                            .replace(/[xX]/g, '*')
                            .replace(/[^0-9+\-*/().]/g, '');

        if (!cleanText) {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'No se detectó una ecuación matemática clara. Intenta acercar la imagen.',
                confirmButtonColor: '#4f46e5'
            });
            return;
        }

        const resultadoNumerico = new Function('return ' + cleanText)();
        const resultadoFinal = Number.isInteger(resultadoNumerico) ? resultadoNumerico : resultadoNumerico.toFixed(2);

        formulaInput.value = cleanText;
        btnSolve.disabled = false; 

        // SWEETALERT2: Ventana Modal Premium
        const isLight = document.body.classList.contains('light-mode');
        Swal.fire({
            icon: 'success',
            title: '¡Cálculo Exitoso!',
            html: `
                <div style="font-size: 1.1rem; color: ${isLight ? '#64748b' : '#9ca3af'};">Fórmula detectada:</div>
                <div style="font-family: monospace; font-size: 1.5rem; margin-top: 5px;">${cleanText}</div>
                <hr style="border: 1px solid ${isLight ? '#e2e8f0' : '#334155'}; margin: 15px 0;">
                <div style="font-size: 1.1rem; color: ${isLight ? '#64748b' : '#9ca3af'};">Resultado Final:</div>
                <div style="font-size: 3rem; font-weight: bold; color: #10b981; margin-top: 5px;">${resultadoFinal}</div>
            `,
            background: isLight ? '#ffffff' : '#1e1e1e',
            color: isLight ? '#1e293b' : '#f3f4f6',
            confirmButtonText: 'Dibujar Árbol',
            confirmButtonColor: '#10b981',
            allowOutsideClick: false
        }).then((result) => {
            if (result.isConfirmed) {
                btnSolve.click(); // Simula el clic en el botón de dibujar el árbol automáticamente
            }
        });

    } catch (error) {
        if (!error.message.includes("User cancelled")) {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Ocurrió un problema al leer la imagen.', confirmButtonColor: '#4f46e5' });
        }
    } finally {
        scanOverlay.classList.add('hidden');
        btnCamera.disabled = false;
        btnGallery.disabled = false;
    }
}

btnCamera.addEventListener('click', () => procesarImagen(CameraSource.Camera));
btnGallery.addEventListener('click', () => procesarImagen(CameraSource.Photos));

btnSolve.addEventListener('click', () => {
    const formula = formulaInput.value;
    if (formula) {
        const arbol = construirArbol(formula);
        dibujarArbol(canvas, arbol);
    }
});