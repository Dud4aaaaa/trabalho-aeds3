"""Leitura do bitmap de entrada e classificação de cada pixel.

Cada pixel é classificado em um dos tipos abaixo:
    OBSTACULO -> preto (parede, equipamento, tubulação...)
    ORIGEM    -> vermelho (posição atual do equipamento)
    DESTINO   -> verde (área de manutenção)
    LIVRE     -> qualquer outra cor (branco)
"""

from PIL import Image

LIVRE = 0
OBSTACULO = 1
ORIGEM = 2
DESTINO = 3


def classificar_cor(r, g, b):
    """Classifica uma cor RGB.

    Usamos faixas (e não cores exatas) porque imagens salvas por editores
    às vezes têm pequenas variações nas bordas dos desenhos.
    """
    if r < 100 and g < 100 and b < 100:
        return OBSTACULO
    if r > 150 and g < 100 and b < 100:
        return ORIGEM
    if g > 150 and r < 100 and b < 100:
        return DESTINO
    return LIVRE


def carregar_bitmap(caminho):
    """Lê a imagem e devolve (largura, altura, tipos).

    `tipos` é uma matriz tipos[linha][coluna] com o tipo de cada pixel.
    """
    imagem = Image.open(caminho).convert("RGB")
    largura, altura = imagem.size
    pixels = imagem.load()

    tipos = []
    for linha in range(altura):
        tipos_linha = []
        for coluna in range(largura):
            r, g, b = pixels[coluna, linha]  # o Pillow indexa por (x, y)
            tipos_linha.append(classificar_cor(r, g, b))
        tipos.append(tipos_linha)

    return largura, altura, tipos
