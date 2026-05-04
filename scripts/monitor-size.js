const fs = require('fs');
const path = require('path');

function getSize(dir) {
    let size = 0;
    const files = fs.readdirSync(dir, { withFileTypes: true });

    files.forEach(file => {
        const filePath = path.join(dir, file.name);
        if (file.isDirectory()) {
            size += getSize(filePath);
        } else {
            size += fs.statSync(filePath).size;
        }
    });

    return size;
}

const totalSize = getSize('.');
console.log(`專案總大小: ${(totalSize / 1024 / 1024 / 1024).toFixed(2)} GB`);

// 如果超過 1GB 發出警告
if (totalSize > 1 * 1024 * 1024 * 1024) {
    console.warn('🚨 專案體積過大，建議清理！');
}