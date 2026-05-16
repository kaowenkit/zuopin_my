// check_routes.js
console.log('🔍 檢查路由模組...');

try {
    const allMyOffice = require('./routes/my_offices');
    console.log('✅ my_offices 模組加載成功');
    console.log('📋 導出的方法:', Object.keys(allMyOffice));

    if (typeof allMyOffice.singlepost === 'function') {
        console.log('✅ singlepost 函數存在');
    } else {
        console.log('❌ singlepost 函數不存在或不是函數');
    }
} catch (error) {
    console.log('❌ 加載 my_offices 模組失敗:', error.message);
}

try {
    const allMyHomes = require('./routes/my_homes');
    console.log('✅ my_homes 模組加載成功');
    console.log('📋 導出的方法:', Object.keys(allMyHomes));
} catch (error) {
    console.log('❌ 加載 my_homes 模組失敗:', error.message);
}