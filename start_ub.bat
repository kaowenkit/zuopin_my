@echo off
chcp 65001 >nul
title zuopin_my 管理系統 - 開發啟動器

setlocal enabledelayedexpansion
set PROJECT_ROOT=%~dp0
set LOG_DIR=%PROJECT_ROOT%logs

if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"

:menu
cls
echo ========================================
echo    🚀 zuopin_my 管理系統開發啟動器
echo  		    Editor:Wen-Kit Kao
echo ========================================
echo.
echo [1]  🚀開發模式       - 熱重載 (npm run dev)
echo [2]  🏃生產模式       - 標準啟動 (npm start)
echo [3]  僅前台服務       - (npm run dev-frontend)
echo [4]  僅後台服務       - (npm run dev-admin)
echo [5]  僅 API 服務      - (npm run dev-api)
echo [6]  PM2 集群啟動     - (n1n pm2:start)
echo [7]  原生集群啟動     - (npm run cluster:start)
echo [8]  安裝/更新 依賴   - (npm install)
echo [9]  檢查項目狀態     - (check-status.js)
echo [10] 環境變量檢查     - (check-env.js)
echo [11] 資料庫連結檢查   - (check-db.js)
echo [0]  退出
echo.

set /p choice=請選擇 (0-11): 

if "%choice%"=="" goto invalid_choice
if "%choice%"=="1" goto dev
if "%choice%"=="2" goto prod
if "%choice%"=="3" goto frontend
if "%choice%"=="4" goto admin
if "%choice%"=="5" goto api
if "%choice%"=="6" goto pm2
if "%choice%"=="7" goto cluster
if "%choice%"=="8" goto install
if "%choice%"=="9" goto status
if "%choice%"=="10" goto checkenv
if "%choice%"=="11" goto checkdb
if "%choice%"=="0" goto exit_program

:invalid_choice
echo 無效選擇，請重新輸入
timeout /t 2 >nul
goto menu

:dev
echo 啟動開發模式...
echo [zuopin_my]開發模式啟動於 : [%DATE% %TIME%] >> "%LOG_DIR%\startTime.log"
call npm run dev
echo [zuopin_my]開發模式退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:prod
echo 啟動生產模式...
call npm start
echo [zuopin_my]生產模式退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:frontend
echo 啟動前台服務...
call npm run dev-frontend
echo [zuopin_my]前台服務退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:admin
echo 啟動後台服務...
call npm run dev-admin
echo [zuopin_my]後台服務退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:api
echo 啟動API服務...
call npm run dev-api
echo [zuopin_my]API服務退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:pm2
echo 啟動PM2集群服務...
call npm run pm2:start
echo.
echo 服務啟動完成，當前狀態：
call pm2 status
echo.
pause
echo [zuopin_my]npm run pm2:start退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:cluster
echo 🚀 啟動原生集群服務
echo 🎯 訪問地址:
echo   前台: http://127.0.0.1:3001
echo   後台: http://127.0.0.1:3002/admin
echo    API: http://127.0.0.1:3003/api
echo.

call npm run cluster:start
if %errorlevel% neq 0 (
    echo ❌ 集群啟動失敗
    pause
)
echo [zuopin_my]npm run cluster:start退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:install
echo 安裝/更新依賴...
call npm install
echo.
pause
echo [zuopin_my]npm install退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:status
echo Node版本檢查...
call node --version
echo NPM版本檢查...
call npm --version
echo 端口占用檢查:
netstat -ano | findstr ":3001" >nul && echo 端口3001被占用 || echo 端口3001可用
netstat -ano | findstr ":3002" >nul && echo 端口3002被占用 || echo 端口3002可用
netstat -ano | findstr ":3003" >nul && echo 端口3003被占用 || echo 端口3003可用
pause
echo [zuopin_my]項目狀態檢查退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batch_times.log"
goto menu

:checkenv
echo 環境變量檢查...
if exist "check-env.js" (node check-env.js) else (echo check-env.js 文件不存在)
pause
echo [zuopin_my]環境變量檢查退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:checkdb
echo 資料庫連結檢查...
if exist "check-db.js" (
    node check-db.js
) else (
    echo check-db.js 文件不存在，正在創建...
    echo // 資料庫連接檢查腳本 > check-db.js
    echo const mysql = require('mysql2/promise'); >> check-db.js
    echo. >> check-db.js
    echo async function checkDatabaseConnection() { >> check-db.js
    echo   try { >> check-db.js
    echo     const connection = await mysql.createConnection({ >> check-db.js
    echo       host: process.env.DB_HOST || 'localhost', >> check-db.js
    echo       port: process.env.DB_PORT || 3306, >> check-db.js
    echo       user: process.env.DB_USER || 'root', >> check-db.js
    echo       password: process.env.DB_PASSWORD || '', >> check-db.js
    echo       database: process.env.DB_NAME || 'zuopin_my' >> check-db.js
    echo     }); >> check-db.js
    echo. >> check-db.js
    echo     console.log('✅ 資料庫連接成功！'); >> check-db.js
    echo     console.log('📊 資料庫信息:'); >> check-db.js
    echo     console.log('   - 主機: %s', connection.config.host); >> check-db.js
    echo     console.log('   - 端口: %s', connection.config.port); >> check-db.js
    echo     console.log('   - 用戶: %s', connection.config.user); >> check-db.js
    echo     console.log('   - 資料庫: %s', connection.config.database); >> check-db.js
    echo. >> check-db.js
    echo     // 測試查詢 >> check-db.js
    echo     const [rows] = await connection.execute('SELECT VERSION() as version'); >> check-db.js
    echo     console.log('   - MySQL版本: %s', rows[0].version); >> check-db.js
    echo. >> check-db.js
    echo     await connection.end(); >> check-db.js
    echo   } catch (error) { >> check-db.js
    echo     console.log('❌ 資料庫連接失敗:'); >> check-db.js
    echo     console.log('   錯誤信息: %s', error.message); >> check-db.js
    echo     console.log('   💡 請檢查:'); >> check-db.js
    echo     console.log('     - 資料庫服務是否啟動'); >> check-db.js
    echo     console.log('     - 連接信息是否正確'); >> check-db.js
    echo     console.log('     - 網絡連接是否正常'); >> check-db.js
    echo     process.exit(1); >> check-db.js
    echo   } >> check-db.js
    echo } >> check-db.js
    echo. >> check-db.js
    echo checkDatabaseConnection(); >> check-db.js
    echo. >> check-db.js
    echo 文件創建完成，請安裝mysql2依賴: npm install mysql2
)
pause
echo [zuopin_my]資料庫連結檢查退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\batchTimes.log"
goto menu

:exit_program
echo [zuopin_my].bat退出於 : [%DATE% %TIME%] >> "%LOG_DIR%\outputTime.log"
exit