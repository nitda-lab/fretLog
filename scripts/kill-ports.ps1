foreach ($port in @(5173, 5174)) {
  $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
  foreach ($conn in $conns) {
    $proc = $conn.OwningProcess
    if ($proc -gt 4) {
      Stop-Process -Id $proc -Force -ErrorAction SilentlyContinue
      Write-Host "Killed $proc (port $port)"
    }
  }
}
Write-Host "done"
