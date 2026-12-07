import {
    initializePython,
    processBitmap
} from "./python-bridge.js";


async function testPython() {

    try {

        await initializePython();

        console.log("Carregando imagem de exemplo...");

        const response = await fetch("../exemplos/toy.bmp");

        if (!response.ok) {
            throw new Error("Imagem de exemplo não encontrada.");
        }

        const file = await response.blob();

        console.time("Processamento BFS");

        await processBitmap(file);

        console.timeEnd("Processamento BFS");

    } catch (error) {

        console.error("Erro no processamento:", error);

    }
}

testPython();