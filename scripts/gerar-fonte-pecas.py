"""Gera src/fontes/pecas.woff2 a partir da DejaVu Sans (licença livre).

A fonte tem só 18 desenhos:
  U+2654..U+265F  os 12 símbolos Unicode de xadrez;
  U+E000..U+E005  a silhueta cheia de cada peça (rei, dama, torre, bispo, cavalo, peão),
                  usada por baixo do contorno para a peça não ficar "vazada".

Todas as peças ficam centralizadas na horizontal e apoiadas na mesma base.
Uso: pip install fonttools brotli && python scripts/gerar-fonte-pecas.py [DejaVuSans.ttf]
"""
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen, RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ORIGEM = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
EM, BASE, ALTURA_REI = 1000, 75, 850
# Proporção de cada peça: rei, dama, torre, bispo, cavalo, peão
TAMANHO = [1, 1, 0.92, 1, 0.98, 0.86]

fonte = TTFont(ORIGEM)
conjunto, mapa = fonte.getGlyphSet(), fonte.getBestCmap()


def gravar(cp):
    pen = DecomposingRecordingPen(conjunto)
    conjunto[mapa[cp]].draw(pen)
    return pen


def limites(gravacao):
    pen = BoundsPen(None)
    gravacao.replay(pen)
    return pen.bounds


def contornos(gravacao):
    atual = []
    for passo in gravacao.value:
        atual.append(passo)
        if passo[0] == "closePath":
            r = RecordingPen()
            r.value = atual
            yield r
            atual = []


def silhueta(gravacao):
    """Põe todos os contornos no mesmo sentido: o preenchimento vira a união deles."""
    saida = RecordingPen()
    for c in contornos(gravacao):
        area = AreaPen(None)
        c.replay(area)
        c.replay(ReverseContourPen(saida) if area.value > 0 else saida)
    return saida


b = limites(gravar(0x2654))
escala = ALTURA_REI / (b[3] - b[1])


def ajustar(gravacao, indice):
    k = escala * TAMANHO[indice % 6]
    x0, y0, x1, _ = limites(gravacao)
    pen = TTGlyphPen(None)
    gravacao.replay(TransformPen(pen, (k, 0, 0, k, EM / 2 - k * (x0 + x1) / 2, BASE - k * y0)))
    return pen.glyph()


glifos, cmap = {".notdef": TTGlyphPen(None).glyph()}, {}
for i in range(12):
    glifos[f"p{i}"], cmap[0x2654 + i] = ajustar(gravar(0x2654 + i), i), f"p{i}"
for i in range(6):
    glifos[f"s{i}"], cmap[0xE000 + i] = ajustar(silhueta(gravar(0x2654 + i)), i), f"s{i}"

fb = FontBuilder(EM, isTTF=True)
fb.setupGlyphOrder(list(glifos))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glifos)
fb.setupHorizontalMetrics({n: (EM, getattr(fb.font["glyf"][n], "xMin", 0)) for n in glifos})
fb.setupHorizontalHeader(ascent=EM, descent=0)
fb.setupNameTable({"familyName": "Pecas Xadrez Facil", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=EM, sTypoDescender=0, sTypoLineGap=0, usWinAscent=EM, usWinDescent=0)
fb.setupPost()
fb.font.flavor = "woff2"
fb.save("src/fontes/pecas.woff2")
