// PALCO EXCEL · Encontro 04 · DESAFIO REPRODUZA O LAYOUT (ao vivo)
// O aluno vê só o MODELO pronto e recebe os dados crus na aba LAYOUT k. Ele precisa observar e reproduzir.
// O painel confere 20 critérios por nível, ao vivo, sem dizer quais são (a 💡 revela um critério que falta, por 1 ponto).
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt;
function sp(t) { return String(t == null ? "" : t).replace(/\s/g, " ").trim(); }
function rgb(c) { var m = /^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/i.exec(String(c || "")); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null; }
function lum(c) { var x = rgb(c); return x ? 0.3 * x[0] + 0.59 * x[1] + 0.11 * x[2] : 255; }
var COR = {
  branco: function (c) { var x = rgb(c); return !!x && x[0] > 225 && x[1] > 225 && x[2] > 225; },
  escuro: function (c) { return !!rgb(c) && lum(c) < 140; },
  azul: function (c) { var x = rgb(c); return !!x && x[2] > x[0] + 20 && x[2] >= x[1]; },
  cinza: function (c) { var x = rgb(c); return !!x && Math.abs(x[0] - x[1]) < 30 && Math.abs(x[1] - x[2]) < 30 && x[0] > 70 && x[0] < 210; },
  terra: function (c) { var x = rgb(c); return !!x && x[0] > x[1] + 40 && x[0] > x[2] + 40; },
  vermelho: function (c) { var x = rgb(c); return !!x && x[0] > 150 && x[1] < 110 && x[2] < 110; },
  pintado: function (c) { return !!rgb(c) && !COR.branco(c); }
};
var TODAS = ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight", "InsideHorizontal", "InsideVertical"];
var DURACAO = 60 * 60;

