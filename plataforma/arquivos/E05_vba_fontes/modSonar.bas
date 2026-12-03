Option Explicit
' BATALHA NAVAL DO SONAR · versão VBA (PALCO EXCEL · Encontro 05)
' A física de cada ping vem pronta nas abas ocultas _FROTAS e _PINGS (geradas e conferidas fora do Excel).
' Este módulo só sorteia, escreve as leituras, conta o tempo, lê a mesa de tiro do aluno, julga e anima.

Private Const ABA As String = "BATALHA NAVAL VBA"
Private Const NFROTAS As Long = 12

Private mRod As Long, mAlt As Long, mPrimeira As Long
Private mNCel As Long, mNNav As Long
Private mCelL(1 To 20) As Long, mCelC(1 To 20) As Long, mCelNav(1 To 20) As Long, mCelVez(1 To 20) As Long
Private mCelHit(1 To 20) As Boolean
Private mNavProf(1 To 8) As Long
Private mCasco As Long, mTurno As Long, mResta As Long
Private mAtivo As Boolean, mEsperando As Boolean
Private mProx As Date
Private mNP As Long
Private mPRow(1 To 5) As Long, mPCel(1 To 5) As Long
Private mIaraL As Long, mIaraC As Long
Private mJL As Long, mJC As Long, mJMsg As String
Private mGx As Double, mGy As Double, mGw As Double, mGh As Double
Private mFx As Long

' ============================================================ abas
Private Function Mar() As Worksheet
    Set Mar = ThisWorkbook.Worksheets(ABA)
End Function

Private Function Placar() As Worksheet
    Set Placar = ThisWorkbook.Worksheets("_SONAR")
End Function

Private Function TabPings() As Worksheet
    Set TabPings = ThisWorkbook.Worksheets("_PINGS")
End Function

Private Function Texto(ByVal k As Long, ByVal col As Long) As Variant
    Texto = ThisWorkbook.Worksheets("_TEXTOS").Cells(k + 1, col).Value
End Function

' ============================================================ abertura
Public Sub Auto_Open()
    Preparar
End Sub

Public Sub Preparar()
    On Error Resume Next
    Randomize
    mAtivo = False
    mEsperando = False
    CriaBotoes
    LimpaFx True
    PintaNevoa
    AtualizaPainel
    Grava
End Sub

Private Sub CriaBotoes()
    Dim wi As Worksheet, wm As Worksheet, i As Long
    Set wi = ThisWorkbook.Worksheets("INÍCIO")
    Set wm = Mar()
    For i = wi.Shapes.Count To 1 Step -1
        If Left$(wi.Shapes(i).Name, 3) = "bt_" Then wi.Shapes(i).Delete
    Next i
    For i = wm.Shapes.Count To 1 Step -1
        If Left$(wm.Shapes(i).Name, 3) = "bt_" Then wm.Shapes(i).Delete
    Next i
    Botao wi, "bt_ir", "▶  IR PARA A BATALHA", "BtIrBatalha", "B21:F22", RGB(192, 57, 43)
    Botao wi, "bt_fx", TextoEfeitos(), "BtEfeitos", "G21:I22", RGB(108, 52, 131)
    Botao wm, "bt_ant", "◄ RODADA", "BtRodadaAnt", "B21:E21", RGB(40, 55, 71)
    Botao wm, "bt_prox", "RODADA ►", "BtRodadaProx", "F21:H21", RGB(40, 55, 71)
    Botao wm, "bt_treino", "🧪 TREINO", "BtTreino", "I21:L21", RGB(31, 111, 139)
    Botao wm, "bt_comb", "⚔  COMBATE", "BtCombate", "B22:F22", RGB(122, 92, 0)
    Botao wm, "bt_fogo", "🚀 FOGO!", "BtFogo", "G22:J22", RGB(192, 57, 43)
    Botao wm, "bt_parar", "■ PARAR", "BtParar", "K22:L22", RGB(90, 26, 26)
    Botao wm, "bt_dica", "💡 PISTA (−10)", "BtDica", "B39:F39", RGB(185, 119, 14)
    Botao wm, "bt_inicio", "◄ INÍCIO", "BtInicio", "N1:O2", RGB(5, 38, 58)
End Sub

Private Sub Botao(ByVal wsx As Worksheet, ByVal nome As String, ByVal rotulo As String, ByVal acao As String, ByVal area As String, ByVal cor As Long)
    Dim r As Range, s As Shape
    On Error Resume Next
    Set r = wsx.Range(area)
    Set s = wsx.Shapes.AddShape(5, r.Left + 2, r.Top + 2, r.Width - 4, r.Height - 4)
    s.Name = nome
    s.Fill.ForeColor.RGB = cor
    s.Line.Visible = 0
    s.OnAction = "'" & ThisWorkbook.Name & "'!" & acao
    s.Placement = 3
    s.TextFrame2.TextRange.Text = rotulo
    s.TextFrame2.TextRange.Font.Size = 11
    s.TextFrame2.TextRange.Font.Bold = -1
    s.TextFrame2.TextRange.Font.Fill.ForeColor.RGB = RGB(255, 255, 255)
    s.TextFrame2.TextRange.ParagraphFormat.Alignment = 2
    s.TextFrame2.VerticalAnchor = 3
