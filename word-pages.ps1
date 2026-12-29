param([Parameter(Mandatory=$true)][string]$InputFile)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$word = $null
$window = $null
try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0
    $word.AutomationSecurity = 3
    # Never enable editing or execute document macros.
    $window = $word.ProtectedViewWindows.Open($InputFile, $false, '', $false, $false)
    $doc = $window.Document
    $count = $doc.ComputeStatistics([ref]2)
    if ($count -lt 1 -or $count -gt 1000) { throw 'Page limit' }
    $end = $doc.Content.End
    $start = 0
    $pages = [Collections.Generic.List[string]]::new()
    for ($p=1; $p -le $count; $p++) {
        $next = $end
        if ($p -lt $count) {
            $index = $p+1
            $next = $doc.GoTo([ref]1,[ref]1,[ref]$index).Start
        }
        if ($next -lt $start -or $next -gt $end) { throw 'Invalid page boundary' }
        $range = $doc.Range([ref]$start,[ref]$next)
        $pages.Add(($range.Text -replace '\r\a', " | " -replace '[\r\v\f]', [Environment]::NewLine -replace '[\x00-\x08\x0e-\x1f]', '').Trim())
        $start = $next
    }
    [Console]::WriteLine((ConvertTo-Json -InputObject $pages.ToArray() -Compress))
} finally {
    if ($window) { try { $window.Close() } catch {} }
    if ($word) { $word.Quit() }
}
