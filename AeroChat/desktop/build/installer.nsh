; AeroChat installer extra: offer Tailscale, which friends need to reach the chat.
; electron-builder includes this file via "nsis.include" in package.json.
; Skipped when Tailscale is already installed, and during silent installs (/S, used for updates).
; It only opens Tailscale's official download page: downloading and running programs from an
; installer gets flagged by antivirus, so the friend downloads it themselves.

!macro customInstall
  IfSilent aerochat_ts_done
  IfFileExists "$PROGRAMFILES64\Tailscale\tailscale.exe" aerochat_ts_done
  IfFileExists "$PROGRAMFILES\Tailscale\tailscale.exe" aerochat_ts_done

  MessageBox MB_YESNO|MB_ICONQUESTION "AeroChat connects to the chat through Tailscale, which isn't installed on this PC.$\r$\n$\r$\nOpen Tailscale's download page now?$\r$\n(Install it, sign in, then accept the invite from whoever hosts your chat.)" IDNO aerochat_ts_done
  ExecShell "open" "https://tailscale.com/download/windows"
  aerochat_ts_done:
!macroend