End Sub

Private Function TextoEfeitos() As String
    If Placar().Range("A6").Value = 1 Then
        TextoEfeitos = "✨ EFEITOS NO PALCO: LIGADOS"
    Else
        TextoEfeitos = "EFEITOS NO PALCO: DESLIGADOS"
    End If
End Function

' ============================================================ botões
Public Sub BtIrBatalha()
    Mar().Activate
    Mar().Range("C6").Select
End Sub

Public Sub BtInicio()
    ThisWorkbook.Worksheets("INÍCIO").Activate
End Sub

Public Sub BtEfeitos()
    If Placar().Range("A6").Value = 1 Then
        Placar().Range("A6").Value = 0
    Else
        Placar().Range("A6").Value = 1
    End If
    On Error Resume Next
    ThisWorkbook.Worksheets("INÍCIO").Shapes("bt_fx").TextFrame2.TextRange.Text = TextoEfeitos()
End Sub

Public Sub BtRodadaAnt()
    MudaRodada -1
End Sub

Public Sub BtRodadaProx()
    MudaRodada 1
End Sub

Private Sub MudaRodada(ByVal d As Long)
    Dim k As Long
    If mAtivo Then
        Msg "Há um combate em andamento. Termine ou aperte PARAR antes de trocar de rodada."
        Exit Sub
    End If
    k = RodadaAtual() + d
    If k < 1 Or k > 7 Then Exit Sub
    If Not Aberta(k) Then
        Msg "A rodada " & k & " abre quando você marcar pontos na rodada " & (k - 1) & "."
        Exit Sub
    End If
    Placar().Range("A7").Value = k
    LimpaFx True
    PintaNevoa
    AtualizaPainel
    Msg "Rodada " & k & ": leia o briefing, monte a mesa de tiro (células amarelas) e use o TREINO."
End Sub

Public Sub BtDica()
    Dim k As Long
    k = RodadaAtual()
    If Placar().Cells(9 + k, 7).Value = 1 Then Exit Sub
    Placar().Cells(9 + k, 7).Value = 1
    Grava
    AtualizaPainel
End Sub

Public Sub BtParar()
    If Not mAtivo Then Exit Sub
    mAtivo = False
    mEsperando = False
    PararRelogio
    Mar().Range("I19").Value = "--"
    Msg "Combate abandonado. Os pontos dos acertos ficam."
    Diario "combate abandonado no turno " & mTurno
End Sub

Public Sub BtFogo()
    If mAtivo And mEsperando Then Disparar
End Sub

' ============================================================ rodadas e placar
Private Function RodadaAtual() As Long
    Dim v As Variant
    v = Placar().Range("A7").Value
    If IsNumeric(v) Then RodadaAtual = CLng(v)
    If RodadaAtual < 1 Or RodadaAtual > 7 Then RodadaAtual = 1
End Function

Private Function Aberta(ByVal k As Long) As Boolean
    If k <= 1 Then
        Aberta = True
    Else
        Aberta = (Placar().Cells(8 + k, 2).Value > 0) Or (Placar().Cells(8 + k, 3).Value = 1)
    End If
End Function

Private Sub Grava()
    Dim sn As Worksheet, k As Long, tot As Long, venc As Long, u As String
    On Error Resume Next
    Set sn = Placar()
    For k = 1 To 7
        tot = tot + sn.Cells(9 + k, 2).Value - 10 * sn.Cells(9 + k, 5).Value - 10 * sn.Cells(9 + k, 7).Value
        If sn.Cells(9 + k, 3).Value = 1 Then venc = venc + 1
    Next k
    u = Trim$(CStr(ThisWorkbook.Worksheets("INÍCIO").Range("C8").Value))
    sn.Range("A1").Value = u
    sn.Range("A2").Value = tot
    sn.Range("A3").Value = venc
    sn.Range("A4").Value = Codigo(u & "|" & tot & "|" & venc & "|IARA2026")
End Sub

Private Function Codigo(ByVal t As String) As String
    Dim h As Long, i As Long
    h = 7
    For i = 1 To Len(t)
        h = (h * 31 + (AscW(Mid$(t, i, 1)) And &HFFFF&)) Mod 1000003
    Next i
    Codigo = "SNR-" & h
End Function

Private Sub SomaPontos(ByVal k As Long, ByVal p As Long)
    Placar().Cells(9 + k, 2).Value = Placar().Cells(9 + k, 2).Value + p
    Grava
End Sub

