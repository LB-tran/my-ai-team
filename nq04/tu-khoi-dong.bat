@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || goto loi_thu_muc
echo TU MO HE THONG KHI BAT MAY
echo.
if not exist "%~dp0chay.bat" goto loi_thu_muc
set "NQ04_CHAY=%~dp0chay.bat"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $u=[Security.Principal.WindowsIdentity]::GetCurrent().Name; $a=New-ScheduledTaskAction -Execute $env:NQ04_CHAY -WorkingDirectory (Split-Path $env:NQ04_CHAY); $t=New-ScheduledTaskTrigger -AtLogOn -User $u; $s=New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew; Register-ScheduledTask -TaskName 'NQ04 tu khoi dong' -Action $a -Trigger $t -Settings $s -Force | Out-Null"
if not "%errorlevel%"=="0" goto loi
echo.
echo DA BAT. Tu lan sau, khi ban dang nhap Windows, he thong tu mo trong mot cua so den.
echo Dung dong cua so do khi con dung he thong.
echo Muon tat tu mo: chay tep go-tu-khoi-dong.bat.
echo Neu chuyen thu muc phan mem sang noi khac thi chay lai tep nay.
pause
exit /b 0

:loi
echo.
echo LOI: Chua bat duoc tu mo. Bam chuot phai vao tep nay, chon "Run as administrator" roi thu lai.
echo Van khong duoc: chup man hinh nay va gui nguoi ho tro.
pause
exit /b 1

:loi_thu_muc
echo LOI: Khong thay tep chay.bat cung thu muc. Giu tep nay trong thu muc phan mem roi chay lai.
pause
exit /b 1
