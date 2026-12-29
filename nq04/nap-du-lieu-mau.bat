@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || goto loi_thu_muc
echo NAP DU LIEU MAU
echo Tep nay lam hai viec:
echo   1. Dat thu muc nay lam BAN THU, chay o cong 3005.
echo   2. Nap du lieu mau.
echo KHONG chay tep nay o thu muc BAN CHINH.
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
set "TAO_ENV="
set "THEM_NGAY="
if exist ".env" goto giu_env
>.env echo PORT=3005
if not exist ".env" goto loi_env
set "TAO_ENV=1"
rem Ngay gia lap: chi co hieu luc khi dang co du lieu mau, de thu duoc bao cao quy.
>>.env echo NGAY_GIA_LAP=2027-07-15
echo Thu muc nay la BAN THU, tu nay chay o cong 3005, dia chi http://localhost:3005
echo Neu cua so chay.bat cua thu muc nay dang mo, hay dong lai roi mo lai de nhan cong moi.
goto nap

:giu_env
echo Da co tep .env: giu nguyen cau hinh dang co.
findstr /b /c:"NGAY_GIA_LAP=" .env >nul 2>nul
if "%errorlevel%"=="0" goto nap
rem Xuong dong truoc vi dong cuoi cua .env co the chua ket thuc. Khong dung vao dong nao dang co.
>>.env echo.
>>.env echo NGAY_GIA_LAP=2027-07-15
findstr /b /c:"NGAY_GIA_LAP=" .env >nul 2>nul
if not "%errorlevel%"=="0" goto loi_ghi_env
set "THEM_NGAY=1"
echo Da them dong NGAY_GIA_LAP=2027-07-15 vao tep .env de thu bao cao quy.
echo Neu cua so chay.bat cua thu muc nay dang mo, hay dong lai roi mo lai.

:nap
echo.
call npm run du-lieu-mau
if not "%errorlevel%"=="0" goto loi
echo.
echo Hay ghi lai mat khau o tren NGAY truoc khi dong cua so.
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

:loi_ghi_env
echo LOI: Khong them duoc dong NGAY_GIA_LAP vao tep .env. Kiem tra tep .env co bi khoa hoac chi doc khong. Chua nap du lieu.
pause
exit /b 1

:loi_env
echo LOI o buoc tao tep .env. Kiem tra quyen ghi vao thu muc nay. Chua nap du lieu.
pause
exit /b 1

:loi
echo.
echo LOI o buoc nap du lieu mau (npm run du-lieu-mau). Doc thong bao phia tren.
if "%THEM_NGAY%"=="1" echo Dong NGAY_GIA_LAP vua them vao .env duoc giu nguyen: chi co tac dung khi co du lieu mau.
if not "%TAO_ENV%"=="1" goto dung
del ".env"
if exist ".env" goto loi_xoa
echo Da bo tep .env vua tao, cau hinh cong tro lai nhu cu.
goto dung

:loi_xoa
echo Khong xoa duoc tep .env vua tao. Hay xoa tay tep nay.

:dung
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
