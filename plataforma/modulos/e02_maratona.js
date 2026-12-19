// PALCO EXCEL · Encontro 02 · Desafio MARATONA DE MANIPULAÇÃO (o cadastro do RH da Suzano Peças)
// Conteúdo do desafio original da E02 (pasta DESAFIOS\\Autorais): 20 ordens de serviço, 5 pontos cada, conferidas pelo CONTEÚDO (não pela posição).
// Dados fictícios. O PALCO cria as abas CADASTRO e RASCUNHO; as ordens e o status ao vivo ficam no painel.
var R = PALCO.R, esc = PALCO.esc, fmt = PALCO.fmt, N = PALCO.e02;
var DURACAO = 50 * 60, LIMITE_OURO = 40 * 60;
var DADOS = [["MATRÍCULA","NOME","CARGO","ADMISSÃO","SALÁRIO","TURNO","CIDADE","SETOR","E-MAIL","SITUAÇÃO","OBSERVAÇÃO","LIXO","",""],[1001,"Douglas Carvalho","Mecânico",43925,4500,"Manhã","Mogi das Cruzes","Logística","douglas.carvalho@suzanopecas.com.br","ATIVO","","###","","ANOTAÇÃO: conferir CPFs"],[1002,"Bruno Gomes","Analista",45490,4700,"Manhã","São Paulo","Qualidade","bruno.gomes@suzanopecas.com.br","ATIVO","","###","","ANOTAÇÃO: auditoria às 8h"],[1003,"Gabriela Nascimento","Analista",44584,5800,"Tarde","São Paulo","Manutençao","gabriela.nascimento@suzanopecas.com.br","ATIVO","","###","","ANOTAÇÃO: ligar para o RH"],[1004,"Simone Carvalho","Auxiliar",43955,2700,"Tarde","Itaquaquecetuba","Produção","simone.carvalho@suzanopecas.com.br","ATIVO","","###","","ANOTAÇÃO: rever turnos"],[1005,"Rafaela Nascimento","Eletricista",43046,4700,"Manhã","Itaquaquecetuba","Qualidade","rafaela.nascimento@suzanopecas.com.br","ATIVO","","###","","ANOTAÇÃO: imprimir 2 vias"],[1006,"Bruno Rodrigues","Eletricista",44572,6800,"Tarde","Suzano","Logística","bruno.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1007,"Íris Souza","Técnico",42877,3100,"Manhã","Poá","Manutenção","íris.souza@suzanopecas.com.br","ATIVO","","###","",""],[1008,"Thiago Nascimento","Mecânico",45244,6000,"Manhã","Itaquaquecetuba","Manutenção","thiago.nascimento@suzanopecas.com.br","ATIVO","","###","",""],[1009,"Júlio Martins","Técnico",43228,3700,"Manhã","Itaquaquecetuba","Manutençao","júlio.martins@suzanopecas.com.br","ATIVO","","###","",""],[1010,"Lucas Lima","Inspetor",42802,6900,"Tarde","Itaquaquecetuba","Ferramentaria","lucas.lima@suzanopecas.com.br","ATIVO","","###","",""],[1011,"Douglas Martins","Auxiliar",43681,2900,"Tarde","Sao Paulo","Qualidade","douglas.martins@suzanopecas.com.br","ATIVO","","###","",""],[1012,"Thiago Martins","Operador",42816,5600,"Tarde","Suzano","Produção","thiago.martins@suzanopecas.com.br","ATIVO","","###","",""],[1013,"Yasmin Moreira","Analista",44340,3900,"Manhã","Poá","Manutenção","yasmin.moreira@suzanopecas.com.br","ATIVO","","###","",""],[1014,"Íris Teixeira","Mecânico",43243,6000,"Noite","Mogi das Cruzes","Ferramentaria","íris.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1015,"Fábio Cardoso","Analista",42552,4700,"Tarde","Suzano","Manutenção","fábio.cardoso@suzanopecas.com.br","ATIVO","","###","",""],[1016,"Lucas Rocha","Analista",45066,5700,"Tarde","Suzano","Logística","lucas.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1017,"Diego Almeida","Inspetor",45302,2900,"Tarde","Suzano","Produção","diego.almeida@suzanopecas.com.br","ATIVO","","###","",""],[1018,"Patrícia Pereira","Analista",43576,1900,"Tarde","Mogi das Cruzes","Ferramentaria","patrícia.pereira@suzanopecas.com.br","ATIVO","","###","",""],[1019,"Yasmin Pereira","Técnico",43693,4800,"Manhã","Sao Paulo","Qualidade","yasmin.pereira@suzanopecas.com.br","ATIVO","","###","",""],[1020,"Douglas Gomes","Analista",43002,6900,"Tarde","Mogi das Cruzes","Logística","douglas.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1021,"Vítor Rodrigues","Operador",42925,4800,"Manhã","Sao Paulo","Manutenção","vítor.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1022,"Carla Cardoso","Técnico",42085,2100,"Tarde","Suzano","Qualidade","carla.cardoso@suzanopecas.com.br","ATIVO","","###","",""],[1023,"Rafaela Moreira","Mecânico",43541,4400,"Manhã","Itaquaquecetuba","Qualidadde","rafaela.moreira@suzanopecas.com.br","DEMITIDO","","###","",""],[1024,"Júlio Costa","Técnico",42785,2500,"Manhã","Sao Paulo","Ferramentaria","júlio.costa@suzanopecas.com.br","ATIVO","","###","",""],[1025,"Camila Cardoso","Analista",44036,4300,"Manhã","Sao Paulo","Produção","camila.cardoso@suzanopecas.com.br","ATIVO","","###","",""],[1026,"Íris Nascimento","Mecânico",45767,3800,"Tarde","Itaquaquecetuba","Ferramentaria","íris.nascimento@suzanopecas.com.br","ATIVO","","###","",""],[1027,"Rodrigo Oliveira","Inspetor",44871,3600,"Tarde","Poá","Ferramentaria","rodrigo.oliveira@suzanopecas.com.br","DEMITIDO","","###","",""],[1028,"Nicolas Rocha","Técnico",42218,5600,"Manhã","Mogi das Cruzes","Logística","nicolas.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1029,"Kátia Ribeiro","Técnico",45030,5800,"Manhã","Mogi das Cruzes","Manutençao","kátia.ribeiro@suzanopecas.com.br","ATIVO","","###","",""],[1030,"Carla Martins","Mecânico",43056,5900,"Manhã","Mogi das Cruzes","Qualidade","carla.martins@suzanopecas.com.br","ATIVO","","###","",""],[1031,"Gabriela Rodrigues","Analista",42089,6300,"Tarde","Ferraz de Vasconcelos","Qualidade","gabriela.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1032,"Patrícia Barbosa","Auxiliar",42831,2700,"Tarde","Ferraz de Vasconcelos","Logística","patrícia.barbosa@suzanopecas.com.br","ATIVO","","###","",""],[1033,"Ana Souza","Operador",43237,6800,"Tarde","Itaquaquecetuba","Qualidade","ana.souza@suzanopecas.com.br","ATIVO","","###","",""],[1034,"Elisa Pereira","Analista",42207,6100,"Tarde","Itaquaquecetuba","Qualidade","elisa.pereira@suzanopecas.com.br","DEMITIDO","","###","",""],[1035,"Yasmin Costa","Auxiliar",43087,5400,"Manhã","Poá","Manutenção","yasmin.costa@suzanopecas.com.br","ATIVO","","###","",""],[1036,"Renato Almeida","Auxiliar",45290,6700,"Manhã","Ferraz de Vasconcelos","Manutenção","renato.almeida@suzanopecas.com.br","ATIVO","","###","",""],[1037,"Joao Silva","Analista",45775,5900,"Manhã","Mogi das Cruzes","Qualidadde","joao.silva@suzanopecas.com.br","ATIVO","","###","",""],[1038,"Gabriela Souza","Mecânico",44128,4700,"Manhã","Mogi das Cruzes","Manutenção","gabriela.souza@suzanopecas.com.br","ATIVO","","###","",""],[1039,"Sérgio Souza","Auxiliar",43384,6600,"Noite","Suzano","Ferramentaria","sérgio.souza@suzanopecas.com.br","ATIVO","","###","",""],[1040,"Yasmin Nascimento","Auxiliar",43274,3100,"Tarde","Sao Paulo","Qualidade","yasmin.nascimento@suzanopecas.com.br","ATIVO","","###","",""],[1041,"Fábio Rocha","Inspetor",45180,6800,"Tarde","Poá","Logística","fábio.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1042,"Rodrigo Carvalho","Inspetor",43120,5300,"Tarde","Mogi das Cruzes","Produção","rodrigo.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1043,"Camila Pereira","Auxiliar",42912,6400,"Tarde","Mogi das Cruzes","Manutençao","camila.pereira@suzanopecas.com.br","ATIVO","","###","",""],[1044,"Renato Lima","Mecânico",43020,4500,"Manhã","Poá","Logística","renato.lima@suzanopecas.com.br","ATIVO","","###","",""],[1045,"Heitor Souza","Operador",45439,2400,"Manhã","Suzano","Produção","heitor.souza@suzanopecas.com.br","ATIVO","","###","",""],[1046,"Patrícia Ribeiro","Analista",43412,5200,"Manhã","Mogi das Cruzes","Qualidade","patrícia.ribeiro@suzanopecas.com.br","ATIVO","","###","",""],[1047,"Patrícia Souza","Mecânico",43500,6400,"Noite","Mogi das Cruzes","Produção","patrícia.souza@suzanopecas.com.br","ATIVO","","###","",""],[1048,"Gabriela Ribeiro","Inspetor",43793,7100,"Tarde","Mogi das Cruzes","Ferramentaria","gabriela.ribeiro@suzanopecas.com.br","ATIVO","","###","",""],[1049,"Kátia Costa","Técnico",43486,5900,"Tarde","Itaquaquecetuba","Produção","kátia.costa@suzanopecas.com.br","ATIVO","","###","",""],[1050,"Rafaela Costa","Operador",42489,2800,"Manhã","Mogi das Cruzes","Logística","rafaela.costa@suzanopecas.com.br","ATIVO","","###","",""],[1051,"Rodrigo Teixeira","Inspetor",44480,5800,"Manhã","Ferraz de Vasconcelos","Qualidade","rodrigo.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1052,"Júlio Teixeira","Auxiliar",42557,2000,"Manhã","Poá","Ferramentaria","júlio.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1053,"Gabriela Martins","Analista",45435,2200,"Tarde","Suzano","Ferramentaria","gabriela.martins@suzanopecas.com.br","ATIVO","","###","",""],[1054,"Tânia Moreira","Analista",43957,4900,"Manhã","Ferraz de Vasconcelos","Manutenção","tânia.moreira@suzanopecas.com.br","ATIVO","","###","",""],[1055,"Thiago Costa","Analista",45157,3600,"Tarde","Sao Paulo","Qualidadde","thiago.costa@suzanopecas.com.br","ATIVO","","###","",""],[1056,"Simone Lima","Inspetor",42349,3600,"Tarde","Ferraz de Vasconcelos","Produção","simone.lima@suzanopecas.com.br","ATIVO","","###","",""],[1057,"Vanessa Martins","Técnico",42679,3300,"Noite","Ferraz de Vasconcelos","Produção","vanessa.martins@suzanopecas.com.br","ATIVO","","###","",""],[1058,"Carla Martins","Eletricista",44199,2000,"Tarde","Suzano","Ferramentaria","carla.martins@suzanopecas.com.br","ATIVO","","###","",""],[1059,"Íris Carvalho","Mecânico",43201,4500,"Noite","Mogi das Cruzes","Ferramentaria","íris.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1060,"Carla Gomes","Eletricista",44660,3800,"Tarde","Suzano","Ferramentaria","carla.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1061,"Patrícia Gomes","Técnico",43583,3400,"Manhã","São Paulo","Manutençao","patrícia.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1062,"Ana Moreira","Auxiliar",43683,6900,"Tarde","Suzano","Qualidade","ana.moreira@suzanopecas.com.br","ATIVO","","###","",""],[1063,"Marina Cardoso","Mecânico",43026,5600,"Tarde","Poá","Manutençao","marina.cardoso@suzanopecas.com.br","ATIVO","","###","",""],[1064,"Lucas Souza","Técnico",45692,3500,"Manhã","Suzano","Manutenção","lucas.souza@suzanopecas.com.br","ATIVO","","###","",""],[1065,"Tânia Martins","Mecânico",44921,5600,"Manhã","Itaquaquecetuba","Manutenção","tânia.martins@suzanopecas.com.br","ATIVO","","###","",""],[1066,"Diego Ferreira","Mecânico",42553,7000,"Tarde","Itaquaquecetuba","Ferramentaria","diego.ferreira@suzanopecas.com.br","ATIVO","","###","",""],[1067,"Marina Rocha","Eletricista",42158,4700,"Tarde","Poá","Manutenção","marina.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1068,"Douglas Lima","Auxiliar",44775,2000,"Tarde","Suzano","Ferramentaria","douglas.lima@suzanopecas.com.br","ATIVO","","###","",""],[1069,"Rodrigo Carvalho","Inspetor",42605,3800,"Manhã","Poá","Qualidade","rodrigo.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1070,"Vítor Teixeira","Analista",44532,5300,"Tarde","Sao Paulo","Logística","vítor.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1071,"Bruno Gomes","Operador",45737,2700,"Noite","Mogi das Cruzes","Qualidade","bruno.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1072,"Marina Rocha","Analista",43309,5600,"Manhã","Mogi das Cruzes","Logística","marina.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1073,"Vanessa Souza","Auxiliar",44857,5900,"Tarde","Itaquaquecetuba","Ferramentaria","vanessa.souza@suzanopecas.com.br","ATIVO","","###","",""],[1074,"Diego Pereira","Auxiliar",44422,5000,"Tarde","Suzano","Produção","diego.pereira@suzanopecas.com.br","ATIVO","","###","",""],[1075,"Douglas Almeida","Auxiliar",45581,4400,"Tarde","Ferraz de Vasconcelos","Manutenção","douglas.almeida@suzanopecas.com.br","ATIVO","","###","",""],[1076,"Douglas Carvalho","Operador",42698,2900,"Manhã","Poá","Manutenção","douglas.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1077,"Rafaela Rodrigues","Mecânico",44521,5500,"Tarde","Itaquaquecetuba","Manutenção","rafaela.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1078,"Rafaela Gomes","Analista",43610,3200,"Tarde","Suzano","Qualidade","rafaela.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1079,"Patrícia Teixeira","Mecânico",44261,4900,"Manhã","São Paulo","Ferramentaria","patrícia.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1080,"Renato Carvalho","Analista",45632,3800,"Manhã","Ferraz de Vasconcelos","Logística","renato.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1081,"Rodrigo Souza","Mecânico",42392,5700,"Tarde","Ferraz de Vasconcelos","Ferramentaria","rodrigo.souza@suzanopecas.com.br","ATIVO","","###","",""],[1082,"Camila Gomes","Inspetor",44318,2900,"Tarde","Itaquaquecetuba","Ferramentaria","camila.gomes@suzanopecas.com.br","DEMITIDO","","###","",""],[1083,"Douglas Rocha","Técnico",43834,6300,"Manhã","Suzano","Logística","douglas.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1084,"Diego Gomes","Operador",43008,4800,"Manhã","Sao Paulo","Ferramentaria","diego.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1085,"Kátia Ribeiro","Mecânico",42931,3600,"Tarde","Mogi das Cruzes","Qualidade","kátia.ribeiro@suzanopecas.com.br","ATIVO","","###","",""],[1086,"Gabriela Almeida","Auxiliar",42692,4600,"Tarde","Mogi das Cruzes","Produção","gabriela.almeida@suzanopecas.com.br","ATIVO","","###","",""],[1087,"Vítor Rodrigues","Inspetor",43620,2300,"Tarde","Poá","Manutenção","vítor.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1088,"Douglas Carvalho","Eletricista",42402,2600,"Tarde","Ferraz de Vasconcelos","Qualidade","douglas.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1089,"Júlio Rodrigues","Inspetor",45173,6800,"Manhã","Mogi das Cruzes","Qualidade","júlio.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1090,"Vítor Nascimento","Inspetor",45113,3600,"Manhã","Poá","Ferramentaria","vítor.nascimento@suzanopecas.com.br","ATIVO","","###","",""],[1091,"Fábio Souza","Técnico",44278,7000,"Tarde","Suzano","Qualidade","fábio.souza@suzanopecas.com.br","ATIVO","","###","",""],[1092,"Nicolas Pereira","Mecânico",45534,6700,"Manhã","São Paulo","Logística","nicolas.pereira@suzanopecas.com.br","ATIVO","","###","",""],[1093,"Patrícia Cardoso","Operador",42204,6700,"Manhã","Sao Paulo","Qualidade","patrícia.cardoso@suzanopecas.com.br","ATIVO","","###","",""],[1094,"Vítor Rodrigues","Inspetor",43870,3600,"Tarde","Suzano","Ferramentaria","vítor.rodrigues@suzanopecas.com.br","ATIVO","","###","",""],[1095,"Camila Barbosa","Eletricista",45167,5400,"Tarde","Poá","Manutenção","camila.barbosa@suzanopecas.com.br","ATIVO","","###","",""],[1096,"Paulo Ribeiro","Eletricista",42795,6500,"Manhã","Ferraz de Vasconcelos","Ferramentaria","paulo.ribeiro@suzanopecas.com.br","ATIVO","","###","",""],[1097,"Ana Lima","Operador",42321,5900,"Manhã","Suzano","Ferramentaria","ana.lima@suzanopecas.com.br","ATIVO","","###","",""],[1098,"Ana Teixeira","Auxiliar",45266,3100,"Tarde","Ferraz de Vasconcelos","Qualidade","ana.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1099,"Heitor Gomes","Operador",45009,2500,"Manhã","Ferraz de Vasconcelos","Manutenção","heitor.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1100,"Wagner Nascimento","Eletricista",43824,6500,"Manhã","Sao Paulo","Logística","wagner.nascimento@suzanopecas.com.br","ATIVO","","###","",""],[1102,"Simone Carvalho","Inspetor",45186,3300,"Tarde","Poá","Produção","simone.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1103,"Renato Lima","Operador",45627,4200,"Tarde","Suzano","Ferramentaria","renato.lima@suzanopecas.com.br","ATIVO","","###","",""],[1104,"Marina Carvalho","Analista",42612,5200,"Tarde","Itaquaquecetuba","Ferramentaria","marina.carvalho@suzanopecas.com.br","ATIVO","","###","",""],[1105,"Douglas Moreira","Auxiliar",42252,6900,"Manhã","Poá","Qualidade","douglas.moreira@suzanopecas.com.br","ATIVO","","###","",""],[1106,"Carla Souza","Técnico",42218,5100,"Manhã","Itaquaquecetuba","Produção","carla.souza@suzanopecas.com.br","ATIVO","","###","",""],[1107,"Júlio Lima","Eletricista",43993,4400,"Tarde","Itaquaquecetuba","Produção","júlio.lima@suzanopecas.com.br","ATIVO","","###","",""],[1108,"Diego Nascimento","Mecânico",42129,3300,"Noite","Itaquaquecetuba","Qualidade","diego.nascimento@suzanopecas.com.br","DEMITIDO","","###","",""],[1109,"Júlio Teixeira","Analista",43110,6000,"Manhã","Poá","Logística","júlio.teixeira@suzanopecas.com.br","ATIVO","","###","",""],[1110,"Olívia Cardoso","Operador",43770,5600,"Tarde","Ferraz de Vasconcelos","Qualidade","olívia.cardoso@suzanopecas.com.br","ATIVO","","###","",""],[1111,"Nicolas Gomes","Analista",45661,5800,"Manhã","Poá","Produção","nicolas.gomes@suzanopecas.com.br","ATIVO","","###","",""],[1112,"Sérgio Ribeiro","Eletricista",42737,5600,"Noite","São Paulo","Qualidade","sérgio.ribeiro@suzanopecas.com.br","ATIVO","","###","",""],[1113,"Diego Oliveira","Eletricista",43412,7000,"Tarde","Ferraz de Vasconcelos","Ferramentaria","diego.oliveira@suzanopecas.com.br","ATIVO","","###","",""],[1114,"Rafaela Costa","Inspetor",45877,6700,"Tarde","Sao Paulo","Qualidade","rafaela.costa@suzanopecas.com.br","ATIVO","","###","",""],[1115,"Carla Rocha","Auxiliar",45729,7200,"Manhã","Poá","Manutenção","carla.rocha@suzanopecas.com.br","ATIVO","","###","",""],[1116,"Vítor Moreira","Auxiliar",44231,5700,"Noite","Suzano","Produção","vítor.moreira@suzanopecas.com.br","ATIVO","","###","",""],[1117,"Sérgio Almeida","Eletricista",44577,5500,"Manhã","Ferraz de Vasconcelos","Manutenção","sérgio.almeida@suzanopecas.com.br","ATIVO","","###","",""],[1118,"Rodrigo Nascimento","Auxiliar",42332,5500,"Manhã","Itaquaquecetuba","Logística","rodrigo.nascimento@suzanopecas.com.br","ATIVO","","###","",""],[1119,"Sérgio Souza","Inspetor",42766,6800,"Manhã","Ferraz de Vasconcelos","Qualidadde","sérgio.souza@suzanopecas.com.br","ATIVO","","###","",""],[1120,"Camila Lima","Auxiliar",43339,5400,"Tarde","Poá","Manutençao","camila.lima@suzanopecas.com.br","ATIVO","","###","",""],[1101,"Rodrigo Rodrigues","Operador",45337,4100,"Manhã","Mogi das Cruzes","Manutenção","rodrigo.rodrigues@suzanopecas.com.br","ATIVO","","###","",""]];
var CINZA = [24, 28, 35, 83, 108];
var CAB = DADOS[0], ORIG = {};
DADOS.slice(1).forEach(function (l) { ORIG[l[0]] = l; });
function fixSetor(t) { return t === "Manutençao" ? "Manutenção" : t === "Qualidadde" ? "Qualidade" : t; }
function fixCid(t) { return t === "Sao Paulo" ? "São Paulo" : t; }
var ORDENS = [
  ["Exclua a coluna OBSERVAÇÃO (ela está vazia).", "Ctrl+Barra de espaços, Ctrl+-"],
  ["Exclua a coluna LIXO (só tem ###).", "Ctrl+Barra de espaços, Ctrl+-"],
  ["Insira uma coluna imediatamente antes de SALÁRIO com o título BÔNUS.", "Ctrl+Barra de espaços, Ctrl+Shift++"],
  ["Preencha a coluna BÔNUS com 0 para todos os funcionários, de uma vez só.", "Selecione e use Ctrl+Enter"],
  ["Exclua as linhas inteiras dos 5 funcionários com situação DEMITIDO (estão em cinza).", "Shift+Barra de espaços, Ctrl+- (de baixo para cima)"],
  ["Oculte a coluna CIDADE.", "Ctrl+0 ou botão direito > Ocultar"],
  ["Reexiba a coluna E-MAIL, que está oculta entre SETOR e SITUAÇÃO.", "Selecione as vizinhas > botão direito > Reexibir"],
  ["Mova a coluna SETOR (com os dados) para ficar logo depois de NOME.", "Ctrl+X na coluna, depois Inserir Células Recortadas"],
  ["Corrija a ortografia: Manutençao e Qualidadde aparecem escritos errados no SETOR.", "F7 ou Ctrl+U"],
  ["Troque todos os \"Sao Paulo\" por \"São Paulo\".", "Ctrl+U > Substituir tudo"],
  ["O nome do funcionário 1037 está \"Joao Silva\". Corrija para \"João da Silva\" sem redigitar tudo.", "F2 e setas dentro da célula"],
  ["O cargo do 1050 deve ficar em duas linhas na mesma célula: Supervisor / Turno A.", "Alt+Enter"],
  ["Apague o conteúdo das 5 células de ANOTAÇÃO (à direita do cadastro), sem excluir colunas.", "Selecione e Delete"],
  ["Crie uma planilha nova chamada RESUMO.", "Shift+F11 e duplo clique na guia"],
  ["Deixe a aba RESUMO como a última aba da pasta.", "Arraste a guia"],
  ["Faça uma cópia da aba CADASTRO e renomeie a cópia para BACKUP.", "Ctrl + arrastar a guia (ou botão direito > Mover ou Copiar)"],
  ["Exclua a aba RASCUNHO.", "Botão direito na guia > Excluir"],
  ["Insira uma linha acima do funcionário 1080 e cadastre: 1200 · Lara Mendes · Técnica · Qualidade · salário 3800 · turno Manhã · Suzano · ATIVO · bônus 0.", "Shift+Barra de espaços, Ctrl+Shift++, Tab entre as células"],
  ["Oculte as linhas de todos os funcionários do turno Noite.", "Ctrl+clique nos números das linhas, depois Ctrl+9"],
  ["O funcionário 1101 está no fim da lista. Coloque a linha dele logo abaixo do 1100.", "Ctrl+X na linha, depois Inserir Células Recortadas"]];

async function monta(aviso) {
  await Excel.run(async function (ctx) {
    var nomes = await N.nomesAbas(ctx);
    nomes.forEach(function (n) { if (/^(CADASTRO|RASCUNHO|RESUMO|BACKUP)( \(\d+\))?$/i.test(n)) ctx.workbook.worksheets.getItem(n).delete(); });
    await ctx.sync();
    var w = ctx.workbook.worksheets, ws = w.add("CADASTRO"), rs = w.add("RASCUNHO"); await ctx.sync();
    aviso("Escrevendo o cadastro...");
    ws.getRange("A1:N" + DADOS.length).values = DADOS;
    var h = ws.getRange("A1:L1"); h.format.fill.color = "#001838"; h.format.font.color = "#FFFFFF"; h.format.font.bold = true;
    ws.getRange("D2:D" + DADOS.length).numberFormat = DADOS.slice(1).map(function () { return ["dd/mm/yyyy"]; });
    ws.getRange("E2:E" + DADOS.length).numberFormat = DADOS.slice(1).map(function () { return ["#,##0"]; });
    [["A", 60], ["B", 120], ["C", 80], ["D", 72], ["E", 60], ["F", 55], ["G", 105], ["H", 85], ["I", 180], ["J", 70], ["K", 85], ["L", 50], ["M", 75], ["N", 150]].forEach(function (x) { ws.getRange(x[0] + ":" + x[0]).format.columnWidth = x[1]; });
    CINZA.forEach(function (l) { ws.getRange("A" + l + ":L" + l).format.fill.color = "#BFBFBF"; });
    ws.getRange("N2:N" + DADOS.length).format.font.color = "#7F7F7F"; ws.getRange("N2:N" + DADOS.length).format.font.italic = true;
    ws.getRange("I:I").columnHidden = true;
    rs.getRange("A1").values = [["Rascunho antigo - pode excluir esta aba."]]; rs.getRange("A3:A9").values = [[45], [23], [85], [93], [64], [39], [86]];
    ws.activate(); ws.getRange("A2").select();
    await ctx.sync();
  });
}
// confere as 20 ordens pelo conteúdo
async function confere(ctx) {
  var ok = ORDENS.map(function () { return false; });
  var ws = ctx.workbook.worksheets.getItemOrNullObject("CADASTRO"); await ctx.sync(); if (ws.isNullObject) return ok;
  var nomes = await N.nomesAbas(ctx);
  var rg = ws.getRange("A1:Z400"); rg.load("values"); await ctx.sync();
  var V = rg.values, H = V[0].map(N.txt), col = function (n) { return H.findIndex(function (t) { return t !== "" && N.igualT(t, n); }); }, cM = col("MATRÍCULA");
  var aba = function (n) { return nomes.filter(function (x) { return N.igualT(x, n); })[0]; };
  var buraco = false; try { var pr = ws.getRange("A1:Z1").getCellProperties({ format: { fill: { color: true } } }); await ctx.sync(); // Delete deixa o cabeçalho vazio e azul-marinho: a coluna não foi excluída
    buraco = pr.value[0].some(function (c, j) { return H[j] === "" && String(c.format.fill.color).toUpperCase() === "#001838"; }); } catch (e) {}
  var linhas = []; if (cM >= 0) V.forEach(function (l, i) { if (i > 0 && typeof l[cM] === "number") linhas.push({ i: i, l: l, m: l[cM] }); });
  var todos = [].concat.apply([], V), conta = function (t) { return todos.filter(function (x) { return x === t; }).length; };
  var reg = function (m) { return linhas.filter(function (x) { return x.m === m; }); };
  var campo = function (m, n) { var x = reg(m)[0]; return x && col(n) >= 0 ? x.l[col(n)] : undefined; };
  ok[0] = col("OBSERVAÇÃO") < 0 && !buraco;
  ok[1] = col("LIXO") < 0 && conta("###") === 0 && !buraco;
  ok[2] = col("BÔNUS") >= 0 && col("BÔNUS") === col("SALÁRIO") - 1;
  ok[3] = col("BÔNUS") >= 0 && linhas.length > 0 && linhas.every(function (x) { return x.l[col("BÔNUS")] === 0; });
  ok[4] = conta("DEMITIDO") === 0 && linhas.filter(function (x) { return x.m !== 1200; }).length === 115;
  async function oculta(n) { if (col(n) < 0) return null; var c = ws.getRange(N.letra(col(n) + 1) + ":" + N.letra(col(n) + 1)); c.load("columnHidden"); await ctx.sync(); return !!c.columnHidden; }
  ok[5] = (await oculta("CIDADE")) === true;
  ok[6] = (await oculta("E-MAIL")) === false;
  ok[7] = col("SETOR") >= 0 && col("SETOR") === col("NOME") + 1 && campo(1001, "SETOR") === "Logística" && linhas.every(function (x) { return !ORIG[x.m] || N.igualT(fixSetor(ORIG[x.m][7]), x.l[col("SETOR")]) || x.l[col("SETOR")] === ORIG[x.m][7]; });
  ok[8] = conta("Manutençao") === 0 && conta("Qualidadde") === 0 && col("SETOR") >= 0 && linhas.every(function (x) { return !ORIG[x.m] || x.l[col("SETOR")] === fixSetor(ORIG[x.m][7]); });
  ok[9] = conta("Sao Paulo") === 0 && (col("CIDADE") < 0 ? false : linhas.every(function (x) { return !ORIG[x.m] || x.l[col("CIDADE")] === fixCid(ORIG[x.m][6]); }));
  ok[10] = campo(1037, "NOME") === "João da Silva";
  ok[11] = String(campo(1050, "CARGO") || "").replace(/\r/g, "") === "Supervisor\nTurno A";
  ok[12] = !todos.some(function (x) { return /^ANOTAÇÃO/i.test(String(x)); });
  ok[13] = !!aba("RESUMO");
  ok[14] = N.igualT(nomes[nomes.length - 1], "RESUMO");
  if (aba("BACKUP")) { var b = ctx.workbook.worksheets.getItem(aba("BACKUP")).getRange("A1:Z400"); b.load("values"); await ctx.sync();
    ok[15] = [].concat.apply([], b.values).filter(function (x) { return typeof x === "number"; }).length >= 100; }
  ok[16] = !aba("RASCUNHO");
  var o = linhas.map(function (x) { return x.m; }), p = o.indexOf(1200);
  ok[17] = p >= 0 && o[p + 1] === 1080 && linhas[p + 1].i === linhas[p].i + 1 && campo(1200, "NOME") === "Lara Mendes" && campo(1200, "SALÁRIO") === 3800;
  var cT = col("TURNO");
  if (cT >= 0 && linhas.some(function (x) { return x.l[cT] === "Noite"; })) {
    var rr = linhas.map(function (x) { var q = ws.getRange((x.i + 1) + ":" + (x.i + 1)); q.load("rowHidden"); return q; }); await ctx.sync();
    ok[18] = linhas.every(function (x, k) { return !!rr[k].rowHidden === (x.l[cT] === "Noite"); });
  }
  var a = o.indexOf(1100);
  ok[19] = a >= 0 && o[a + 1] === 1101 && linhas[a + 1].i === linhas[a].i + 1 && reg(1101).length === 1 && campo(1101, "NOME") === "Rodrigo Rodrigues";
  return ok;
}
function medalha(pts, s) {
  if (pts === 100 && s < LIMITE_OURO) return [3, "🥇 Ouro · Excelente (100 pontos em menos de 40 min)"];
  if (pts >= 80) return [2, "🥈 Prata · Desejável (80 pontos)"];
  if (pts >= 60) return [1, "🥉 Bronze · Crítica cumprida (60 pontos)"];
  return [0, "Latão · a meta crítica é 60 pontos (12 ordens)"];
}

return function (c) {
  var U = PALCO.S.usuario, CH = "palco_maratona2_" + U, st = null, acabou = false;
  function salva() { try { localStorage.setItem(CH, JSON.stringify(st)); } catch (e) {} }
  function le() { try { return JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) { return null; } }
  async function existe() { var ok = false; try { await Excel.run(async function (ctx) { var v = ctx.workbook.worksheets.getItemOrNullObject("CADASTRO"); await ctx.sync(); ok = !v.isNullObject; }); } catch (e) {} return ok; }
  async function abertura() {
    var ant = le(), tem = ant && !ant.fim && await existe();
    R.innerHTML = PALCO.topo("MARATONA DE <span>MANIPULAÇÃO</span>") + '<div class="caixa entra">' +
      '<div class="tarefa" style="font-size:16px">Segunda-feira, 7h. O RH da metalúrgica Suzano Peças deixou um bilhete: o cadastro de funcionários precisa estar em ordem antes da auditoria das 8h.</div>' +
      '<ol class="passos"><li>São <b>20 ordens de serviço</b>, 5 pontos cada. Faça na ordem que quiser: algumas ficam mais fáceis na ordem sugerida.</li>' +
      "<li>O PALCO cria as abas <b>CADASTRO</b> e <b>RASCUNHO</b> e confere tudo pelo conteúdo, ao vivo. Não precisa de F9.</li>" +
      "<li>Mouse só quando a ordem pedir (arrastar guias, botão direito). O resto, teclado.</li>" +
      "<li>Não renomeie a aba CADASTRO nem apague o cabeçalho: é por ele que o PALCO encontra cada coluna. Errou feio? Ctrl+Z.</li></ol>" +
      '<div class="etiq" style="margin-top:10px">Metas</div><div class="dica">🥉 Crítica: 60 pontos (12 ordens) · 🥈 Desejável: 80 pontos (16 ordens) · 🥇 Excelente: 100 pontos em menos de 40 minutos. Relógio: 50 minutos.</div>' +
      '<div class="linha">' + (tem ? '<button id="btCont">CONTINUAR ▶</button><button class="sec" id="btNovo">RECOMEÇAR</button>' : '<button id="btNovo">LARGAR ▶</button>') + "</div>" +
      '<div class="msg" id="m" style="display:none"></div></div><div class="linha"><button class="sec" id="btV">VOLTAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    if (tem) document.getElementById("btCont").onclick = function () { st = ant; corrida(); };
    document.getElementById("btNovo").onclick = async function () {
      var m = document.getElementById("m"); m.style.display = ""; this.disabled = true;
      try { await monta(function (t) { m.textContent = t; }); } catch (e) { m.className = "msg erro"; m.textContent = "Erro no Excel: " + e.message; this.disabled = false; return; }
      st = { t0: Date.now(), feitas: [], fim: false, quando: {} }; salva(); corrida();
    };
  }
  function corrida() {
    PALCO.paraTudo(); acabou = false;
    R.innerHTML = PALCO.topo("MARATONA DE <span>MANIPULAÇÃO</span>") +
      '<div class="topo"><div class="sub" style="margin:0" id="subt">0 pontos</div><div class="relogio" id="rel">50:00</div></div>' +
      '<div class="trilha">' + ORDENS.map(function (x, i) { return '<i id="tr' + i + '"></i>'; }).join("") + "</div>" +
      '<div class="caixa entra" style="position:relative"><div class="etiq">Ordens de serviço</div><div id="lista">' + ORDENS.map(function (o, i) {
        return '<div class="pa-l" style="display:flex;gap:8px;margin:5px 0;font-size:12px;border-top:1px solid rgba(255,255,255,.07);padding-top:5px"><b id="ok' + i + '" style="width:18px">⬜</b><span style="flex:1">' + (i + 1) + ". " + esc(o[0]) +
          '<br><small style="opacity:.6">' + esc(o[1]) + "</small></span></div>"; }).join("") + "</div>" +
      '<div class="tz-med" id="med" style="text-align:center;margin-top:8px;font-size:13px"></div><div class="estrelas" id="est"></div></div>' +
      '<div class="linha"><button class="sec" id="btV">VOLTAR</button><button id="btFim">ENCERRAR</button></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar; document.getElementById("btFim").onclick = function () { fim(false); };
    PALCO.ligaZerar(function () { st.t0 = Date.now(); salva(); }, DURACAO / 60);
    PALCO.vigia(async function () {
      var resta = DURACAO - (Date.now() - st.t0) / 1000, el = document.getElementById("rel");
      if (el) el.textContent = resta > 0 ? String(Math.floor(resta / 60)).padStart(2, "0") + ":" + String(Math.floor(resta % 60)).padStart(2, "0") : "00:00";
      if (resta <= 0 && !acabou) fim(true);
    }, 500);
    PALCO.vigia(async function () {
      if (acabou) return;
      var ok; await Excel.run(async function (ctx) { ok = await confere(ctx); });
      var antes = (st.feitas || []).length; st.feitas = []; ok.forEach(function (x, i) { if (x) { st.feitas.push(i); if (!st.quando[i]) st.quando[i] = Math.round((Date.now() - st.t0) / 1000); } }); salva();
      if (st.feitas.length > antes) PALCO.som("ok");
      desenha();
      if (st.feitas.length === ORDENS.length) fim(false);
    }, 1500);
    desenha();
  }
  function desenha() {
    ORDENS.forEach(function (o, i) { var f = st.feitas.indexOf(i) >= 0, b = document.getElementById("ok" + i), t = document.getElementById("tr" + i); if (b) b.textContent = f ? "✅" : "⬜"; if (t) t.className = f ? "feito" : ""; });
    var pts = st.feitas.length * 5, s = (Date.now() - st.t0) / 1000, el = document.getElementById("subt"); if (el) el.textContent = pts + " pontos · " + st.feitas.length + "/20 ordens";
    var m = document.getElementById("med"); if (m) m.textContent = medalha(pts, s)[1];
  }
  async function fim(tempoAcabou) {
    if (acabou) return; acabou = true; PALCO.paraTudo(); st.fim = true; salva();
    var pts = st.feitas.length * 5, s = Math.min(DURACAO, Math.round((Date.now() - st.t0) / 1000)), md = medalha(pts, s);
    PALCO.som("fim");
    R.innerHTML = PALCO.topo("MARATONA DE <span>MANIPULAÇÃO</span>") + '<div class="caixa entra"><div class="tarefa" style="text-align:center">' +
      (tempoAcabou ? "⌛ Deu 8h: a auditoria chegou!" : pts === 100 ? "🏁 Cadastro pronto para a auditoria!" : "🏁 Fim da maratona") + "</div>" +
      '<div class="placar" style="margin-top:10px"><div><b>' + pts + '</b><small>PONTOS</small></div><div><b>' + fmt(s * 1000).slice(0, 5) + '</b><small>TEMPO</small></div><div><b>' + st.feitas.length + '/20</b><small>ORDENS</small></div></div>' +
      '<div style="text-align:center;margin-top:8px;font-size:16px">' + md[1] + "</div>" +
      (st.feitas.length < 20 ? '<div class="dica" style="margin-top:8px">Ficaram para trás: ' + ORDENS.map(function (o, i) { return st.feitas.indexOf(i) < 0 ? i + 1 : null; }).filter(Boolean).join(", ") + ". Na Reflexão, pense no porquê.</div>" : "") +
      '<div class="msg" id="m">Gravando...</div><div class="linha"><button id="btV">VOLTAR À AULA</button></div></div>';
    PALCO.ligaSair(); document.getElementById("btV").onclick = PALCO.voltar;
    var ok = await PALCO.registra(c, "desafio", { concluida: true, estrelas: md[0], tempo_s: s,
      detalhes: { desafio: "maratona", modo: "link", pontos: pts * 2, pontos_jogo: pts, ordens: st.feitas, quando: st.quando } });
    document.getElementById("m").textContent = ok ? "Gravado! " + md[1] + ". Agora a Reflexão está liberada." : "Guardado para enviar depois.";
  }
  if (PALCO.teste) PALCO.teste.maratona = { confere: confere, ORDENS: ORDENS };
  abertura();
};
