/**
 * Posições de partidas reais, do banco de exercícios do Lichess (licença CC0, de uso livre).
 * Arquivo gerado: as posições foram escolhidas por tema, nota de dificuldade e clareza, e cada resposta foi conferida
 * por um motor de xadrez. Uma por linha: golpe | posição | último lance do adversário | solução.
 */

/** Por tema e dificuldade: f de fácil, m de médio, d de difícil. Do mais fácil ao mais difícil. */
export const BANCO: Record<string, string> = {
  'triplo-f': `g|8/8/4R3/4ppkn/8/6p1/4K1B1/8 b - -|b6e6|h5f4 e2f3 f4e6
g|8/4q1k1/6P1/Q3p2K/3r1p1N/4p3/8/8 w - -|d7e7|h4f5 g7f6 f5e7`,
  'triplo-m': `g|8/3Q1p1p/p2p2k1/2rPrp2/8/8/PP4PP/6K1 w - -|e8e5|d7d6 f7f6 d6c5
g|r7/6pk/1P5p/2Rp2q1/3Ppn2/6Q1/5PP1/2R3K1 b - -|e3g3|f4e2 g1h2 e2g3
g|6k1/2pq2pp/p1Rb4/3rp3/4N3/P5Q1/5P1P/6K1 w - -|b5d5|e4f6 g8f7 f6d7
g|6k1/p4rp1/1p6/3p1q2/1P2prN1/P7/6Q1/6RK w - -|e5f5|g4h6 g8h7 h6f5
g|4r2k/ppq3p1/8/5Q2/4p1n1/P6P/1P4P1/4R2K w - -|f6g4|f5h5 g4h6 h5e8
g|2r3k1/1p4rp/pb2p3/2p2q2/8/1B1p2R1/PP4PP/4Q2K w - -|e7g7|b3e6 g8f8 e6f5`,
  'triplo-d': `g|4r3/pp3pkp/3q4/2n1NQPn/2p5/2Pp2PK/PP6/3R4 w - -|e6c5|f5f7 g7h8 f7e8
g|3r4/pp2Bnk1/4Qpb1/6q1/7p/1P4bP/P5B1/5R1K w - -|e5f7|e7f6 g7h6 f6g5
g|6k1/pp4pp/8/1qp5/2pPpP1b/7P/PPQKB3/5r2 w - -|f2f1|e2c4 g8f8 c4b5
g|2k2qr1/2p5/pp6/2bNQ3/3nP3/7P/PP3PP1/2R1R1K1 b - -|h5e5|d4f3 g1f1 f3e5
g|r1b1k2r/1pp3p1/1p3p2/4q2p/4P2B/1Q5P/P3B1P1/2R2K1R b kq -|d1b3|e5f4 f1g1 f4c1
g|1r6/1r2p3/2ppbpk1/6pq/4P2p/P4R2/1PP1N1QP/1K4R1 w - -|f8b8|e2f4 g6h6 f4h5`,
  'duplocheque-f': `m|5rk1/5R1p/5Kp1/4P3/2Q2P2/8/5q2/1q6 w - -|b2b1q|f7f8 g8f8 c4f7
m|3r1r2/2p2B2/p3RP2/1p6/1Pkp4/P7/2P4K/8 w - -|c5c4|e6c6
m|3R1N1k/1p4p1/p6p/7P/6r1/5r2/2K5/8 w - -|h7h8|f8g6 h8h7 d8h8
m|6k1/8/2Qp2q1/1p4b1/8/2PP3P/1P6/5NK1 b - -|g2h3|g5e3 g1h1 g6g1
m|8/1pr1rp2/7p/1R1B3k/4PK1P/8/8/8 w - -|g6h5|d5f7 h5h4 b5h5
m|7k/1r3qp1/5p2/2nP4/4PPPN/3P4/6K1/7R w - -|h7h8|h4g6 h8g8 h1h8`,
  'duplocheque-m': `m|Q3N1k1/5p1p/1p4p1/p1b1P3/5PP1/3p1K1P/2q5/8 w - -|g7g8|e8f6 g8g7 a8g8 g7h6 g8h7
m|3rr3/pp3p2/5P2/3PPbkp/8/1P6/P2R3K/2B5 w - -|g8e8|d2g2 g5h4 c1g5
m|6rk/p1npnB1P/b1p1p3/1p6/7R/8/P4PP1/5K2 w - -|a8g8|h7g8q
m|rr4k1/5pp1/6p1/b2N4/5PP1/1p5P/4R1B1/K2R4 b - -|c2e2|a5c3 a1b1 a8a1
m|8/p2b2pk/2p4p/1p2p3/3qN3/P2Q3P/6PK/8 w - -|b2d4|e4f6 h7h8 d3h7
m|8/7R/8/5B2/1B2p3/1PP1bkP1/2r2r1P/5RK1 b - -|h3f5|f2f1 g1f1 c2c1`,
  'duplocheque-d': `m|Q2r4/1ppk1p2/4rn1p/6p1/4P3/2qB2P1/P1P3PP/1K1R4 w - -|c8d7|d3b5 d7e7 a8d8
m|r7/1b1n2pk/p1p1p1Np/1p6/2Pq4/1P6/P1Q3PP/5R1K w - -|h8h7|g6f8 h7h8 c2h7
m|5rkb/5p1p/1q1p2P1/8/p2pP3/1B1P3b/1PP4P/R5RK w - -|d7h3|g6f7
m|5k2/6p1/b1pq3p/p1p1n2Q/3p4/1P1P3P/PBP3PK/5R2 b - -|a1f1|e5f3 h2h1 d6h2
m|3N1kr1/p4p1p/Pp1b4/8/8/2B3pb/1PP1BP1P/R2R2K1 b - -|c6d8|g3h2 g1h1 h3g2
m|r4r1k/p2npp2/6p1/3pP3/qp4PB/1N6/PPP5/1K5R w - -|g8h8|h4f6 h8g8 h1h8`,
  'sufocado-f': `m|kn2Nq2/pp2p3/4B3/8/3b4/8/P5PK/3b4 w - -|f2f8|e8c7
m|6rk/6pp/7N/8/2p2P1P/6B1/2q3PK/8 w - -|e8g8|h6f7
m|8/8/2Q5/6Nk/1p3P1p/7n/PP4PP/6RK b - -|e1g1|h3f2
m|6rk/6pp/7N/r4p2/3P4/6P1/5PKP/8 w - -|a8g8|h6f7
m|6rk/6pp/1q5N/r1P5/8/8/5PPP/2R3K1 w - -|f8g8|h6f7
m|2b5/p1Q5/kp6/8/8/3n4/P5PP/3r2BK b - -|e3g1|d3f2`,
  'sufocado-m': `m|7k/pp3Rpp/3N1n2/8/8/P2r4/1P2rPKP/8 w - -|e8e2|f7f8 f6g8 d6f7
m|rr4k1/4Qpp1/7p/8/p7/6Pn/6PP/R5RK b - -|f1g1|h3f2
m|1k1r4/pppn4/4N3/8/P1QP1p2/2PK4/6P1/4q3 w - -|f2e1|c4c7 b8a8 c7d8 d7b8 e6c7
m|4r3/pp2p2Q/1k6/5nB1/8/1B5n/P5PP/6RK b - -|b1g1|h3f2
m|krn2b2/1p1r3p/1Q3p2/3P3K/2N3P1/7P/8/8 w - -|d6c8|b6a5 c8a7 c4b6
m|7k/pp4pp/3N4/2p1r1bP/6K1/1b6/PP6/5R2 w - -|c2b3|f1f8 b3g8 d6f7`,
  'sufocado-d': `m|1r2r2k/2p3pp/p4b2/1p4N1/8/Pq6/2P1RPPP/4R1K1 w - -|f7b3|e2e8 b8e8 e1e8 b3g8 g5f7
m|5r2/1pN3k1/pQ1p1qp1/8/4P1n1/8/PPP3PP/R4B1K b - -|c4f1|f6f1 a1f1 f8f1 b6g1 g4f2
m|5rk1/1q4b1/p2p2pp/2pPp3/N1P1n1Q1/1P2B3/6PP/R1N4K b - -|e2g4|f8f1 e3g1 e4f2
m|r4rk1/pp3Npp/2p1Q3/3p2B1/2PP4/2P5/P3KPqP/8 w - -|h8g8|f7h6 g8h8 e6g8 f8g8 h6f7
m|2r1r2k/p2qbQpp/7N/1p6/4N3/1P5P/P1b1q1P1/5RK1 w - -|d1e2|f7g8 e8g8 h6f7
m|r3k2r/q4ppp/p7/1p1QP3/1P6/8/P4nPP/R1B2RK1 b kq -|h1g1|f2h3 g1h1 a7g1 f1g1 h3f2`,
  'presa-f': `x|1b6/8/1PP3p1/4k2p/1K3p1P/8/8/8 w - -|f5f4|c6c7 b8c7 b6c7
x|4b3/7k/2p1K1p1/2P3P1/1p6/8/1P6/8 w - -|g7h7|e6e7 e8f7 e7f7
x|8/4K3/7p/3P4/8/1kp3P1/1p6/1B6 b - -|d6e7|c3c2 b1c2 b3c2
x|8/7p/6p1/4BkP1/5P1n/8/5K2/8 w - -|e6f5|f2g3 f5e4 g3h4
x|8/7b/6p1/2kp1pPN/8/2P4P/3K4/8 w - -|g7g6|h5f6 h7g8 f6g8
x|1b6/1P6/2K5/2P1k3/R7/2r5/8/8 w - -|d4e5|a4a8 e5d4 a8b8`,
  'presa-m': `x|6R1/1p3k1p/3p1q2/1PpPp3/4P3/5P2/6K1/2B5 w - -|e8f7|c1g5 f7g8 g5f6
x|8/4kp2/4pRp1/1p2P3/p1pP4/P1P2Kn1/1P6/8 b - -|e2f3|g3h5 f3g4 h5f6
x|8/p3bpk1/2p5/2p1P1p1/2P3r1/4K1P1/P1R2B2/8 w - -|f4g4|e3f3 g4d4 f2d4
x|8/1p1k4/p3p3/3pPp1p/P4P1r/7P/1P3K2/2R5 w - -|g4h4|f2g3 h4g4 h3g4
x|2k5/ppp2p2/8/3P2p1/3B3q/4PP2/PP4K1/3R4 w - -|e4h4|d1h1 h4h1 g2h1
x|q5k1/p3pp2/6bQ/5r2/5P2/PR6/3P2P1/5RK1 b - -|b2b3|f5h5 f1b1 h5h6`,
  'presa-d': `x|r6k/ppp1q2p/5bpQ/3pP3/3P4/2PB3P/P1P5/R5K1 b - -|f4e5|f6g5 h6g5 e7g5
x|4k3/2p2pp1/1p2p2p/p3P3/PbP1r3/1P1R2B1/5PPP/5K2 w - -|c5b4|f2f3 e4c4 b3c4
x|r5k1/1pp2p2/3p1p1p/8/3PP1rP/1BP3Pb/P2N4/R5K1 w - -|g7g4|g1h2 g4g7 h2h3
x|5rk1/3pqp2/2p1p1pQ/r7/p2PNP2/8/P5PP/R4RK1 b - -|f2f4|a5h5 h6g5 h5g5
x|6r1/p4q1k/2ppp2p/1p2p3/4Pp1N/3P3Q/PPP4K/5R2 b - -|g4h3|g8g3 h3g3 f4g3
x|r5k1/p4pbp/1p2b1p1/8/4NBPq/3R3P/P1B2P2/1R4K1 w - -|b7b6|f4g5 h4g5 e4g5`,
  'defensor-f': `p|8/p5pp/1pR2nk1/3r4/P1KP4/B7/7P/8 w - -|d7d5|c6f6 g7f6 c4d5
p|8/p4pk1/1p4p1/4p3/3qn3/5BP1/PQ3PK1/8 w - -|c4d4|b2d4 e5d4 f3e4
p|8/8/8/1p6/3K3p/1N1R3P/k5P1/3r4 b - -|c5b3|d1d3 d4d3 a2b3
p|8/3r4/5k2/p3n3/2KP2B1/P7/8/8 w - -|d3e5|d4e5 f6e5 g4d7
p|8/8/6k1/5r2/1pp3P1/4K1R1/P4r2/8 w - -|f4f5|g4f5 g6f5 e3f2
p|R7/5pkp/6p1/4n3/1P2r3/3B1b2/1B1b3P/5K2 w - -|f4d2|d3e4 f3e4 b2e5`,
  'defensor-m': `p|1Q2q1k1/p2N2p1/1p3n1p/1Pr5/8/7P/5PPK/8 w - -|f7e8|d7f6 g7f6 b8e8
p|8/8/5pkp/2Q3p1/1p1P4/2q3PP/5P2/r1R3K1 w - -|a2a1|c5c3 b4c3 c1a1
p|8/p7/4pkn1/2p2p1p/5r2/1PP1KPR1/P1B5/8 w - -|g5f6|g3g6 f6g6 e3f4
p|8/5p2/rR1k1p1p/P3p3/2b5/1N5P/5PPK/8 b - -|b5b6|a6b6 a5b6 c4b3
p|8/7p/6p1/1k2pp2/1P1b4/1R1K1P1P/1rN3P1/8 w - -|a2b2|c2d4 e5d4 b3b2
p|8/5pk1/4pqpp/R7/r7/P1Q3PP/4NPK1/8 b - -|d3c3|f6c3 e2c3 a4a5`,
  'defensor-d': `p|r2r4/pp3p2/1bp1k2p/4p3/1P2P3/P2RN3/2P3PP/2K4R b - -|d5e3|d8d3 c2d3 b6e3
p|1r3r1k/6Rp/2q5/2p1PN2/1pPpQn2/1P5P/5PP1/4R1K1 b - -|d3e4|c6e4 e1e4 f8f5
p|b2r2k1/4bppp/4pn2/2P5/2p5/5NP1/1P1BPPBP/5RK1 b - -|d4c5|a8f3 g2f3 d8d2
p|3r1bk1/5pp1/p1Q2q1p/1pn5/3R4/1P3NP1/P4PBP/6K1 w - -|d6f8|c6f6 g7f6 d4d8
p|r2q2k1/1pp2p2/p2p1p2/4r3/3Bb2Q/N1P5/PP4PP/3R2K1 w - -|e8e5|d4e5 f6e5 h4e4
p|r5rk/5qRp/n1p2n1Q/1p6/p7/P7/bPP2P1P/2KR4 w - -|c7f7|g7f7 a2f7 h6f6`,
  'desvio-f': `v|6n1/1p3kPK/8/p3Pp2/8/8/8/8 w - -|e7f7|e5e6 f7e6 h7g8
v|3r2k1/p2R3p/1p2n1pP/8/1B6/8/r7/3K1R2 w - -|c8d8|d7d8 e6d8 f1f8
v|k2r4/1p6/p2q2p1/8/8/P7/1P6/K1RQ4 w - -|e6d6|c1c8 d8c8 d1d6
v|1Q3qk1/5pp1/4b2p/3p4/8/3BP2P/5PP1/6K1 w - -|c5f8|d3h7 g8h7 b8f8
v|8/8/1n6/1P4p1/5k2/6R1/6Kp/8 b - -|d3g3|h2h1q g2h1 f4g3
v|5qk1/3b1pp1/2p4p/2Qp4/3P4/3BP2P/5PP1/6K1 w - -|b8f8|d3h7 g8h7 c5f8`,
  'desvio-m': `v|5kr1/pp6/2p1Pp1p/4b3/1PP1K3/8/P6P/6R1 w - -|h8g8|e6e7 f8e7 g1g8
v|3rr1k1/1B4p1/p4pQ1/8/2p5/P7/1q3PPP/5R1K w - -|e5b2|b7d5 d8d5 g6e8
v|8/1b4r1/p3pk2/Pp6/3P4/3q1P1R/1P2Q3/R4K2 b - -|f2e2|g7g1 f1g1 d3e2
v|2kb4/pp5r/8/3pP1B1/3P4/2P5/1P4R1/1q3QK1 b - -|c1g5|h7h1 g1h1 b1f1
v|8/p5k1/5bp1/1p1B1p2/3n1N2/6P1/P1r2PK1/2R5 w - -|b2c2|f4e6 d4e6 c1c2
v|7r/8/2p2k2/1p1prP2/pP4Pp/P1P1RK1B/8/8 w - -|e7e5|g4g5 f6g5 e3e5`,
  'desvio-d': `v|r4rk1/ppp2pq1/3p4/4p1N1/3bN2Q/5PK1/PP6/7R w - -|g6g7|e4f6 g7f6 h4h7
v|3r1k1r/pp3bpp/4R3/3B4/P5nq/RPN2Q2/5P1P/6K1 w - -|g6f7|e6e8 f8e8 f3f7
v|r4r2/1b2bkpB/p3q3/1p6/5P2/1Q6/PPP3PP/2KR3R w - -|f6e6|h7g6 f7g6 b3e6
v|2k4r/1p3p2/p1PQpr2/2P5/P2P2p1/3n2Pn/4R1KP/4R2B b - -|f1g2|d3e1 e2e1 f6f2
v|8/1pqbp1kp/3p1np1/8/p3P1P1/1NQ2P2/PKP4R/3R4 b - -|d2c3|a4a3 b2a3 c7c3
v|r6k/4qpR1/p1b4B/1pp1pP2/P7/1P1r1p2/1P5P/R5QK w - -|e4f3|g7h7 h8h7 g1g7`,
  'promocao-f': `q|8/7p/2N2p2/8/1p6/8/5KPP/2k5 b - -|d8c6|b4b3 f2e3 b3b2 c6d4 b2b1q
q|8/8/pp4p1/1P6/P2K3p/8/6k1/8 w - -|h5h4|b5a6 h4h3 a6a7 h3h2 a7a8q
q|8/8/1P2p1kp/1qK5/6p1/8/8/8 w - -|b3b5|c5b5 g4g3 b6b7 g6f5 b7b8q
q|6K1/6rP/8/8/3P1P2/8/pk6/8 w - -|g3g7|g8g7 a2a1q h7h8q
q|6R1/8/P7/1K5p/1P4r1/6p1/6k1/8 w - -|h4g4|g8g4 h5g4 a6a7 g2f2 a7a8q
q|4Q3/3P4/7p/6k1/8/1p1q1K1P/8/8 w - -|d2d3|e8e3 d3e3 f3e3 b3b2 d7d8q`,
  'promocao-m': `q|4q1k1/1P3p1p/6p1/8/1P2N3/7P/2p3PK/8 w - -|c3c2|e4f6 g8f8 f6e8 c2c1q b7b8q
q|1Rr3k1/r1P5/2n1p3/6pp/8/7P/6PK/8 w - -|e7c6|b8c8 g8h7 c8h8 h7h8 c7c8q
q|8/3p2kp/p2P2p1/2P2p2/1PK5/6Pr/8/8 w - -|h2h3|c5c6 d7c6 d6d7 h3g3 d7d8q
q|8/2p2R2/2kp4/P7/8/P1r1Nb2/1R4p1/6K1 b - -|e7f7|c3c1 g1f2 g2g1q
q|8/8/p5p1/1pk5/3R4/2pRn1P1/P6P/6K1 b - -|d1d3|c3c2 g1f2 c2c1q
q|8/2r3p1/p2KP1p1/PpP5/1P4k1/2p5/8/8 w - -|c4c3|d6c7 c3c2 e6e7 c2c1q e7e8q`,
  'promocao-d': `q|8/7p/2k2P2/4P3/3P2P1/2P4P/2rp4/5RK1 b - -|f5f6|c2c1 f6f7 c1f1 g1f1 d2d1q
q|8/P1n3pp/3N4/8/2pk4/3p4/5PPP/4K3 w - -|c3d4|d6b5 c7b5 a7a8q
q|r7/5P2/p3P1pk/1p5p/3P2P1/6K1/r7/8 w - -|b2a2|e6e7 h6g7 e7e8q
q|8/p5p1/2P3k1/K2p3p/2bP4/P1N1p3/8/8 w - -|e4e3|c6c7 e3e2 c3e2 c4e2 c7c8q
q|4k3/p3B3/3P4/2p3P1/4r3/P5K1/1P1p4/5R2 b - -|f6f1|e4e1 f1e1 d2e1q
q|2r5/p1qQ3P/1p6/5pk1/8/2P5/P5P1/7K w - -|c5c7|d7c7 c8c7 h7h8q`,
  'beijo-f': `m|8/p4Q2/2p2P1k/7p/8/8/1K6/5q2 w - -|h7h6|f7g7
m|8/6q1/6kp/6p1/6P1/7P/5QK1/8 w - -|b2g7|f2f5
m|5Q2/8/6p1/6kp/8/6PK/4q2P/8 w - -|h6g5|f8f4
m|5Q2/8/4p3/p2qk3/8/6PP/7K/8 w - -|d6e5|f8f4
m|8/8/6p1/4p2p/4q2k/1P6/7K/6Q1 w - -|g4h4|g1g3
m|8/8/7k/4pQ1P/q2p4/3P3K/8/8 w - -|b3a4|f5g6`,
  'beijo-m': `m|5rk1/5p2/2R5/1p2P3/3p1B2/P2Pb3/1P3p1P/6QK b - -|f1g1|f2g1q
m|8/pR3pk1/2p5/8/1P2p1p1/P3P2r/2N2RKp/8 b - -|f1f2|h2h1q
m|1knr4/3q2br/2QP4/1P6/5P2/6P1/5PB1/4RK2 w - -|g4d7|c6a8
m|r7/1p5k/4P2p/2qpQ3/p3b3/P7/KBP4P/8 w - -|g1c5|e5g7
m|r1R1rk2/1p1P1ppp/3P4/8/1p6/5P2/6PP/5K2 w - -|d8e8|d7e8q
m|5rk1/3R3p/5qpQ/8/2b5/5P1P/1p4P1/r2R2K1 w - -|a3a1|h6h7`,
  'beijo-d': `m|r3qr2/6k1/1p2p1n1/5pPQ/3p2n1/P1N5/1BPP2P1/2K4R w - -|g8g7|h5h7
m|r1b1r3/1p4kp/p4b1N/4n3/8/2N2Q2/PqP3PP/R4RK1 w - -|e7f6|f3f6
m|r5k1/1p3p2/pb5p/3pP3/P3n3/2PB1KP1/1P2Q2q/R4R2 b - -|f4e5|h2g3
m|r1b3qr/ppp1bpQ1/8/4pk2/2P2P2/6R1/PP4PP/7K w - -|d6e5|g7e5
m|2bq1r2/p5k1/1p2pp2/4N1p1/3PQn2/8/P4PPP/1B3RK1 w - -|f7f6|e4h7
m|3r2kr/Q4p2/4N1p1/3p1nq1/8/2NP3p/PP4PP/R4RK1 b - -|f4e6|g5g2`,
  'ultima-f': `m|r6k/3Q2pp/q7/8/8/8/1P1R3P/1K6 w - -|g8a8|d7d8 a8d8 d2d8
m|7k/6pp/8/8/8/4r2P/PR1r2P1/5K2 w - -|d8d2|b2b8 d2d8 b8d8 e3e8 d8e8
m|r6k/6pp/8/2KQ4/8/4rp2/8/8 w - -|g8h8|d5a8 e3e8 a8e8
m|7k/3q2pp/8/8/5r1P/6P1/6K1/R7 w - -|f8f4|a1a8 d7d8 a8d8 f4f8 d8f8
m|5r2/R7/6k1/8/P7/8/6PP/2n3K1 b - -|a2a4|c1e2 g1h1 f8f1
m|6k1/6pp/8/1K1Nn3/8/8/6rP/5R2 w - -|a2g2|d5e7 g8h8 f1f8`,
  'ultima-m': `m|4r2k/1p1P2pp/p7/n2p4/P2q4/8/6PP/1R3R1K w - -|d8e8|d7e8q
m|3r2k1/1Q4pp/8/1p2b3/8/3p4/2r1q1PP/1R3R1K w - -|a6b5|b7f7 g8h8 f7f8 d8f8 f1f8
m|7k/4qppp/p3p3/4P3/2r1QP2/PP6/6P1/6K1 w - -|c8c4|e4a8 c4c8 a8c8 e7d8 c8d8
m|6k1/5ppp/1p6/2b2N2/3p4/3n3P/3r1PP1/R5K1 w - -|e2d2|a1a8 c5f8 f5e7 g8h8 a8f8
m|7k/4b2p/1p2P3/1N3R1P/4n3/8/PPP5/1KB3r1 b - -|h6c1|e4d2 b1a1 g1c1
m|5rk1/R2Q1pp1/4p2p/8/3P4/4P3/1r1b1RPP/6K1 b - -|f1f2|b2b1 f2f1 d2e3 g1h1 b1f1`,
  'ultima-d': `m|4Rbk1/ppp2ppp/8/3PN3/2P2n1P/8/PPq3P1/4R2K w - -|f5c2|e8f8 g8f8 e5d7 f8g8 e1e8
m|2r5/pp3pkp/4b1p1/3N4/1Q2P3/6P1/PP1qP1BP/1K5R b - -|a3b4|d2c2 b1a1 c2c1 h1c1 c8c1
m|4r2k/4qRb1/1p4Bp/p1pP4/P1P3b1/8/1PQB2PP/6K1 b - -|f1f7|g7d4 g1h1 e7e1 d2e1 e8e1 f7f1 e1f1
m|r3r2k/p4Qpp/1pn3q1/2p5/8/2P3B1/PP4PP/4RRK1 w - -|h6g6|e1e8 a8e8 f7f8 e8f8 f1f8
m|2r3k1/5p1p/p3p1p1/1p1pN3/1P1Q4/q1R1P3/5PPP/2R3K1 b - -|c2c3|a3c1 c3c1 c8c1 d4d1 c1d1
m|4rrk1/1p4pp/p2p4/2pPbNB1/2P5/5Q1P/Pq6/5RK1 w - -|a8e8|f5e7 g8h8 f3f8 e8f8 f1f8`,
  'espeto-f': `e|8/3R4/1p6/p4pk1/P7/8/3K4/6b1 w - -|g6g5|d7g7 g5f4 g7g1
e|8/4R1p1/7p/4Pk2/8/2p5/5r2/3K4 w - -|f4f5|e7f7 f5e5 f7f2`,
  'espeto-m': `e|3r4/8/1kp1p3/2Rb1p1p/pB1P1P1P/6P1/5K2/8 w - -|g8d8|b4a5 b6b7 a5d8
e|3b4/6p1/pp3k1p/2p2P2/2P1p1P1/8/PP2KB2/8 w - -|f7f6|f2h4 f6e5 h4d8
e|8/6Qp/5P2/2p2k2/1p3b2/1P1q3p/1P2rP2/4BK2 w - -|g6f5|g7h7 f5f6 h7d3
e|8/8/1R3p2/4p1pp/3pP1nP/k2P2P1/2K2P2/q7 w - -|a2a1q|b6a6 a3b4 a6a1
e|7k/p4p2/5p1p/1N6/2P1bP2/1P4P1/P6r/2R2K2 b - -|c7b5|h2h1 f1f2 h1c1
e|5bk1/Bp3p2/p5p1/3Q4/5PPq/4PK2/PP6/8 b - -|d3d5|h4h1 f3g3 h1d5`,
  'espeto-d': `e|r4k1r/pR3pp1/4p1p1/3n3q/B1Q5/5PP1/P1P3P1/3R2K1 b - -|b1b7|h5h1 g1f2 h1d1
e|4r1k1/pp4pp/n3b3/1q3p2/5P2/2r5/2BN2PP/R2Q1R1K w - -|c5b5|c2a4 b5d5 a4e8
e|6k1/ppr1p1bp/6p1/4p3/8/7P/PPbK1PP1/2R2BNR b - -|e1d2|g7h6 d2e1 h6c1
e|1r2r1k1/7p/p1b1p1p1/3pQp2/3R1P2/1P6/2q1N1PP/4R1K1 w - -|c5c2|e1c1 c2b3 c1c6
e|5rk1/5ppp/1pr5/2bQ4/7q/4P2P/PP1B1PP1/R4RK1 b - -|b3d5|c6d6 d5e5 d6d2
e|Q4b1r/p4ppp/2Pk1n2/3p4/5q2/7P/PPP3P1/4R1KR w - -|d7d6|a8b8 d6c6 b8f4`,
  'cravada-f': `c|R7/4b3/1p4p1/p7/4k2P/6K1/8/8 w - -|f5e4|a8e8 e4d4 e8e7
c|8/8/7R/1k2q3/2n4P/6N1/6PK/8 w - -|d4e5|h6h5 b5c6 h5e5`,
  'cravada-m': `c|5q2/2p3k1/p1B2rp1/8/3Q4/b2P1PP1/7P/1R4K1 b - -|f2f3|a3c5 g1g2 c5d4
f|8/5pkp/4b1p1/pr2q3/3Q2P1/P3P2P/5P2/1R4K1 w - -|g5e5|b1b5
a|Q1q3k1/p4p1p/4p1p1/8/8/6P1/P4PKP/1Rr5 w - -|c7c8|b1b8 g8g7 b8c8
a|8/Q4bk1/1p3ppp/1B1p4/8/6P1/2P2qPK/8 w - -|d4f2|b5e8 f2f5 a7f7
c|8/p3k1p1/4p2p/1pn1P3/8/1P1p3P/PB3P2/5K2 w - -|f8e7|b2a3 e7f7 a3c5
f|1k2r3/pp6/q1pp2p1/8/4R3/1P1Q2P1/P1P2PP1/5K2 b - -|f3d3|e8e4`,
  'cravada-d': `c|qr3bk1/5ppp/1R1p4/1Q1P4/4Pp2/P2B1P2/1P4PP/6K1 b - -|c6b6|a8a7 b5a6 a7b6
f|2Rr2k1/pQ1r2p1/4p2p/5pq1/5n2/4N3/PP3PPP/5RK1 w - -|d4d7|b7d7
a|4r1k1/pp2q1b1/2p1r2p/4p3/5P1p/1Q5P/PP3PP1/2RR2K1 w - -|g5h4|f4f5 e7f7 f5e6
a|2r4r/p7/1p1kp2p/1q1pn3/7P/2P3Q1/P4PP1/R3K1NR w KQ -|c6e5|g1f3 b5d3 g3e5
c|2kr3r/4bp2/R5bp/p2pP3/1p1P4/2q2N2/3Q2PP/R5K1 w - -|c7c3|a1c1 c8b7 c1c3
f|1k4r1/ppp5/2q1R3/3n4/3p1B2/N2P2PQ/PPP4P/6Kb b - -|e1e6|d5f4`,
  'sacrificio-f': `m|7k/6pp/8/1bqB4/4Q3/6P1/1r5P/4R2K w - -|a6b5|e4e8 b5e8 e1e8 c5f8 e8f8
m|1Q6/7p/8/6p1/p5Pk/3q3P/5P1K/8 w - -|g6d3|b8g3 d3g3 f2g3
m|Q7/8/4p3/6p1/6P1/6k1/4rp1p/R6K b - -|a7a8q|e2e1 a1e1 f2e1q
m|7k/7P/2p1r1PK/p7/2p2B2/P7/2p5/8 w - -|d3c2|f4e5 e6e5 g6g7
m|r6k/2q4r/p6Q/8/5R2/7P/P5P1/7K w - -|g7h7|f4f8 a8f8 h6f8
m|r6k/2P3pp/3Q4/8/7P/8/6PK/qr6 w - -|a2a1q|d6d8 a8d8 c7d8q`,
  'sacrificio-m': `m|6rk/p5p1/6Qb/7R/2p4K/2P3P1/PP5P/3q4 w - -|d2d1q|h5h6 g7h6 g6h6
m|2r3k1/1p2P2p/2pB2p1/1P1p4/2q1p3/8/7P/5QK1 w - -|c1c4|f1f8 c8f8 e7f8q
m|3r2k1/2qP1pp1/r6p/1p6/8/2PQ3P/6P1/4R2K w - -|a8a6|e1e8 d8e8 d7e8q
m|6rk/p3N1pp/pq3p2/6Q1/4P3/5P2/6PP/5K2 w - -|f7f6|e7g6 h7g6 g5h4
m|4r1k1/4P2p/p4Qb1/1p1q2P1/4p3/2P5/1P6/5RK1 w - -|a8e8|f6f8 e8f8 e7f8q
m|8/4k1pp/p3p1q1/5n2/P4p2/2Q2P2/1R4PP/6RK b - -|d2b2|f5g3 h2g3 g6h6`,
  'sacrificio-d': `m|2r2rk1/5pp1/pp4nR/1p1qnQ2/4N2R/8/PPB4P/7K w - -|a8c8|h6h8 g6h8 f5h7
m|2k1r3/pbpp1p2/1p3P2/2q2n2/8/PB3P2/1Q4PP/R4R1K b - -|g1h1|f5g3 h2g3 e8h8
m|1r1qr2k/7p/p3B1p1/3P4/1p5P/B2nP3/P4PPQ/R5K1 w - -|b5b4|a3b2 d3b2 h2e5 d8f6 e5f6
m|1n3rk1/3r1ppp/p1q5/1pQ1R3/8/1N6/PPP3PP/4R2K w - -|g6c6|c5f8 g8f8 e5e8
m|5r1k/pp3r1P/3p1b2/2pPp1Q1/2N1P3/1P3PR1/5KP1/3q4 w - -|g7f6|g5g8 f8g8 h7g8q
m|7r/ppp1rp1k/3p1Pp1/3P2Pp/7R/1P2qQ2/P1K5/7R w - -|g7h7|h4h5 g6h5 f3h5 h7g8 h5h8`,
  'descoberto-f': `b|8/3r2p1/3B3k/p1K2P1p/7P/1r6/8/3R4 w - -|b6b3|d6f4 h6h7 d1d7
b|8/3n4/3k1p2/2p2K2/p3P3/3r4/P2N4/3R4 w - -|c3d3|d2c4 d6e7 d1d3
b|8/8/kB5R/5P2/p3K3/Pr6/8/2q5 w - -|c2c1q|b6e3 a6b5 e3c1
b|2k5/rp5R/2p5/P7/1PK5/8/8/8 b - -|b3c4|b7b5 c4c5 a7h7
b|8/p7/8/1K4k1/P3B3/5P2/2P5/7r w - -|h2h1|f3f4 g5g4 e4h1
b|8/5pk1/2R4p/p1N2p2/2r5/8/5PK1/8 w - -|b4c4|c5e6 g7f6 c6c4`,
  'descoberto-m': `b|5r2/2p5/1p1p3p/2nP2p1/2k1P3/5BP1/6KP/5R2 w - -|b8f8|f3e2 c4d4 f1f8
b|8/p4pkp/6q1/5n2/2PnQ2P/1P6/P4P2/5K1R b - -|f3e4|f5g3 f2g3 g6e4
b|r7/p5r1/3k4/2Rpn1pB/1B6/7P/PP3p2/5K2 w - -|g3f2|c5c8 d6e6 c8a8
b|3r4/5p1p/2b1p1p1/1k4P1/1pR5/1P1BK1P1/7P/8 w - -|f8d8|c4d4 b5c5 d4d8
b|5rk1/2p2Npp/1p6/4b3/2P3R1/r6P/6P1/5R1K w - -|h8g8|f7h6 g8h8 f1f8
b|3r4/1R3pp1/P6p/1B6/2p1b3/1k5P/5PP1/6K1 w - -|g6e4|b5c6 b3c3 c6e4`,
  'descoberto-d': `b|3q1k1r/1b3ppp/4p3/1Bn5/3N4/2p5/PpP3PP/1K1RR3 w - -|b6d8|d4e6 f7e6 d1d8
b|2b1k2r/5pp1/3Qp2p/p7/1r4PP/qP3N2/2P2P2/1K2R2R b k -|f4d6|b4b3 c2b3 a3d6
b|1k3r2/p5r1/Pp1nq3/3pN3/1P1QppPp/8/7P/3R1RK1 w - -|g5f4|e5c6 b8c7 d4g7
b|7k/pppb4/7p/3Pn1q1/2P2rpN/1P2Q1P1/P3B3/3R2K1 b - -|g2g3|f4f1 g1f1 g5e3
b|r1b1k1r1/p4pqp/1pp5/4n3/8/1P6/P1PPQ1B1/1NK3R1 w q -|d7e5|g2c6 e8f8 g1g7
b|4r1k1/p1pq1ppp/3p4/4P3/5P2/b1rB2QP/K5P1/3R3R w - -|d8d7|d3h7 g8h7 g3c3`,
  'abertura-f': `m|2kr1bnr/pp3ppp/8/8/1P2B1b1/8/1PP2P1P/RNB1K1NR b KQ -|a3b4|d8d1`,
  'abertura-m': `s|rnb1kbBr/pp4pp/2p5/8/1Q2P3/8/PP3PPP/R1B1K1NR b KQkq -|b3b4|f8b4
m|rn1qkb1r/pbp1n2p/1p3p2/3N4/2B1P3/8/PP3PPP/R2QK1NR w KQkq -|g7f6|d5f6
g|r3kbnr/p1q2ppp/b2p4/8/3QP3/8/PPP2PPP/RNB1K2R w KQkq -|c8a6|d4a4 c7d7 a4a6
m|r2q1k1r/p1p2ppp/2B2n2/2b3B1/6b1/2Q5/PPP2PPP/RN2K2R b KQ -|f3c3|d8d1
b|rnbq1r2/pp2n3/4ppk1/2bp2N1/6Q1/8/PPP2PPP/RNB1K2R w KQ -|g7f6|g5e6 g6f7 e6d8
b|rn2k1nr/pp3ppp/2p5/3b4/3P4/2q1BN2/P3QPPP/R3KB1R w KQkq -|a5c3|e3d2 e8d8 d2c3`,
  'abertura-d': `g|rnbqk2r/ppp2ppp/8/4P3/5n2/8/PP1N2PP/R2QKBNR w KQkq -|d5f4|d1a4 b8c6 a4f4
b|rn2kb1r/pppb1ppp/8/8/Q1B4q/2P5/P2P1PPP/R1B1K1NR w KQkq -|c8d7|c4f7 e8f7 a4h4
g|r1b1k1nr/5ppp/p3p3/3q4/1b1N4/2N5/PP3PPP/R1BQK2R w KQkq -|f8b4|d1a4 c8d7 a4b4
b|r3kbnr/ppp2ppp/2n5/7q/2B2p2/2N2R2/PPPP2PP/R1BQ2K1 w kq -|b8c6|f3e3 f4e3 d1h5
b|r1bqk2r/pp3p1p/2nb1p2/1B1Q4/3N4/8/PPP2PPP/RN3RK1 b kq -|e2d4|d6h2 g1h2 d8d5
e|r2qkb1r/p2npppp/5n2/8/2Q5/4PP2/PP1P1P1P/RNB1KB1R b KQkq -|c6c4|a8c8 c4a4 c8c1`,
  'defesa-f': `d|8/5ppk/7p/3q4/P7/8/3KQ3/8 w - -|h1d5|e2d3
d|8/8/1r3k1p/7p/5PK1/R5P1/8/8 w - -|g6h5|g4h5
d|8/p1k5/8/2Q1P3/7p/P1K5/8/7q b - -|b5c5|h1c6
d|8/3n4/4k1p1/2K1NpP1/5P2/8/8/8 w - -|f8d7|e5d7
d|6k1/3q1r2/4Q3/1K1p3N/8/8/P7/8 w - -|a7d7|e6d7
d|7k/p2Bq1p1/3K4/1P6/8/7p/8/8 w - -|d8e7|d6e7`,
  'defesa-m': `d|1k6/pp4pp/5p2/8/4rb2/1P4BP/P3K1P1/7R w - -|e3f4|e2f3
d|2r2k2/5pp1/4p1p1/pP1p4/P1p1q3/8/2K1Q3/7R w - -|d4e4|e2e4
d|5k1B/2R2p1p/2p1b1p1/8/7q/5P1P/1Q3KP1/3r4 w - -|c4h4|g2g3
d|8/1p6/p3pk2/2q5/3Q3p/1P4nP/P4PP1/3R2K1 b - -|d3d4|c5d4
d|8/p7/1p2RB1k/1PbP2p1/Pq4P1/7n/2B5/1K6 w - -|a3b4|f6b2
d|7k/p1p2qpp/8/4p3/1Q6/5R1P/PP4P1/3r3K w - -|d8d1|h1h2`,
  'defesa-d': `d|r5k1/pp2pr1p/1qp5/3pQbN1/5B2/8/PPP2KP1/7R w - -|d8b6|f4e3
d|2r1k2r/R1b5/2p2p2/p1Pp4/P2Pp1B1/4P2p/5PpK/1R6 w k -|d8c7|a7c7
d|3r2k1/7p/rp3p1Q/2n1p1BP/p7/P7/1PPK2P1/q2R1R2 w - -|f8d8|d2e2
d|Q3k3/p1p2p2/1b4r1/4P3/2p5/6Pq/PPP2P2/RN3RK1 b - -|d5a8|e8e7
d|3r4/2Q1kp2/1Bpp1n2/4p3/2P1PbP1/3P1B2/PP3P1q/R3K3 b Q -|b7c7|d8d7
d|r3r1k1/pp4pp/2q5/5p2/RRQ1p3/4P2P/PP3PP1/6K1 b - -|e2c4|c6c4`,
  'capturas-f': `s|8/8/4k1p1/4N3/2R5/3n1K2/P7/8 b - -|c6e5|d3e5
s|5q1k/7r/7Q/6p1/8/5P2/6PP/5K2 w - -|g7h7|h6f8`,
  'capturas-m': `s|7r/1p6/p4Qpk/2pPp1q1/8/1P6/1P4PK/5R2 w - -|e3g5|f6h8
s|4r1k1/5RPp/pp6/2b3P1/P1P3Q1/8/7P/4R2K b - -|b1e1|e8e1
s|2r4k/4R3/p5p1/3Prp1p/1P6/P7/6P1/2R4K w - -|e2e5|c1c8
s|2k5/pp6/2p2n2/5R1p/3PB3/7P/PPP2r2/2K5 b - -|g5f5|f6e4
s|r4k1r/pp6/6p1/3pQbP1/8/P1P1p3/8/4K2n w - -|g7f8|e5h8
s|5r1k/2p1P2r/1p1p1pQ1/8/2P1q3/p7/5KPP/8 w - -|d3e4|e7f8q`,
  'capturas-d': `s|3Rr1k1/5ppp/b1p5/q3p3/2Q1PPPP/P1N5/1PP5/2K2R2 b - -|d1d8|e8d8
s|4Rrk1/1p3ppp/p2p4/5P2/5PQ1/1Bq5/P1P3PP/R5K1 b - -|e1e8|c3a1
s|1r4k1/Qn3rbp/3p2p1/3P4/2q1P3/2N1P2P/1P4P1/5RK1 w - -|f8f7|a7b8
s|6k1/ppq2ppp/8/2pRr3/P1P2n2/4B2P/2P1QPP1/6K1 w - -|g6f4|e3f4
s|3r2rk/1Q3p1p/4pq1p/p3N3/PP6/2P3P1/5R1P/1N1R2K1 b - -|d2f2|d8d1
s|1r5k/1p1q2pp/pN3p2/2p5/3bR3/1b4P1/PP3PBP/6K1 w - -|e6b3|b6d7`,
  'mate-1-f': `m|8/8/R7/1pk5/4P3/1PKP4/6r1/8 b - -|a7a6|b5b4`,
  'mate-1-m': `m|r5rk/6p1/3R3q/5p2/4b3/1P4P1/PB5P/K2R4 w - -|g5h6|d6h6
m|3k4/2p2p2/2P3p1/3P4/5q2/r1Q2P2/r5PP/4R1K1 w - -|d7d8|c3h8
m|6k1/p1N3p1/1pR2p1p/8/7P/3n3K/PP4r1/4R3 b - -|c1c6|d3f4
m|8/1p6/p1pn3p/2NPkppP/1PP5/1P2K3/8/8 w - -|f6e5|c5d7
m|6r1/p6p/1pp1Q3/5nq1/5Nk1/6P1/PPP2K2/8 w - -|h6f5|e6e2
m|8/6pk/1p4r1/p5RK/5r1p/2P4P/PRP3P1/8 b - -|e5g5|g6h6`,
  'mate-1-d': `m|r2r1nk1/1p4p1/4p1B1/b2qP1PQ/P2p1P2/8/N7/R4RK1 w - -|d7f8|g6f7
m|2k3r1/1b3p2/3pp3/1p2Pp1p/3P3N/2P3rP/3N1QP1/6RK b - -|f3h4|g3h3
m|r4r2/qb2Nk2/3p2pQ/1Bn1n1P1/4PN2/1P3P2/P7/1K1R4 w - -|g7f7|h6h7
m|2r2r1k/1R5p/3P1bpP/p2Bp1N1/b3P3/8/P5P1/2q1Q1K1 w - -|g8h8|b7h7
m|6r1/pp5k/4PBp1/2pb1PQp/3b4/3q3P/P5P1/4RR1K b - -|e5e6|d3h3
m|r3k2r/pp2pp1p/4N3/2Pn4/8/3B4/P1P3PP/q1B2RK1 w kq -|c3a1|d3b5`,
  'mate-3-f': `m|8/6pk/1R6/6p1/2r5/n4N2/5K2/8 w - -|h6g5|f3g5 h7h8 b6b8 c4c8 b8c8
m|8/7R/4rkp1/8/5PP1/5K2/8/4b3 w - -|h4e1|g4g5 f6f5 h7f7 e6f6 f7f6
m|6k1/8/5KP1/5p2/5P2/7r/7p/2q4R w - -|c2c1q|h1c1 h3c3 c1c3 h2h1q c3c8
m|8/5p1k/8/1q1P2K1/3B2n1/3P4/8/3R4 w - -|h6g4|d1h1 g4h2 h1h2 h7g8 h2h8
m|8/R5pk/5p2/3r1PPK/8/8/8/8 w - -|d4d5|g5g6 h7h8 a7a8 d5d8 a8d8
m|8/5k2/7R/8/3n4/6BP/2r3PK/8 b - -|d6g3|d4f3 h2h1 c2c1 g3e1 c1e1`,
  'mate-3-m': `m|6r1/8/2Q4p/6pk/3p1n2/1P3P2/P4qPP/2R4K w - -|g6h5|g2g4 h5h4 c6h6 f4h5 h6h5
m|6k1/2p2rp1/p2pR1K1/1p1P1B2/8/P1P5/1P3b2/8 w - -|b6f2|e6e8 f7f8 f5e6 g8h8 e8f8
m|r3r2k/4N1pp/5p2/4p3/P6R/8/2n1BPKP/8 w - -|f8e8|e7g6 h8g8 e2c4 e8e6 c4e6
m|8/7R/1kp1B3/1p2p3/pK2P3/1P1PP3/P1r4P/8 b - -|b2b3|c6c5 b4a3 b5b4 a3a4 c2a2
m|4r1k1/6pp/5b2/1p6/1qpp3P/5BP1/4QP2/6K1 w - -|d8e8|e2e8 b4f8 f3d5 g8h8 e8f8
m|6k1/1b4p1/1p2p1B1/1Pp1P1pQ/2P5/8/3q3P/5K2 w - -|d7d2|h5h7 g8f8 h7h8 f8e7 h8e8`,
  'mate-3-d': `m|r7/p4kp1/b1p3p1/3pR1Q1/P4p2/2P2P1P/1KP3P1/R5q1 b - -|c1b2|a8b8 b2a2 a6c4 a2a3 g1a1
m|6k1/2p3p1/pp3q2/2p3Np/2P2n1P/P3r1P1/1PQR1K2/4r3 w - -|g6f4|c2h7 g8f8 h7h8 f8e7 h8d8
m|2r5/2q2pnk/p2p1P2/3P3B/1p1p4/4r3/PPP5/1K1R3R w - -|g8h7|h5f7 e3h3 h1h3 g7h5 h3h5
m|1r4k1/Q4ppp/p1P1p3/8/1q2n3/1P4P1/P1P4P/2KR1B1R b - -|d5c6|b4a3 c1b1 e4c3 b1a1 a3a2
m|r5k1/p3Bpnp/1p6/3N2p1/2P4q/5R2/PP2Q1Pb/R6K b - -|f1f3|h2g3 h1g1 h4h2 g1f1 h2h1
m|6k1/1pp2p2/p1n3pp/2B2bN1/5P2/2P5/PP1r2PP/4R2K w - -|h7h6|e1e8 g8g7 c5f8 g7f6 g5h7`,
  'mate-2-f': `m|8/6p1/5p1k/5P2/6K1/6P1/2r5/3R4 w - -|g2c2|d1h1 c2h2 h1h2
m|8/8/5R1p/6pk/8/7P/6PK/q7 w - -|d1a1|g2g4 h5h4 f6h6`,
  'mate-2-m': `m|8/3R4/5kpp/2pPp3/4P1PK/R3P2P/6rr/8 b - -|d3a3|g6g5 h4h5 h2h3
m|8/1p3R2/pkp5/2Np4/3P2pp/1P2P3/q6P/6K1 w - -|c7b6|f7b7 b6a5 b3b4
m|2b2k2/2P2p1p/5Np1/p4qP1/5P2/P7/1P1KR3/8 w - -|e6c8|e2e8 f8g7 e8g8
m|5rk1/R5b1/1p5p/3P1N2/4p1P1/8/6PP/2q2QK1 b - -|e2f1|g7d4 g1h1 c1f1
m|5r1k/p3Q1b1/6p1/1K1B4/2N1P2p/1Pq5/r2p4/8 w - -|d3d2|e7h4 g7h6 h4h6
m|r7/ppp2p2/8/k1b1Q3/P4P2/1P2P1q1/4K3/3r4 w - -|h1d1|e5c5 b7b5 c5b5`,
  'mate-2-d': `m|r6k/ppp3b1/5rQp/2qPp3/8/2P3PR/PP3P2/1K5R w - -|f3f6|h3h6 h8g8 h6h8
m|3r1b1k/3q2p1/p4pQp/1p3P2/4p3/PBP4R/1P4PP/7K w - -|c7d7|h3h6 g7h6 g6g8
m|r7/ppp2Rpp/2p1k3/8/3Pn3/6P1/PP2B2q/RNB1K3 w Q -|d7e6|e2c4 e6d6 c1f4
m|7r/p4Qpk/4p3/3pP1Pp/3P3n/1P2B3/4qP1P/2R2RK1 b - -|b7f7|e2g4 g1h1 g4g2
m|r3q1rk/p2b1Q1p/2p3pB/8/1bBP4/7P/P4PP1/R5K1 w - -|d8e8|f7f6 g8g7 f6g7
m|3r3R/p1rk1pp1/2pb4/6P1/3p1P2/1PnP4/PB4B1/K3R3 w - -|e7d7|g2h3 f7f5 g5f6`,
  'duplo-f': `g|8/5k2/2K2P2/3N1n2/8/2P2R2/2r5/8 b - -|h3f3|f5d4 c6d7 d4f3`,
  'duplo-m': `g|8/4rr1k/6p1/7p/3p4/1P1Q1N1P/P4qP1/3R3K w - -|d5d4|f3g5 h7h6 g5f7
g|4r3/pn6/1p1p4/3P3p/1P3R1B/2PK1N1k/4r3/8 w - -|a2e2|f3g1 h3g2 g1e2
g|8/1p6/2p1Nk1p/3p4/P1qP2Q1/4N2P/2p3P1/6K1 b - -|f1e3|c2c1q g1h2 c1e3
g|3r4/1R4p1/1p3k1p/p7/2P2bP1/BP3p1P/8/7K w - -|d2f4|a3e7 f6e5 e7d8
g|4r3/ppp4k/7p/8/6Q1/1Pq1p3/P5PP/4R1K1 w - -|e5c3|g4d7 c3g7 d7e8
g|1R6/5p1k/6pp/pB6/P3Q3/7P/3q1PPK/2r5 b - -|g1h2|d2d6 g2g3 d6b8`,
  'duplo-d': `g|1R5r/p2kbpp1/q2p3p/2p5/2P1N3/4Pb2/3Q1PPP/6K1 w - -|e8d7|e4c5 d7c6 c5a6
g|8/ppp2rkp/1bn5/8/2p5/B4N2/P3QPPP/qN4K1 w - -|f6a1|a3b2 b6d4 b2a1
g|4rbk1/1bq5/2p2Qpp/pp6/8/P1P1p2P/1P4P1/R4RK1 w - -|f7g6|f6g6 c7g7 g6e8
g|5r2/1ppk4/p2p2rp/3P2pN/PP1n4/2N1B3/6PP/R5K1 b - -|d2e3|d4c2 a1c1 c2e3
g|3r2k1/p4pp1/2p4p/4pP2/n1B1P1P1/8/PPr2P2/1R2R1K1 w - -|d2c2|c4b3 c2d2 b3a4
g|2r5/3k1ppp/p1N5/2bP4/8/qpR1PPPb/5K1P/3Q3R b - -|e2e3|a3b2 d1e2 b2c3`,
}