' ============================================================ painel na planilha
Private Sub AtualizaPainel()
    Dim m As Worksheet, k As Long, e As Long, lin As String, i As Long
    On Error Resume Next
    Set m = Mar()
    k = RodadaAtual()
    m.Range("B19").Value = "RODADA " & k & " · " & Texto(k, 1) & "   (" & Placar().Cells(9 + k, 2).Value & "/" & Texto(k, 8) & " pts)"
    lin = "CASCO "
    For i = 1 To 5
        If i <= mCasco Or Not mAtivo Then lin = lin & "■" Else lin = lin & "□"
    Next i
    m.Range("B20").Value = lin & "     TOTAL: " & Placar().Range("A2").Value & " / 582"
    lin = "RODADA " & k & " · " & Texto(k, 1) & vbLf & vbLf & Texto(k, 2) & vbLf & vbLf & "EXEMPLO RESOLVIDO" & vbLf & Texto(k, 4)
    If Placar().Cells(9 + k, 7).Value = 1 Then lin = lin & vbLf & vbLf & "PISTA: " & Texto(k, 3)
    lin = lin & vbLf & vbLf & "Tempo por turno: " & Texto(k, 6) & " s · " & Texto(k, 5) & " pts por acerto · +5 por navio afundado · +10 pela vitória · derrota: −10"
    m.Range("B41").Value = lin
    For e = 1 To 6
        m.Range(m.Cells(EstR0(e), 14), m.Cells(EstR0(e), 23)).Interior.Color = CorEst(e)
    Next e
    If Texto(k, 7) > 0 Then m.Range(m.Cells(EstR0(Texto(k, 7)), 14), m.Cells(EstR0(Texto(k, 7)), 23)).Interior.Color = RGB(46, 158, 91)
    If Not mAtivo Then m.Range("I19").Value = "--"
End Sub

Private Sub Msg(ByVal t As String)
    Mar().Range("B23").Value = t
End Sub

Private Sub Diario(ByVal t As String)
    With Mar()
        .Range("B28:B38").Value = .Range("B27:B37").Value
        .Range("B27").Value = "T" & mTurno & " · " & t
    End With
End Sub

Private Function EstR0(ByVal e As Long) As Long
    EstR0 = CLng(Choose(e, 5, 11, 17, 23, 29, 39))
End Function

Private Function EstN(ByVal e As Long) As Long
    EstN = CLng(Choose(e, 6, 6, 10, 7, 6, 7))
End Function

Private Function CorEst(ByVal e As Long) As Long
    CorEst = CLng(Choose(e, RGB(31, 111, 139), RGB(108, 52, 131), RGB(185, 119, 14), RGB(17, 122, 101), RGB(146, 43, 33), RGB(40, 55, 71)))
End Function

' ============================================================ frota e sorteio dos pings
Private Sub CarregaFrota(ByVal k As Long, ByVal f As Long)
    Dim fr As Worksheet, r As Long, v As Variant, nv As Variant, pf As Variant, i As Long, idx As Long
    Set fr = ThisWorkbook.Worksheets("_FROTAS")
    r = 2 + (k - 1) * NFROTAS + f
    mNCel = CLng(fr.Cells(r, 3).Value)
    mAlt = CLng(fr.Cells(r, 4).Value)
    mPrimeira = CLng(fr.Cells(r, 5).Value)
    mNNav = CLng(fr.Cells(r, 6).Value)
    v = Split(CStr(fr.Cells(r, 7).Value), ";")
    nv = Split(CStr(fr.Cells(r, 8).Value), ";")
    pf = Split(CStr(fr.Cells(r, 9).Value), ";")
    For i = 1 To mNCel
        idx = (CLng(v(i - 1)) - 11) \ 37
        mCelL(i) = idx \ 10 + 1
        mCelC(i) = idx Mod 10 + 1
        mCelNav(i) = CLng(nv(i - 1))
        mCelHit(i) = False
        mCelVez(i) = Int(Rnd * mAlt)
    Next i
    For i = 1 To mNNav
        mNavProf(i) = (CLng(pf(i - 1)) - 3) \ 7
    Next i
End Sub

Private Function Intactas() As Long
    Dim i As Long
    For i = 1 To mNCel
        If Not mCelHit(i) Then Intactas = Intactas + 1
    Next i
End Function

Private Function JaEscolhida(ByVal i As Long) As Boolean
    Dim j As Long
    For j = 1 To mNP
        If mPCel(j) = i Then JaEscolhida = True
    Next j
End Function

Private Sub Sorteia()
    Dim i As Long, j As Long, tent As Long, usado(1 To 8) As Boolean
    mNP = 0
    If mRod = 5 Then
        For tent = 1 To 400
            i = Int(Rnd * mNCel) + 1
            If Not mCelHit(i) And Not usado(mCelNav(i)) And Not JaEscolhida(i) Then
                mNP = mNP + 1
                mPCel(mNP) = i
                usado(mCelNav(i)) = True
            End If
            If mNP = 5 Then Exit For
        Next tent
        For i = 1 To mNCel
            If mNP < 5 And Not mCelHit(i) And Not JaEscolhida(i) Then
                mNP = mNP + 1
                mPCel(mNP) = i
            End If
        Next i
    Else
        Do
            i = Int(Rnd * mNCel) + 1
        Loop While mCelHit(i)
        mNP = 1
        mPCel(1) = i
    End If
    For j = 1 To mNP
        i = mPCel(j)
        mPRow(j) = mPrimeira + (i - 1) * mAlt + (mCelVez(i) Mod mAlt)
        mCelVez(i) = mCelVez(i) + 1
    Next j
