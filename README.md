# 🎯 作品管理系統 (Zuopin_My)

一个功能完整的作品管理系統，採用前後台分離架構 + API 服務設計。

## ✨ 特性

- 🏠 **前後台分離**: 獨立的服務和端口
- 🌐 **RESTful API**: 純 API 接口服務
- 🔐 **安全認證**: 會話管理和權限控制
- 📊 **數據可視化**: 圖表和報表功能
- 📁 **文件管理**: 支持圖片和 Excel 上傳
- 🗃️ **數據庫管理**: MySQL + Sequelize ORM
- 🚀 **集群部署**: PM2 進程管理
- 🔧 **熱重載**: 開發環境自動重啟

## 🛠️ 技術棧

### 後端技術
- **Node.js** - 運行時環境
- **Express.js** - Web 框架
- **MySQL** - 數據庫
- **Sequelize** - ORM 工具
- **EJS** - 模板引擎

### 安全與工具
- **XSS** - 跨站脚本防護
- **Multer** - 文件上傳
- **Morgan** - 請求日誌
- **Dotenv** - 環境變量管理

## 📦 快速開始

### 環境要求
- Node.js >= 14.0.0
- MySQL >= 5.7
- npm >= 6.0.0

### 安装步驟

1. **克隆項目**
   ```bash
   git clone [your-repository-url]
   cd zuopin_my