/**
 * 🔍 環境檢查腳本
 * 檢查運行環境和依賴
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class EnvironmentChecker {
    constructor() {
        this.checks = [];
        this.errors = [];
        this.warnings = [];
    }

    // 檢查 Node.js 版本
    checkNodeVersion() {
        try {
            const version = process.version;
            const major = parseInt(version.slice(1).split('.')[0]);

            if (major >= 14) {
                this.checks.push({ type: '✅', message: `Node.js 版本: ${version}` });
            } else {
                this.warnings.push(`Node.js 版本 ${version} 較舊，建議使用 14.x 或更高版本`);
            }
        } catch (error) {
            this.errors.push('無法檢查 Node.js 版本');
        }
    }

    // 檢查 MySQL 資料庫連接
    async checkMySQL() {
        try {
            // 检查是否安装了 mysql2 或 mysql
            let mysql;
            try {
                mysql = require('mysql2');
            } catch (e) {
                try {
                    mysql = require('mysql');
                } catch (e2) {
                    this.warnings.push('MySQL 驅動未安裝 (mysql2 或 mysql)');
                    return;
                }
            }

            // 从环境变量获取数据库配置
            const dbConfig = {
                host: process.env.DB_HOST || 'localhost',
                port: process.env.DB_PORT || 3306,
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD || 'kitkit111',
                database: process.env.DB_NAME || 'my_data',
                connectTimeout: 5000
            };

            // 创建连接
            const connection = mysql.createConnection(dbConfig);

            return new Promise((resolve, reject) => {
                connection.connect((err) => {
                    if (err) {
                        this.warnings.push(`MySQL 連接失敗: ${err.message}`);
                        this.checks.push({ type: '⚠️', message: 'MySQL 連接失敗，請檢查資料庫服務' });
                        connection.end();
                        reject(err);
                    } else {
                        this.checks.push({ type: '✅', message: 'MySQL 連接成功' });

                        // 可选：检查必要的表格
                        this.checkMySQLTables(connection)
                            .then(() => {
                                connection.end();
                                resolve();
                            })
                            .catch(() => {
                                connection.end();
                                resolve();
                            });
                    }
                });

                // 设置连接超时
                setTimeout(() => {
                    this.warnings.push('MySQL 連接超時');
                    connection.end();
                    resolve();
                }, 5000);
            });

        } catch (error) {
            this.warnings.push(`MySQL 檢查過程中發生錯誤: ${error.message}`);
        }
    }

    // 檢查必要的 MySQL 表格
    async checkMySQLTables(connection) {
        return new Promise((resolve, reject) => {
            const requiredTables = ['my_users', 'my_office'];
            let checkedTables = 0;

            requiredTables.forEach(table => {
                connection.query(`SHOW TABLES LIKE '${table}'`, (err, results) => {
                    checkedTables++;

                    if (err) {
                        console.log(`檢查表格 ${table} 時出錯: ${err.message}`);
                    } else if (results.length > 0) {
                        this.checks.push({ type: '✅', message: `表格存在: ${table}` });
                    } else {
                        this.warnings.push(`表格缺失: ${table}`);
                    }

                    if (checkedTables === requiredTables.length) {
                        resolve();
                    }
                });
            });
        });
    }

    // 檢查必要文件
    checkRequiredFiles() {
        const requiredFiles = [
            'api/index.js',
            'package.json',
            '.env'
        ];

        requiredFiles.forEach(file => {
            if (fs.existsSync(file)) {
                this.checks.push({ type: '✅', message: `文件存在: ${file}` });
            } else {
                this.errors.push(`文件缺失: ${file}`);
            }
        });
    }

    // 檢查目錄結構
    checkDirectories() {
        const requiredDirs = [
            'api',
            'routes',
            'middleware',
            'db',
            'public/uploads',
            'public/xlsxs',
            'public/connect',
            'views',
            'logs'
        ];

        requiredDirs.forEach(dir => {
            if (fs.existsSync(dir)) {
                this.checks.push({ type: '✅', message: `目錄存在: ${dir}` });
            } else {
                this.warnings.push(`目錄缺失: ${dir}`);
            }
        });
    }

    // 檢查依賴包
    checkDependencies() {
        try {
            const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
            const dependencies = Object.keys(packageJson.dependencies || {});

            // 更新為 MySQL 相關依賴
            const requiredDeps = ['express', 'mysql2', 'ejs', 'dotenv', 'sequelize'];
            requiredDeps.forEach(dep => {
                if (dependencies.includes(dep)) {
                    this.checks.push({ type: '✅', message: `依賴包: ${dep}` });
                } else {
                    this.warnings.push(`缺失必要依賴: ${dep}`);
                }
            });
        } catch (error) {
            this.errors.push('無法讀取 package.json');
        }
    }

    // 運行所有檢查
    async runAllChecks() {
        console.log('🔍 開始環境檢查...\n');

        this.checkNodeVersion();
        this.checkRequiredFiles();
        this.checkDirectories();
        this.checkDependencies();
        await this.checkMySQL();  // 改為檢查 MySQL

        // 顯示結果
        console.log('📊 檢查結果:\n');

        this.checks.forEach(check => {
            console.log(`${check.type} ${check.message}`);
        });

        if (this.warnings.length > 0) {
            console.log('\n⚠️  警告:');
            this.warnings.forEach(warning => {
                console.log(`   - ${warning}`);
            });
        }

        if (this.errors.length > 0) {
            console.log('\n❌ 錯誤:');
            this.errors.forEach(error => {
                console.log(`   - ${error}`);
            });
            console.log('\n💡 請解決以上錯誤後重新運行');
            process.exit(1);
        } else {
            console.log('\n🎉 所有檢查通過！環境準備就緒');
            process.exit(0);
        }
    }
}

// 運行檢查
if (require.main === module) {
    const checker = new EnvironmentChecker();
    checker.runAllChecks();
}

module.exports = EnvironmentChecker;