"""Gera o kit da logo do Tanque Cheio (SVGs, PNGs, favicon.ico).

Uso (a partir da raiz do projeto):  python docs/logo/gerar_kit.py

Por que um script e nao SVGs escritos a mao?
  - A logo e feita de poucas formas simples (um anel aberto, um ponteiro e um miolo).
    Escrevendo a geometria em codigo, cada numero tem um motivo documentado aqui.
  - Se uma cor mudar, regeneramos tudo de uma vez, sem esquecer nenhum arquivo.
  - O nome "TANQUE CHEIO" vira CURVAS (paths) tiradas da fonte Barlow Condensed Bold
    (licenca OFL, permite uso em logo). Assim a logo nao depende de a fonte estar
    instalada em quem abre o arquivo.
"""
import math
import subprocess
import tempfile
import time
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image

RAIZ = Path(__file__).resolve().parent
FONTE = RAIZ.parent.parent / "frontend/src/assets/fonts/barlow-condensed-700-latin.woff2"
PERFIL_EDGE = Path(tempfile.gettempdir()) / "tanque-cheio-edge"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# Cores: as mesmas do DESIGN.md do app, para a logo e a interface combinarem.
AZUL = "#1f3c88"      # plate-blue
AZUL_FUNDO = "#162b63"  # plate-blue-deep
AMBAR = "#e5a100"     # amber
PRETO = "#14161a"     # ink
BRANCO = "#ffffff"

# ---------------------------------------------------------------- simbolo
# Tela de 256 x 256. O anel e centrado em (CX, CY). CX = 134 (e nao 128) de proposito:
# como a "boca" do C fica a direita, o desenho tem menos massa desse lado; empurra-lo
# 6 unidades para a direita faz o conjunto PARECER centralizado (correcao optica).
CX, CY = 134, 128
ANGULO = math.radians(35)  # a boca do C vai de -35 a +35 graus (80 no total)


def n(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def simbolo(anel, ponteiro, pequeno=False):
    """Devolve as formas SVG do simbolo (anel + ponteiro + miolo), sem a tag <svg>."""
    def ponto(raio, sinal):
        return CX + raio * math.cos(ANGULO), CY + sinal * raio * math.sin(ANGULO)

    ext_a, ext_b = ponto(104, -1), ponto(104, 1)   # pontas do anel, raio externo
    int_a, int_b = ponto(64, -1), ponto(64, 1)     # pontas do anel, raio interno
    # Anel = fatia de "rosca" (104 de raio fora, 64 dentro => 40 de espessura).
    anel_d = (f"M{n(ext_a[0])} {n(ext_a[1])}A104 104 0 1 0 {n(ext_b[0])} {n(ext_b[1])}"
              f"L{n(int_b[0])} {n(int_b[1])}A64 64 0 1 1 {n(int_a[0])} {n(int_a[1])}Z")

    # O ponteiro e o miolo formam UMA gota: um circulo (miolo) ligado a uma ponta por duas
    # retas tangentes (que encostam no circulo sem criar quina). Por isso a forma serve de
    # ponteiro de marcador e, ao mesmo tempo, lembra uma gota de combustivel.
    # Versao pequena (16-32 px): miolo maior, senao o ponteiro some.
    comprimento, miolo = (50, 24) if pequeno else (52, 18)
    ux, uy = math.cos(ANGULO), -math.sin(ANGULO)    # direcao do ponteiro (aponta p/ "cheio")
    px, py = math.sin(ANGULO), math.cos(ANGULO)     # perpendicular
    fi = math.acos(miolo / comprimento)             # angulo do ponto de tangencia
    ponta = (CX + comprimento * ux, CY + comprimento * uy)
    t1 = (CX + miolo * (math.cos(fi) * ux + math.sin(fi) * px),
          CY + miolo * (math.cos(fi) * uy + math.sin(fi) * py))
    t2 = (CX + miolo * (math.cos(fi) * ux - math.sin(fi) * px),
          CY + miolo * (math.cos(fi) * uy - math.sin(fi) * py))
    ponteiro_d = (f"M{n(ponta[0])} {n(ponta[1])}L{n(t1[0])} {n(t1[1])}"
                  f"A{miolo} {miolo} 0 1 1 {n(t2[0])} {n(t2[1])}Z")

    return (f'<path fill="{anel}" d="{anel_d}"/>'
            f'<path fill="{ponteiro}" d="{ponteiro_d}"/>')


# Caixa que realmente contem o desenho (para recortar os logotipos sem folga).
CAIXA_X0, CAIXA_X1 = CX - 104, CX + 104 * math.cos(ANGULO)
CAIXA_Y0, CAIXA_Y1 = CY - 104, CY + 104
LARG_SIM, ALT_SIM = CAIXA_X1 - CAIXA_X0, CAIXA_Y1 - CAIXA_Y0


def svg(viewbox, corpo, titulo):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{viewbox}">'
            f"<title>{titulo}</title>{corpo}</svg>\n")


