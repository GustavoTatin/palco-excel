Option Explicit
' Efeitos para o PALCO (aquecimento, mágicas e pista) quando ele roda dentro deste arquivo.
' O PALCO escreve as marcas de conclusão nas abas; o evento Workbook_SheetChange chama Mudou e a planilha comemora.
' Cada marca comemora uma vez só (o PALCO reescreve as marcas várias vezes).

Private mVistos As String

Public Sub Mudou(ByVal Sh As Object, ByVal Target As Range)
    Dim c As Range, nome As String, chave As String, v As String
    On Error GoTo fim
    nome = Sh.Name
    If nome <> "AQUECIMENTO E05" And nome <> "COMANDO E05" And nome <> "PISTA NINJA E05" Then Exit Sub
    If ThisWorkbook.Worksheets("_SONAR").Range("A6").Value <> 1 Then Exit Sub
    If Target.Cells.CountLarge > 400 Then Exit Sub
    For Each c In Target.Cells
        If Not IsError(c.Value) Then
            v = CStr(c.Value)
            chave = "|" & nome & "!" & c.Address & "=" & v & "|"
            If v <> "" And InStr(mVistos, chave) = 0 Then
                Select Case nome
                    Case "AQUECIMENTO E05"
                        If c.Column = 5 And c.Row >= 5 And c.Row <= 16 And InStr(v, "✅") > 0 Then
                            mVistos = mVistos & chave
                            Estrela Sh, c
                        End If
                    Case "COMANDO E05"
                        If c.Column = 7 And InStr(v, "FEITO") > 0 Then
                            mVistos = mVistos & chave
                            Confete Sh, c
                        End If
                    Case "PISTA NINJA E05"
                        If c.Column = 9 And Left$(v, 1) = "✔" Then
                            mVistos = mVistos & chave
                            Shuriken Sh, c
                        End If
                End Select
            End If
        End If
    Next c
fim:
End Sub

Private Sub Pausa(ByVal seg As Double)
    Dim t As Single
    t = Timer
    Do While Timer < t + seg And Timer >= t
        DoEvents
    Loop
End Sub

Private Sub Estrela(ByVal Sh As Object, ByVal c As Range)
    Dim s As Object, f As Long, x As Double, y As Double
    On Error GoTo fim
    x = c.Left + c.Width + 16
    y = c.Top + c.Height / 2
    Set s = Sh.Shapes.AddShape(92, x - 2, y - 2, 4, 4)
    s.Name = "fxp_estrela"
    s.Fill.ForeColor.RGB = RGB(255, 212, 71)
    s.Line.ForeColor.RGB = RGB(255, 122, 0)
    For f = 1 To 8
        s.Left = x - f * 2.5
        s.Top = y - f * 2.5
        s.Width = f * 5
        s.Height = f * 5
        s.Rotation = f * 9
        Pausa 0.025
    Next f
    For f = 1 To 5
        s.Fill.Transparency = f / 6
        Pausa 0.03
    Next f
    s.Delete
fim:
End Sub

Private Sub Confete(ByVal Sh As Object, ByVal c As Range)
    Dim v(1 To 18) As Object, dy(1 To 18) As Double, i As Long, f As Long, x0 As Double, w As Double, y0 As Double, b As Object, cores As Variant
    On Error Resume Next
    cores = Array(RGB(255, 212, 71), RGB(57, 255, 20), RGB(255, 107, 107), RGB(127, 209, 255), RGB(243, 156, 18), RGB(155, 89, 182))
    x0 = Sh.Range("B1").Left
    w = c.Left + c.Width - x0
    y0 = c.Top - 20
    For i = 1 To 18
        Set v(i) = Sh.Shapes.AddShape(1, x0 + Rnd * w, y0 - Rnd * 30, 6, 10)
        v(i).Name = "fxp_conf" & i
        v(i).Fill.ForeColor.RGB = CLng(cores(i Mod 6))
        v(i).Line.Visible = 0
        v(i).Rotation = Rnd * 90
        dy(i) = 4 + Rnd * 5
    Next i
    Set b = Sh.Shapes.AddTextbox(1, x0, c.Top - 2, w, c.Height + 10)
    b.Name = "fxp_banner"
    b.Fill.ForeColor.RGB = RGB(108, 52, 131)
    b.Line.Visible = 0
    b.TextFrame2.TextRange.Text = "✨ MÁGICA REVELADA ✨"
    b.TextFrame2.TextRange.Font.Size = 16
    b.TextFrame2.TextRange.Font.Bold = -1
    b.TextFrame2.TextRange.Font.Fill.ForeColor.RGB = RGB(255, 255, 255)
    b.TextFrame2.TextRange.ParagraphFormat.Alignment = 2
    b.TextFrame2.VerticalAnchor = 3
    For f = 1 To 14
        For i = 1 To 18
            v(i).Top = v(i).Top + dy(i)
            v(i).Rotation = v(i).Rotation + 25
        Next i
        Pausa 0.035
    Next f
    For i = 1 To 18
        v(i).Delete
    Next i
    Pausa 0.4
    b.Delete
End Sub

Private Sub Shuriken(ByVal Sh As Object, ByVal c As Range)
    Dim s As Object, f As Long, x0 As Double, x1 As Double, y As Double
    On Error GoTo fim
    x0 = Sh.Range("A1").Left + 4
    x1 = c.Left - 14
    y = c.Top + c.Height / 2
    Set s = Sh.Shapes.AddShape(91, x0, y - 10, 20, 20)
    s.Name = "fxp_shuriken"
    s.Fill.ForeColor.RGB = RGB(52, 73, 94)
    s.Line.ForeColor.RGB = RGB(236, 240, 241)
    For f = 1 To 14
        s.Left = x0 + (x1 - x0) * f / 14 - 10
        s.Rotation = (f * 40) Mod 360
        Pausa 0.025
    Next f
    For f = 1 To 4
        s.Fill.Transparency = f / 5
        Pausa 0.04
    Next f
    s.Delete
fim:
End Sub
