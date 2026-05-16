# 🎯 作品管理系統 API 文檔

## 📋 系統架構

本系統採用前後台分離 + API 服務的三層架構：

### 🏠 前台服務 (Frontend)
- **入口文件**: `api/routes.js`
- **端口**: `FRONTEND_PORT` (默認: 3001)
- **功能**: 用戶端界面展示
- **訪問地址**: http://localhost:3001

### ⚙️ 後台服務 (Admin)
- **入口文件**: `api/admin.js`
- **端口**: `ADMIN_PORT` (默認: 3002)
- **功能**: 管理後台界面
- **訪問地址**: http://localhost:3002/admin

### 🌐 API 服務 (API)
- **入口文件**: `api/api.js`
- **端口**: `API_PORT` (默認: 3003)
- **功能**: 純 RESTful API 接口
- **訪問地址**: http://localhost:3003/api

## 🚀 啟動方式

### 開發環境
```bash
# 完整應用（熱重載）
npm run dev

# 僅前台服務（熱重載）
npm run dev-frontend

# 僅後台服務（熱重載）
npm run dev-admin

# 僅 API 服務（熱重載）
npm run dev-api