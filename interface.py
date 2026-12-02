"""Interface gráfica (pontos extras).

Permite escolher a imagem, roda a BFS e mostra a imagem com o caminho
desenhado em azul, além das setas. Também permite salvar a imagem
resultante.

Uso:
    python interface.py
"""

import os
import tkinter as tk
from tkinter import filedialog, messagebox

from PIL import Image, ImageDraw, ImageTk

from grafo import resolver, resumir_setas

TAMANHO_MAX = 640       # maior lado da imagem exibida na tela (pixels)
COR_CAMINHO = (30, 90, 255)


def desenhar_caminho(imagem, grafo, caminho, escala):
    """Devolve uma cópia ampliada da imagem com o caminho desenhado."""
    largura = max(1, round(imagem.width * escala))
    altura = max(1, round(imagem.height * escala))
    # NEAREST mantém os "quadradinhos" nítidos ao ampliar imagens pequenas.
    resultado = imagem.resize((largura, altura), Image.NEAREST)
    if not caminho:
        return resultado

    desenho = ImageDraw.Draw(resultado)
    pontos = []
    for no in caminho:
        linha, coluna = grafo.nos[no]
        pontos.append(((coluna + 0.5) * escala, (linha + 0.5) * escala))

    espessura = max(5, int(escala * 0.3))
    if len(pontos) > 1:
        desenho.line(pontos, fill=COR_CAMINHO, width=espessura, joint="curve")

    # Marca o início e o fim do caminho.
    raio = max(8, int(escala * 0.25))
    for (x, y), cor in ((pontos[0], (200, 0, 0)), (pontos[-1], (0, 140, 0))):
        desenho.ellipse((x - raio, y - raio, x + raio, y + raio), fill=cor, outline="white", width=2)
    return resultado


class Aplicacao:
    def __init__(self, janela):
        self.janela = janela
        self.janela.title("Deslocamento de equipamentos - BFS em grafo")
        self.imagem_resultado = None
        self.foto = None

        barra = tk.Frame(janela, padx=8, pady=8)
        barra.pack(fill="x")
        tk.Button(barra, text="Abrir imagem...", command=self.abrir).pack(side="left")
        self.botao_salvar = tk.Button(barra, text="Salvar resultado...", command=self.salvar, state="disabled")
        self.botao_salvar.pack(side="left", padx=6)
        self.rotulo_arquivo = tk.Label(barra, text="Nenhum arquivo selecionado", fg="gray30")
        self.rotulo_arquivo.pack(side="left", padx=10)

        self.canvas = tk.Label(janela, bg="gray85", width=80, height=24)
        self.canvas.pack(padx=8, pady=4)

        self.status = tk.Label(janela, text="", font=("Segoe UI", 11, "bold"), anchor="w")
        self.status.pack(fill="x", padx=8)

        self.texto = tk.Text(janela, height=5, wrap="word", font=("Segoe UI Symbol", 12))
        self.texto.pack(fill="both", padx=8, pady=(4, 8))
        self.texto.configure(state="disabled")

    def escrever(self, conteudo):
        self.texto.configure(state="normal")
        self.texto.delete("1.0", "end")
        self.texto.insert("1.0", conteudo)
        self.texto.configure(state="disabled")

    def abrir(self):
        arquivo = filedialog.askopenfilename(
            title="Selecione o bitmap",
            filetypes=[("Imagens", "*.bmp *.png *.gif"), ("Todos os arquivos", "*.*")],
        )
        if not arquivo:
            return
        self.rotulo_arquivo.config(text=os.path.basename(arquivo))
        self.status.config(text="Processando...", fg="black")
        self.janela.update_idletasks()

        try:
            grafo, caminho = resolver(arquivo)
            imagem = Image.open(arquivo).convert("RGB")
        except Exception as erro:
            messagebox.showerror("Erro", f"Não foi possível ler a imagem:\n{erro}")
            self.status.config(text="")
            return

        escala = TAMANHO_MAX / max(imagem.width, imagem.height)
        self.imagem_resultado = desenhar_caminho(imagem, grafo, caminho, escala)
        self.foto = ImageTk.PhotoImage(self.imagem_resultado)
        self.canvas.config(image=self.foto, width=self.foto.width(), height=self.foto.height())
        self.botao_salvar.config(state="normal")

        if grafo.origem is None:
            self.status.config(text="A imagem não tem ponto vermelho (equipamento).", fg="firebrick")
            self.escrever("")
        elif not grafo.destinos:
            self.status.config(text="A imagem não tem área verde (manutenção).", fg="firebrick")
            self.escrever("")
        elif caminho is None:
            self.status.config(text="Não é possível deslocar o equipamento.", fg="firebrick")
            self.escrever("")
        else:
            setas = grafo.caminho_em_setas(caminho)
            self.status.config(text=f"É possível deslocar o equipamento ({len(setas)} passos):", fg="darkgreen")
            texto = " ".join(setas)
            if len(setas) > 40:
                texto = f"Resumo: {resumir_setas(setas)}\n\n{texto}"
            self.escrever(texto)

    def salvar(self):
        if self.imagem_resultado is None:
            return
        arquivo = filedialog.asksaveasfilename(
            defaultextension=".png", filetypes=[("PNG", "*.png"), ("Bitmap", "*.bmp")]
        )
        if arquivo:
            self.imagem_resultado.save(arquivo)


def abrir_interface():
    janela = tk.Tk()
    Aplicacao(janela)
    janela.mainloop()


if __name__ == "__main__":
    abrir_interface()
