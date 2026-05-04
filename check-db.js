 
async function checkDatabaseConnection() { 
  try { 
    const connection = await mysql.createConnection({ 
    }); 
 
    console.log('✅ 資料庫連接成功！'); 
    console.log('📊 資料庫信息:'); 
    console.log('   - 主機: s', connection.config.host); 
    console.log('   - 端口: s', connection.config.port); 
    console.log('   - 用戶: s', connection.config.user); 
    console.log('   - 資料庫: s', connection.config.database); 
 
    // 測試查詢 
    const [rows] = await connection.execute('SELECT VERSION() as version'); 
    console.log('   - MySQL版本: s', rows[0].version); 
 
    await connection.end(); 
  } catch (error) { 
    console.log('❌ 資料庫連接失敗:'); 
    console.log('   錯誤信息: s', error.message); 
    console.log('   💡 請檢查:'); 
    console.log('     - 資料庫服務是否啟動'); 
    console.log('     - 連接信息是否正確'); 
    console.log('     - 網絡連接是否正常'); 
    process.exit(1); 
  } 
} 
 
checkDatabaseConnection();  
async function checkDatabaseConnection() { 
  try { 
    const connection = await mysql.createConnection({ 
    }); 
 
    console.log('✅ 資料庫連接成功！'); 
    console.log('📊 資料庫信息:'); 
    console.log('   - 主機: s', connection.config.host); 
    console.log('   - 端口: s', connection.config.port); 
    console.log('   - 用戶: s', connection.config.user); 
    console.log('   - 資料庫: s', connection.config.database); 
 
    // 測試查詢 
    const [rows] = await connection.execute('SELECT VERSION() as version'); 
    console.log('   - MySQL版本: s', rows[0].version); 
 
    await connection.end(); 
  } catch (error) { 
    console.log('❌ 資料庫連接失敗:'); 
    console.log('   錯誤信息: s', error.message); 
    console.log('   💡 請檢查:'); 
    console.log('     - 資料庫服務是否啟動'); 
    console.log('     - 連接信息是否正確'); 
    console.log('     - 網絡連接是否正常'); 
    process.exit(1); 
  } 
} 
 
checkDatabaseConnection(); 
 
 
async function checkDatabaseConnection() { 
  try { 
    const connection = await mysql.createConnection({ 
    }); 
 
    console.log('✅ 資料庫連接成功！'); 
    console.log('📊 資料庫信息:'); 
    console.log('   - 主機: s', connection.config.host); 
    console.log('   - 端口: s', connection.config.port); 
    console.log('   - 用戶: s', connection.config.user); 
    console.log('   - 資料庫: s', connection.config.database); 
 
    // 測試查詢 
    const [rows] = await connection.execute('SELECT VERSION() as version'); 
    console.log('   - MySQL版本: s', rows[0].version); 
 
    await connection.end(); 
  } catch (error) { 
    console.log('❌ 資料庫連接失敗:'); 
    console.log('   錯誤信息: s', error.message); 
    console.log('   💡 請檢查:'); 
    console.log('     - 資料庫服務是否啟動'); 
    console.log('     - 連接信息是否正確'); 
    console.log('     - 網絡連接是否正常'); 
    process.exit(1); 
  } 
} 
 
checkDatabaseConnection(); 
 
 
async function checkDatabaseConnection() { 
  try { 
    const connection = await mysql.createConnection({ 
    }); 
 
    console.log('✅ 資料庫連接成功！'); 
    console.log('📊 資料庫信息:'); 
    console.log('   - 主機: s', connection.config.host); 
    console.log('   - 端口: s', connection.config.port); 
    console.log('   - 用戶: s', connection.config.user); 
    console.log('   - 資料庫: s', connection.config.database); 
 
    // 測試查詢 
    const [rows] = await connection.execute('SELECT VERSION() as version'); 
    console.log('   - MySQL版本: s', rows[0].version); 
 
    await connection.end(); 
  } catch (error) { 
    console.log('❌ 資料庫連接失敗:'); 
    console.log('   錯誤信息: s', error.message); 
    console.log('   💡 請檢查:'); 
    console.log('     - 資料庫服務是否啟動'); 
    console.log('     - 連接信息是否正確'); 
    console.log('     - 網絡連接是否正常'); 
    process.exit(1); 
  } 
} 
 
checkDatabaseConnection(); 
 