# ---------------------------------------------------------------- nome em curvas
_fonte = TTFont(FONTE)
_glifos = _fonte.getGlyphSet()
_cmap = _fonte.getBestCmap()
_upm = _fonte["head"].unitsPerEm
ALTURA_CAIXA_ALTA = _fonte["OS/2"].sCapHeight / _upm  # altura das maiusculas, em "em"
# Ajustes finos de espaco entre pares (o espaco automatico deixa "TA" aberto demais).
KERN = {("T", "A"): -0.045, ("Q", "U"): 0.0}
TRACKING = 0.10  # espacamento extra entre letras, em "em"


def texto_em_curvas(texto, altura_caixa_alta, x, baseline, centro=False):
    """Converte o texto em um unico <path>. Devolve (path_d, largura)."""
    tam = altura_caixa_alta / ALTURA_CAIXA_ALTA  # tamanho da fonte para a altura desejada
    esc = tam / _upm
    posicoes, cursor, anterior = [], 0.0, None
    for ch in texto:
        nome = _cmap[ord(ch)]
        if anterior:
            cursor += KERN.get((anterior, ch), 0.0) * tam
        posicoes.append((nome, cursor))
        cursor += _glifos[nome].width * esc + TRACKING * tam
        anterior = ch
    largura = cursor - TRACKING * tam  # sem o espaco depois da ultima letra
    x0 = x - largura / 2 if centro else x
    partes = []
    for nome, deslocamento in posicoes:
        pen = SVGPathPen(_glifos, ntos=n)
        _glifos[nome].draw(TransformPen(pen, (esc, 0, 0, -esc, x0 + deslocamento, baseline)))
        partes.append(pen.getCommands())
    return "".join(partes), largura


def logotipo_horizontal(anel, ponteiro, texto_cor):
    alt_cap = ALT_SIM * 0.46
    folga = ALT_SIM * 0.24
    x_texto = LARG_SIM + folga
    baseline = ALT_SIM / 2 + alt_cap / 2
    d, larg = texto_em_curvas("TANQUE CHEIO", alt_cap, x_texto, baseline)
    corpo = (f'<g transform="translate({n(-CAIXA_X0)} {n(-CAIXA_Y0)})">{simbolo(anel, ponteiro)}</g>'
             f'<path fill="{texto_cor}" d="{d}"/>')
    return svg(f"0 0 {n(x_texto + larg)} {n(ALT_SIM)}", corpo, "Tanque Cheio")


def logotipo_empilhado(anel, ponteiro, texto_cor):
    alt_cap = ALT_SIM * 0.34
    d1, w1 = texto_em_curvas("TANQUE", alt_cap, 0, 0)
    d2, w2 = texto_em_curvas("CHEIO", alt_cap, 0, 0)
    largura = max(w1, w2, LARG_SIM)
    meio = largura / 2
    base1 = ALT_SIM + ALT_SIM * 0.2 + alt_cap
    base2 = base1 + alt_cap * 1.3
    d1, _ = texto_em_curvas("TANQUE", alt_cap, meio, base1, centro=True)
    d2, _ = texto_em_curvas("CHEIO", alt_cap, meio, base2, centro=True)
    corpo = (f'<g transform="translate({n(meio - LARG_SIM / 2 - CAIXA_X0)} {n(-CAIXA_Y0)})">'
             f"{simbolo(anel, ponteiro)}</g>"
             f'<path fill="{texto_cor}" d="{d1}{d2}"/>')
    return svg(f"0 0 {n(largura)} {n(base2 + alt_cap * 0.03)}", corpo, "Tanque Cheio")


def icone(raio, esc, pequeno, titulo="Tanque Cheio"):
    """Quadrado azul com cantos arredondados e o simbolo claro no meio (app e favicon)."""
    sim = simbolo(BRANCO, AMBAR, pequeno)
    corpo = (f'<rect width="256" height="256" rx="{raio}" fill="{AZUL}"/>'
             f'<g transform="translate(128 128) scale({esc}) translate(-126 -128)">{sim}</g>')
    return svg("0 0 256 256", corpo, titulo)


# ---------------------------------------------------------------- arquivos
def gravar(caminho, conteudo):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    caminho.write_text(conteudo, encoding="utf-8")


