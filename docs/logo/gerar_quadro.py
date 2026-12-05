"""Gera o quadro de apresentacao da logo (quadro.html + quadro.png).

Uso (a partir da raiz do projeto):  python docs/logo/gerar_quadro.py
Rode antes `python docs/logo/gerar_kit.py`, porque o quadro usa os SVGs gerados por ele.
"""
import subprocess
import time
from pathlib import Path

from PIL import Image

from gerar_kit import EDGE, PERFIL_EDGE, RAIZ

FONTES = "../../frontend/src/assets/fonts"


def svg(nome, altura=None, largura=None, extra=""):
    """Le um SVG do kit e o embute na pagina com a altura (ou largura) pedida."""
    txt = (RAIZ / "svg" / f"{nome}.svg").read_text(encoding="utf-8")
    estilo = f"height:{altura}px;" if altura else f"width:{largura}px;"
    return txt.replace("<svg ", f'<svg style="{estilo}display:block;{extra}" ', 1)


def pagina():
    return f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Tanque Cheio - quadro da logo</title>
<style>
@font-face{{font-family:"Barlow Condensed";font-weight:700;src:url({FONTES}/barlow-condensed-700-latin.woff2)}}
@font-face{{font-family:"Barlow";font-weight:400;src:url({FONTES}/barlow-400-latin.woff2)}}
@font-face{{font-family:"Barlow";font-weight:600;src:url({FONTES}/barlow-600-latin.woff2)}}
:root{{--azul:#1f3c88;--fundo-azul:#162b63;--ambar:#e5a100;--tinta:#14161a;--suave:#5a6275;--chao:#eef0f4;--linha:#d6dae3}}
*{{box-sizing:border-box}}
body{{margin:0;width:1600px;background:var(--chao);color:var(--tinta);font:400 17px/1.5 Barlow,sans-serif;padding:56px 64px 64px}}
h1,h2{{font-family:"Barlow Condensed",sans-serif;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin:0}}
h2{{font-size:26px;color:var(--azul);margin:0 0 6px}}
.sec{{margin-top:44px}} .sub{{color:var(--suave);margin:0 0 20px;max-width:70ch}}
.cabeca{{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid var(--azul);padding-bottom:22px}}
.cabeca p{{margin:0;color:var(--suave);text-align:right;font-size:15px}}
.grade{{display:grid;gap:20px}} .g3{{grid-template-columns:repeat(3,1fr)}} .g4{{grid-template-columns:repeat(4,1fr)}}
.card{{background:#fff;border:1px solid var(--linha);border-radius:12px;padding:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;min-height:200px}}
.card.az{{background:var(--azul);border-color:var(--azul)}} .card.esc{{background:var(--tinta);border-color:var(--tinta)}}
.leg{{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--suave);margin:0}}
.az .leg,.esc .leg{{color:#c9d3f0}}
.ideia{{display:grid;grid-template-columns:420px 1fr;gap:36px;align-items:center;background:#fff;border:1px solid var(--linha);border-radius:12px;padding:36px}}
.ideia ul{{margin:12px 0 0;padding:0;list-style:none}} .ideia li{{padding:10px 0;border-top:1px solid var(--linha)}}
.ideia b{{font-family:"Barlow Condensed";letter-spacing:.08em;font-size:20px;color:var(--azul)}}
.cores{{display:grid;grid-template-columns:repeat(5,1fr);gap:20px}}
.cor{{border-radius:12px;overflow:hidden;border:1px solid var(--linha);background:#fff}}
.cor i{{display:block;height:110px}} .cor div{{padding:12px 16px 14px;font-size:14px;line-height:1.5}}
.cor b{{font-family:"Barlow Condensed";letter-spacing:.1em;font-size:19px;display:block}}
.fila{{display:flex;align-items:flex-end;gap:28px}}
.pix{{image-rendering:pixelated}}
/* mockups */
.aba{{background:#dfe3ea;border-radius:10px 10px 0 0;padding:10px 14px 0;width:100%}}
.aba div{{background:#fff;border-radius:8px 8px 0 0;display:flex;align-items:center;gap:10px;padding:9px 14px;width:290px;font:600 14px Barlow}}
.aba .url{{background:#fff;border-top:1px solid var(--linha);width:100%;padding:8px 14px;color:var(--suave);font-weight:400;border-radius:0}}
.topo{{background:var(--azul);width:100%;padding:14px 22px;border-radius:10px;display:flex;justify-content:space-between;align-items:center;color:#fff}}
.topo span{{font:600 13px Barlow;letter-spacing:.14em;color:#c9d3f0}}
.fone{{width:230px;background:linear-gradient(160deg,#3a4a78,#1b2547);border-radius:34px;padding:44px 22px 30px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 14px;border:6px solid #0d1226}}
.fone .ap{{display:flex;flex-direction:column;align-items:center;gap:5px;color:#fff;font:600 11px Barlow}}
.fone .ap i{{display:block;width:52px;height:52px;border-radius:13px;background:rgba(255,255,255,.18)}}
.readme{{width:100%;background:#fff;border:1px solid var(--linha);border-radius:10px;padding:26px 28px;text-align:center}}
.readme .t{{font:600 28px "Barlow";margin:14px 0 4px;border-bottom:1px solid var(--linha);padding-bottom:10px;text-align:left}}
.readme p{{margin:8px 0 0;color:var(--suave);text-align:left;font-size:15px}}
.avatar{{width:150px;height:150px;border-radius:50%;overflow:hidden;display:block}}
.placa{{width:330px;background:#fff;border:6px solid var(--tinta);border-radius:14px;overflow:hidden}}
.placa .faixa{{background:var(--azul);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:7px 14px;font:700 17px "Barlow Condensed";letter-spacing:.2em}}
.placa .num{{font:700 76px/1 "Barlow Condensed";letter-spacing:.12em;text-align:center;padding:14px 0 12px}}
</style>
<body>
<div class="cabeca"><div>{svg("horizontal-cor", altura=84)}</div>
<p>Kit de marca &middot; versao 1<br>Cores e fonte do DESIGN.md do app</p></div>

<div class="sec"><h2>A ideia</h2>
<p class="sub">Um C de &ldquo;Cheio&rdquo; que tambem e um marcador de combustivel, com o ponteiro apontando para o cheio.</p>
<div class="ideia"><div style="display:flex;justify-content:center">{svg("simbolo-cor", altura=300)}</div>
<div><ul>
<li><b>O anel aberto</b><br>E a letra C do nome e o mostrador de um marcador. A abertura da direita e por onde o ponteiro &ldquo;sai&rdquo;.</li>
<li><b>O ponteiro em ambar</b><br>Aponta para a ponta de cima do anel: o lado do &ldquo;cheio&rdquo;. O ambar e a cor de destaque que o app ja usa.</li>
<li><b>A forma de gota</b><br>O miolo redondo ligado a ponta forma tambem uma gota de combustivel: ponteiro e gota numa forma so.</li>
<li><b>O nome</b><br>Barlow Condensed Bold, a mesma fonte dos numeros e titulos do app, desenhada em curvas.</li>
</ul></div></div></div>

<div class="sec"><h2>Cores</h2><p class="sub">Todas ja existem no app. O ambar e so destaque (o ponteiro), nunca cor de texto.</p>
<div class="cores">
<div class="cor"><i style="background:#1f3c88"></i><div><b>Azul placa</b>#1F3C88 &middot; RGB 31 60 136<br>Anel e nome</div></div>
<div class="cor"><i style="background:#162b63"></i><div><b>Azul profundo</b>#162B63 &middot; RGB 22 43 99<br>Fundos escuros, hover</div></div>
<div class="cor"><i style="background:#e5a100"></i><div><b>Ambar</b>#E5A100 &middot; RGB 229 161 0<br>Ponteiro</div></div>
<div class="cor"><i style="background:#14161a"></i><div><b>Tinta</b>#14161A &middot; RGB 20 22 26<br>Versao preta</div></div>
<div class="cor"><i style="background:#fff;border-bottom:1px solid #d6dae3"></i><div><b>Branco</b>#FFFFFF<br>Anel sobre fundo escuro</div></div>
</div></div>

<div class="sec"><h2>Versoes</h2><p class="sub">Horizontal e a principal. Empilhada para espacos quadrados. Cada uma existe em cor, azul, preta e branca.</p>
<div class="grade g3">
<div class="card">{svg("horizontal-cor", largura=380)}<p class="leg">Horizontal &middot; cor</p></div>
<div class="card az">{svg("horizontal-sobre-escuro", largura=380)}<p class="leg">Horizontal &middot; sobre azul</p></div>
<div class="card">{svg("empilhado-cor", altura=190)}<p class="leg">Empilhada &middot; cor</p></div>
<div class="card">{svg("horizontal-preto", largura=380)}<p class="leg">Uma cor &middot; preto</p></div>
<div class="card esc">{svg("horizontal-branco", largura=380)}<p class="leg">Uma cor &middot; branco</p></div>
<div class="card az">{svg("empilhado-sobre-escuro", altura=190)}<p class="leg">Empilhada &middot; sobre azul</p></div>
</div></div>

<div class="sec"><h2>Teste de tamanho</h2>
<p class="sub">Abaixo de 32 px usa-se a versao pequena (ponteiro e miolo mais grossos). A fileira de baixo e o favicon real ampliado, pixel a pixel.</p>
<div class="grade g3">
<div class="card"><div class="fila">{svg("simbolo-cor", altura=96)}{svg("simbolo-cor", altura=48)}{svg("simbolo-pequeno-cor", altura=32)}{svg("simbolo-pequeno-cor", altura=24)}{svg("simbolo-pequeno-cor", altura=16)}</div><p class="leg">96 &middot; 48 &middot; 32 &middot; 24 &middot; 16 px</p></div>
<div class="card az"><div class="fila">{svg("simbolo-sobre-escuro", altura=96)}{svg("simbolo-sobre-escuro", altura=48)}{svg("simbolo-sobre-escuro", altura=32)}{svg("simbolo-sobre-escuro", altura=24)}{svg("simbolo-sobre-escuro", altura=16)}</div><p class="leg">Sobre azul</p></div>
<div class="card"><div class="fila"><img class="pix" src="web/favicon-16.png" width="96"><img class="pix" src="web/favicon-32.png" width="96"><img class="pix" src="web/favicon-48.png" width="96"></div><p class="leg">favicon 16 &middot; 32 &middot; 48 (ampliados)</p></div>
</div></div>

<div class="sec"><h2>Na pratica</h2><p class="sub">Onde a logo vai aparecer num app web.</p>
<div class="grade g3">
<div class="card"><div class="aba"><div>{svg("favicon", altura=16)}Tanque Cheio &middot; Painel</div><div class="url">tanque-cheio.exemplo.app/painel</div></div><p class="leg">Aba do navegador</p></div>
<div class="card"><div class="topo">{svg("horizontal-sobre-escuro", altura=34)}<span>SAIR</span></div><p class="leg">Barra do app</p></div>
<div class="card"><div class="fone"><div class="ap"><i></i>Fotos</div><div class="ap"><i></i>Mapas</div><div class="ap">{svg("icone-app", altura=52, extra="border-radius:13px")}Tanque Cheio</div><div class="ap"><i></i>Notas</div><div class="ap"><i></i>Banco</div><div class="ap"><i></i>Clima</div></div><p class="leg">Tela inicial do celular</p></div>
<div class="card"><div class="readme">{svg("horizontal-cor", altura=70, extra="margin:0 auto")}<div class="t">Tanque Cheio</div><p>Diario de abastecimento com calculo de consumo (km/l) e graficos.</p></div><p class="leg">README no GitHub</p></div>
<div class="card"><div class="avatar">{svg("icone-app", altura=150)}</div><p class="leg">Avatar (recorte redondo)</p></div>
<div class="card"><div class="placa"><div class="faixa">{svg("simbolo-sobre-escuro", altura=26)}<span>BRASIL</span><span style="width:26px"></span></div><div class="num">ABC1D23</div></div><p class="leg">Placa Mercosul (tema do app)</p></div>
</div></div>
</body></html>"""


def main():
    html = RAIZ / "quadro.html"
    html.write_text(pagina(), encoding="utf-8")
    png = RAIZ / "quadro.png"
    if png.exists():
        png.unlink()
    proc = subprocess.Popen(
        [EDGE, "--headless=new", "--hide-scrollbars", f"--user-data-dir={PERFIL_EDGE}",
         "--window-size=1600,3600", f"--screenshot={png}", html.as_uri()],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(150):
        if png.exists() and png.stat().st_size > 0:
            time.sleep(0.5)
            break
        time.sleep(0.2)
    subprocess.run(["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # Recorta o fundo que sobrou embaixo (a janela e mais alta que a pagina).
    img = Image.open(png).convert("RGB")
    fundo = img.getpixel((5, img.height - 5))
    fim = img.height
    while fim > 1 and all(img.getpixel((x, fim - 1)) == fundo for x in range(0, img.width, 40)):
        fim -= 1
    img.crop((0, 0, img.width, min(img.height, fim + 64))).save(png)
    print("Quadro gerado:", png)


if __name__ == "__main__":
    main()
