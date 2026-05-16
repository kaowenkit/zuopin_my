@echo off
chcp 65001 >nul
title ZMY API Server - Port 3003

echo ========================================
echo    🎯 ZMY API 服務器啟動腳本
echo    📍 端口: 3003 | 純 RESTful API
echo ========================================
echo.

:: 設置環境變量
setlocal
set PROJECT_ROOT=%~dp0
set API_FILE=%PROJECT_ROOT%api\api.js

echo 📁 項目根目錄: %PROJECT_ROOT%
echo 🔧 API 文件: %API_FILE%

:: 檢查 API 文件是否存在
if not exist "%API_FILE%" (
    echo ❌ 錯誤：API 文件不存在
    echo 📍 預期路徑: %API_FILE%
    pause
    exit /b 1
)

:: 檢查 Node.js 是否安裝
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 錯誤：未檢測到 Node.js，請先安裝 Node.js
    echo 📥 下載地址：https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js 版本：
node --version

:: 檢查環境配置文件
echo.
echo 🔍 檢查環境配置...
if not exist "%PROJECT_ROOT%.env" (
    echo ⚠️  警告：未找到 .env 文件
    echo 📝 正在創建基礎環境配置...
    
    (
        echo # API 服務器配置
        echo NODE_ENV=development
        echo API_PORT=3003
        echo FRONTEND_URL=http://localhost:3001
        echo.
        echo # 數據庫配置
        echo DB_HOST=localhost
        echo DB_PORT=27017
        echo DB_NAME=zuopin_my
        echo.
        echo # 會話配置
        echo SESSION_SECRET=your-session-secret-key-change-this
        echo.
        echo # 上傳配置
        echo UPLOAD_PATH=./public/uploads
        echo MAX_FILE_SIZE=10485760
    ) > "%PROJECT_ROOT%.env"
    echo ✅ 已創建基礎 .env 文件，請根據需要修改
) else (
    echo ✅ 環境配置文件存在
)

:: 檢查依賴包
echo.
echo 📦 檢查 Node.js 依賴...
if not exist "%PROJECT_ROOT%node_modules" (
    echo 🔄 正在安裝依賴包...
    cd /d "%PROJECT_ROOT%"
    npm install
    if errorlevel 1 (
        echo ❌ 依賴安裝失敗！
        pause
        exit /b 1
    )
    echo ✅ 依賴安裝完成
) else (
    echo ✅ 依賴包已存在
)

:: 檢查必要的目錄結構
echo.
echo 📁 檢查目錄結構...
if not exist "%PROJECT_ROOT%public\uploads" (
    mkdir "%PROJECT_ROOT%public\uploads"
    echo ✅ 創建上傳目錄
)
if not exist "%PROJECT_ROOT%logs" (
    mkdir "%PROJECT_ROOT%logs"
    echo ✅ 創建日誌目錄
)

:: 檢查端口是否被佔用
echo.
echo 🔍 檢查端口 3003...
netstat -an | find ":3003" | find "LISTENING" >nul
if not errorlevel 1 (
    echo ⚠️  警告：端口 3003 已被佔用
    echo 💡 嘗試終止佔用進程...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3003.*LISTENING"') do (
        taskkill /PID %%a /F >nul 2>&1
        if errorlevel 1 (
            echo ❌ 無法終止進程 PID: %%a
        ) else (
            echo ✅ 已終止進程 PID: %%a
        )
    )
    timeout /t 2 /nobreak >nul
)

echo.
echo 🏃 啟動 API 服務器...
echo 📊 服務信息：
echo   端口: 3003
echo   環境: %NODE_ENV%
echo   前端URL: %FRONTEND_URL%
echo.
echo 🔗 重要鏈接：
echo   🌐 健康檢查: http://localhost:3003/health
echo   📚 API 文檔: http://localhost:3003/api/docs
echo   🛣️  接口前綴: /api/
echo.
echo ⏰ 啟動時間: %date% %time%
echo ========================================
echo.

:: 設置日誌文件
set LOG_FILE=%PROJECT_ROOT%logs\api-%date:~0,4%-%date:~5,2%-%date:~8,2%.log
echo 📝 日誌文件: %LOG_FILE%

:: 檢查是否使用 nodemon
nodemon --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  使用 Node 啟動 (生產模式)
    echo 📝 建議安裝 nodemon: npm install -g nodemon
    echo.
    node "%API_FILE%" >> "%LOG_FILE%" 2>&1
) else (
    echo ✅ 使用 Nodemon 啟動 (開發模式)
    echo 📝 文件變更時自動重啟
    echo.
    nodemon "%API_FILE%" >> "%LOG_FILE%" 2>&1
)

if errorlevel 1 (
    echo.
    echo ❌ API 服務器啟動失敗！
    echo 🔧 請檢查：
    echo   1. 端口 3003 是否仍被佔用
    echo   2. 數據庫連接是否正常
    echo   3. 環境變量配置
    echo   4. 查看日誌文件: %LOG_FILE%
    pause
) else (
    echo.
    echo ✅ API 服務器正常退出
)

endlocal