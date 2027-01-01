"""Reduz as fontes de texto ao que o site usa: letras do português, números, pontuação e os pesos do layout.

Cada letra a menos é um pedaço a menos para baixar antes de o texto aparecer. Se um texto novo usar um símbolo
de fora desta lista, o navegador desenha aquele símbolo com a fonte do aparelho.
Uso: pip install fonttools brotli && python scripts/reduzir-fontes.py <pasta com inter-latin.woff2 e montserrat-latin.woff2>
Os arquivos completos vêm do Google Fonts (Inter e Montserrat, conjunto latin, peso variável).
"""
import sys
from pathlib import Path
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ORIGEM, DESTINO = Path(sys.argv[1]), Path(__file__).parent.parent / "src" / "fontes"
SINAIS = "“”‘’–—…•→←×"
LETRAS = [*range(0x20, 0x7F), *range(0xA0, 0x100), *map(ord, SINAIS)]
# nome: (pesos, recursos de letra que o site liga)
FONTES = {"inter-latin": ((400, 700), ["kern", "mark", "ccmp", "locl", "calt", "tnum"]), "montserrat-latin": ((600, 900), ["kern", "mark", "ccmp", "locl", "liga"])}

for nome, (pesos, recursos) in FONTES.items():
    fonte = TTFont(ORIGEM / f"{nome}.woff2", lazy=False)
    opcoes = Options(flavor="woff2", layout_features=recursos, hinting=False, desubroutinize=True, notdef_outline=True)
    corte = Subsetter(opcoes)
    corte.populate(unicodes=LETRAS)
    corte.subset(fonte)
    fonte = instantiateVariableFont(fonte, {"wght": pesos})
    fonte.flavor = "woff2"
    fonte.save(DESTINO / f"{nome}.woff2")
    print(nome, (ORIGEM / f"{nome}.woff2").stat().st_size, "->", (DESTINO / f"{nome}.woff2").stat().st_size)
