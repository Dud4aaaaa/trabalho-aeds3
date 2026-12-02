"""Gera bitmaps de teste na pasta exemplos/.

    toy.bmp          -> o exemplo do enunciado (12 x 9 pixels)
    toy_grande.bmp   -> o mesmo exemplo com cada célula de 40 x 40 pixels
    sem_caminho.bmp  -> área verde cercada por preto (não há caminho)
"""

import os

from PIL import Image

BRANCO, PRETO = (255, 255, 255), (0, 0, 0)
VERMELHO, VERDE = (255, 0, 0), (0, 255, 0)

# Mapa do enunciado: '#' preto, 'R' vermelho, 'G' verde, '.' branco
TOY = [
    ".....#....G.",
    ".#####..#...",
    ".#.....#.#..",
    ".#......#...",
    ".#..........",
    ".#...####...",
    "##...#..#...",
    ".....#..#...",
    "...R.#..#...",
]

SEM_CAMINHO = [
    ".....#..###.",
    ".#####..#G#.",
    ".#......###.",
    ".#..........",
    "...R........",
]

CORES = {".": BRANCO, "#": PRETO, "R": VERMELHO, "G": VERDE}


def salvar(mapa, arquivo, tamanho_celula=1):
    altura, largura = len(mapa), len(mapa[0])
    imagem = Image.new("RGB", (largura * tamanho_celula, altura * tamanho_celula), BRANCO)
    pixels = imagem.load()
    for l, linha in enumerate(mapa):
        for c, simbolo in enumerate(linha):
            for dy in range(tamanho_celula):
                for dx in range(tamanho_celula):
                    pixels[c * tamanho_celula + dx, l * tamanho_celula + dy] = CORES[simbolo]
    imagem.save(arquivo)
    print("gerado:", arquivo)


if __name__ == "__main__":
    os.makedirs("exemplos", exist_ok=True)
    salvar(TOY, "exemplos/toy.bmp")
    salvar(TOY, "exemplos/toy_grande.bmp", tamanho_celula=40)
    salvar(SEM_CAMINHO, "exemplos/sem_caminho.bmp")
