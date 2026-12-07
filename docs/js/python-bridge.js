
let pyodide = null;
let initializationPromise = null;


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

    if (!initializationPromise) {

        initializationPromise = (async () => {

            console.log("Inicializando ambiente Python...");

            pyodide = await loadPyodide();

            console.log("Python inicializado com sucesso!");

            await pyodide.loadPackage("pillow");

            console.log("Pillow carregado com sucesso!");

            await loadPythonFile("bitmap.py");
            await loadPythonFile("grafo.py");

            return pyodide;

        })().catch(error => {

            initializationPromise = null;
            pyodide = null;

            throw error;
        });
    }

    return initializationPromise;
}


// ========================================
// PROCESSAMENTO DA IMAGEM
// ========================================

export async function processBitmap(file) {

    const python = await initializePython();

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    python.FS.writeFile("entrada.bmp", bytes);

    const result = python.runPython(`
import json
from grafo import resolver, resumir_setas

grafo, caminho = resolver("entrada.bmp")

setas = grafo.caminho_em_setas(caminho) if caminho else []

resultado = {
    "encontrado": caminho is not None,
    "largura": grafo.largura,
    "altura": grafo.altura,
    "vertices": len(grafo.nos),
    "caminho": list(caminho) if caminho else [],
    "distancia": len(caminho) - 1 if caminho else None,
    "setas": setas,
    "setas_resumidas": resumir_setas(setas)
}

print("Processamento concluído!")

json.dumps(resultado)
    `);

    return JSON.parse(result);
}
