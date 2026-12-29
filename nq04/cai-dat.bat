@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || goto loi_thu_muc
echo CAI DAT HE THONG THEO DOI NQ 04 VA CTr 27
echo Neu he thong dang chay, hay dong cua so chay.bat truoc.
echo.
where node >nul 2>nul
if not "%errorlevel%"=="0" goto thieu_node
node -e "const v=process.versions.node.split('.');process.exit(Number(v[0])*100+Number(v[1])>=2216?0:1)"
if not "%errorlevel%"=="0" goto thieu_node
echo.
echo [Buoc 1/5] Cai thu vien ...
call npm ci --include=dev
if not "%errorlevel%"=="0" goto loi_1
echo.
echo [Buoc 2/5] Tao ma ket noi co so du lieu ...
call npm run db:generate
if not "%errorlevel%"=="0" goto loi_2
echo.
echo [Buoc 3/5] Tao co so du lieu ...
call npm run db:migrate
if not "%errorlevel%"=="0" goto loi_3
echo.
echo [Buoc 4/5] Dung giao dien va may chu ...
call npm run build
if not "%errorlevel%"=="0" goto loi_4
echo.
echo [Buoc 5/5] Tao tai khoan quan tri ...
call npm run cai-dat
if not "%errorlevel%"=="0" goto loi_5
echo.
echo CAI DAT XONG. Chay tep chay.bat de mo he thong.
pause
exit /b 0

:loi_1
set "BUOC=1 - Cai thu vien"
goto loi
:loi_2
set "BUOC=2 - Tao ma ket noi co so du lieu"
goto loi
:loi_3
set "BUOC=3 - Tao co so du lieu"
goto loi
:loi_4
set "BUOC=4 - Dung giao dien va may chu"
goto loi
:loi_5
set "BUOC=5 - Tao tai khoan quan tri"
goto loi
:loi
echo.
echo LOI o buoc %BUOC%. Cai dat CHUA xong.
echo Chup lai man hinh nay va gui nguoi ho tro.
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
