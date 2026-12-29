@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || goto loi_thu_muc
where node >nul 2>nul
if not "%errorlevel%"=="0" goto thieu_node
node -e "const v=process.versions.node.split('.');process.exit(Number(v[0])*100+Number(v[1])>=2216?0:1)"
if not "%errorlevel%"=="0" goto thieu_node
if not exist "dist\server\index.js" goto chua_cai
if not exist "dist\server\doc-tep-xlsx-luong.js" goto chua_cai
if not exist "node_modules" goto chua_cai
echo DANG CHAY HE THONG. Giu cua so nay mo. Dong cua so la tat he thong.
call npm start
rem -1073741510: Windows tat tien trinh vi bam Ctrl+C, khong phai loi.
if "%errorlevel%"=="-1073741510" goto da_tat
if not "%errorlevel%"=="0" goto loi
:da_tat
pause
exit /b 0

:chua_cai
echo LOI: He thong chua duoc cai dat. Chay tep cai-dat.bat truoc.
pause
exit /b 1

:loi
echo.
echo LOI: He thong da dung o buoc khoi dong (npm start). Doc thong bao phia tren.
pause
exit /b 1

:thieu_node
echo LOI: Can Node.js tu ban 22.16 tro len.
echo Cai Node.js 22 LTS ban moi nhat, khoi dong lai may roi chay lai tep nay.
pause
exit /b 1

:loi_thu_muc
echo LOI: Khong vao duoc thu muc chua tep nay. Hay chep thu muc ve o dia cua may (vi du C:\nq04) roi chay lai.
pause
exit /b 1
