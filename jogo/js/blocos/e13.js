/* Bloco 13 · E13 Impressão. O papel aparece ao lado da lista (LADO) ou embaixo da tabela larga (EMBAIXO), e se refaz a cada escolha.
   Papel de treino: em pé cabem 4 colunas e 8 linhas, deitado 6 e 5; margem estreita dá mais uma coluna e duas linhas. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {};
  const { ent, um, mistura, nomes, pede, veja, GENTE, FEIRA, registra } = CA1.KIT, LADO = "C1:F12", EMBAIXO = "A5:F11", MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"], DIA = ["Seg", "Ter", "Qua", "Qui", "Sex"], NOMES = GENTE.concat(["Lara", "Davi", "Iris", "Caio", "Noel", "Zeca"]);
  const PG = (o, nome) => nome ? { pag: o, nome } : { pag: o }, DEITA = PG({ orientacao: "paisagem" }), PE = PG({ orientacao: "retrato" }), M = (t) => PG({ margens: t }), LARG = PG({ largura: 1 }), ALTU = PG({ altura: 1 }), CH = PG({ centraH: true }), CV = PG({ centraV: true }), GRADE = PG({ gradeImprime: true }), TIT = PG({ titulosImprime: true }), PB = PG({ pb: true }), REP = (t) => PG({ titulos: t }), QB = { quebra: 1 }, TQB = { tiraQuebra: 1 }, AREA = { areaP: 1 }, VER = "Ctrl+P";
  const tab = (cab, L, o) => { const cel = {}, tom = {}; cab.forEach((t, j) => { const c = "ABCDEF"[j]; cel[c + 1] = t; tom[c + 1] = "cab"; L.forEach((q, i) => { if (q[j] === "" || q[j] === undefined) return; cel[c + (i + 2)] = q[j]; tom[c + (i + 2)] = "cheia"; }); }); return Object.assign({ abas: [{ nome: "LISTA", cel, tom, pagina: (o || {}).pag || null }], cursor: "A1", papel: 1, lugarP: cab.length > 3 ? EMBAIXO : LADO }, o); };
  /* tabela larga: nc colunas (4 a 6), três linhas de gente */
  const larga = (r, nc, o) => tab(["NOME"].concat(MES.slice(0, nc - 1)), nomes(r, 3, GENTE).map((g) => [g].concat(Array.from({ length: nc - 1 }, () => ent(r, 10, 99)))), o);
  /* lista comprida: n linhas de dados, duas colunas */
  const comprida = (r, n, o) => tab(["NOME", "RAMAL"], nomes(r, n, NOMES).map((g) => [g, ent(r, 201, 399)]), o);
  const ALTO = { linhas: 12 }, BAIXO = { linhas: 11 }, quer = (n) => ({ folhas: n });

  registra({
    deitaP(r, f) {
      if (f.pe) { const n = ent(r, 6, 7), def = comprida(r, n, { pag: { orientacao: "paisagem" } }); return pede(def, [PE], Object.assign({ baralho: mistura(r, [PE, M("larga"), CH, GRADE]), cols: 6 }, quer(1), ALTO)); }
      if (f.forma === "escolha") { const nc = f.quatro ? 4 : um(r, [5, 6]), def = larga(r, nc, { papel: 0 }), R = nc > 4 ? "2 folhas" : "1 folha"; return veja(def, [VER], mistura(r, ["1 folha", "2 folhas", "3 folhas"]), R, Object.assign({ cols: 6, troca: { N: nc } }, quer(nc > 4 ? 2 : 1), BAIXO)); }
      const def = larga(r, 6); return pede(def, [DEITA], Object.assign({ baralho: mistura(r, [DEITA, M("larga"), CH, GRADE]), cols: 6 }, quer(1), BAIXO));
    },
    margensP(r, f) {
      if (f.forma === "escolha") { const R = "A tabela anda para o meio"; return veja(comprida(r, 4), [CH], mistura(r, [R, "O texto fica no meio da célula", "A letra aumenta"]), R, Object.assign({ cols: 6, vePag: { centraH: true } }, ALTO)); }
      if (f.cartaz) return pede(tab(["AVISO", "DIA"], [["Festa", 12], ["Jogo", 19]]), [CH, CV], Object.assign({ cols: 6, baralho: mistura(r, [CH, CV, M("larga"), DEITA]) }, quer(1), ALTO));
      if (f.dois) return pede(larga(r, 5), [M("estreita"), CH], Object.assign({ cols: 6, baralho: mistura(r, [M("estreita"), CH, M("larga"), CV]) }, quer(1), BAIXO));
      return pede(larga(r, 5), [M("estreita")], Object.assign({ cols: 6, baralho: mistura(r, [M("estreita"), M("larga"), CH, GRADE]) }, quer(1), BAIXO));
    },
    larguraP(r, f) {
      if (f.forma === "escolha") { if (f.livre) { const R = "Largura 1, altura livre"; return veja(tab(["NOME", "JAN", "FEV", "MAR", "ABR", "MAI"], nomes(r, 9, NOMES).map((g) => [g, 1, 2, 3, 4, 5].map((v, i) => i ? ent(r, 10, 99) : v)), { papel: 0, lugarP: "A6:F12" }), [LARG], mistura(r, [R, "Largura 1 e altura 1", "Só altura 1"]), R, Object.assign({ cols: 6, linhas: 12 }, quer(1))); } const R = "A letra fica menor"; return veja(larga(r, 6), [LARG], mistura(r, [R, "A última coluna some", "O papel deita"]), R, Object.assign({ cols: 6, encolhe: 1 }, quer(1), BAIXO)); }
      return pede(larga(r, 6), [LARG], Object.assign({ cols: 6, baralho: mistura(r, [LARG, ALTU, M("larga"), CH]) }, quer(1), BAIXO));
    },
    areaP(r, f) {
      const T = nomes(r, 4, FEIRA), D = T.map((t) => [t, ent(r, 10, 60), ent(r, 5, 9)]), def = tab(["PEÇA", "PREÇO", f.rasc ? "RASCUNHO" : "CUSTO"], D, { lugarP: "D1:F9" }), s = (t) => ({ juntas: [t], nome: "Selecionar " + t }), nove = { linhas: 9, cols: 6 };
      if (f.forma === "escolha") { if (f.nova) { const d = tab(["PEÇA", "PREÇO"], D.map((q) => q.slice(0, 2)), { pag: { area: "A1:B5" } }), novo = nomes(r, 1, ["Escudo", "Anel", "Tocha"])[0]; d.lugarP = "D1:F9"; const R = "Não sai no papel"; return veja(d, [{ poe: novo, no: "A6" }], mistura(r, [R, "Sai no fim da folha", "Vai para outra folha"]), R, Object.assign({ troca: { X: novo } }, quer(1), nove, { ultima: "A1:B5" })); } const R = "Sai junto"; return veja(Object.assign(def, { papel: 0 }), [VER], mistura(r, [R, "Fica só na tela", "Vai para outra folha"]), R, Object.assign({}, quer(1), nove, { ultima: "A1:C5" })); }
      if (f.limpa) { const p = PG({ area: null }, "Área de Impressão: Limpar"); return pede(tab(["PEÇA", "PREÇO", "PESO"], D, { pag: { area: "A1:B3" }, lugarP: "D1:F9" }), [p], Object.assign({ baralho: mistura(r, [p, M("estreita"), DEITA, LARG]) }, quer(1), nove)); }
      def.cursor = "F1"; const a = s("A1:B5"); return pede(def, [a, AREA], Object.assign({ baralho: mistura(r, [a, s("A1:C5"), AREA, { fmt: { fundo: "amarelo" }, nome: "Pintar de amarelo" }]) }, quer(1), nove));
    },
    titulosP(r, f) {
      const n = ent(r, 9, 11); if (f.duas) { const G = nomes(r, 9, NOMES), def = tab(["RAMAIS", ""], [["NOME", "RAMAL"]].concat(G.map((g) => [g, ent(r, 201, 399)]))); delete def.abas[0].cel.B1; def.abas[0].tom.A2 = def.abas[0].tom.B2 = "cab"; return pede(def, [REP("1:2")], Object.assign({ cols: 6, baralho: mistura(r, [REP("1:2"), REP("2:2"), REP("1:1"), TIT]) }, quer(2), ALTO)); }
      if (f.forma === "escolha") { if (f.congela) { const def = comprida(r, n, { papel: 0 }), R = "Só números, sem título"; def.cursor = "A2"; return veja(def, [{ op: "congelar", nome: "Congelar Painéis" }, VER], mistura(r, [R, "O cabeçalho se repete", "Fica em branco"]), R, Object.assign({ cols: 6, semTopo: 1 }, quer(2), ALTO)); } const R = "Em todas as folhas"; return veja(comprida(r, n), [REP("1:1")], mistura(r, [R, "Só na primeira folha", "Só na última folha"]), R, Object.assign({ cols: 6, comTopo: 1 }, quer(2), ALTO)); }
      return pede(comprida(r, n), [REP("1:1")], Object.assign({ cols: 6, baralho: mistura(r, [REP("1:1"), { op: "congelar", nome: "Congelar Painéis" }, TIT, M("larga")]) }, quer(2), ALTO));
    },
    quebraP(r, f) {
      const k = ent(r, 4, 5), n2 = ent(r, 3, 4), t1 = f.loja ? "Sul" : "Seg", t2 = f.loja ? "Norte" : "Ter", L = Array.from({ length: k + n2 }, (_, i) => [i < k ? t1 : t2, ent(r, 10, 99)]), cab = [f.loja ? "LOJA" : "DIA", "VENDA"], lin = k + 2, ir = (l) => ({ em: "A" + l, nome: "Clique em A" + l });
      if (f.conserta) { const errada = lin - 1, def = tab(cab, L, { pag: { quebras: [errada] } }); def.cursor = "A" + errada; const b = ir(lin); return pede(def, [TQB, b, QB], Object.assign({ cols: 6, baralho: mistura(r, [TQB, b, QB, "Delete"]), troca: { D: t2, D1: t1, E: errada } }, quer(2), ALTO)); }
      if (f.forma === "escolha") { const def = tab(cab, L); return veja(def, [ir(lin), QB], mistura(r, ["Em A" + lin, "Em A" + (lin - 1), "Em A" + (lin + 1)]), "Em A" + lin, Object.assign({ cols: 6, troca: { D: t2 } }, quer(2), ALTO)); }
      const a = ir(lin); return pede(tab(cab, L, { cursor: "B1" }), [a, QB], Object.assign({ cols: 6, baralho: mistura(r, [a, ir(lin - 1), QB, { em: "B" + lin, nome: "Clique em B" + lin }]), troca: { D: t2, D1: t1 } }, quer(2), ALTO));
    },
    rodapeP(r, f) {
      const n = ent(r, 9, 11), R = (o, nome) => PG(o, nome), COD = R({ rodape: { centro: "Página &[Página] de &[Páginas]" } }, "Rodapé: Página 1 de ?"), FIXO = R({ rodape: { centro: "Página 1 de 2" } }, "Rodapé: digitar Página 1 de 2"), HOJE = R({ cabecalho: { dir: "&[Data]" } }, "Cabeçalho: Data Atual"), DATA = R({ cabecalho: { dir: "22/12/2026" } }, "Cabeçalho: digitar 22/12/2026");
      if (f.forma === "escolha") { if (f.dia) { const cod = !!f.cod; return veja(comprida(r, 5, { pag: { cabecalho: { dir: cod ? "&[Data]" : "22/12/2026" } } }), [{ passaDia: 1, nome: "Imprimir amanhã" }], mistura(r, ["22/12/2026", "23/12/2026", "Nada"]), cod ? "23/12/2026" : "22/12/2026", Object.assign({ cols: 6, topoDir: cod ? "23/12/2026" : "22/12/2026" }, quer(1), ALTO)); } const cod = !!f.cod, x = R({ rodape: { centro: cod ? "Página &[Página]" : "Página 1" } }, cod ? "Rodapé com o código" : "Rodapé digitado"); return veja(comprida(r, n), [x], mistura(r, ["Página 1", "Página 2", "Nada"]), cod ? "Página 2" : "Página 1", Object.assign({ cols: 6, pe2: cod ? "Página 2" : "Página 1" }, quer(2), ALTO)); }
      const p = f.data ? HOJE : COD; return pede(comprida(r, n), [p], Object.assign({ cols: 6, baralho: mistura(r, [COD, FIXO, HOJE, DATA]) }, quer(2), ALTO));
    },
    opcoesP(r, f) {
      const n = ent(r, 5, 6); if (f.forma === "escolha") { const R = "Os números, sem linhas"; return veja(comprida(r, n, { papel: 0 }), [VER], mistura(r, [R, "Tudo igual à tela", "Só as linhas"]), R, Object.assign({ cols: 6, vePag: {} }, quer(1), ALTO)); }
      if (f.tinta) { const def = comprida(r, n), A = def.abas[0]; A.fmt = { ["A1:B" + (n + 1)]: { fundo: "amarelo" } }; return pede(def, [PB], Object.assign({ cols: 6, baralho: mistura(r, [PB, GRADE, M("larga"), DEITA]) }, quer(1), ALTO)); }
      if (f.dois) return pede(comprida(r, n), [GRADE, TIT], Object.assign({ cols: 6, baralho: mistura(r, [GRADE, TIT, REP("1:1"), { op: "grade", nome: "Linhas de Grade: Exibir" }]) }, quer(1), ALTO));
      return pede(comprida(r, n), [GRADE], Object.assign({ cols: 6, baralho: mistura(r, [GRADE, { op: "grade", nome: "Linhas de Grade: Exibir" }, TIT, PB]) }, quer(1), ALTO));
    },
    recadoP(r, f) {
      const T = nomes(r, 3, FEIRA), V = T.map(() => ent(r, 11, 90)), k = ent(r, 1, 2), def = tab(["ITEM", "QTD"], T.map((t, i) => [t, V[i]]).concat([["TOTAL", "=SUM(B2:B4)"]]), { papel: 0, lugarP: undefined }), id = "B" + (k + 2), t = "Confirmar com o turno A", s = V[0] + V[1] + V[2], N = { notaC: t }, C = { conversa: "Este número está certo?" }, E = { poe: "confirmar", no: id }; def.cursor = f.dois ? "A1" : id;
      if (f.forma === "escolha") return veja(def, [N], mistura(r, ["Continua " + s, "Vira 0", "Dá #VALOR!"]), "Continua " + s, { cols: 4, linhas: 7, fica: ["B5", s], troca: { ID: id } });
      if (f.dois) { const a = { em: id, nome: "Clique em " + id }; return pede(def, [a, C], { cols: 4, linhas: 7, baralho: mistura(r, [a, { em: "B" + (5 - k), nome: "Clique em B" + (5 - k) }, C, N]), troca: { X: T[k] } }); }
      const p = f.conversa ? C : N; return pede(def, [p], { cols: 4, linhas: 7, baralho: mistura(r, [N, C, E, "Delete"]), troca: { ID: id } });
    },
    linkP(r, f) {
      const P3 = nomes(r, 3, ["Vendas", "Faltas", "Estoque", "Contas", "Ramais"]), cel = { A1: "SUMÁRIO" }, tom = { A1: "cab" }, L = [6, 8, 10]; P3.forEach((p, i) => { cel["A" + (2 + i)] = p; tom["A" + (2 + i)] = "cheia"; cel["C" + L[i]] = p.toUpperCase(); tom["C" + L[i]] = "cab"; cel["C" + (L[i] + 1)] = ent(r, 10, 99); tom["C" + (L[i] + 1)] = "cheia"; }); const k = ent(r, 0, 2), id = "A" + (2 + k), def = { abas: [{ nome: "RELATÓRIO", cel, tom }], cursor: id }, K = (t) => ({ ligaA: t }), T = { X: P3[k], ID: id, Y: P3[(k + 1) % 3] };
      if (f.forma === "escolha") { def.abas[0].links = { [id]: "C" + L[k] }; return veja(def, [{ clica: id }], mistura(r, L.map((l) => "Em C" + l)), "Em C" + L[k], { cols: 5, linhas: 11, para2: "C" + L[k], troca: T }); }
      if (f.dois) { def.cursor = "A1"; const a = { em: id, nome: "Clique em " + id }, b = K("C" + L[k]); return pede(def, [a, b], { cols: 5, linhas: 11, baralho: mistura(r, [a, { em: "C" + L[k], nome: "Clique em C" + L[k] }, b, K(id)]), troca: T }); }
      if (f.topo) { def.cursor = "E11"; cel.E11 = "TOPO"; tom.E11 = "cheia"; const p = K("A1"); return pede(def, [p], { cols: 5, linhas: 11, baralho: mistura(r, [p, K("E11"), K("C6"), { em: "A1", nome: "Clique em A1" }]) }); }
      const p = K("C" + L[k]); return pede(def, [p], { cols: 5, linhas: 11, baralho: mistura(r, [p, K("C" + L[(k + 1) % 3]), K(id), { em: "C" + L[k], nome: "Clique em C" + L[k] }]), troca: T });
    },
    pdfP(r, f) {
      const PDF = { salvaC: "pdf" }, CSV = { salvaC: "csv" }, X = { salvaC: "xlsx" }; if (f.forma === "escolha") { const R = "Com 2 folhas"; return veja(larga(r, 6), [PDF], mistura(r, [R, "Com 1 folha", "Com 3 folhas"]), R, Object.assign({ cols: 6 }, quer(2), BAIXO)); }
      if (f.csv) return pede(comprida(r, 5), [CSV], Object.assign({ cols: 6, baralho: mistura(r, [CSV, PDF, X, { salvaC: "png" }]) }, quer(1), ALTO));
      const p = f.larg ? LARG : DEITA, z = f.larg ? M("larga") : CH; return pede(larga(r, 6), [p, PDF], Object.assign({ cols: 6, baralho: mistura(r, [p, z, PDF, CSV]) }, quer(1), BAIXO));
    }
  });

  CA1.BLOCOS.push({
    id: "E13", encontro: 13, nome: "Impressão", titulo: "Gráfica do Reino",
    comandos: {
      deitaP: { nome: "Ver antes e deitar a folha", licao: "e13-paisagem", teclas: "Ctrl + P, Paisagem", golpe: ["Pergaminho", "raio", "Paisagem"], bicho: "centolinha", vilao: "Centolinha da Coluna Sozinha", outros: [["risquinho", "Risquinho do Papel"]],
        faz: "Mostra como vai sair e vira a folha.", onde: "Tabela larga, boletim do ano, escala do mês.", dica: "Muitas colunas pedem folha deitada. Muitas linhas pedem folha em pé.", porque: "O que não cabe vai para outra folha. Ctrl + P mostra isso antes de gastar papel." },
      margensP: { nome: "Margens e centralizar", licao: "e13-margens", teclas: "Margens, Estreita", golpe: ["Régua", "corte", "Margens"], bicho: "guarda", vilao: "Guarda da Borda", outros: [["placa", "Placa Colada no Canto"]],
        faz: "Ganha espaço na folha e põe a tabela no meio.", onde: "Falta só uma coluna para caber, ou é um cartaz.", dica: "Margem menor, mais papel para a tabela.", porque: "Margem estreita abre lugar para mais uma coluna. Centralizar move a tabela no papel, e não o texto na célula." },
      larguraP: { nome: "Todas as colunas em uma folha", licao: "e13-largura", teclas: "Largura: 1 página", golpe: ["Encolhe", "raio", "Largura 1"], bicho: "ogro", vilao: "Ogro Largo", outros: [["meio", "Meio-a-Meio da Folha"]],
        faz: "Diminui tudo até as colunas caberem.", onde: "Tabela larga em folha em pé.", dica: "Sobrou para o lado ou para baixo? O ajuste é nessa direção.", porque: "Largura 1 página junta as colunas. A altura fica livre, senão uma lista comprida vira um pontinho." },
      areaP: { nome: "Imprimir só um pedaço", licao: "e13-area", teclas: "Área de Impressão, Definir", golpe: ["Moldura", "corte", "Área"], bicho: "oca", vilao: "Boca Oca do Rascunho", outros: [["gosma", "Gosma do Custo"]],
        faz: "Só o que você marcou vai para o papel.", onde: "Orçamento que vai para o cliente.", dica: "Primeiro marque o que sai. Depois defina.", porque: "Sem área definida, sai tudo o que está escrito. Com área, linha nova fica de fora até você definir de novo." },
      titulosP: { nome: "Cabeçalho em todas as folhas", licao: "e13-titulos", teclas: "Imprimir Títulos", golpe: ["Carimbo", "chuva", "Imprimir Títulos"], bicho: "repeteco", vilao: "Repeteco sem Título", outros: [["fantasma", "Fantasma da Folha 2"]],
        faz: "Repete a linha do cabeçalho em cada folha.", onde: "Lista de ramais, chamada, estoque.", dica: "Congelar Painéis é da tela. E no papel?", porque: "Congelar vale na tela. No papel é Imprimir Títulos, com as linhas a repetir." },
      quebraP: { nome: "Escolher onde a folha acaba", licao: "e13-quebra", teclas: "Quebras, Inserir", golpe: ["Rasgo", "corte", "Quebra"], bicho: "torre", vilao: "Torre Partida", outros: [["senta", "Senta-em-Cima da Terça"]],
        faz: "Começa uma folha nova na linha que você escolher.", onde: "Uma folha por loja, turma ou dia.", dica: "Clique na linha que vai abrir a folha nova, na coluna A.", porque: "A quebra entra acima da célula ativa. Fora da coluna A, a folha parte também de lado." },
      rodapeP: { nome: "Número da página e data", licao: "e13-rodape", teclas: "Cabeçalho e Rodapé", golpe: ["Selo", "raio", "Rodapé"], bicho: "trocaletra", vilao: "Trocaletra das Páginas", outros: [["bruxa", "Bruxa da Data Velha"]],
        faz: "Numera as folhas e põe a data do dia.", onde: "Relatório de várias folhas.", dica: "Texto digitado é igual em todas. O código se atualiza.", porque: "Os botões põem códigos, como &[Página]. Digitado, o texto fica igual em toda folha." },
      opcoesP: { nome: "Linhas, letras e tinta", licao: "e13-opcoes", teclas: "Opções de Planilha, Imprimir", golpe: ["Grade", "chuva", "Imprimir Grade"], bicho: "risquinho", vilao: "Risquinho da Grade", outros: [["placa", "Placa das Letras"]],
        faz: "Escolhe se linhas, letras e cores saem no papel.", onde: "Rascunho para conferir com caneta.", dica: "Exibir é da tela. Imprimir é do papel.", porque: "Tela e papel são separados. As linhas cinzas só saem com a caixa Imprimir marcada." },
      recadoP: { nome: "Deixar um recado na célula", licao: "e13-recado", teclas: "Shift + F2", golpe: ["Bilhete", "raio", "Nota"], bicho: "gosma", vilao: "Gosma do Aviso", outros: [["guarda", "Guarda do Prazo"]],
        faz: "Avisa sem mexer no número.", onde: "Valor a confirmar, dúvida para o chefe.", dica: "É só um aviso, ou a pessoa precisa responder?", porque: "Shift + F2 é a nota, só um aviso. Ctrl + Alt + M é o comentário, que aceita resposta. Escrever na célula estraga a conta." },
      linkP: { nome: "Um clique que leva ao lugar", licao: "e13-sumario", teclas: "Ctrl + K", golpe: ["Portal", "corte", "Link"], bicho: "fantasma", vilao: "Fantasma do Sumário", outros: [["centolinha", "Centolinha Perdida"]],
        faz: "Liga uma palavra a uma célula.", onde: "Sumário de planilha grande.", dica: "Onde está o título dessa parte? O link leva até ele.", porque: "O link fica na palavra e aponta para a célula de destino. Se apontar para ela mesma, não leva a lugar nenhum." },
      pdfP: { nome: "Entregar em PDF", licao: "e13-pdf", teclas: "F12, PDF", golpe: ["Lacre", "chuva", "PDF"], bicho: "senhor", vilao: "Senhor da Entrega", outros: [["trocaletra", "Trocaletra do Arquivo"]],
        faz: "Salva a folha pronta, que ninguém muda.", onde: "Orçamento e relatório por mensagem.", dica: "Primeiro arrume a folha. Depois salve.", porque: "O PDF sai igual à prévia. CSV guarda só os valores, sem cor nem fórmula." }
    },
    situacoes: {
      deitaP: [
        { id: "13a1", tipo: "deitaP", forma: "fazer", cfg: {}, cena: ["A última parte da tabela está saindo em outra folha."], pergunta: "Faça tudo caber em uma folha, com a letra do mesmo tamanho." },
        { id: "13a2", tipo: "deitaP", forma: "escolha", cfg: {}, cena: ["Neste papel em pé cabem 4 colunas. A tabela tem {N}."], pergunta: "Ctrl + P: quantas folhas saem?" },
        { id: "13a3", tipo: "deitaP", forma: "fazer", cfg: { pe: 1 }, cena: ["São duas colunas e muitas linhas, com a folha deitada."], pergunta: "Faça a lista caber em uma folha." },
        { id: "13a4", tipo: "deitaP", forma: "escolha", cfg: { quatro: 1 }, cena: ["Neste papel em pé cabem 4 colunas e 8 linhas. A tabela tem {N} colunas."], pergunta: "Ctrl + P: quantas folhas saem?" }
      ],
      margensP: [
        { id: "13b1", tipo: "margensP", forma: "fazer", cfg: {}, cena: ["Falta só uma coluna, e a folha tem de ficar em pé."], pergunta: "Ganhe espaço nas bordas." },
        { id: "13b2", tipo: "margensP", forma: "escolha", cfg: {}, cena: ["Você marca Centralizar na horizontal, em Margens."], pergunta: "O que muda na folha?" },
        { id: "13b3", tipo: "margensP", forma: "fazer", cfg: { cartaz: 1 }, cena: ["É um cartaz pequeno para a parede."], pergunta: "Ponha a tabela bem no meio do papel." },
        { id: "13b4", tipo: "margensP", forma: "fazer", cfg: { dois: 1 }, cena: ["Falta uma coluna, e a tabela está colada na esquerda."], pergunta: "Faça caber em pé e centralize na horizontal." }
      ],
      larguraP: [
        { id: "13c1", tipo: "larguraP", forma: "fazer", cfg: {}, cena: ["O papel tem de ficar em pé, e sobraram duas colunas."], pergunta: "Ajuste para todas as colunas saírem juntas." },
        { id: "13c2", tipo: "larguraP", forma: "escolha", cfg: {}, cena: ["Você escolhe Largura: 1 página."], pergunta: "O que o Excel faz para caber?" },
        { id: "13c3", tipo: "larguraP", forma: "escolha", cfg: { livre: 1 }, cena: ["A lista tem seis colunas e vai crescer para 500 linhas."], pergunta: "Que ajuste deixa a letra legível?", dica: "Com a altura presa em 1 página, 500 linhas virariam um pontinho." }
      ],
      areaP: [
        { id: "13d1", tipo: "areaP", forma: "fazer", cfg: {}, cena: ["O cliente não pode ver o CUSTO."], pergunta: "Imprima só PEÇA e PREÇO." },
        { id: "13d2", tipo: "areaP", forma: "escolha", cfg: { rasc: 1 }, cena: ["A coluna C é um rascunho seu, e nenhuma área foi definida."], pergunta: "No papel, o que acontece com o rascunho?", dica: "Sem área definida, o Excel imprime tudo o que está escrito." },
        { id: "13d3", tipo: "areaP", forma: "escolha", cfg: { nova: 1 }, cena: ["A área de impressão é A1:B5. Você escreve {X} em A6."], pergunta: "O que acontece com {X}?", dica: "A área ficou parada em A1:B5." },
        { id: "13d4", tipo: "areaP", forma: "fazer", cfg: { limpa: 1 }, cena: ["Alguém deixou uma área pequena, e a tabela sai cortada."], pergunta: "Faça a tabela inteira voltar a sair." }
      ],
      titulosP: [
        { id: "13e1", tipo: "titulosP", forma: "fazer", cfg: {}, cena: ["Na folha 2 só há nomes e números soltos."], pergunta: "Ponha o cabeçalho nas duas folhas." },
        { id: "13e2", tipo: "titulosP", forma: "escolha", cfg: { congela: 1 }, cena: ["A linha 1 está congelada na tela. A lista sai em 2 folhas."], pergunta: "O que aparece no alto da folha 2?" },
        { id: "13e3", tipo: "titulosP", forma: "fazer", cfg: { duas: 1 }, cena: ["O título está na linha 1, e o cabeçalho na linha 2."], pergunta: "Repita os dois em todas as folhas." },
        { id: "13e4", tipo: "titulosP", forma: "escolha", cfg: {}, cena: ["Você põe a linha 1 em Linhas a repetir."], pergunta: "Onde o cabeçalho sai?" }
      ],
      quebraP: [
        { id: "13f1", tipo: "quebraP", forma: "fazer", cfg: {}, cena: ["{D1} e {D} estão na mesma folha."], pergunta: "Faça {D} começar em uma folha nova." },
        { id: "13f2", tipo: "quebraP", forma: "escolha", cfg: { loja: 1 }, cena: ["A folha 2 deve começar na loja {D}."], pergunta: "Onde você clica antes de inserir a quebra?", dica: "É a primeira linha de {D}." },
        { id: "13f3", tipo: "quebraP", forma: "fazer", cfg: { conserta: 1 }, cena: ["A quebra ficou na linha {E}, no meio de {D1}. Você está nela."], pergunta: "Tire essa quebra e ponha no começo de {D}." },
        { id: "13f4", forma: "situacao", roteiro: "e13-sit-chamada" }
      ],
      rodapeP: [
        { id: "13g1", tipo: "rodapeP", forma: "fazer", cfg: {}, cena: ["As folhas caíram no chão. Qual vem primeiro?"], pergunta: "Numere cada folha com o número certo." },
        { id: "13g2", tipo: "rodapeP", forma: "escolha", cfg: {}, cena: ["Alguém digita Página 1 no rodapé, sem código."], pergunta: "O que sai na folha 2?" },
        { id: "13g3", tipo: "rodapeP", forma: "fazer", cfg: { data: 1 }, cena: ["O relatório é impresso todo dia."], pergunta: "Ponha no alto a data de cada impressão." },
        { id: "13g4", tipo: "rodapeP", forma: "escolha", cfg: { cod: 1 }, cena: ["O rodapé tem Página e o código &[Página]."], pergunta: "O que sai na folha 2?" },
        { id: "13g5", tipo: "rodapeP", forma: "escolha", cfg: { dia: 1, cod: 1 }, cena: ["No alto está o código &[Data]. Hoje é 22/12, e você imprime amanhã."], pergunta: "Que data sai no papel?", dica: "O código lê o dia da impressão." },
        { id: "13g6", forma: "situacao", roteiro: "e13-sit-cliente" }
      ],
      opcoesP: [
        { id: "13h1", tipo: "opcoesP", forma: "fazer", cfg: {}, cena: ["No papel, os números saem soltos no branco."], pergunta: "Faça o quadriculado sair no papel." },
        { id: "13h2", tipo: "opcoesP", forma: "escolha", cfg: {}, cena: ["Na tela há linhas cinzas entre as células. Você aperta Ctrl + P."], pergunta: "O que sai no papel?", dica: "Ninguém marcou a caixa Imprimir das linhas." },
        { id: "13h3", tipo: "opcoesP", forma: "fazer", cfg: { tinta: 1 }, cena: ["É só um rascunho, e a tabela é toda amarela."], pergunta: "Gaste pouca tinta, sem mexer nas cores da planilha." },
        { id: "13h4", tipo: "opcoesP", forma: "fazer", cfg: { dois: 1 }, cena: ["Você vai conferir no papel, dizendo o endereço de cada célula."], pergunta: "Mostre o quadriculado e também as letras e os números." }
      ],
      recadoP: [
        { id: "13i1", tipo: "recadoP", forma: "fazer", cfg: {}, cena: ["Você está em {ID}. Esse número ainda pode mudar."], pergunta: "Deixe só um aviso, sem mexer no número." },
        { id: "13i2", tipo: "recadoP", forma: "escolha", cfg: {}, cena: ["Você põe uma nota em {ID}."], pergunta: "O que acontece com o TOTAL?" },
        { id: "13i3", tipo: "recadoP", forma: "fazer", cfg: { conversa: 1 }, cena: ["Você está em {ID}. O chefe precisa responder se o número está certo."], pergunta: "Abra uma conversa nessa célula." },
        { id: "13i4", tipo: "recadoP", forma: "fazer", cfg: { dois: 1 }, cena: ["Você tem uma dúvida sobre a QTD de {X}, e quer resposta."], pergunta: "Pergunte na célula certa." },
        { id: "13i5", forma: "situacao", roteiro: "e13-sit-duvida" }
      ],
      linkP: [
        { id: "13j1", tipo: "linkP", forma: "fazer", cfg: {}, cena: ["Você está em {ID}, na palavra {X}."], pergunta: "Faça um clique nela levar à parte certa." },
        { id: "13j2", tipo: "linkP", forma: "escolha", cfg: {}, cena: ["{X} já tem um link para a sua parte."], pergunta: "Você clica em {X}. Onde vai parar?", dica: "Procure na coluna C o título com o mesmo nome." },
        { id: "13j3", tipo: "linkP", forma: "fazer", cfg: { topo: 1 }, cena: ["Você está em E11, na palavra TOPO."], pergunta: "Faça ela levar ao começo da aba." },
        { id: "13j4", tipo: "linkP", forma: "fazer", cfg: { dois: 1 }, cena: ["O sumário ainda não tem links."], pergunta: "Ligue {X} à parte dela." }
      ],
      pdfP: [
        { id: "13k1", tipo: "pdfP", forma: "fazer", cfg: {}, cena: ["O cliente quer um arquivo que ninguém mude, com tudo em uma folha."], pergunta: "Deite a folha e entregue em PDF." },
        { id: "13k2", tipo: "pdfP", forma: "escolha", cfg: {}, cena: ["A tabela está saindo assim na prévia. Você salva em PDF sem ajustar."], pergunta: "Como sai o PDF?" },
        { id: "13k3", tipo: "pdfP", forma: "fazer", cfg: { csv: 1 }, cena: ["Outro sistema vai ler a lista. Ele quer só os valores."], pergunta: "Salve no tipo certo." },
        { id: "13k4", tipo: "pdfP", forma: "fazer", cfg: { larg: 1 }, cena: ["O papel precisa ficar em pé, com todas as colunas juntas."], pergunta: "Arrume a folha e entregue em PDF." },
        { id: "13k5", forma: "situacao", roteiro: "e13-sit-sexta" }
      ]
    },
    fases: [
      { nome: "Mesa do Escriba", parte: "A folha", reg: 0, lugar: 6, novos: ["deitaP", "margensP"], bichos: ["centolinha", "guarda", "risquinho"], lutas: [["deitaP", "13a1", 0], ["deitaP", "13a2", 1], ["margensP", "13b1", 0], ["margensP", "13b2", 1], ["deitaP", "13a3", 1], ["grafRapido", "*", 2], ["deitaP", "13a4", 1]], chefe: { nome: "Guarda da Borda", bicho: "guarda", rodadas: [["margensP", "13b3"], ["deitaP", "*"], ["margensP", "13b4"]] } },
      { nome: "Prensa do Ogro", parte: "A folha", reg: 0, lugar: 5, novos: ["larguraP", "areaP"], bichos: ["ogro", "oca", "gosma"], lutas: [["larguraP", "13c1", 0], ["larguraP", "13c2", 1], ["areaP", "13d1", 0], ["areaP", "13d2", 1], ["larguraP", "13c3", 1], ["eixoG", "*", 2], ["areaP", "13d3", 1]], chefe: { nome: "Ogro Largo", bicho: "ogro", rodadas: [["areaP", "13d4"], ["larguraP", "*"], ["areaP", "13d1"]] } },
      { nome: "Torre das Folhas", parte: "O que sai", reg: 1, lugar: 9, novos: ["titulosP", "quebraP"], bichos: ["repeteco", "torre", "fantasma"], lutas: [["titulosP", "13e1", 0], ["titulosP", "13e2", 1], ["quebraP", "13f1", 0], ["quebraP", "13f2", 1], ["titulosP", "13e4", 1], ["dadosG", "*", 2], ["quebraP", "13f1", 1]], chefe: { nome: "Torre Partida", bicho: "torre", rodadas: [["titulosP", "13e3"], ["quebraP", "13f3"], ["quebraP", "13f4"]] } },
      { nome: "Ateliê dos Carimbos", parte: "O que sai", reg: 1, lugar: 2, novos: ["rodapeP", "opcoesP"], bichos: ["trocaletra", "risquinho", "bruxa"], lutas: [["rodapeP", "13g1", 0], ["rodapeP", "13g2", 1], ["opcoesP", "13h1", 0], ["opcoesP", "13h2", 1], ["rodapeP", "13g4", 1], ["naoAchou", "*", 2], ["opcoesP", "13h3", 1]], chefe: { nome: "Trocaletra das Páginas", bicho: "trocaletra", rodadas: [["rodapeP", "13g3"], ["opcoesP", "13h4"], ["rodapeP", "13g6"]] } },
      { nome: "Correio do Castelo", parte: "Entregar", reg: 2, lugar: 1, novos: ["recadoP", "linkP", "pdfP"], bichos: ["gosma", "fantasma", "senhor"], lutas: [["recadoP", "13i1", 0], ["recadoP", "13i2", 1], ["linkP", "13j1", 0], ["linkP", "13j2", 1], ["pdfP", "13k1", 0], ["pdfP", "13k2", 1], ["recadoP", "13i3", 1], ["alternaS", "*", 2]], chefe: { nome: "Senhor da Entrega", bicho: "senhor", rodadas: [["linkP", "13j4"], ["recadoP", "13i4"], ["pdfP", "13k3"], ["pdfP", "13k5"]] } },
      { nome: "O Grande Editor", parte: "Tudo junto", reg: 3, lugar: 5, novos: [], bichos: ["centolinha", "ogro", "repeteco", "trocaletra"], semNome: true, lutas: [["deitaP", "*", 2], ["areaP", "*", 2], ["fronteira", "*", 2], ["rodapeP", "*", 2], ["linkP", "*", 2]], chefe: { nome: "Senhor do Papel", bicho: "senhor", rodadas: [["larguraP", "*"], ["titulosP", "*"], ["quebraP", "*"], ["opcoesP", "*"], ["pdfP", "13k4"]] } }
    ]
  });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
