var mysql = require('mysql');

var pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'mysql',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD,
    port: process.env.MYSQL_PORT || 3306,
    database: process.env.MYSQL_DATABASE || 'my_database',
    connectionLimit: 10,
    waitForConnections: true
});

// 測試連線（非強制，但可印出錯誤而不中斷）
pool.getConnection((err, conn) => {
    if (err) {
        console.error('❌ MySQL 連線失敗:', err.message);
        // 不要 process.exit()，讓服務繼續執行
    } else {
        console.log('✅ MySQL 連線成功');
        conn.release();
    }
});

function query(sql, callback) {
    pool.getConnection((err, connection) => {
        if (err) return callback(err);
        connection.query(sql, (err, rows) => {
            connection.release();
            callback(err, rows);
        });
    });
}

exports.query = query;