def gerar_svgs():
    s = RAIZ / "svg"
    rec = f"{n(CAIXA_X0)} {n(CAIXA_Y0)} {n(LARG_SIM)} {n(ALT_SIM)}"  # recorte justo do simbolo
    gravar(s / "simbolo-cor.svg", svg(rec, simbolo(AZUL, AMBAR), "Tanque Cheio"))
    gravar(s / "simbolo-azul.svg", svg(rec, simbolo(AZUL, AZUL), "Tanque Cheio"))
    gravar(s / "simbolo-preto.svg", svg(rec, simbolo(PRETO, PRETO), "Tanque Cheio"))
    gravar(s / "simbolo-branco.svg", svg(rec, simbolo(BRANCO, BRANCO), "Tanque Cheio"))
    gravar(s / "simbolo-sobre-escuro.svg", svg(rec, simbolo(BRANCO, AMBAR), "Tanque Cheio"))
    gravar(s / "simbolo-pequeno-cor.svg", svg(rec, simbolo(AZUL, AMBAR, True), "Tanque Cheio"))
    gravar(s / "simbolo-pequeno-azul.svg", svg(rec, simbolo(AZUL, AZUL, True), "Tanque Cheio"))
    for nome, fn in (("horizontal", logotipo_horizontal), ("empilhado", logotipo_empilhado)):
        gravar(s / f"{nome}-cor.svg", fn(AZUL, AMBAR, AZUL))
        gravar(s / f"{nome}-azul.svg", fn(AZUL, AZUL, AZUL))
        gravar(s / f"{nome}-preto.svg", fn(PRETO, PRETO, PRETO))
        gravar(s / f"{nome}-branco.svg", fn(BRANCO, BRANCO, BRANCO))
        gravar(s / f"{nome}-sobre-escuro.svg", fn(BRANCO, AMBAR, BRANCO))
    gravar(s / "icone-app.svg", icone(56, 0.66, False))
    gravar(s / "favicon.svg", icone(56, 0.78, True))


def renderizar(svg_path, largura_px, destino, transparente=True):
    """Usa o Edge (sem janela) para desenhar o SVG; depois reduz com Pillow.

    Renderizamos grande (2048) e reduzimos: o Edge nao aceita janelas minusculas,
    e reduzir com LANCZOS da bordas mais limpas que desenhar direto em 16 px.
    """
    caixa = [float(v) for v in svg_path.read_text(encoding="utf-8").split('viewBox="')[1].split('"')[0].split()]
    prop = caixa[3] / caixa[2]
    grande_w = max(largura_px, 1024)  # sem exagerar: imagens muito grandes saem serrilhadas no Edge
    grande_h = round(grande_w * prop)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        html = tmp / "p.html"
        marcado = svg_path.read_text(encoding="utf-8").replace(
            "<svg ", f'<svg width="{grande_w}" height="{grande_h}" style="display:block" ', 1)
        html.write_text(f'<html><body style="margin:0;background:transparent">{marcado}</body></html>',
                        encoding="utf-8")
        bruto = tmp / "bruto.png"
        proc = subprocess.Popen(
            [EDGE, "--headless=new", "--hide-scrollbars",
             # Perfil proprio: sem isso o Edge se junta ao navegador ja aberto
             # e nunca grava o screenshot.
             f"--user-data-dir={PERFIL_EDGE}",
             "--default-background-color=00000000",
             f"--window-size={grande_w},{grande_h + 120}",
             f"--screenshot={bruto}", html.as_uri()],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        # O Edge grava o PNG e pode continuar vivo: esperamos o arquivo e encerramos.
        for _ in range(150):
            if bruto.exists() and bruto.stat().st_size > 0:
                time.sleep(0.3)
                break
            time.sleep(0.2)
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        img = Image.open(bruto).convert("RGBA").crop((0, 0, grande_w, grande_h))
    h = max(1, round(largura_px * prop))
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.resize((largura_px, h), Image.LANCZOS).save(destino)


def gerar_pngs():
    s, p, w = RAIZ / "svg", RAIZ / "png", RAIZ / "web"
    renderizar(s / "simbolo-cor.svg", 512, p / "simbolo-cor-512.png")
    renderizar(s / "simbolo-sobre-escuro.svg", 512, p / "simbolo-sobre-escuro-512.png")
    renderizar(s / "horizontal-cor.svg", 1600, p / "horizontal-cor-1600.png")
    renderizar(s / "horizontal-sobre-escuro.svg", 1600, p / "horizontal-sobre-escuro-1600.png")
    renderizar(s / "empilhado-cor.svg", 1000, p / "empilhado-cor-1000.png")
    for tam in (512, 192):
        renderizar(s / "icone-app.svg", tam, w / f"icon-{tam}.png")
    renderizar(s / "icone-app.svg", 180, w / "apple-touch-icon.png")
    for tam in (16, 32, 48):
        renderizar(s / "favicon.svg", tam, w / f"favicon-{tam}.png")
    # .ico com os 3 tamanhos dentro (navegadores antigos e o Windows usam este formato).
    base = Image.open(w / "favicon-48.png")
    base.save(w / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])


if __name__ == "__main__":
    gerar_svgs()
    gerar_pngs()
    print("Kit gerado em", RAIZ)
