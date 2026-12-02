"""Trabalho Prático I - CSI105 Algoritmos e Estruturas de Dados III

Interação pelo terminal: pede o bitmap, monta o grafo, roda a BFS e
mostra o caminho do equipamento (ponto vermelho) até a área de
manutenção (área verde).

Uso:
    python main.py
    python main.py --gui      (abre a interface gráfica)
"""

import os
import sys

from grafo import resolver, resumir_setas

# Garante que as setas apareçam certo mesmo se a saída for redirecionada.
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def main():
    if "--gui" in sys.argv:
        from interface import abrir_interface
        abrir_interface()
        return

    arquivo = input("Informe o arquivo bitmap: ").strip().strip('"')
    if not os.path.isfile(arquivo):
        print(f"Arquivo não encontrado: {arquivo}")
        return

    print("Processando...")
    try:
        grafo, caminho = resolver(arquivo)
    except Exception as erro:  # imagem corrompida, formato inválido etc.
        print(f"Não foi possível ler a imagem: {erro}")
        return

    print(f"Grafo: {len(grafo.nos)} nós, {grafo.numero_de_arestas()} arestas")
    print()

    if grafo.origem is None:
        print("A imagem não tem ponto vermelho (equipamento).")
        return
    if not grafo.destinos:
        print("A imagem não tem área verde (manutenção).")
        return

    if caminho is None:
        print("Não é possível deslocar o equipamento até a área de manutenção.")
        return

    setas = grafo.caminho_em_setas(caminho)
    print("É possível deslocar o equipamento:")
    print(" ".join(setas))

    # Em imagens grandes o caminho tem muitos passos; mostramos um resumo.
    if len(setas) > 40:
        print()
        print(f"Resumo ({len(setas)} passos): {resumir_setas(setas)}")


if __name__ == "__main__":
    main()
