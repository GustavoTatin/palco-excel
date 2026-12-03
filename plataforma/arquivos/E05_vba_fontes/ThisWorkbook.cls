Option Explicit

Private Sub Workbook_Open()
    modSonar.Preparar
End Sub

Private Sub Workbook_BeforeClose(Cancel As Boolean)
    modSonar.PararRelogio
End Sub

Private Sub Workbook_SheetChange(ByVal Sh As Object, ByVal Target As Range)
    modEfeitos.Mudou Sh, Target
End Sub