/** Para o treino misturado: dez degraus de dificuldade, com 24 posições em cada um. */
export const MISTO: string[] = [
  `b|5rk1/p1p3p1/1p3r1p/4b3/8/P4P1P/1P2B1KP/R3R3 w - -|b7b6|e2c4 g8h8 e1e5
d|5rk1/ppb3pp/2p5/3p4/3P4/2P2R2/PP2Q1bq/R4KB1 w - -|h3g2|e2g2
m|6rk/4R1p1/4N1Qp/3p4/3P4/4n1PK/6P1/3r4 b - -|d7e7|d1h1
g|8/p7/1p4kp/2pR4/6n1/2P5/PPK5/8 b - -|f5d5|g4e3 c2d3 e3d5
q|8/8/p7/1p6/3p4/4p2Q/PP1k4/5K2 b - -|f3h3|e3e2 f1g2 e2e1q
s|2k2b1r/ppp3p1/7p/5p2/1q1Bp3/8/PPQ2PPP/RN2R1K1 b - -|e3d4|b4e1
m|1rq1r2k/pp4pp/5b2/7Q/P2P1N2/4B3/1P3PPP/2R3K1 b - -|f1c1|c8c1 e3c1 e8e1
m|5rk1/2Q3p1/5q1p/4p3/8/2P1P3/PP3RPP/R5K1 b - -|f1f2|f6f2 g1h1 f2f1 a1f1 f8f1
e|4n1k1/5p2/5Pp1/p1r1p1P1/1p2P1N1/3P4/bP2K2Q/8 b - -|h6h2|c5c2 e2e3 c2h2
g|8/p6p/1p3k2/1R3Pp1/n7/P1P4P/4KP2/8 b - -|b3b5|a4c3 e2d3 c3b5
m|6k1/pp4pp/2p5/7q/3PQ3/PP6/5PPP/6K1 b - -|d3e4|h5d1 e4e1 d1e1
m|r4k1b/1ppb1r2/3p4/3Pp1B1/2P1P3/pPN2q2/P6Q/2K3R1 w - -|g7h8|h2h8
s|1k1r1b1r/ppp2ppp/6q1/4p3/2P3B1/4n2P/PP3PP1/2RQ1RK1 w - -|d5e3|d1d8
e|2r5/8/7p/6p1/2k3P1/7P/2p1KP2/2R5 w - -|d5c4|c1c2 c4d5 c2c8
b|3r2k1/Bp1Nppbp/n1p3p1/8/4n3/8/PP2NPPP/3R2K1 w - -|f8d8|d7f6 g7f6 d1d8
m|6k1/3q1ppp/2p2p2/1pP5/1P1P1bP1/Q4b1P/5r2/K2B3R w - -|e4f3|a3a8 f4b8 a8b8 d7c8 b8c8
m|r1b2rk1/p4ppp/2p1pn1B/4q3/6Q1/3B4/P1P3PP/3R1R1K w - -|d5f6|g4g7
m|2r4k/pb5p/4pp1r/1Qp5/4pPR1/1NP1Pn1N/PP4R1/7K b - -|f2h3|h6h3 g2h2 h3h2
g|7k/1p2N3/p4p2/4r2p/P6P/1PP3PK/8/8 w - -|a5e5|e7g6 h8h7 g6e5
b|5rk1/1p1r2pp/p2b4/B2R1p2/P7/8/1PP2PPP/5RK1 b - -|d1d5|d6h2 g1h2 d7d5
s|4r1k1/5ppp/pq6/1p6/2pbQ3/P4P2/6PP/1R3R1K w - -|e5d4|e4e8
g|8/6pk/P4p1p/1p6/1Pn3P1/4P3/3p2K1/3R4 b - -|f2e3|c4e3 g2f2 e3d1
e|8/2q2k2/4p1p1/3p4/3P4/4PK2/2p5/7R w - -|d6c7|h1h7 f7f6 h7c7
d|8/p5pp/1p1k1p2/1PBbp3/2B5/P3PP2/4K1PP/8 b - -|b4c5|d6c5`,
  `m|3k4/Qp4p1/7p/3qP1p1/6P1/P5PK/1P6/8 b - -|g2h3|d5h1
d|8/p2p1k1p/1p2p3/8/5q2/4R3/5KR1/8 w - -|h2f4|e3f3
c|4b3/5k1p/4r1p1/3Qp3/P7/1P4P1/4PPKP/8 b - -|a2a4|e8c6 e2e4 c6d5
p|r4b1r/1p6/pkbRP2p/3BP3/5p2/1P3N2/P4PPP/2R3K1 b - -|e4d5|f8d6 e5d6 c6d5
m|3N2k1/ppp4p/6p1/6P1/4R2P/2Pp4/PP3r2/1K6 b - -|e1e4|f2f1 e4e1 f1e1
m|6k1/6pp/p7/8/2P3P1/1P1R1p2/r4R1P/7K b - -|f1f2|a2a1 d3d1 a1d1 f2f1 d1f1
q|8/1N6/P7/1KP5/4k3/5p2/8/4b3 b - -|a5a6|f3f2 b5c6 f2f1q
b|8/4r3/4nk2/4R1p1/6P1/8/6K1/4R3 b - -|g1g2|e6f4 g2f3 e7e5
s|r3r2k/pp4R1/2b4p/5N1q/8/2Q1P3/PPP5/1K1R4 b - -|c5c3|h5d1
g|8/2pk4/ppp1N1bp/8/1P6/2P3K1/P4P2/8 w - -|e8d7|e6f8 d7d6 f8g6
e|8/8/5k1r/1PP5/4P3/2R2K2/8/8 b - -|g3f3|h6h3 f3g4 h3c3
c|8/8/2b2kp1/7p/2N1p2P/P5P1/4K3/8 b - -|e3c4|c6b5 e2e3 b5c4
m|1r4k1/1Qn2ppp/2n1p3/q7/3P4/5B2/3N1PPP/1R4K1 w - -|f8b8|b7b8 c6b8 b1b8 c7e8 b8e8
m|3rr1k1/ppp1bppp/2q5/4P3/8/N2Q3R/PPP3PP/R5K1 w - -|a8d8|d3h7 g8f8 h7h8
g|7q/7P/3k2K1/p2n1pN1/8/5P2/P7/8 w - -|e3d5|g5f7 d6e6 f7h8
s|r3k2r/1p1qpp1p/6p1/p2P4/1b1QP3/8/P4PPP/2R2KNR w kq -|a7a5|d4h8
e|7k/1R3K2/8/3p1pP1/p2P1P2/P1P5/7r/8 b - -|b6b7|h2h7 f7e6 h7b7
m|2r1r3/p3k1pQ/1p1qNpBp/3Pb2P/1Pb3P1/P7/6K1/2R4R w - -|f7e7|h7g7
b|3r1k2/5p1p/p4p2/1p6/2bN4/P4P2/3R1KPP/8 w - -|g8f8|d4e6 f7e6 d2d8
m|r3k1r1/p3bp1p/2pq4/8/QPP3n1/2N5/PB1N1PPP/R4RK1 b q -|f3d2|d6h2
m|8/p2p4/kp1Np3/2p5/2P5/1PKPP3/5q2/3R4 w - -|a2f2|d1a1 f2a2 a1a2
b|4r1k1/1bp2ppp/p2p3B/1p1P4/4N1q1/8/PbP2PPP/4R1K1 w - -|d7g4|e4f6 g7f6 e1e8
g|8/R3K1pk/5p1p/4nP1P/8/8/8/8 b - -|e6e7|e5c6 e7d6 c6a7
d|8/5p2/P7/6pk/3pQ3/6PP/q4K2/8 w - -|c4a2|e4e2`,
  `m|2r2rk1/p4q1p/b1nNR1p1/P2Q4/1P6/2P5/5PPP/R5K1 b - -|b5d6|f7f2 g1h1 f2f1 a1f1 f8f1
e|2rr4/pp3p2/3k1Ppp/3p2P1/8/3R4/PP5P/3R3K w - -|e6d5|d3d5 d6e6 d5d8
g|r2q1rn1/4p1k1/p2pp1p1/1p2P1Pp/3B1N2/5P2/PPP3P1/2KR3R w - -|f7g7|f4e6 g7f7 e6d8
m|2r3rk/1p6/p1p2Ppp/3bP3/1q1P3R/4P1R1/P1Q4P/1B4K1 b - -|f4h4|b4e1
b|r4rk1/1b3ppp/p1nq4/1p1B4/8/P4N2/1P3PPP/R2Q1RK1 w - -|e8g8|d5f7 f8f7 d1d6
c|6k1/pp4p1/6bp/2pq1p2/6n1/PPB5/3N3P/2R2BK1 w - -|f6g4|f1c4 g4e3 c4d5
s|3r1r1k/1b3pp1/2p5/Bpb1P3/2q1BPn1/P6P/1PQ3P1/R2N1R1K b - -|c3a5|c4f1
x|3r1r1k/p6p/4n1p1/2p1Pp1q/2P2P2/1P1p2R1/PB1Q2RK/8 w - -|e2h5|g3h3 h5h3 h2h3
m|4r1k1/5pp1/p2B3p/Np1Q4/5q2/2P4P/PP3PP1/5K2 b - -|c5d6|f4c1 d5d1 c1d1
g|6k1/1p4p1/p1n2p2/2K2b1p/7P/2P5/r5PB/5BR1 w - -|d2a2|f1c4 g8h7 c4a2
d|Q7/8/4p3/4K3/3P2k1/1p6/1P2q3/8 w - -|f1e2|a8e4
q|8/2K3pp/8/k2P4/7P/4p1r1/4B3/8 w - -|a6a5|d5d6 g3g2 d6d7 g2e2 d7d8q
p|r4rk1/2q1ppb1/nn4pp/1R1P4/4P3/5NP1/P1Q2PKP/2B1R3 w - -|c5a6|c2c7 a6c7 b5b6
m|1rb4k/pp4pP/2pp1qQ1/6b1/2PP4/P4p2/1P3PP1/3K1B1R w - -|g8h8|g6e8 f6f8 e8f8
s|3r1r2/pp1kb2p/3p2p1/3NP3/4P3/8/PPPPn1PP/R1B2R1K b - -|g1h1|f8f1
m|r4rk1/1b3ppp/pp6/2b2NB1/7Q/1B1p1p2/PP5P/R4R1K b - -|g3f5|f3f2 b3d5 b7d5 h4e4 d5e4
b|r1b2rk1/pp3pbp/3q2p1/3B4/1n6/5N2/PP3PPP/R1BQ1RK1 w - -|c6b4|d5f7 f8f7 d1d6
m|5rk1/3n1p1p/p2pp1pb/1p4q1/3P1n2/PP3P2/2R1BP2/2B1QK1R b - -|g1f1|g5g2
c|2N3k1/pr3p2/6pp/4p3/8/4P1P1/2p2P1P/2R2K2 b - -|d6c8|b7b1 f1e2 b1c1
e|r2q3r/pp3p1k/5p1p/2b1p3/3p2P1/2NP4/P1P2PP1/R1Q1K2R w KQ -|f8h8|c1h6 h7g8 h6h8
g|8/2r5/5k1p/pb2ppp1/1N2p3/1B6/2P1nPPP/3R3K w - -|a6a5|b4d5 f6g7 d5c7
g|6R1/3k1r2/4p3/8/3B1nP1/8/8/6K1 b - -|g6g8|f4e2 g1g2 e2d4
m|Q7/5Rpk/7p/3p1P2/1p1P2r1/8/1Pr2R1P/7K b - -|f1f2|c2c1 f2f1 c1f1
m|1r1k4/8/P2b4/6p1/2bPp3/8/1P1P4/R1BBK3 b Q -|a5a6|d6g3`,
  `p|3rk1nr/ppp2ppp/2n5/4q3/2P5/P1Q1PB2/1P4PP/RN2K2R w KQk -|e7e5|f3c6 b7c6 c3e5
b|5rk1/pp4p1/2p4p/3pbN1P/4p1P1/2P1P3/PP4r1/2K2R1R w - -|f2g2|f5e7 g8h7 f1f8
g|r3k2r/p3b1pp/4qn2/1N1p4/1npP4/8/2PQBPPP/2B2RK1 w kq -|d7e6|b5c7 e8d7 c7e6
g|3r2k1/1p3p2/r1q3pp/p1PNb2n/2Q5/4P1P1/PP3P1P/R4RK1 w - -|c7c6|d5e7 g8g7 e7c6
s|r2qk1r1/p1pp1p2/1p2pB2/4Pn2/8/8/PPPN1P1P/2K3RR w q -|g6g8|g1g8
x|8/5p2/8/6P1/7p/4k2P/2K5/6N1 b - -|b3c2|e3f2 g1e2 f2e2
c|8/8/8/5P1p/1k1QK3/1p4P1/2r4P/8 b - -|b2d4|c2c4 e4e5 c4d4
e|7r/ppp5/8/4p3/3pPp1k/3P4/PPP2K2/6R1 w - -|h5h4|g1h1 h4g5 h1h8
v|8/p2k1p2/2p5/2Pp4/4nPq1/P3P2Q/7R/7K b - -|h8h3|e4f2 h2f2 g4h3
m|2k4r/p2r4/2p5/1Q2pq2/8/P1P5/2P2Pp1/1R4K1 w - -|b7c6|b5b8
m|6k1/p1p2pp1/1p1b3p/8/8/P2Q3P/1q3PP1/4R1K1 w - -|f6b2|e1e8 d6f8 e8f8 g8f8 d3d8
q|8/kpR5/2p5/5P2/8/8/pr4P1/R5K1 b - -|d1a1|b2b1 a1b1 a2b1q
d|3r4/p3kRpB/1p2n3/2p5/2P1Q3/2P5/P3KPq1/8 b - -|f3f7|e7f7
m|4r1k1/ppp2p2/1bqp4/6p1/7R/P7/1PPQ1P1P/6K1 w - -|h6g5|d2g5 g8f8 h4h8
c|2k2b1r/ppp2ppp/1q6/4P3/2B5/8/P2Q1PPP/R3K2R b KQ -|c3d2|f8b4 e1g1 b4d2
s|1N1r2k1/2P3pp/4p3/p2p4/bP2p3/P1q1P1Q1/5PPP/R5K1 b - -|c6c7|c3a1
m|5r2/p3r1k1/R7/2p5/8/5pP1/P2R1P2/6KB b - -|d1d2|e7e1 g1h2 f8h8 a6h6 h8h6
e|8/8/5k2/4pp1R/8/4P2K/5P2/6r1 b - -|h8h5|g1h1 h3g2 h1h5
g|8/5p2/1R6/5pk1/1p2r3/pP6/P1PKB2r/4N3 w - -|e5e4|e1f3 g5g4 f3h2
m|6k1/1n6/2p1R2p/3p2NN/6p1/5PK1/r7/8 w - -|d6b7|e6e8
b|2r3r1/2kq4/1ppb1p2/p2Q1p1p/3P4/P2NP2P/1P3PP1/2R2RK1 b - -|e1g1|d6h2 g1h2 d7d5
m|8/2qr1kp1/2p1p2p/2p5/1pP1Q3/5P2/4RKP1/8 w - -|d8d7|e4e6 f7f8 e6e8
g|6k1/p3Qp1p/1pn3p1/8/3P4/2P2NP1/q4PKP/8 w - -|a5c6|e7e8 g8g7 e8c6
m|8/Q5p1/1p2kp2/6p1/PPK5/2P3P1/5P1P/3q4 b - -|b3c4|d1d5`,
  `p|rnbqk2r/pp4pp/5b2/3Q4/8/P1N5/1P3PPP/R3KBNR b KQkq -|d1d5|f6c3 b2c3 d8d5
s|4r3/6k1/5p2/Q5p1/2P2q1p/PP5P/3R2P1/4N1K1 b - -|f3e1|e8e1
m|r1b2knr/pp2qppp/4p3/8/8/Q4N2/PPP2PPP/3R1RK1 w - -|f6e7|d1d8
g|4rr1k/1ppb4/3p4/p2PNP1p/2P1B2q/8/PP2Q1P1/6K1 w - -|g5h4|e5g6 h8g8 g6h4
e|8/p3R3/1p4k1/6pp/2P5/2K2R1P/r7/8 b - -|f8f3|a2a3 c3d2 a3f3
f|2rr2k1/4R1p1/6qp/3bQp2/1P6/5N2/P4PPP/3R2K1 b - -|a1d1|d5f3
b|k4r2/1p6/P7/3q3p/4R3/8/2P3Q1/7K w - -|c5d5|e4e8 f8e8 g2d5
q|8/pp2P3/4r3/1Pk2K2/8/2p5/8/8 w - -|e1e6|f5e6 c5b4 e7e8q
c|8/1p1b2kp/2nP2p1/p1P1r3/4p3/7P/1Q4PK/8 w - -|a6a5|b2b7 g7f6 b7d7
x|8/8/8/7p/4p2P/3k1PP1/4p1K1/4N3 b - -|c2e1|d3d2 f3e4 d2e1
v|r4r2/pp3pkp/3p1qp1/2pP4/2P5/7P/PPP2QP1/R1B2K2 w - -|d8f6|c1h6 g7h6 f2f6
d|2q3K1/3k1P2/3P4/8/2P3P1/8/8/8 w - -|b7c8|f7f8q
m|6k1/bp3pp1/pq5p/8/1P2P3/P2Q1BP1/5P1P/6K1 b - -|e2d3|b6f2 g1h1 f2g1
a|3r1rk1/pp3ppp/3p1b2/q1p5/P4B2/1P2PN2/3Q1PPP/3RK2R b K -|d3d2|f6c3 e1g1 c3d2
m|4b1r1/ppk5/4P3/2p1R3/8/1P6/P2PB2P/R6K b - -|a6e2|e8c6 e5d5 c6d5 e2f3 d5f3
g|8/5ppp/1k6/p3N3/8/1P2rN1P/6P1/6K1 w - -|c6b6|e5c4 b6b5 c4e3
e|8/8/p3k1b1/4p3/2PbN3/1P3K2/P3R3/8 b - -|g3e4|g6h5 f3g3 h5e2
c|r1b2qk1/ppp3p1/nb1p4/5n1Q/1P6/8/P4PPP/RNB1R1K1 w - -|d8f8|e1e8 c8e6 e8f8
m|2r5/5p1k/2P1qQ2/p5pp/3B4/5P2/8/3K4 w - -|g8c8|f6g7
b|2br4/p3ppkp/6p1/1q6/8/2P5/5PPP/Q4RK1 w - -|c4b5|c3c4 e7e5 c4b5
m|4R2Q/5p2/1p4q1/5k2/6p1/2P3P1/PP1r1PKP/8 b - -|h3h8|g6c6 g2g1 d2d1 e8e1 d1e1
m|8/7k/2p3pp/p3b3/2B5/qP3QP1/7K/8 w - -|a1a3|f3f7 e5g7 f7g8
s|5r1k/2p3pp/p5p1/1p6/3P3P/5qNQ/PP3R2/1K1R4 b - -|f1f2|f3d1
g|8/p1n2kpp/1pp1qpn1/8/2pP4/PPN2NP1/5QPP/6K1 w - -|d5c4|f3g5 f7g8 g5e6`,
  `g|r5k1/6pp/4Ppr1/p1nq1N2/1p6/1P2Q3/P2n2PP/4R1K1 w - -|d7d5|f5e7 g8h8 e7d5
p|3r1rk1/1pp1nppp/p2q4/8/8/5N1P/PP3PP1/R2QR1K1 w - -|d7d6|d1d6 d8d6 e1e7
m|r3kr2/pp1q1p2/3pbQ1p/2p1pN2/4P3/6P1/PPP2P2/R3R1K1 w q -|c4e6|f5g7
q|8/8/1R3P2/5k2/1p4n1/8/6K1/1r6 w - -|g6f5|f6f7 f5g5 f7f8q
v|1r4k1/5ppp/3qp3/1pQ5/p3P3/P2r4/5PBP/1RR3K1 b - -|e3c5|d3d1 c1d1 d6c5
d|3r4/R2Pk3/2n3pp/2pN1p2/7P/P7/1PP3P1/2K5 b - -|c3d5|e7d6
g|8/7N/4k1p1/p7/4b3/P2pK3/1P5P/8 w - -|d5e4|h7g5 e6e5 g5e4
m|8/2p3k1/5rP1/1p3r2/3P2Q1/2P3P1/P7/6K1 b - -|h5g6|f5f1 g1h2 f6f2 h2h3 f1h1
b|2rq1rk1/p4ppp/1np1b3/Q7/3PP3/1P1B1N1P/P2K1PP1/2R4R b - -|h2h3|b6c4 b3c4 d8a5
c|r2q1rk1/5p1n/p2p2pQ/3P4/1p1NPP2/3p3P/PP4P1/R4RK1 b - -|e2d4|d8b6 f1f3 b6d4
s|3r2k1/2p2pbp/p1p1p1p1/4P3/1P2Q3/P3P2P/qBP1RPP1/1R4K1 b - -|e1e2|a2b1
m|1q4k1/P4pp1/6rp/2P1n3/8/4P2P/2Q2PP1/R4BK1 b - -|a6a7|e5f3 g1h1 b8h2
e|rn2k2r/3p1ppp/p3p3/1ppq4/8/3P4/PP2BPPP/R2Q1RK1 w kq -|e5d5|e2f3 d5d4 f3a8
f|8/p1p3pk/p2p2b1/3P3p/4pN2/P4Q2/1Pq2R1K/8 b - -|e2f4|e4f3
a|r1b2rk1/1p2b1pp/p3p3/q2P4/4N3/2Q3P1/PP3PBP/R3K2R b KQ -|d4c3|e7b4 e1g1 b4c3
x|8/p4k2/2p2p1R/4p2p/2P1P1bP/4K1P1/P7/8 b - -|g6h6|f7g7 h6h5 g4h5
m|r5rk/pp4pp/2p3pN/4R3/3q4/6n1/P4PPP/4R1K1 w - -|f8g8|h6f7
e|4k2r/1r3ppp/p3p3/1pb1P3/3R4/2B5/PP3PPP/3R2K1 w k -|e7c5|d4d8 e8e7 d8h8
m|7r/3k3q/2p1pP2/1p1pP2r/pP1P2p1/P1P4P/4Q1P1/R5RK b - -|f4e5|h5h3 g2h3 h7h3 e2h2 h3h2
s|3r2k1/5pp1/p1q1p3/4Q1P1/2p2P2/2N1P3/p2R4/K6R b - -|d1d2|c6h1
b|6k1/6p1/7p/P4q2/1P2r3/3Q3P/6P1/3R2K1 b - -|a4a5|e4e1 d1e1 f5d3
c|8/6pk/p4p1p/1p6/3bq3/P6P/BP4P1/5Q1K w - -|f7f6|a2b1 f6f5 b1e4
g|R4b2/5rk1/1p1q1Np1/1Q3pP1/2P4p/3ppP2/1P2P2P/6K1 w - -|d4d3|f6e8 g7g8 e8d6
m|1r4kr/p4p2/b2p1P2/3Nn2Q/2pqP3/1B5P/PPP5/1R5K w - -|h7g8|d5e7 g8f8 h5h8`,
  `c|4b3/6rk/4pQ2/3pP2P/2pPp3/4P3/1P3K2/8 b - -|g2f2|g7f7 f2g3 f7f6
g|r3k2r/2p1b2p/p1p1p1p1/3pN3/3PP1P1/8/PqPN3P/R2Q1RK1 b kq -|b1d2|b2d4 g1h1 d4e5
x|r3kbr1/pp5p/q3p1p1/4Bb2/3Pp2Q/4P3/PP4PP/R4RK1 w q -|h8g8|h4h7 g8g7 e5g7
p|2k3r1/3bnp1Q/5q2/p7/1ppP1pp1/2P5/PP3PP1/R3R1K1 w - -|d5c4|e1e7 f6e7 h7g8
q|8/8/4P3/p2p4/Pbkp4/8/1PK5/8 w - -|c5c4|b2b3 c4c5 e6e7 c5d6 e7e8q
e|8/1k6/p7/2K4R/7P/1P6/r7/8 b - -|c4c5|a2a5 c5c4 a5h5
v|1n3r2/pb3pkp/1p2pqp1/3P4/1p6/5Q2/P4PPP/RNB3K1 w - -|e7f6|c1h6 g7h6 f3f6
b|r4rk1/pp1n1ppp/4p3/3pP3/3q1P2/P2B4/1P4PP/R2QKR2 w Q -|e8g8|d3h7 g8h7 d1d4
a|r3kb1r/pp3ppp/1q2p3/3pP3/3Q1P2/7P/PP4P1/RNBR2K1 b kq -|d3d4|f8c5 c1e3 c5d4
m|5Qrk/pp2P3/6p1/4q3/7p/2P2P2/P5K1/8 w - -|h5h4|f8h6
s|4Rb1k/1b3p2/p4N1p/1p1p1B2/3P4/1P5P/PB4q1/1n1K4 w - -|d2b1|e8f8
m|8/3Q1pk1/1P5p/1R4pq/2P3n1/3P1PP1/5P2/4R1K1 b - -|g2f3|h5h2 g1f1 h2f2
m|rn4k1/pp3rpp/8/3p4/2B4q/3P4/PPP3PP/3RR1K1 w - -|c6d5|e1e8 f7f8 c4d5 g8h8 e8f8
g|2kr1b2/1q4p1/2p1pp1p/N2n4/Q2P4/8/PP1R1P2/1K1R4 b - -|c4a5|d5c3 b1c2 c3a4
f|3r2k1/R4pp1/1p2nr1p/3b4/P3B1P1/5P2/5K1P/2BR4 b - -|d3e4|d5e4
d|8/8/4B2k/3pP1p1/3P2N1/2p2bPK/7P/8 b - -|f6g4|f3g4
b|2kr4/1p3p2/p1p4p/8/PP1p4/3QPq2/2PKN3/1R6 b - -|c3e2|d4e3 d2c3 d8d3
e|2k3r1/Q1p1q2p/p2r1p2/3p4/1P6/P3P3/K2N2PP/2R4n w - -|h8g8|a7a8 c8d7 a8g8
c|8/4k3/8/2P5/1K2n3/1P3R2/8/1r6 w - -|f6e7|f3e3 e7e6 e3e4
m|1b4rk/pp1R2pp/2p2p2/8/6QN/4P2P/5KPq/8 w - -|e8g8|h4g6 h7g6 g4h4
m|8/8/4p1k1/4Ppp1/3Pq3/7K/3Q2P1/8 b - -|c3d2|e4h4
g|8/7R/1p2nr2/p1k5/P4N1p/1P2PK1P/5P2/8 b - -|d7h7|e6g5 f3g4 g5h7
s|7k/6p1/7p/p2QN3/P7/4P2P/1q1n1PP1/2R3K1 b - -|e1c1|b2c1
m|1R6/7p/5k2/5N1K/1P1Nn1P1/1r6/8/8 b - -|e2d4|b3h3 f5h4 e4g3 h5h6 h3h4`,
  `e|8/8/p1b5/1p2k3/1PP2pP1/1P1K4/6P1/1N6 b - -|f3g4|c6e4 d3e2 e4b1
g|r3k2r/pp1np2p/3pNn2/2pq1p2/8/8/P2B1PPP/2RQK2R w Kkq -|c4d5|e6c7 e8d8 c7d5
g|3rk2r/ppp2ppp/2p5/4q3/2B1N1P1/4KQ2/PPP5/R1B5 b k -|d1f3|e5d4 e3f4 d4c4
m|2R1rk2/1q3pbQ/p3p3/1p2n3/3p2p1/7p/PP2NPPP/1B1R2K1 b - -|c3c8|b7g2
b|2r3k1/2q1pp1p/2n1r1p1/3p4/pP1P4/P1PN2P1/2RQ1P1P/5RK1 b - -|c1d3|c6d4 c3d4 c7c2
c|r1br2k1/1p3ppp/p7/3P4/3pB3/8/PP3PPP/R3K2R b KQ -|d3e4|d8e8 e1d2 e8e4
f|3r2k1/6p1/p3pqQ1/3r2R1/2p1pp1P/P1Pb4/BP3P2/R5K1 w - -|e5f6|g6f6
a|8/p5pk/6rp/P1B5/4Qp2/N1P3q1/P2P2B1/R5K1 b - -|e8e4|f4f3 g1f1 g3g2
m|r1bq3r/ppp2kpp/8/8/2P3n1/2N2B2/PP1P2PP/R1BQ2KR b - -|e2f3|d8d4 g1f1 d4f2
d|3r1r2/p4R1p/1p4pk/2pPq3/2Pn1Q2/1P4P1/P5BP/5RK1 b - -|f3f4|e5f4
m|8/p2N1Rpk/7p/1Pp4P/1bq5/6P1/r4PK1/8 w - -|c1c4|d7f6 h7h8 f7f8 c4g8 f8g8
v|b7/7k/p5p1/7p/5P1P/1P4P1/P1qQKB2/8 b - -|e3d2|a8f3 e2f3 c2d2
x|1rq5/r3npk1/2p1b2p/2NpP1pQ/1P1P3P/p1P5/5BP1/R4RK1 b - -|h3h4|e6g4 h5h6 g7h6
p|r4rk1/1b1q1ppp/p2P1b2/2p1B3/8/5N1P/P4PP1/1R1Q1RK1 b - -|f4e5|b7f3 d1f3 f6e5
q|8/5N2/8/5p2/pp3R2/k3pP2/2K5/8 b - -|h4f4|b4b3 c2d3 b3b2 d3e3 b2b1q
s|5r1k/3NP2p/6p1/3p4/3p4/8/1r6/6bK w - -|e8f8|e7f8q
m|2R2N1k/6pq/p2p1b1p/1p6/4p3/8/1P3PPP/6K1 w - -|g8h7|f8g6
c|6k1/pp4pp/4r3/8/5P2/P1P5/6PP/1B4K1 w - -|d6e6|b1a2 g8h8 a2e6
g|6nr/p4ppp/3B2k1/1BPN4/2P1p3/7b/P1K2PqP/3n1R2 w - -|f6g6|d5f4 g6f6 f4g2
b|r3r1k1/p4p2/1p1B2pQ/2qpPR1B/P2n4/8/7P/5RK1 b - -|g5f5|d4f5 d6c5 f5h6
e|8/8/R4p1p/3kbB2/2r3P1/5K2/8/8 w - -|d6d5|f5e6 d5d4 e6c4
m|Q3R3/p1r4k/5p1p/5P2/2q5/6PK/7P/8 w - -|a4c4|e8h8 h7g7 a8f8
m|5r1k/5Pp1/p6p/1p1B3Q/P7/4P3/1qr2PR1/n2K4 w - -|f6b2|h5h6 g7h6 g2g8 f8g8 f7g8q
s|4r1k1/p5bp/1p4p1/3r1p2/Q7/2P3P1/Pq4PP/4R1K1 w - -|d8e8|a4e8`,
  `f|3r2k1/p1p2pp1/2p5/4Pq2/3P1P2/P2R3P/5QP1/1r1R2K1 b - -|h2h3|f5d3
m|8/8/7p/1P5k/2P2q2/3Q2p1/6P1/6K1 b - -|h1g1|f4f2 g1h1 f2e1 d3f1 e1f1
e|8/2P4p/8/8/3k2P1/7r/8/2R2K2 b - -|c6c7|h3h1 f1e2 h1c1
q|5k2/2b5/2P5/8/6R1/7p/5P2/2r2BK1 b - -|g6g4|h3h2 g1g2 c1f1 g2f1 h2h1q
p|3b3k/2q2p1p/1np2pr1/4pN2/r3P1PQ/3PB2P/2P3BK/R7 w - -|a8a4|e3b6 c7b6 a1a4
c|8/4pk2/4N3/b2Pp3/4P1P1/2p1N3/8/6K1 b - -|g2g4|a5b6 g1f1 b6e3
d|2b4r/8/3P1pk1/p6r/6p1/P5P1/1PQ3P1/R5K1 b - -|c7c2|c8f5
g|r5k1/4qp1p/6r1/3R3p/4PB2/1PQ5/7P/1K5R b - -|c4c3|e7e4 d5d3 e4h1
v|6k1/5pp1/2B2n2/1p1Pr3/1P1Q3p/q4PbP/3B2P1/2R2K2 b - -|f2f1|a3c1 d2c1 e5e1
g|2R5/5rk1/3p3p/3P4/1P6/6PK/6Q1/5q2 b - -|e4g2|f1f5 h3h2 f5c8
x|2r4r/Q2k1pp1/2pbp2p/1q6/3P4/4B1P1/PP3P1P/2R2RK1 b - -|a4a7|c8c7 d4d5 c7a7
m|6k1/5p2/p5pp/8/1PBQ4/P5qP/8/4r1RK b - -|g2g1|g3h3
b|8/8/p4pk1/1bBK2p1/1Pr2PR1/8/7P/8 w - -|g7g6|f4f5 g6f5 g4c4
m|r3r1k1/p1p1ppbp/2Q3p1/4P3/3P4/2B5/qPP3PP/2KR3R b - -|f3c6|g7h6 c3d2 a2a1
s|8/8/8/4K2p/5rpP/1k4P1/8/8 w - -|b4f4|e5f4
a|q5rk/P5p1/2R2p1p/2Q5/8/4P1P1/5PKP/8 b - -|a6a7|g8c8 g2h3 c8c6
s|r7/pppnqp1k/1b5p/3p1N2/3PBr2/2P5/PP5P/3R1R1K w - -|f2f4|f5e7
g|1R6/8/4p1p1/3p1bPp/3P1P1P/2P5/k5n1/2K5 w - -|e3g2|b8b2 a2a3 b2g2
b|8/1p6/2p2k2/P7/1r2P2R/4K3/8/1b6 w - -|b2b4|e4e5 f6e6 h4b4
m|1r6/5p1k/p1q1pBpp/8/3PRQ2/7P/5PPK/1r6 w - -|e8b8|f4h6 h7h6 e4h4
m|4r1k1/5p2/2q2Pp1/p2p2QR/8/3bP3/PP4PP/6K1 w - -|a8e8|h5h8 g8h8 g5h6 h8g8 h6g7
c|2krr3/1b1q4/3p2Qp/Rp3p2/2pP1b2/2P2P2/1PB3PP/R5K1 w - -|h8e8|c2f5 c8c7 f5d7
e|5B2/3p3p/6p1/1p2kp2/6P1/1P1K1P2/1b5P/8 w - -|f6f5|f8g7 e5f4 g7b2
m|8/p6p/2p5/4k3/p2bP2Q/6P1/PP1q1rBK/1R6 w - -|f6e5|h4e7`,
  `q|8/6R1/6P1/k3p3/2n5/1p6/5P2/6K1 b - -|g5g6|b3b2 g7b7 c4b6 g1g2 b2b1q
p|4b3/5kp1/p1p3pp/RrBp4/1n4P1/1P2PP2/3N2KP/8 w - -|b6b5|a5b5 c6b5 c5b4
b|5r2/pp3r1k/4R3/P2R2p1/3P4/3P1nP1/1P6/4BK2 b - -|f2g3|f3d4 f1g2 d4e6
m|r7/ppq1k3/2p1Bn2/6p1/8/1QN1P2r/PP3P1b/3R1R1K b - -|c4e6|h2g1 e6h3 c7h2
x|1rq4k/4p1bp/p5p1/7n/P1nP4/2N1B3/QP3PPP/R4RK1 b - -|c1e3|b8b2 a2b2 c4b2
g|5rk1/p5p1/5q1p/4N3/2P2B2/8/P1P3Q1/4R2K b - -|h2f4|f6h4 h1g1 h4e1
g|R7/5p2/3k4/1B4p1/2bN2P1/4P3/p4PK1/r7 b - -|c6b5|c4d5 f2f3 d5a8
a|r5k1/Ppn3p1/2p1np1p/2Pp4/3P2q1/8/1Q1N1PB1/R1N3K1 b - -|b3c1|e6f4 f2f3 g4g2
e|1k6/pp3pN1/5p2/3p1Bp1/3b2P1/5R2/PP1r1P1r/2R2K2 b - -|b1c1|h2h1 f1g2 h1c1
c|2r1r1k1/q5p1/p2p2pp/1p1n4/4P3/8/PPB1Q1PP/R4R1K w - -|f6d5|c2b3 g8h7 b3d5
s|k2r4/p1P3pp/b1p1B3/2b5/8/8/P1P2PPP/qr1R2K1 w - -|f8d8|c7d8q
m|6rk/8/3p1pQp/4p3/1p2P2P/1P1q4/5RPK/8 w - -|g7f6|g6h6
v|4kr2/ppp1n1p1/7p/8/1KB3q1/8/PP6/3R1R2 w - -|g3g4|f1f8 e8f8 d1d8
d|8/6p1/2Qqkp1p/P7/8/6KP/4p1P1/8 w - -|d2d6|c6d6
m|7k/p2r1p2/2Q4p/4p3/2P1Pn1q/1B3PR1/PPR4P/7K b - -|g1g3|d7d1 g3g1 d1g1 h1g1 h4e1
f|r3r1k1/ppp3pp/4q3/3Rn3/8/BQP2P1P/P4P2/R5K1 w - -|c6e5|d5e5
m|1k1r4/p4p2/1pQ1p3/4P3/5B2/2P2PPK/PPq5/4R3 b - -|g2h3|d8h8 f4h6 h8h6 h3g4 c2f5
m|r4k2/ppp5/3pBB2/3Nn1Nb/3n4/5P2/PPP2r1P/2K1R3 w - -|c6d4|g5h7 f8e8 d5c7
s|6k1/7p/1pp1Rq2/p2p4/P2P4/2PQ1rP1/1P3p1P/5K2 b - -|e5e6|f6e6
m|2rk3r/5B2/p3Q2p/1p4p1/1P6/8/P1q5/2b2R1K w - -|e7d8|e6d6
c|6k1/1b3p1p/3r2p1/p2P4/2R4P/6P1/5PB1/5K2 b - -|c1c4|b7a6 f1e1 a6c4
g|R7/p1pp2kP/1p2n3/4P3/6P1/3b4/PB4K1/8 b - -|h8a8|d3e4 g2f2 e4a8
b|3r1rk1/ppp3pp/2n5/8/5p2/2qB1Q2/P1P1R1PP/5R1K w - -|e5c3|d3h7 g8h7 f3c3
e|2k4r/2p5/1p1q4/pPpQp1Np/P3PrnB/8/5PP1/5RK1 w - -|g6d6|d5a8 c8d7 a8h8`,
]
