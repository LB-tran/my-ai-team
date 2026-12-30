@echo off
setlocal DisableDelayedExpansion
echo TAT TU MO HE THONG KHI BAT MAY
echo.
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $v=Get-ScheduledTask -TaskName 'NQ04 tu khoi dong' -ErrorAction SilentlyContinue; if (-not $v) { exit 2 }; Unregister-ScheduledTask -TaskName 'NQ04 tu khoi dong' -Confirm:$false"
if "%errorlevel%"=="2" goto chua_bat
if not "%errorlevel%"=="0" goto loi
echo DA TAT. He thong khong tu mo nua. Cua so dang chay van chay tiep cho toi khi ban dong.
pause
exit /b 0

:chua_bat
echo Tu mo chua duoc bat. Khong co gi de go.
pause
exit /b 0

:loi
echo.
echo LOI: Chua tat duoc. Bam chuot phai vao tep nay, chon "Run as administrator" roi thu lai.
echo Van khong duoc: chup man hinh nay va gui nguoi ho tro.
pause
exit /b 1
