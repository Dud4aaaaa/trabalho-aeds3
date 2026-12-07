
let pyodide = null;


// ========================================
// CARREGAMENTO DOS MÓDULOS PYTHON
// ========================================

async function loadPythonFile(filename) {

    const response = await fetch(`../${filename}`);

    if (!response.ok) {
        throw new Error(`Erro ao carregar ${filename}`);
    }

    const content = await response.text();

    pyodide.FS.writeFile(filename, content);

    console.log(`${filename} carregado com sucesso!`);
}


// ========================================
// INICIALIZAÇÃO DO PYTHON
// ========================================

export async function initializePython() {

    if (pyodide !== null) {
        return pyodide;
    }

    console.log("Inicializando ambiente Python...");

    pyodide = await loadPyodide();

    console.log("Python inicializado com sucesso!");

    await pyodide.loadPackage("pillow");

    console.log("Pillow carregado com sucesso!");

    // Carrega os módulos originais da Duda
    await loadPythonFile("bitmap.py");
    await loadPythonFile("grafo.py");

    return pyodide;
}


// ========================================
// PROCESSAMENTO DA IMAGEM
// ========================================

export async function processBitmap(file) {

    const python = await initializePython();

    // Converte o arquivo em um vetor de bytes
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Salva a imagem no sistema de arquivos virtual
    python.FS.writeFile("entrada.bmp", bytes);

    // Executa o algoritmo original da Duda
    const result = python.runPython(`
import json
from grafo import resolver

grafo, caminho = resolver("entrada.bmp")

resultado = {
    "encontrado": bool(caminho),
    "caminho": list(caminho) if caminho else [],
    "distancia": len(caminho) - 1 if caminho else None
}

print("Processamento concluído!")

json.dumps(resultado)
    `);

    // Retorna os resultados para o JavaScript
    return JSON.parse(result);
}