End Sub

Private Function EstDe(ByVal j As Long) As Long
    EstDe = CLng(TabPings().Cells(mPRow(j), 5).Value)
End Function

Private Function Leitura(ByVal j As Long, ByVal n As Long) As Variant
    Leitura = TabPings().Cells(mPRow(j), 5 + n).Value
End Function

Private Sub EscreveLeituras()
    Dim m As Worksheet, j As Long, c As Long, est As Long, e As Long
    Set m = Mar()
    est = EstDe(1)
    If est = 5 Then
        m.Range("N31:S35").ClearContents
        For j = 1 To mNP
            For c = 1 To 6
                m.Cells(30 + j, 13 + c).Value = Leitura(j, c)
            Next c
        Next j
    Else
        For c = 1 To EstN(est)
            m.Cells(EstR0(est) + 2, 13 + c).Value = Leitura(1, c)
        Next c
    End If
    For e = 1 To 6
        If e = est Then
            m.Range(m.Cells(EstR0(e), 14), m.Cells(EstR0(e), 23)).Interior.Color = RGB(57, 255, 20)
        Else
            m.Range(m.Cells(EstR0(e), 14), m.Cells(EstR0(e), 23)).Interior.Color = CorEst(e)
        End If
    Next e
End Sub

' ============================================================ o juiz
Private Function TemRef(ByVal c As Range) As Boolean
    Dim f As String, i As Long, dentro As Boolean, ch As String, ant As String
    If Not c.HasFormula Then Exit Function
    f = c.Formula
    For i = 2 To Len(f)
        ch = Mid$(f, i, 1)
        If ch = """" Then dentro = Not dentro
        If Not dentro And ch Like "#" And ant Like "[A-Za-z$]" Then
            TemRef = True
            Exit Function
        End If
        ant = ch
    Next i
End Function

Private Function Casa(ByVal v As Variant) As Long
    Dim r As Double
    If IsError(v) Then Exit Function
    If VarType(v) <> vbDouble Then Exit Function
    r = Int(v + 0.5)
    If Abs(v - r) < 0.1 And r >= 1 And r <= 10 Then Casa = CLng(r)
End Function

Private Function Julga(ByVal j As Long) As Boolean
    Dim m As Worksheet, est As Long, i As Long, a As Range, b As Range, s As String, p As Variant
    Set m = Mar()
    i = mPCel(j)
    mJL = 0
    mJC = 0
    mJMsg = ""
    est = EstDe(j)
    If est = 5 Then
        Set a = m.Cells(30 + j, 20)
        Set b = m.Cells(30 + j, 21)
    Else
        Set a = m.Cells(EstR0(est) + 4, 14)
        Set b = m.Cells(EstR0(est) + 4, 15)
    End If
    If est = 4 Then
        If Not TemRef(a) Then
            mJMsg = "mesa travada: o CÓDIGO não é fórmula"
            Exit Function
        End If
        If IsError(a.Value2) Then
            mJMsg = "a mesa mostra erro (" & a.Text & ")"
            Exit Function
        End If
        s = Replace(Trim$(CStr(a.Value2)), " ", "")
        p = Split(s, "-")
        If UBound(p) <> 2 Then
            mJMsg = "código inválido: " & s
            Exit Function
        End If
        If Not (IsNumeric(p(0)) And IsNumeric(p(1)) And IsNumeric(p(2))) Then
            mJMsg = "código inválido: " & s
            Exit Function
        End If
        If CDbl(p(0)) < 1 Or CDbl(p(0)) > 10 Or CDbl(p(1)) < 1 Or CDbl(p(1)) > 10 Or CDbl(p(0)) <> Int(CDbl(p(0))) Or CDbl(p(1)) <> Int(CDbl(p(1))) Then
            mJMsg = "código fora do mar: " & s
            Exit Function
        End If
        mJL = CLng(p(0))
        mJC = CLng(p(1))
        Julga = (mJL = mCelL(i) And mJC = mCelC(i) And CDbl(p(2)) = mNavProf(mCelNav(i)))
        If Not Julga And mJL = mCelL(i) And mJC = mCelC(i) Then mJMsg = "casa certa, profundidade errada (" & p(2) & " m)"
        Exit Function
    End If
    If Not TemRef(a) Or Not TemRef(b) Then
        mJMsg = "mesa travada: só dispara com fórmula"
        Exit Function
    End If
    If IsError(a.Value2) Or IsError(b.Value2) Then
        mJMsg = "a mesa mostra erro (" & a.Text & " ; " & b.Text & ")"
        Exit Function
    End If
    mJL = Casa(a.Value2)
    mJC = Casa(b.Value2)
    If mJL = 0 Or mJC = 0 Then
        mJMsg = "coordenada quebrada (" & a.Text & " ; " & b.Text & "): o torpedo se perdeu"
        mJL = 0
        mJC = 0
        Exit Function
    End If
    Julga = (mJL = mCelL(i) And mJC = mCelC(i))
End Function

Private Function CombOk() As Boolean
    Dim j As Long, tot As Double, v As Variant
    For j = 1 To mNP
        tot = tot + Leitura(j, 5) * Leitura(j, 6) / 2
    Next j
    If Not TemRef(Mar().Range("V36")) Then Exit Function
    v = Mar().Range("V36").Value2
    If IsError(v) Then Exit Function
    If VarType(v) <> vbDouble Then Exit Function
    CombOk = (Abs(v - tot) <= 1)
End Function

Private Function NavioEm(ByVal l As Long, ByVal c As Long) As Boolean
    Dim i As Long
    For i = 1 To mNCel
        If mCelL(i) = l And mCelC(i) = c Then NavioEm = True
    Next i
End Function

' ============================================================ treino
Public Sub BtTreino()
    Dim k As Long, j As Long, ok As Boolean, lin As String, tudo As Boolean, cmb As Boolean
    If mAtivo Then
        Msg "Há um combate em andamento."
        Exit Sub
    End If
    k = RodadaAtual()
    If Placar().Cells(9 + k, 6).Value >= 3 Then
        Msg "Os 3 pings de treino desta rodada já foram usados. Hora do COMBATE!"
        Exit Sub
    End If
    Placar().Cells(9 + k, 6).Value = Placar().Cells(9 + k, 6).Value + 1
    Randomize
    mRod = k
    CarregaFrota k, Int(Rnd * NFROTAS)
    Sorteia
    mTurno = 0
    LimpaFx True
    PintaNevoa
    Geo
    EscreveLeituras
    MostraPing
    Application.Calculate
    tudo = True
    cmb = True
    If mRod = 5 Then
        cmb = CombOk()
        If cmb Then lin = "Combustível certo." Else lin = "Combustível ERRADO: a salva seria abortada."
    End If
    For j = 1 To mNP
        ok = Julga(j) And cmb
        If Not ok Then tudo = False
        If mNP > 1 Then lin = lin & vbLf & "Sub " & j & ": "
        If ok Then
            lin = lin & "acertou! "
        ElseIf mJMsg <> "" Then
            lin = lin & mJMsg & ". "
        Else
            lin = lin & "a sua mesa mirou em (" & mJL & ", " & mJC & "). "
        End If
        lin = lin & "Alvo real: (" & mCelL(mPCel(j)) & ", " & mCelC(mPCel(j)) & ")"
        If EstDe(j) = 4 Then lin = lin & " · código " & mCelL(mPCel(j)) & "-" & mCelC(mPCel(j)) & "-" & mNavProf(mCelNav(mPCel(j)))
        Marcador mCelL(mPCel(j)), mCelC(mPCel(j)), RGB(255, 107, 107)
        If Not ok And mJL > 0 Then Marcador mJL, mJC, RGB(127, 209, 255)
    Next j
    If tudo Then
        Msg "TREINO · A sua mesa acertou! " & lin
    Else
        Msg "TREINO · " & lin & "   (vermelho = alvo real · azul = onde a sua mesa mirou)"
    End If
End Sub

' ============================================================ combate
Public Sub BtCombate()
    Dim k As Long
    If mAtivo Then
        Msg "O combate já começou: aperte FOGO! ou espere a contagem."
        Exit Sub
    End If
    k = RodadaAtual()
    If Not Aberta(k) Then
        Msg "Esta rodada ainda está trancada."
        Exit Sub
    End If
    mRod = k
    Placar().Cells(9 + k, 4).Value = Placar().Cells(9 + k, 4).Value + 1
    Randomize
    CarregaFrota k, Int(Rnd * NFROTAS)
    mCasco = 5
    mTurno = 0
    mAtivo = True
    mEsperando = False
    LimpaFx True
    PintaNevoa
    Mar().Range("B27:L38").ClearContents
    Geo
    AtualizaPainel
    Faixa "RODADA " & k & " · " & Texto(k, 1), RGB(2, 26, 17)
    NovoTurno
End Sub

Private Sub NovoTurno()
    If Not mAtivo Then Exit Sub
    mTurno = mTurno + 1
    LimpaFx False
    Sorteia
    EscreveLeituras
    Msg "PING " & mTurno & " · ESTAÇÃO " & EstDe(1) & ": as leituras chegaram. A mesa de tiro tem " & Texto(mRod, 6) & " s."
    MostraPing
    mResta = CLng(Texto(mRod, 6))
    Mar().Range("I19").Value = mResta
    Mar().Range("I19").Font.Color = RGB(255, 212, 71)
    mEsperando = True
    Agenda
End Sub

Private Sub MostraPing()
    Dim j As Long
    mIaraL = CLng(Leitura(1, 11))
    mIaraC = CLng(Leitura(1, 12))
    MoveIara mIaraL, mIaraC
    PingAnim mIaraL, mIaraC
    If mRod = 5 Then
        For j = 2 To mNP
            Marcador CLng(Leitura(j, 11)), CLng(Leitura(j, 12)), RGB(255, 212, 71)
        Next j
    End If
    If EstDe(1) = 6 Then
        Marcador CLng(Leitura(1, 1)), CLng(Leitura(1, 2)), RGB(255, 107, 107)
        Marcador CLng(Leitura(1, 4)), CLng(Leitura(1, 5)), RGB(255, 107, 107)
    End If
End Sub

Private Sub Agenda()
    mProx = Now + TimeSerial(0, 0, 1)
    Application.OnTime mProx, "'" & ThisWorkbook.Name & "'!Tique"
End Sub

Public Sub Tique()
    If Not mAtivo Or Not mEsperando Then Exit Sub
    mResta = mResta - 1
    Mar().Range("I19").Value = mResta
    If mResta <= 3 Then Mar().Range("I19").Font.Color = RGB(255, 107, 107)
    If mResta <= 0 Then
        Disparar
    Else
        Agenda
    End If
End Sub

Public Sub PararRelogio()
    On Error Resume Next
    Application.OnTime mProx, "'" & ThisWorkbook.Name & "'!Tique", , False
End Sub

Private Sub Disparar()
    Dim j As Long, i As Long, n As Long, ok As Boolean, erro As Boolean, cmb As Boolean, pts As Long, afundou As Boolean, x0 As Double, y0 As Double
    If Not mEsperando Then Exit Sub
    mEsperando = False
    PararRelogio
    Mar().Range("I19").Value = "FOGO"
    Application.Calculate
    cmb = True
    If mRod = 5 Then
        cmb = CombOk()
        If Not cmb Then Diario "combustível errado: a salva foi abortada"
    End If
    pts = CLng(Texto(mRod, 5))
    For j = 1 To mNP
        i = mPCel(j)
        ok = False
        If cmb Then
            ok = Julga(j)
        Else
            mJMsg = "salva abortada: COMBUSTÍVEL errado"
            mJL = 0
        End If
        x0 = CX(CDbl(Leitura(j, 12)))
        y0 = CY(CDbl(Leitura(j, 11)))
        If mJL > 0 Then Torpedo x0, y0, CX(mJC), CY(mJL), RGB(229, 231, 233)
        If ok Then
            mCelHit(i) = True
            SomaPontos mRod, pts
            Explosao CX(mCelC(i)), CY(mCelL(i)), False
            PintaCasa mCelL(i), mCelC(i), 2
            Diario "acerto em (" & mCelL(i) & ", " & mCelC(i) & ") +" & pts
            afundou = True
            For n = 1 To mNCel
                If mCelNav(n) = mCelNav(i) And Not mCelHit(n) Then afundou = False
            Next n
            If afundou Then
                SomaPontos mRod, 5
                For n = 1 To mNCel
                    If mCelNav(n) = mCelNav(i) Then PintaCasa mCelL(n), mCelC(n), 3
                Next n
                Faixa "⚓ NAVIO AFUNDADO! +5", RGB(43, 43, 43)
                Diario "navio afundado +5"
            End If
        Else
            erro = True
            If mJL > 0 Then
                Respingo CX(mJC), CY(mJL)
                If Not NavioEm(mJL, mJC) Then PintaCasa mJL, mJC, 1
            End If
            If mJMsg <> "" Then
                Diario mJMsg
            Else
                Diario "água em (" & mJL & ", " & mJC & ")"
            End If
        End If
    Next j
    AtualizaPainel
    If Intactas() = 0 Then
        Vitoria
        Exit Sub
    End If
    Almirante erro
    If mCasco <= 0 Then
        Derrota
        Exit Sub
    End If
    NovoTurno
End Sub

Private Sub Almirante(ByVal erro As Boolean)
    Dim chance As Double, x0 As Double, y0 As Double, x1 As Double, y1 As Double
    If erro Then
        chance = 0.7
        Msg "O Almirante ouviu o seu torpedo e contra-ataca!"
    Else
        chance = 0.1
        Msg "O Almirante atira às cegas..."
    End If
    If Rnd < 0.5 Then y0 = CY(1) Else y0 = CY(10)
    x0 = CX(Int(Rnd * 10) + 1)
    x1 = CX(mIaraC)
    y1 = CY(mIaraL)
    If Rnd < chance Then
        Torpedo x0, y0, x1, y1, RGB(255, 107, 107)
        mCasco = mCasco - 1
        Explosao x1, y1, True
        Diario "o Iara foi atingido! casco " & mCasco & "/5"
    Else
        Torpedo x0, y0, x1 + mGw * 1.6, y1 - mGh * 1.2, RGB(255, 107, 107)
        Respingo x1 + mGw * 1.6, y1 - mGh * 1.2
        Diario "o torpedo do Almirante passou longe"
    End If
    AtualizaPainel
End Sub

Private Sub Vitoria()
    mAtivo = False
    If Placar().Cells(9 + mRod, 3).Value <> 1 Then
        Placar().Cells(9 + mRod, 3).Value = 1
        SomaPontos mRod, 10
    End If
    Grava
    AtualizaPainel
    Mar().Range("I19").Value = "--"
    Msg "VITÓRIA! A frota do Almirante afundou. +10  ·  Veja o placar na aba INÍCIO ou avance com RODADA ►."
    Diario "RODADA " & mRod & " VENCIDA"
    Fogos
    Faixa "🏆 VITÓRIA · RODADA " & mRod, RGB(122, 92, 0)
End Sub

Private Sub Derrota()
    mAtivo = False
    Placar().Cells(9 + mRod, 5).Value = Placar().Cells(9 + mRod, 5).Value + 1
    Grava
    AtualizaPainel
    Mar().Range("I19").Value = "--"
    Msg "O Iara afundou (−10). Os pontos dos acertos ficam. Releia o briefing, treine e tente de novo: a frota muda."
    Diario "derrota na rodada " & mRod
    Faixa "O IARA AFUNDOU", RGB(90, 26, 26)
End Sub

' ============================================================ o mar
Private Sub PintaNevoa()
    With Mar().Range("C6:L15")
        .Value = "≈"
        .Interior.Color = RGB(11, 61, 92)
        .Font.Color = RGB(46, 111, 148)
        .Font.Bold = False
    End With
End Sub

Private Sub PintaCasa(ByVal l As Long, ByVal c As Long, ByVal tipo As Long)
    With Mar().Cells(5 + l, 2 + c)
        Select Case tipo
            Case 1
                .Value = "•"
                .Interior.Color = RGB(127, 179, 213)
                .Font.Color = RGB(27, 79, 114)
            Case 2
                .Value = "✖"
                .Interior.Color = RGB(192, 57, 43)
                .Font.Color = RGB(255, 255, 255)
            Case 3
                .Value = "⚓"
                .Interior.Color = RGB(43, 43, 43)
                .Font.Color = RGB(255, 212, 71)
        End Select
        .Font.Bold = True
    End With
End Sub

' ============================================================ animações (formas)
Private Sub Geo()
    Dim r As Range
    Set r = Mar().Range("C6:L15")
    mGx = r.Left
    mGy = r.Top
    mGw = r.Width / 10
    mGh = r.Height / 10
End Sub

Private Function CX(ByVal c As Double) As Double
    CX = mGx + (c - 0.5) * mGw
End Function

Private Function CY(ByVal l As Double) As Double
    CY = mGy + (l - 0.5) * mGh
End Function

Private Sub Espera(ByVal seg As Double)
    Dim t As Single
    t = Timer
    Do While Timer < t + seg And Timer >= t
        DoEvents
    Loop
End Sub

Private Function Forma(ByVal tipo As Long, ByVal x As Double, ByVal y As Double, ByVal w As Double, ByVal h As Double, ByVal cor As Long) As Shape
    Dim s As Shape
    mFx = mFx + 1
    Set s = Mar().Shapes.AddShape(tipo, x - w / 2, y - h / 2, w, h)
    s.Name = "fx_" & mFx
    If cor < 0 Then
        s.Fill.Visible = 0
    Else
        s.Fill.ForeColor.RGB = cor
    End If
    s.Placement = 3
    Set Forma = s
End Function

Private Sub Poe(ByVal s As Shape, ByVal x As Double, ByVal y As Double, ByVal w As Double, ByVal h As Double)
    s.Left = x - w / 2
    s.Top = y - h / 2
    s.Width = w
    s.Height = h
End Sub

Private Function Graus(ByVal dx As Double, ByVal dy As Double) As Double
    Dim g As Double
    If dx = 0 Then
        If dy >= 0 Then g = 90 Else g = 270
    Else
        g = Atn(dy / dx) * 180 / 3.14159265358979
        If dx < 0 Then g = g + 180
    End If
    If g < 0 Then g = g + 360
    Graus = g
End Function

Private Sub LimpaFx(ByVal tudo As Boolean)
    Dim i As Long, nm As String
    On Error Resume Next
    With Mar()
        For i = .Shapes.Count To 1 Step -1
            nm = .Shapes(i).Name
            If Left$(nm, 3) = "fx_" Or Left$(nm, 3) = "mk_" Or (tudo And nm = "IARA") Then .Shapes(i).Delete
        Next i
    End With
End Sub

Private Sub MoveIara(ByVal l As Long, ByVal c As Long)
    Dim s As Shape, f As Long, x0 As Double, y0 As Double
    On Error Resume Next
    Set s = Nothing
    Set s = Mar().Shapes("IARA")
    On Error GoTo fim
    If s Is Nothing Then
        Set s = Mar().Shapes.AddShape(9, CX(c) - mGw * 0.4, CY(l) - mGh * 0.27, mGw * 0.8, mGh * 0.55)
        s.Name = "IARA"
        s.Fill.ForeColor.RGB = RGB(255, 212, 71)
        s.Line.ForeColor.RGB = RGB(27, 27, 27)
        s.Line.Weight = 2
        s.Placement = 3
        Exit Sub
    End If
    x0 = s.Left + s.Width / 2
    y0 = s.Top + s.Height / 2
    For f = 1 To 8
        Poe s, x0 + (CX(c) - x0) * f / 8, y0 + (CY(l) - y0) * f / 8, mGw * 0.8, mGh * 0.55
        Espera 0.025
    Next f
fim:
End Sub

Private Sub PingAnim(ByVal l As Long, ByVal c As Long)
    Dim s As Shape, f As Long, d As Double
    On Error GoTo fim
    Set s = Forma(9, CX(c), CY(l), 6, 6, -1)
    s.Line.ForeColor.RGB = RGB(57, 255, 20)
    s.Line.Weight = 2
    For f = 1 To 9
        d = 6 + f * 10
        Poe s, CX(c), CY(l), d, d
        s.Line.Transparency = f / 11
        Espera 0.03
    Next f
    s.Delete
fim:
End Sub

Private Sub Torpedo(ByVal x0 As Double, ByVal y0 As Double, ByVal x1 As Double, ByVal y1 As Double, ByVal cor As Long)
    Dim s As Shape, f As Long
    On Error GoTo fim
    Set s = Forma(33, x0, y0, 20, 9, cor)
    s.Line.ForeColor.RGB = RGB(27, 27, 27)
    s.Rotation = Graus(x1 - x0, y1 - y0)
    For f = 1 To 12
        Poe s, x0 + (x1 - x0) * f / 12, y0 + (y1 - y0) * f / 12, 20, 9
        Espera 0.022
    Next f
    s.Delete
fim:
End Sub

Private Sub Explosao(ByVal x As Double, ByVal y As Double, ByVal grande As Boolean)
    Dim s As Shape, f As Long, mx As Double, d As Double
    On Error GoTo fim
    If grande Then mx = 70 Else mx = 46
    Set s = Forma(89, x, y, 8, 8, RGB(255, 122, 0))
    s.Line.ForeColor.RGB = RGB(255, 212, 71)
    s.Line.Weight = 2
    For f = 1 To 7
        d = 8 + f * (mx - 8) / 7
        Poe s, x, y, d, d
        s.Rotation = f * 12
        Espera 0.03
    Next f
    For f = 1 To 4
        s.Fill.Transparency = f / 5
        Espera 0.03
    Next f
    s.Delete
fim:
End Sub

Private Sub Respingo(ByVal x As Double, ByVal y As Double)
    Dim s As Shape, f As Long
    On Error GoTo fim
    Set s = Forma(9, x, y, 6, 6, RGB(174, 214, 241))
    s.Line.ForeColor.RGB = RGB(255, 255, 255)
    For f = 1 To 7
        Poe s, x, y, 6 + f * 5, 6 + f * 5
        s.Fill.Transparency = f / 8
        Espera 0.03
    Next f
    s.Delete
fim:
End Sub

Private Sub Marcador(ByVal l As Long, ByVal c As Long, ByVal cor As Long)
    Dim s As Shape
    On Error GoTo fim
    Set s = Forma(9, CX(c), CY(l), mGw * 0.45, mGh * 0.45, cor)
    s.Name = "mk_" & mFx
    s.Line.ForeColor.RGB = RGB(255, 255, 255)
fim:
End Sub

Private Sub Faixa(ByVal t As String, ByVal cor As Long)
    Dim s As Shape, f As Long, w As Double
    On Error GoTo fim
    w = mGw * 10
    mFx = mFx + 1
    Set s = Mar().Shapes.AddTextbox(1, mGx, mGy + mGh * 4, w, mGh * 2)
    s.Name = "fx_" & mFx
    s.Placement = 3
    s.Fill.ForeColor.RGB = cor
    s.Line.ForeColor.RGB = RGB(57, 255, 20)
    s.TextFrame2.TextRange.Text = t
    s.TextFrame2.TextRange.Font.Size = 20
    s.TextFrame2.TextRange.Font.Bold = -1
    s.TextFrame2.TextRange.Font.Fill.ForeColor.RGB = RGB(255, 255, 255)
    s.TextFrame2.TextRange.ParagraphFormat.Alignment = 2
    s.TextFrame2.VerticalAnchor = 3
    For f = 1 To 6
        s.Fill.Transparency = 0.9 - f * 0.15
        s.Top = mGy + mGh * 4 + (6 - f) * 4
        Espera 0.03
    Next f
    Espera 1
    s.Delete
fim:
End Sub

Private Sub Fogos()
    Dim onda As Long, i As Long, s As Shape, d As Double, cores As Variant
    On Error Resume Next
    cores = Array(RGB(255, 212, 71), RGB(57, 255, 20), RGB(255, 107, 107), RGB(127, 209, 255), RGB(243, 156, 18), RGB(255, 255, 255))
    For onda = 0 To 2
        For i = 0 To 5
            d = 14 + Rnd * 20
            Set s = Forma(92, CX(1 + Rnd * 9), CY(1 + Rnd * 9), d, d, CLng(cores((i + onda) Mod 6)))
            s.Line.Visible = 0
        Next i
        Espera 0.26
    Next onda
    LimpaFx False
End Sub