// ---------------------------------------------------------------- leitura em lote: cada nível pede o que precisa
function pede(ws) {
  var L = { r: {}, b: {}, ws: ws };
  L.rg = function (a, extra) { // texto, valores, número e formatos de um intervalo
    var r = ws.getRange(a); r.load("text,values,numberFormat" + (extra || "")); r.format.load("horizontalAlignment,verticalAlignment,wrapText,textOrientation");
    r.format.font.load("bold,italic,size,color,strikethrough"); r.format.fill.load("color"); L.r[a] = r; return r;
  };
  L.bd = function (a, quais) { var r = ws.getRange(a); L.b[a] = {}; (quais || TODAS).forEach(function (q) { var x = r.format.borders.getItem(q); x.load("style,weight"); L.b[a][q] = x; }); };
  ws.load("showGridlines");
  L.fz = ws.freezePanes.getLocationOrNullObject(); L.fz.load("address");
  return L;
}
function F(L, a) { return L.r[a].format; }
function T(L, a) { return L.r[a].text.map(function (l) { return l.map(sp); }); }
function todos(L, a, re) { return T(L, a).every(function (l) { return l.every(function (t) { return re.test(t); }); }); }
function semCerquilha(L, a) { return T(L, a).every(function (l) { return l.every(function (t) { return !/^#+$/.test(t); }); }); }
function grossa(x) { return x && x.style !== "None" && (x.weight === "Medium" || x.weight === "Thick"); }
function temBorda(x) { return x && x.style && x.style !== "None"; }

// ---------------------------------------------------------------- os 3 modelos
var NIVEIS = [null,
  { nome: "ORÇAMENTO DE COMPRAS", cor: "#1F3A5F",
    monta: function (ws) {
      ws.getRange("B2").values = [["ORÇAMENTO DE COMPRAS · MANUTENÇÃO"]];
      ws.getRange("B3").values = [["Solicitante: Setor de Manutenção · Validade: 30 dias"]];
      ws.getRange("B5:E11").values = [["CÓDIGO", "DESCRIÇÃO", "QTD", "VALOR UNIT."], [7, "Rolamento 6204", 24, 33.95], [12, "Retentor 35x52", 10, 18.4], [31, "Correia A-42", 6, 52.9],
        [45, "Graxa de lítio 1 kg", 8, 64.5], [102, "Filtro de óleo", 4, 146.46], [8, "Mangueira 1/2\"", 15, 24.3]];
      ws.getRange("F5").values = [["TOTAL"]]; ws.getRange("F6:F11").formulasR1C1 = Array(6).fill(["=RC[-2]*RC[-1]"]);
      ws.getRange("B12").values = [["TOTAL GERAL"]]; ws.getRange("F12").formulasR1C1 = [["=SUM(R[-6]C:R[-1]C)"]];
    },
    le: function (L) { ["B2", "B2:F2", "B3", "B5:F5", "B6:B11", "D6:D11", "E6:E11", "F6:F12", "B12:F12", "B5:F12"].forEach(function (a) { L.rg(a); }); L.bd("B5:F11"); L.bd("B12:F12", ["EdgeTop"]); },
    crit: [
      ["Título em negrito", function (L) { return F(L, "B2").font.bold === true; }],
      ["Título com fonte grande (16 ou mais)", function (L) { return F(L, "B2").font.size >= 16; }],
      ["Título centralizado sobre B:F sem mesclar", function (L) { return F(L, "B2:F2").horizontalAlignment === "CenterAcrossSelection"; }],
      ["Título com letra branca", function (L) { return COR.branco(F(L, "B2").font.color); }],
      ["Faixa do título azul-escura em B2:F2", function (L) { var c = F(L, "B2:F2").fill.color; return COR.azul(c) && COR.escuro(c); }],
      ["Subtítulo em itálico", function (L) { return F(L, "B3").font.italic === true; }],
      ["Subtítulo em cinza", function (L) { return COR.cinza(F(L, "B3").font.color); }],
      ["Cabeçalho em negrito", function (L) { return F(L, "B5:F5").font.bold === true; }],
      ["Cabeçalho com fundo azul", function (L) { return COR.azul(F(L, "B5:F5").fill.color); }],
      ["Cabeçalho com letra branca", function (L) { return COR.branco(F(L, "B5:F5").font.color); }],
      ["Cabeçalho centralizado", function (L) { return F(L, "B5:F5").horizontalAlignment === "Center"; }],
      ["Códigos com 4 algarismos (0007)", function (L) { return todos(L, "B6:B11", /^\d{4}$/); }],
      ["Quantidades centralizadas", function (L) { return F(L, "D6:D11").horizontalAlignment === "Center"; }],
      ["Valor unitário em moeda", function (L) { return todos(L, "E6:E11", /R\$/); }],
      ["Totais em moeda (inclusive o geral)", function (L) { return todos(L, "F6:F12", /R\$/); }],
      ["Todas as bordas na tabela B5:F11", function (L) { return TODAS.every(function (q) { return temBorda(L.b["B5:F11"][q]); }); }],
      ["Linha TOTAL GERAL em negrito", function (L) { return F(L, "B12:F12").font.bold === true; }],
      ["Borda dupla em cima do TOTAL GERAL", function (L) { var x = L.b["B12:F12"].EdgeTop; return x && (x.style === "Double" || grossa(x)); }],
      ["Nada aparecendo como ####", function (L) { return semCerquilha(L, "B5:F12"); }],
      ["Linhas de grade ocultas", function (L) { return L.ws.showGridlines === false; }]],
    modelo: function () {
      var c = "#1F3A5F", h = '<table class="mod"><tr><td colspan="5" style="background:' + c + ';color:#fff;font-weight:800;font-size:15px;text-align:center">ORÇAMENTO DE COMPRAS · MANUTENÇÃO</td></tr>' +
        '<tr><td colspan="5" class="sb" style="color:#7F7F7F;font-style:italic">Solicitante: Setor de Manutenção · Validade: 30 dias</td></tr><tr><td colspan="5" class="sb"></td></tr>' +
        '<tr class="hd" style="background:#2E75B6">' + ["CÓDIGO", "DESCRIÇÃO", "QTD", "VALOR UNIT.", "TOTAL"].map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>";
      [["0007", "Rolamento 6204", 24, "R$ 33,95", "R$ 814,80"], ["0012", "Retentor 35x52", 10, "R$ 18,40", "R$ 184,00"], ["0031", "Correia A-42", 6, "R$ 52,90", "R$ 317,40"],
        ["0045", "Graxa de lítio 1 kg", 8, "R$ 64,50", "R$ 516,00"], ["0102", "Filtro de óleo", 4, "R$ 146,46", "R$ 585,84"], ["0008", "Mangueira 1/2\"", 15, "R$ 24,30", "R$ 364,50"]].forEach(function (l) {
        h += '<tr class="bx"><td style="text-align:right">' + l[0] + "</td><td>" + esc(l[1]) + '</td><td style="text-align:center">' + l[2] + '</td><td style="text-align:right">' + l[3] + '</td><td style="text-align:right">' + l[4] + "</td></tr>"; });
      return h + '<tr style="font-weight:800;border-top:3px double #333"><td colspan="4">TOTAL GERAL</td><td style="text-align:right">R$ 2.782,54</td></tr></table>';
    } },
  { nome: "RELATÓRIO DE PRODUÇÃO", cor: "#A0442F",
    monta: function (ws) {
      ws.getRange("B2").values = [["RELATÓRIO DE PRODUÇÃO · SEMANA 49"]];
      ws.getRange("B3").values = [[PALCO.serial(2026, 12, 7)]];
      ws.getRange("B4:I4").values = [["LINHA", "SEG", "TER", "QUA", "QUI", "SEX", "TOTAL", "META %"]];
      ws.getRange("B5:G9").values = [["Linha 1", 1250, 1310, 1190, 1405, 1280], ["Linha 2", 980, 1020, 1105, 990, 1060], ["Linha 3", 1500, 1480, 1525, 1610, 1590],
        ["Linha 4", 760, 805, 790, 830, 815], ["Linha 5", 1120, 1095, 1180, 1210, 1150]];
      ws.getRange("H5:H9").formulasR1C1 = Array(5).fill(["=SUM(RC[-5]:RC[-1])"]); ws.getRange("I5:I9").formulasR1C1 = Array(5).fill(["=RC[-1]/6000"]);
      ws.getRange("B11").values = [["Fonte: apontamento de produção · valores em peças · meta semanal de 6.000 peças por linha"]];
    },
    le: function (L) { ["B2", "B2:I2", "B3", "B4:I4", "C4:G4", "B5:B9", "C5:H9", "H5:H9", "I5:I9", "B6:I6", "B8:I8", "B5:I5", "B7:I7", "B9:I9", "B11", "B2:I11"].forEach(function (a) { L.rg(a); }); L.bd("B4:I9"); },
    crit: [
      ["Título em negrito", function (L) { return F(L, "B2").font.bold === true; }],
      ["Título com fonte 14 ou mais", function (L) { return F(L, "B2").font.size >= 14; }],
      ["Título centralizado sobre B:I sem mesclar", function (L) { return F(L, "B2:I2").horizontalAlignment === "CenterAcrossSelection"; }],
      ["Título na cor terra (avermelhada)", function (L) { return COR.terra(F(L, "B2").font.color); }],
      ["Data do relatório por extenso", function (L) { return / de /.test(T(L, "B3")[0][0]); }],
      ["Cabeçalho em negrito", function (L) { return F(L, "B4:I4").font.bold === true; }],
      ["Cabeçalho com fundo escuro", function (L) { return COR.escuro(F(L, "B4:I4").fill.color); }],
      ["Cabeçalho com letra branca", function (L) { return COR.branco(F(L, "B4:I4").font.color); }],
      ["Dias da semana girados em pé (90°)", function (L) { return F(L, "C4:G4").textOrientation === 90; }],
      ["Cabeçalho centralizado na vertical", function (L) { return F(L, "B4:I4").verticalAlignment === "Center"; }],
      ["Nomes das linhas em negrito", function (L) { return F(L, "B5:B9").font.bold === true; }],
      ["Produção com separador de milhar, sem decimais", function (L) { return todos(L, "C5:H9", /^\d{1,3}(\.\d{3})*$/); }],
      ["META % com uma casa decimal", function (L) { return todos(L, "I5:I9", /^\d+,\d\s?%$/); }],
      ["Coluna TOTAL em negrito", function (L) { return F(L, "H5:H9").font.bold === true; }],
      ["Linhas zebradas (2ª e 4ª pintadas)", function (L) { return COR.pintado(F(L, "B6:I6").fill.color) && COR.pintado(F(L, "B8:I8").fill.color) && COR.branco(F(L, "B5:I5").fill.color) && COR.branco(F(L, "B7:I7").fill.color) && COR.branco(F(L, "B9:I9").fill.color); }],
      ["Bordas horizontais internas", function (L) { return temBorda(L.b["B4:I9"].InsideHorizontal); }],
      ["Contorno espesso na tabela", function (L) { return ["EdgeTop", "EdgeBottom", "EdgeLeft", "EdgeRight"].every(function (q) { return grossa(L.b["B4:I9"][q]); }); }],
      ["Rodapé em itálico", function (L) { return F(L, "B11").font.italic === true; }],
      ["Nada aparecendo como ####", function (L) { return semCerquilha(L, "B2:I11"); }],
      ["Linhas de grade ocultas", function (L) { return L.ws.showGridlines === false; }]],
    modelo: function () {
      var h = '<table class="mod"><tr><td colspan="8" style="color:#A0442F;font-weight:800;font-size:15px;text-align:center">RELATÓRIO DE PRODUÇÃO · SEMANA 49</td></tr>' +
        '<tr><td colspan="8" class="sb">segunda-feira, 7 de dezembro de 2026</td></tr>' +
        '<tr class="hd" style="background:#2B2B2B;border:2px solid #000"><td>LINHA</td>' + ["SEG", "TER", "QUA", "QUI", "SEX"].map(function (x) { return '<td><div style="writing-mode:vertical-rl;transform:rotate(180deg);margin:auto">' + x + "</div></td>"; }).join("") + "<td>TOTAL</td><td>META %</td></tr>";
      [["Linha 1", "1.250", "1.310", "1.190", "1.405", "1.280", "6.435", "107,3%"], ["Linha 2", "980", "1.020", "1.105", "990", "1.060", "5.155", "85,9%"], ["Linha 3", "1.500", "1.480", "1.525", "1.610", "1.590", "7.705", "128,4%"],
        ["Linha 4", "760", "805", "790", "830", "815", "4.000", "66,7%"], ["Linha 5", "1.120", "1.095", "1.180", "1.210", "1.150", "5.755", "95,9%"]].forEach(function (l, i) {
        h += '<tr class="zh" style="' + (i % 2 ? "background:#EDE3CF;" : "") + (i === 4 ? "border-bottom:2px solid #000" : "") + '"><td style="font-weight:800;border-left:2px solid #000">' + l[0] + "</td>" +
          l.slice(1, 6).map(function (x) { return '<td style="text-align:right">' + x + "</td>"; }).join("") + '<td style="text-align:right;font-weight:800">' + l[6] + '</td><td style="text-align:right;border-right:2px solid #000">' + l[7] + "</td></tr>"; });
      return h + '<tr><td colspan="8" class="sb"></td></tr><tr><td colspan="8" class="sb" style="font-style:italic">Fonte: apontamento de produção · valores em peças · meta semanal de 6.000 peças por linha</td></tr></table>';
    } },
  { nome: "BOLETIM DE ENTREGAS", cor: "#4F6228",
    dados: [[7, 8674000, 46363, 0.3333333, 2.5, "OK", "Entregar na portaria 2, com nota fiscal"], [12, 1310100, 46364, 0.4166667, 12, "ATRASADO", "Fornecedor pediu nova data"],
      [31, 6455000, 46364, 0.5833333, 0.8, "OK", "Material frágil: manusear com cuidado"], [45, 13087530, 46365, 0.375, 7.25, "OK", "Conferir quantidade antes de assinar"],
      [102, 8780911, 46366, 0.6666667, 30, "ATRASADO", "Aguardando liberação do almoxarifado"], [8, 8674000, 46367, 0.4583333, 1.4, "OK", "Entrega parcial: restante na semana seguinte"],
      [66, 1310100, 46370, 0.625, 18.6, "ATRASADO", "Transportadora em greve"], [9, 6455000, 46371, 0.3541667, 4, "OK", "Sem observações"]],
    monta: function (ws) {
      ws.getRange("B2").values = [["BOLETIM DE ENTREGAS · FERRAMENTARIA"]];
      ws.getRange("B4:H4").values = [["PEDIDO", "CEP", "ENTREGA", "HORA", "PESO", "STATUS", "OBSERVAÇÃO"]];
      ws.getRange("B5:H12").values = this.dados;
    },
    le: function (L) { ["B2", "B2:H2", "B4:H4", "B5:B12", "C5:C12", "D5:D12", "E5:E12", "F5:F12", "C5:G12", "H5:H12", "B4:H12"].forEach(function (a) { L.rg(a); });
      L.st = []; for (var i = 0; i < 8; i++) L.st.push(L.rg("G" + (5 + i))); L.bd("B4:H12"); L.bd("B4:H4", ["EdgeBottom"]); },
    crit: [
      ["Título em negrito", function (L) { return F(L, "B2").font.bold === true; }],
      ["Título com fonte 18 ou mais", function (L) { return F(L, "B2").font.size >= 18; }],
      ["Título centralizado sobre B:H sem mesclar", function (L) { return F(L, "B2:H2").horizontalAlignment === "CenterAcrossSelection"; }],
      ["Faixa do título escura em B2:H2", function (L) { return COR.escuro(F(L, "B2:H2").fill.color); }],
      ["Título com letra branca", function (L) { return COR.branco(F(L, "B2").font.color); }],
      ["Cabeçalho em negrito", function (L) { return F(L, "B4:H4").font.bold === true; }],
      ["Cabeçalho com fundo colorido", function (L) { return COR.pintado(F(L, "B4:H4").fill.color); }],
      ["Borda DUPLA embaixo do cabeçalho", function (L) { var x = L.b["B4:H4"].EdgeBottom; return x && x.style === "Double"; }],
      ["Pedido aparece como PED-007", function (L) { return todos(L, "B5:B12", /^PED-\d{3}$/); }],
      ["CEP no padrão 00000-000", function (L) { return todos(L, "C5:C12", /^\d{5}-\d{3}$/); }],
      ["Entrega como dia da semana + dia/mês (seg 07/12)", function (L) { return todos(L, "D5:D12", /^[^\d\s]{3,4}\.?\s\d{2}\/\d{2}$/); }],
      ["Hora como hh:mm", function (L) { return todos(L, "E5:E12", /^\d{2}:\d{2}$/); }],
      ["Peso com uma casa e \" kg\"", function (L) { return todos(L, "F5:F12", /^\d+,\d\s?kg$/); }],
      ["ATRASADO em vermelho e negrito", function (L) { return L.st.every(function (r) { var at = r.values[0][0] === "ATRASADO", f = r.format.font; return at ? (COR.vermelho(f.color) && f.bold === true) : !COR.vermelho(f.color); }); }],
      ["Observações com quebra de texto", function (L) { return F(L, "H5:H12").wrapText === true; }],
      ["Colunas C a G centralizadas", function (L) { return F(L, "C5:G12").horizontalAlignment === "Center"; }],
      ["Cabeçalho congelado (Congelar Painéis)", function (L) { return !L.fz.isNullObject && /(^|\D)4$/.test(String(L.fz.address).split(":").pop()); }],
      ["Todas as bordas na tabela", function (L) { return TODAS.every(function (q) { return temBorda(L.b["B4:H12"][q]); }); }],
      ["Nada aparecendo como ####", function (L) { return semCerquilha(L, "B4:H12"); }],
      ["Linhas de grade ocultas", function (L) { return L.ws.showGridlines === false; }]],
    modelo: function () {
      var h = '<table class="mod"><tr><td colspan="7" style="background:#2B2B2B;color:#fff;font-weight:800;font-size:16px;text-align:center">BOLETIM DE ENTREGAS · FERRAMENTARIA</td></tr><tr><td colspan="7" class="sb"></td></tr>' +
        '<tr class="hd bx" style="background:#4F6228;border-bottom:4px double #000">' + ["PEDIDO", "CEP", "ENTREGA", "HORA", "PESO", "STATUS", "OBSERVAÇÃO"].map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>";
      [["PED-007", "08674-000", "seg 07/12", "08:00", "2,5 kg", "OK", "Entregar na portaria 2, com nota fiscal"], ["PED-012", "01310-100", "ter 08/12", "10:00", "12,0 kg", "ATRASADO", "Fornecedor pediu nova data"],
        ["PED-031", "06455-000", "ter 08/12", "14:00", "0,8 kg", "OK", "Material frágil: manusear com cuidado"], ["PED-045", "13087-530", "qua 09/12", "09:00", "7,3 kg", "OK", "Conferir quantidade antes de assinar"],
        ["PED-102", "08780-911", "qui 10/12", "16:00", "30,0 kg", "ATRASADO", "Aguardando liberação do almoxarifado"]].forEach(function (l) {
        h += '<tr class="bx"><td>' + l[0] + "</td>" + l.slice(1, 6).map(function (x, j) { return '<td style="text-align:center;' + (x === "ATRASADO" ? "color:#C00000;font-weight:800" : "") + '">' + x + "</td>"; }).join("") +
          '<td style="white-space:normal;max-width:110px">' + l[6] + "</td></tr>"; });
      return h + '<tr class="bx"><td colspan="7" style="text-align:center;color:#888">… (mais 3 linhas no mesmo padrão) · cabeçalho congelado ao rolar</td></tr></table>';
    } }];
var CSS = '<style>table.mod{border-collapse:collapse;background:#fff;color:#1B1B1B;font-size:10px;width:100%}table.mod td{padding:3px 5px;white-space:nowrap}' +
  'table.mod .hd td{color:#fff;font-weight:800;text-align:center;vertical-align:middle}table.mod .bx td{border:1px solid #9A9A9A}table.mod .zh td{border-top:1px solid #9A9A9A}table.mod .sb{background:#fff}</style>';
var NCRIT = 20, TOTAL = 60, MEDALHAS = [[54, "🥇 OURO", 3], [42, "🥈 PRATA", 2], [30, "🥉 BRONZE", 1]];

return function layout(c) {
  var CH = "palco_layout_" + PALCO.S.usuario, st = { inicio: 0, best: {}, dicas: {} };
  try { var s0 = JSON.parse(localStorage.getItem(CH) || "null"); if (s0) st = s0; } catch (e) {}
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function pts(k) { return Math.max(0, (st.best[k] || 0) - (st.dicas[k] || 0)); }
  function total() { return pts(1) + pts(2) + pts(3); }
  function medalha(p) { for (var i = 0; i < MEDALHAS.length; i++) if (p >= MEDALHAS[i][0]) return MEDALHAS[i]; return [0, "sem medalha", 0]; }
  function resta() { return st.inicio ? DURACAO - (Date.now() - st.inicio) / 1000 : DURACAO; }
  function relogioTxt() { var r = resta(); return r > 0 ? "⏳ " + fmt(r * 1000).slice(0, 5) : "⏰ tempo esgotado"; }

  function mapa() {
    PALCO.paraTudo();
    var p = total(), m = medalha(p);
    var h = PALCO.topo("REPRODUZA <span>O LAYOUT</span>") + CSS +
      '<div class="topo"><div class="sub" style="margin:0">🎨 ' + p + " / " + TOTAL + " pontos · " + m[1] + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="barra"><i style="width:' + Math.round(p / TOTAL * 100) + '%"></i></div>' +
      (st.inicio ? "" : '<div class="caixa entra"><div class="etiq">Como nas competições</div><div class="tarefa" style="font-size:15px">Você recebe o MODELO pronto e os dados crus. Deixe a sua planilha IGUAL ao modelo.</div>' +
        '<ol class="passos"><li>Cada nível tem 20 critérios escondidos: o painel conta quantos você já acertou, ao vivo.</li><li>Observe o modelo com atenção: cor, tamanho, alinhamento, bordas, formatos de número.</li>' +
        '<li>💡 revela um critério que falta, mas custa 1 ponto.</li><li>Medalhas: 🥉 30 · 🥈 42 · 🥇 54 pontos. Você tem 60 minutos.</li></ol></div>') + '<div class="etapas">';
    for (var k = 1; k <= 3; k++) {
      var N = NIVEIS[k], ab = k === 1 || (st.best[k - 1] || 0) >= 10 || !!(PALCO.livre && PALCO.livre());
      h += '<div class="etapa ' + ((st.best[k] || 0) === NCRIT ? "feita" : ab ? "atual" : "bloq") + '" data-k="' + k + '" style="border-left:6px solid ' + N.cor + '"><div class="ic">' + (ab ? "🎨" : "🔒") + "</div>" +
        '<div class="tx"><b>NÍVEL ' + k + " · " + N.nome + "</b><small>" + (ab ? "melhor: " + (st.best[k] || 0) + "/20" + (st.dicas[k] ? " · −" + st.dicas[k] + " de dicas" : "") : "abre com 10 critérios no nível anterior") + "</small></div>" +
        '<div class="estado">' + pts(k) + " pts</div></div>";
    }
    h += '</div><div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">🏁 ENCERRAR E GRAVAR</button></div>';
    R.innerHTML = h; PALCO.ligaSair();
    document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = encerra;
    R.querySelectorAll(".etapa.atual, .etapa.feita").forEach(function (el) { el.onclick = function () { nivel(+el.dataset.k); }; });
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
  }

  async function monta(k) {
    var nome = "LAYOUT " + k;
    await PALCO.aba(nome);
    await Excel.run(async function (ctx) { var ws = ctx.workbook.worksheets.getItem(nome); NIVEIS[k].monta.call(NIVEIS[k], ws); ws.getRange("B2").select(); await ctx.sync(); });
  }

  async function nivel(k) {
    PALCO.paraTudo();
    var N = NIVEIS[k];
    if (!st.inicio) { st.inicio = Date.now(); salva(); }
    R.innerHTML = PALCO.topo("NÍVEL <span>" + k + "</span>") + '<div class="msg">Preparando a aba LAYOUT ' + k + "...</div>";
    try {
      var existe = await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("LAYOUT " + k); await ctx.sync(); if (!v.isNullObject) { v.activate(); await ctx.sync(); } return !v.isNullObject; });
      if (!existe) await monta(k);
    } catch (e) { R.innerHTML += '<div class="msg erro">Erro no Excel: ' + esc(e.message) + "</div>"; return; }
    var falta = [];
    R.innerHTML = PALCO.topo("NÍVEL <span>" + k + "</span>") + CSS +
      '<div class="topo"><div class="sub" style="margin:0">' + esc(N.nome) + " · aba LAYOUT " + k + '</div><div class="relogio" id="rel">' + relogioTxt() + "</div></div>" +
      '<div class="caixa entra" style="border-left:6px solid ' + N.cor + '"><div class="etiq">O modelo (deixe a sua planilha igual)</div><div style="overflow-x:auto;margin-top:8px;border-radius:6px">' + N.modelo() + "</div></div>" +
      '<div class="caixa" style="position:relative"><div class="etiq">Critérios atingidos</div><div style="font-size:30px;font-weight:800;color:var(--ouro)" id="nc">?/20</div>' +
      '<div class="barra"><i id="bc" style="width:0%"></i></div><div class="dica" id="dz"></div><div class="estrelas" id="es"></div></div>' +
      '<div class="linha"><button class="sec" id="btM">◄ NÍVEIS</button><button class="sec" id="btD">💡 O QUE FALTA? (−1 pt)</button><button class="sec" id="btR">↺ RECOMEÇAR</button></div>';
    PALCO.ligaSair();
    document.getElementById("btM").onclick = mapa;
    document.getElementById("btR").onclick = async function () { this.disabled = true; await monta(k); nivel(k); };
    document.getElementById("btD").onclick = function () {
      if (!falta.length) return;
      st.dicas[k] = (st.dicas[k] || 0) + 1; salva();
      document.getElementById("dz").innerHTML = "💡 Ainda falta: <b>" + esc(falta[0]) + "</b>";
    };
    var antes = -1;
    PALCO.vigia(async function () { var el = document.getElementById("rel"); if (el) el.textContent = relogioTxt(); }, 1000);
    PALCO.vigia(async function () {
      await Excel.run(async function (ctx) {
        var ws = ctx.workbook.worksheets.getItem("LAYOUT " + k), L = pede(ws);
        N.le(L); await ctx.sync();
        var n = 0; falta = [];
        N.crit.forEach(function (cr) { var ok = false; try { ok = !!cr[1](L); } catch (e) {} if (ok) n++; else falta.push(cr[0]); });
        var nc = document.getElementById("nc"), bc = document.getElementById("bc");
        if (nc) nc.textContent = n + "/20"; if (bc) bc.style.width = (n * 5) + "%";
        if (antes >= 0 && n > antes) PALCO.som(n === NCRIT ? "fim" : "ok");
        if (n === NCRIT && antes < NCRIT) PALCO.celebra(document.getElementById("es"), "🎨 20/20", 1500);
        antes = n;
        if (n > (st.best[k] || 0)) { st.best[k] = n; salva(); }
      });
    }, 1000);
  }

  async function encerra() {
    PALCO.paraTudo();
    var p = total(), m = medalha(p), tempo = st.inicio ? Math.round((Date.now() - st.inicio) / 1000) : 0;
    R.innerHTML = PALCO.topo("LAYOUT <span>ENTREGUE</span>") + '<div class="caixa entra"><div style="font-size:54px;text-align:center">' + (m[2] ? m[1].split(" ")[0] : "🎨") + "</div>" +
      '<div class="placar"><div><b>' + p + "/" + TOTAL + '</b><small>PONTOS</small></div><div><b>' + [1, 2, 3].map(function (k) { return st.best[k] || 0; }).join("·") + '</b><small>CRITÉRIOS POR NÍVEL</small></div><div><b>' +
      fmt(tempo * 1000).slice(0, 5) + '</b><small>TEMPO</small></div></div><div class="msg">' + (m[2] ? "Medalha " + m[1] + "!" : "Faltaram " + (30 - p) + " pontos para o bronze.") +
      " Na reflexão, pense: o que você observou primeiro no modelo?</div><div class=\"msg\" id=\"m\">Gravando...</div>" +
      '<div class="linha"><button class="sec" id="btS">◄ VOLTAR AOS NÍVEIS</button><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btS").onclick = mapa;
    var ok = await PALCO.registra(c, "layout", { concluida: true, estrelas: m[2], tempo_s: tempo, detalhes: { pontos: p, criterios: st.best, dicas: st.dicas } });
    document.getElementById("m").textContent = ok ? "Gravado! A Reflexão está liberada." : "Guardado para enviar depois.";
  }

  mapa();
};
