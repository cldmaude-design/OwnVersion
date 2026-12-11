# Run once as Administrator on the host PC.
# Lets Tailscale peers (100.64.0.0/10) reach the Shared Wrecks server on TCP 8787, and nothing else.
New-NetFirewallRule -DisplayName "Out There Shared Wrecks (Tailscale only)" `
  -Direction Inbound -Protocol TCP -LocalPort 8787 `
  -RemoteAddress 100.64.0.0/10 -InterfaceAlias Tailscale -Action Allow -Profile Any | Out-Null
Write-Host "Firewall rule added: TCP 8787 from Tailscale only."
