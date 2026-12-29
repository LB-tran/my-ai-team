@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || goto loi_thu_muc
echo DAT LAI MAT KHAU QUANTRI
echo Dung tep nay khi QUEN MAT KHAU tai khoan quantri.
echo Truoc khi tiep tuc, hay dong cua so chay.bat neu dang mo.
echo.
where node >nul 2>nul
if not "%errorlevel%"=="0" goto thieu_node
node -e "const v=process.versions.node.split('.');process.exit(Number(v[0])*100+Number(v[1])>=2216?0:1)"
if not "%errorlevel%"=="0" goto thieu_node
if not exist "node_modules" goto chua_cai
set "TRA_LOI="
set /p "TRA_LOI=Go C roi nhan Enter de tiep tuc, phim khac de thoi: "
rem So bang !bien!: dau nhay hay ky tu la trong chuoi go vao khong lam hong cau lenh.
setlocal EnableDelayedExpansion
set "DONG_Y="
if /i "!TRA_LOI!"=="C" set "DONG_Y=1"
endlocal & set "DONG_Y=%DONG_Y%"
if not "%DONG_Y%"=="1" goto thoi
call npm run dat-lai-quan-tri
if not "%errorlevel%"=="0" goto loi
echo.
echo XONG. Chay lai tep chay.bat de mo he thong.
pause
exit /b 0

:thoi
echo Da thoi. Khong thay doi gi.
pause
exit /b 0

:chua_cai
echo LOI: He thong chua duoc cai dat. Chay tep cai-dat.bat truoc.
pause
exit /b 1

:loi
echo.
echo LOI o buoc dat lai mat khau (npm run dat-lai-quan-tri). Doc thong bao phia tren.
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
