
import {
    initializePython,
    processBitmap
} from "./python-bridge.js";


// ========================================
// ELEMENTOS DA INTERFACE
// ========================================

const canvasContainer = document.getElementById("canvasContainer");

const zoomIn = document.getElementById("zoomIn");
const zoomOut = document.getElementById("zoomOut");
const zoomReset = document.getElementById("zoomReset");
const zoomLevel = document.getElementById("zoomLevel");

const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const uploadArea = document.getElementById("uploadArea");

const processBtn = document.getElementById("processBtn");
const resetBtn = document.getElementById("resetBtn");

const canvas = document.getElementById("imageCanvas");
const ctx = canvas.getContext("2d");

const emptyState = document.getElementById("emptyState");
const statusBar = document.getElementById("statusBar");

const dimensions = document.getElementById("dimensions");
const executionTime = document.getElementById("executionTime");
const distance = document.getElementById("distance");


// ========================================
// ESTADO DA APLICAÇÃO
// ========================================

let zoom = 1;

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 50;

let selectedFile = null;
let processingResult = null;
let isProcessing = false;


// ========================================
// ATUALIZAÇÃO DO STATUS
// ========================================

function setStatus(message, type = "") {

    statusBar.textContent = message;
    statusBar.className = "status-bar";

    if (type) {
        statusBar.classList.add(type);
    }
}


// ========================================
// CARREGAMENTO DA IMAGEM
// ========================================

async function selectFile(file) {

    if (!file || isProcessing) {
        return;
    }

    if (!file.name.toLowerCase().endsWith(".bmp")) {

        setStatus(
            "Selecione uma imagem no formato BMP.",
            "error"
        );

        return;
    }

    selectedFile = null;
    processingResult = null;

    processBtn.disabled = true;

    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {

        selectedFile = file;

        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;

        ctx.drawImage(image, 0, 0);

        canvas.hidden = false;
        emptyState.hidden = true;

        fitImage();

        fileName.textContent = file.name;

        dimensions.textContent =
            `${canvas.width} × ${canvas.height}`;

        executionTime.textContent = "—";
        distance.textContent = "—";

        processBtn.disabled = false;
        resetBtn.disabled = false;

        setStatus(
            "Imagem carregada. Clique em Processar imagem.",
            "success"
        );

        URL.revokeObjectURL(url);
    };

    image.onerror = () => {

        URL.revokeObjectURL(url);

        resetInterface();

        setStatus(
            "Não foi possível visualizar a imagem.",
            "error"
        );
    };

    image.src = url;
}


// ========================================
// SELEÇÃO PELO BOTÃO
// ========================================

fileInput.addEventListener("change", (event) => {

    selectFile(event.target.files[0]);

});


// ========================================
// ARRASTAR E SOLTAR
// ========================================

uploadArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    if (!isProcessing) {
        uploadArea.classList.add("dragover");
    }

});

uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("dragover");

});

uploadArea.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadArea.classList.remove("dragover");

    if (!isProcessing) {
        selectFile(event.dataTransfer.files[0]);
    }

});


// ========================================
// PROCESSAMENTO PYTHON
// ========================================

processBtn.addEventListener("click", async () => {

    if (!selectedFile || isProcessing) {
        return;
    }

    isProcessing = true;
    processingResult = null;

    processBtn.disabled = true;
    resetBtn.disabled = true;
    fileInput.disabled = true;

    distance.textContent = "—";
    executionTime.textContent = "—";

    setStatus(
        "Inicializando ambiente Python...",
        "processing"
    );

    try {

        await initializePython();

        setStatus(
            "Executando algoritmo BFS...",
            "processing"
        );

        // Permite atualizar a interface
        await new Promise(
            resolve => setTimeout(resolve, 50)
        );

        const start = performance.now();

        // Recebe os resultados do Python
        const result = await processBitmap(selectedFile);

        const end = performance.now();

        processingResult = result;

        console.log("Resultado recebido:", result);
        console.log("Caminho encontrado:", result.caminho);
        console.log("Distância:", result.distancia);

        // Atualiza o tempo de execução
        executionTime.textContent =
            `${(end - start).toFixed(2)} ms`;

        // Atualiza a distância
        distance.textContent = result.encontrado
            ? `${result.distancia} passos`
            : "Sem caminho";

        // Atualiza o status
        if (result.encontrado) {
            
            drawPath(result.caminho);

            setStatus(
                `Menor caminho encontrado! ${result.distancia} passos.`,
                "success"
            );

        } else {

            setStatus(
                "Não existe caminho entre a origem e o destino.",
                "error"
            );

        }

    } catch (error) {

        console.error(error);

        setStatus(
            "Erro durante o processamento da imagem.",
            "error"
        );

    } finally {

        isProcessing = false;

        processBtn.disabled = false;
        resetBtn.disabled = false;
        fileInput.disabled = false;

    }
});


// ========================================
// LIMPAR INTERFACE
// ========================================

function resetInterface() {

        zoom = 1;

    canvas.style.width = "";
    canvas.style.height = "";

    zoomLevel.textContent = "100%";

    selectedFile = null;
    processingResult = null;

    fileInput.value = "";

    fileName.textContent = "Nenhum arquivo selecionado";

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    canvas.hidden = true;
    emptyState.hidden = false;

    dimensions.textContent = "—";
    executionTime.textContent = "—";
    distance.textContent = "—";

    processBtn.disabled = true;
    resetBtn.disabled = true;

    setStatus("Aguardando arquivo de entrada...");
}

resetBtn.addEventListener("click", resetInterface);

// ========================================
// DESENHAR O CAMINHO ENCONTRADO
// ========================================

function drawPath(path) {

    ctx.fillStyle = "#2563eb";

    // Preserva os pixels de origem e destino
    for (let i = 1; i < path.length - 1; i++) {

        const vertex = path[i];

        const x = vertex % canvas.width;
        const y = Math.floor(vertex / canvas.width);

        ctx.fillRect(x, y, 1, 1);
    }
}

// ========================================
// CONTROLE DE ZOOM E ESCALA
// ========================================

function updateZoom() {

    canvas.style.width = `${canvas.width * zoom}px`;
    canvas.style.height = `${canvas.height * zoom}px`;

    zoomLevel.textContent = `${Math.round(zoom * 100)}%`;
}


// Ajusta a imagem automaticamente ao espaço disponível
function fitImage() {

    if (!selectedFile) return;

    const availableWidth = canvasContainer.clientWidth - 40;
    const availableHeight = canvasContainer.clientHeight - 40;

    const scaleX = availableWidth / canvas.width;
    const scaleY = availableHeight / canvas.height;

    zoom = Math.max(
        MIN_ZOOM,
        Math.min(scaleX, scaleY, MAX_ZOOM)
    );

    updateZoom();
}


// Aumentar zoom
zoomIn.addEventListener("click", () => {

    if (!selectedFile) return;

    zoom = Math.min(zoom * 1.25, MAX_ZOOM);

    updateZoom();
});


// Diminuir zoom
zoomOut.addEventListener("click", () => {

    if (!selectedFile) return;

    zoom = Math.max(zoom / 1.25, MIN_ZOOM);

    updateZoom();
});


// Restaurar enquadramento
zoomReset.addEventListener("click", () => {

    fitImage();
});