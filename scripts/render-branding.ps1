Add-Type -AssemblyName System.Drawing
$assetDirectory = Join-Path $PSScriptRoot '../assets/branding'

foreach ($variant in @('icon', 'foreground')) {
    $bitmap = [System.Drawing.Bitmap]::new(1024, 1024)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    if ($variant -eq 'icon') { $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#173E2C')) }
    $transform = [System.Drawing.Drawing2D.Matrix]::new(36.8, 0, 0, 36.8, -64, -64)
    $graphics.Transform = $transform
    $leaf = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $leaf.AddBezier(27, 4, 12, 2, 4, 9, 6, 19)
    $leaf.AddBezier(6, 19, 7, 26, 15, 28, 21, 23)
    $leaf.AddBezier(21, 23, 27, 18, 27, 11, 27, 4)
    $leaf.CloseFigure()
    $shade = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $shade.AddBezier(27, 4, 25, 12, 21, 18, 13, 21)
    $shade.AddBezier(13, 21, 20, 25, 28, 19, 27, 4)
    $shade.CloseFigure()
    $lightBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#85C963'))
    $shadeBrush = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#409B57'))
    $vein = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml('#173E2C'), 4)
    $vein.StartCap = $vein.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.FillPath($lightBrush, $leaf)
    $graphics.FillPath($shadeBrush, $shade)
    $graphics.DrawLine($vein, 5, 28, 21, 12)
    $bitmap.Save((Join-Path $assetDirectory "moss-$variant.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    foreach ($resource in @($vein, $lightBrush, $shadeBrush, $leaf, $shade, $transform, $graphics, $bitmap)) { $resource.Dispose() }
}
