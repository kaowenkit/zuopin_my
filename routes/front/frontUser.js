// routes/front/frontUser.js
// front ( index, user( lawyer,login,register,logout ), about, contact, data  )

const express = require('express');
const multer = require('multer');
const fs = require('fs');
const pathLib = require('path');
const xlsx = require('node-xlsx');
const {
	formatDateTime,
	formatDateForDisplay,
	formatForFilename,
	generateTimestamp,
	getTaipeiTime
} = require("../../middleware/editTime"); // 導入時間工具函數

// 使用統一的工具函數
const {
	renderPage,
	renderError
} = require("../../middleware/renderHelper");
// const { validateUpload } = require('../../middleware/security');
const {
	My_mindiao,
	My_office,
	My_user
} = require('../../db');
const { logUpload } = require("../../utils/logger");

// 獨立文件上傳處理函數（為每個用戶獨立處理）
async function handleBatchFileUpload(req, res, callback) {
	if (!req.files || req.files.length === 0) {		
		return renderError(res, '沒有選擇上傳的文件', req.originalUrl);
	}

	const oDate = getTaipeiTime();
	const batchId = generateTimestamp(oDate);
	const oldpath = req.files[0].path;
	const originalName = req.files[0].originalname;
	const fileExtension = pathLib.extname(originalName);

	// 為整個批次創建唯一文件名
	const newFileName = `batch_${batchId}${fileExtension}`;
	const newpath = './public/xlsxs/' + newFileName;

	if (fileExtension !== '.xlsx') {
		fs.unlink(oldpath, (err) => {
			if (err) console.log('刪除錯誤的上傳文件失敗:', err);
			renderError(res, '文件類型錯誤，僅支持 .xlsx 文件', '/about/upload/');
		});
		return;
	}

	/*fs.rename(oldpath, newpath, (err) => {
		if (err) {
			renderError(res, '文件傳送失敗，請稍後再試', '/about/upload/');
			return;
		}
		callback(newpath, batchId);
	});*/
	// 輔助函式：安全移動檔案（處理跨裝置問題）
function moveFileSafe(oldpath, newpath, callback) {
  fs.rename(oldpath, newpath, (err) => {
    if (!err) return callback(null);
    if (err.code !== 'EXDEV') return callback(err);
    
    // 跨裝置，改用複製後刪除
    const readStream = fs.createReadStream(oldpath);
    const writeStream = fs.createWriteStream(newpath);
    readStream.pipe(writeStream);
    writeStream.on('finish', () => {
      fs.unlink(oldpath, (unlinkErr) => {
        if (unlinkErr) console.error('刪除暫存檔失敗:', unlinkErr);
        callback(null); // 複製成功就算完成
      });
    });
    writeStream.on('error', (writeErr) => callback(writeErr));
    readStream.on('error', (readErr) => callback(readErr));
  });
}

// 在 handleBatchFileUpload 中使用
moveFileSafe(oldpath, newpath, (err) => {
  if (err) {
    console.error('檔案移動失敗:', err);
    renderError(res, '文件傳送失敗，請稍後再試', '/about/upload/');
    return;
  }
  callback(newpath, batchId);
});
}

// 為每個用戶生成完全獨立的數據
function generateUserData(row, batchId, index) {
	const oDate = getTaipeiTime(); // 每個用戶獨立的時間
	const uniqueId = generateTimestamp(oDate) + '_' + index; // 添加索引確保唯一性
	const updatedAt = formatDateTime(oDate);
	const createdAt = updatedAt;

	return {
		id: uniqueId,
		updatedAt,
		createdAt,
		batchId // 記錄批次ID用於追蹤
	};
}

// Index Page
exports.index = function (req, res) {
	try {
		renderPage(req, res, 'index');
	} catch (error) {
		console.error('Index error:', error);
		renderError(res, '頁面錯誤，請稍後再試', '/');
	}
};

// 登錄邏輯
exports.getLogin = function (req, res) {
	try {
		const username = req.session.username;
		if (!username) {
			renderPage(req, res, 'login', {});
		} else {
			res.redirect('/data/');
		}
	} catch (error) {
		console.error('Login error:', error);
		renderError(res, '頁面錯誤，請稍後再試', '/');
	}			
};

exports.postLogin = async function (req, res) {
	try {
		const { sid, username, password } = req.body;
		const my_office = await My_office.findOne({
			where: { sid, username, password },
			logging: false
		});

		if (my_office) {
			req.session.username = my_office.username;
			req.session.sid = my_office.sid;
			req.session.srcHead = my_office.src;
			res.json({ success: true });
		} else {
			res.json({ success: false, message: '無此會員 ! 將回登入頁面 !' });
		}
	} catch (error) {
		console.error('Login error:', error);
		res.json({ success: false, message: '資料庫故障 !' });
	}
};

// 註冊邏輯
exports.getRegister = function (req, res) {
	try {
		const username = req.session.username;
		if (!username) {
			renderPage(req, res, 'register');
		} else {
			res.redirect('/data/');
		}
	} catch (error) {
		console.error('Register error:', error);
		renderError(res, '頁面錯誤，請稍後再試', '/');
	}
};

exports.postRegister = async function (req, res) {
	try {
		const { sid, username, usernamel, password, age, sex } = req.body;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		//const id = generateTimestamp(oDate);
		const updatedAt = formatDateTime(oDate);
		const createdAt = updatedAt;
		const jub = 'D';
		const src = '891.jpg';

		if (!sid || sid >= 1000000 || sid <= 99999 || !username || !usernamel || !password || !age || !sex) {
			return renderError(res, '無法註冊成功，請檢查輸入資料', '/register/');
		}

		const existingOffice = await My_office.findOne({ where: { sid } });
		if (existingOffice) {
			return renderError(res, '此 sid 已被使用', '/register/');
		}

		await My_office.create({
			sid, username, usernamel, password, age, sex, jub, src, createdAt, updatedAt
		}, { logging: false });

		req.session.username = username;
		req.session.sid = sid;
		req.session.srcHead = src;

		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n註冊:${sid},${username}成功!\n${fenge}`,
			`frontUser.js->postRegister`, username); // 使用剛註冊的用戶名稱

		res.redirect("/data/");
	} catch (error) {
		console.error('Register error:', error);
		renderError(res, '註冊失敗，請稍後再試', '/register/');
	}
};

// 檢查 sid 是否已存在
exports.checkaddofficesid = async function (req, res) {
	try {
		const sid = req.params.sid;
		const offices = await My_office.findAll({ where: { sid } });
		res.send({ result: offices.length }).end();
	} catch (error) {
		console.error('Check office SID error:', error);
		res.status(500).send("Internal Server Error");
	}
};

// Data Page
exports.data = async function (req, res) {
	try {
		const username = req.session.username;
		const sid = req.session.sid;
		const result = await My_office.findOne({ where: { username, sid } });

		const additionalData = {
			result,
			page: 'login'
		};

		if (result.jub === 'A') {
			additionalData.usernamea = '進入後台';
			additionalData.hrefa = "/admin/";
			additionalData.admin = '點此進入後台';
		}

		renderPage( req, res, 'data', additionalData );
	} catch (error) {
		console.error('Data page error:', error);
		renderError(res, '伺服器錯誤，請稍後再試', '/data/');
	}
};

// About Page
exports.about = function (req, res) {
	try {
		const username = req.session.username;
		const usernamec = username ? username + "關心您 !" : "我們的關心 !";
		renderPage(req, res, 'about', { usernamec });
	} catch (error) {
		console.error('About error:', error);
		renderError(res, '頁面錯誤，請稍後再試', '/about/');
	}
};

// Contact Page
exports.contact = function (req, res) {
	try {
		renderPage(req, res, 'contact', { page: 'about' });
	} catch (error) {
		console.error('Contact error:', error);
		renderError(res, '頁面錯誤，請稍後再試', '/about/contact/');
	}
};

// 修復 doContact 函數 - 重要修復
exports.doContact = async function (req, res) {
	try {
		const { FirstName, LastName, Sex, Merriage, EmailAddress, advice } = req.body;
		const oDate = getTaipeiTime();
		const edittimea = formatForFilename(oDate);
		const edittimeb = formatDateForDisplay(oDate);
		const username = req.session.username;
		const name = username ? "會員" : "訪客";
		const fieldsname = username ? username : FirstName + LastName;

		const data = `姓名: ${FirstName}-${LastName}\r\n性別: ${Sex}\r\n婚姻狀況: ${Merriage}\r\n電郵: ${EmailAddress}\r\n時間: ${edittimeb}\r\n意見: ${advice}`;
		const contactInfo = `聯絡人: ${fieldsname}\n${data}`;
		const fenge = '='.repeat(56);

		fs.writeFile(`./public/connect/${name}${fieldsname}${edittimea}.txt`, data, async (err) => {
			if (err) {
				console.error('聯絡表單寫入失敗:', err);
				// 使用新的聯絡日誌函數
				await logUpload('fail', `\n投書失敗!\n${contactInfo}\n${fenge}`, `frontUser.js->doContact`, username || '訪客');
				renderError(res, '傳送失敗，請稍後再試', '/about/contact/');
			} else {
				// 使用新的聯絡日誌函數
				await logUpload('success', `\n投書成功!\n${contactInfo}\n${fenge}`,	`frontUser.js->doContact`, username || '訪客');
				renderError(res, '傳送成功 !', '/about/contact/');
			}
		});

	} catch (error) {
		console.error('Contact action error:', error);
		// 記錄錯誤日誌
		await logUpload('error', `聯絡表單處理異常: ${error.message}\n${fenge}`,
			`frontUser.js->doContact`, req.session.username || '訪客');
		renderError(res, '聯絡表單處理失敗', '/about/contact/');
	}
};

// Add User Page
exports.addUser = async function (req, res) {
	try {
		const users = await My_user.findAll({ order: ['sid'] });
		renderPage(req, res, 'adduser', {
			users,
			page: 'index'
		});
	} catch (error) {
		console.error('Add user page error:', error);
		renderError(res, '獲取用戶列表失敗', '/adduser/');
	}
};

// Add User Action
exports.doaddUser = async function (req, res) {
	try {
		const { sid, LastName, FirstName, age, sex } = req.body;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		//const id = generateTimestamp(oDate);
		const updatedAt = formatDateTime(oDate);
		const createdAt = updatedAt;
		const src = 'logo.png';

		const Users = await My_user.findAll({ where: { sid } }); //typeof (sid) !== 'number' || !Number.isInteger(sid) ||
		if (!sid ||  sid >= 1000000 || sid <= 99999 || !LastName || !FirstName || !age || !sex || Users.length === 1) {
			return renderError(res, '無法新增，請檢查輸入資料', '/adduser/');
		}

		const json = { sid, FirstName, LastName, age, sex, src, createdAt, updatedAt };
		await My_user.create(json, { logging: false });

		const fenge = '='.repeat(56);
		// 增加成功後再記錄日誌
		await logUpload('success', `\n新增用戶:${sid},${FirstName},${LastName}成功!\n${fenge}`,
			`frontUser.js->doaddUser`, req.session.username); // 修正：使用 username

		res.redirect("/adduser/");
	} catch (error) {
		console.error('Add user action error:', error);
		renderError(res, '新增用戶失敗', '/adduser/');
	}
};

// Check User SID
exports.checkaddusersid = async function (req, res) {
	try {
		const sid = req.params.sid;
		const My_users = await My_user.findAll({ where: { sid } });
		res.send({ result: My_users.length }).end();
	} catch (error) {
		console.error('Check user SID error:', error);
		res.status(500).send("Internal Server Error");
	}
};

// Upload Page
exports.upload = function (req, res) {
	try {
		renderPage(req, res, 'upload', { page: 'login' });
	} catch (error) {
		console.error('Upload page error:', error);
		renderError(res, '頁面錯誤，請稍後再試', '/upload/');
	}
};

// Upload Action - 完全獨立的批量導入
exports.doUpload = function (req, res) {
	handleBatchFileUpload(req, res, async (newpath, batchId) => {
		try {
			const fileExt = pathLib.extname(newpath).toLowerCase();
			if (fileExt !== '.xlsx') {
				fs.unlink(newpath, (err) => {
					if (err) console.error('刪除錯誤的上傳文件失敗:', err);
				});
				throw new Error('文件類型錯誤，僅支持 .xlsx 文件 !');
			}

			const work = xlsx.parse(newpath);
			const message_empty = '文件內容為空!';
			if (work.length === 0 || work[0].data.length === 0) {
				return renderError(res, `${message_empty}`, '/upload/');
			}

			const excelData = work[0].data;
			const successUsers = [];
			const errorUsers = [];
			let processedCount = 0;

			// 使用 Promise.all 確保每個用戶獨立處理
			const processPromises = [];

			for (let i = 0; i < excelData.length; i++) {
				const row = excelData[i];

				// 跳過空行和標題行
				if (row.length < 5 || !row[0] || isNaN(row[0])) {
					continue;
				}

				const [sid, FirstName, LastName, age, sex] = row;
				processedCount++;

				// 為每個用戶創建獨立的處理Promise
				const userPromise = (async () => {
					try {
						// 獨立驗證每個用戶
						if (!sid || typeof (sid) !== 'number' || !Number.isInteger(sid) || sid >= 1000000 || sid <= 99999) {
							throw new Error('sid 必須是6位純整數 !');
						}

						if (!FirstName || !LastName) {
							throw new Error('姓名不能為空 !');
						}

						if (!age || isNaN(age) || age < 0 || age > 150) {
							throw new Error('上傳數據,年齡必須是合理的數字 !');
						}

						if (sex !== 'female' && sex !== 'male') {
							throw new Error('性別必須是 "female" 或 "male" !');
						}

						// 獨立檢查用戶是否存在
						const existingUser = await My_user.findOne({ where: { sid } });
						if (existingUser) {
							throw new Error('sid 已存在');
						}

						// 為每個用戶生成完全獨立的數據
						const userData = generateUserData(row, batchId, i);
						const src = '2.jpg';

						const json = {
							...userData,
							sid,
							FirstName,
							LastName,
							age: parseInt(age),
							sex,
							src
						};

						// 獨立創建用戶記錄
						await My_user.create(json, { logging: false });
						return {
							success: true,
							data: { sid, name: `${LastName}${FirstName}` }
						};

					} catch (userError) {
						return {
							success: false,
							data: { sid, error: userError.message }
						};
					}
				})();

				processPromises.push(userPromise);
			}

			// 等待所有用戶處理完成
			const results = await Promise.all(processPromises);

			// 統計結果
			results.forEach(result => {
				if (result.success) {
					successUsers.push(result.data);
				} else {
					errorUsers.push(result.data);
				}
			});

			// 生成結果報告
			let username = req.session.username;
			let resultMessage = `批量導入完成！\n\n`;
			resultMessage += `成功: ${successUsers.length} 筆\n`;
			resultMessage += `失敗: ${errorUsers.length} 筆\n`;
			resultMessage += `總處理: ${processedCount} 筆\n\n`;

			if (successUsers.length > 0) {
				resultMessage += `成功用戶:\n`;
				successUsers.forEach(user => {
					resultMessage += `- ${user.sid}: ${user.name}\n`;
				});
				resultMessage += `\n`;
			}

			if (errorUsers.length > 0) {
				resultMessage += `失敗用戶:\n`;
				errorUsers.forEach(user => {
					resultMessage += `- ${user.sid}: ${user.error}\n`;
				});
			}

			// 保存導入日誌
			const logData = {
				batchId,
				timestamp: formatDateForDisplay(getTaipeiTime()),
				totalProcessed: processedCount,
				successCount: successUsers.length,
				errorCount: errorUsers.length,
				successUsers,
				errorUsers,
				fileName: pathLib.basename(newpath)
			};

			const logPath = `./public/logs/import_${batchId}.json`;
			if (!fs.existsSync('./public/logs/') && !fs.existsSync('./logs/')) {
				fs.mkdirSync('./public/logs/', { recursive: true });
				fs.mkdirSync('./logs/', { recursive: true });
			}
			fs.writeFileSync(logPath, JSON.stringify(logData, null, 2));

			// 保存文本日誌
			const oDate = getTaipeiTime();
			const id_upload = formatForFilename(oDate);
			const pi = `=`.repeat(50);
			const logText = `${pi}\n${req.session.username} , 時間:${id_upload}\n${resultMessage}`;

			fs.appendFile(`./logs/upload_import.txt`, logText, (err) => {
				if (err) {
					console.log('傳送失敗，請稍後再試');
					if (!res.headersSent) {
						return renderError(res, '日誌寫入失敗', '/upload/');
					}
				} else {
					// 重要：確保正確設置 session 數據結構
					req.session.uploadResult = {
						logData: logData, // 確保包含 logData
						result: {
							success: true,
							message: resultMessage,
							successCount: successUsers.length,
							errorCount: errorUsers.length,
							successUsers: successUsers,
							errorUsers: errorUsers,
							batchId: batchId,
							fileName: pathLib.basename(newpath)
						}
					};

					// 確保 session 保存後再重定向
					req.session.save((err) => {
						if (err) {
							console.error('Session save error:', err);
							if (!res.headersSent) {
								return renderError(res, '系統錯誤', '/upload/');
							}
						}

						if (!res.headersSent) {
							res.redirect('/upload/result/');
						}
					});
				}
			});

		} catch (error) {
			console.error('Upload action error:', error);

			// 刪除上傳的錯誤文件
			if (fs.existsSync(newpath)) {
				fs.unlink(newpath, (err) => {
					if (err) console.error('刪除錯誤文件失敗:', err);
				});
			}

			if (!res.headersSent) {
				renderError(res, error.message, "/upload/");
			}
		}
	});
};

// 新增：顯示上傳結果的路由 - 按照您的要求修改
exports.showUploadResult = function (req, res) {
	try{
		// 檢查 session 中是否有 uploadResult
		if (!req.session.uploadResult) {
			return res.redirect('/upload/');
		}

		// 從 session 中解構數據
		const { logData, result } = req.session.uploadResult;

		// 清除 session 中的結果
		delete req.session.uploadResult;

		// 確保 session 更新後再渲染
		req.session.save((err) => {
			if (err) {
				console.error('Session save error:', err);
			}

			renderPage(req, res,'upload-result', {
				title: '批量導入結果',
				logData: logData, // 顯示 logData
				page: 'upload-result', // 顯示 upload-result 模板
				result: result
			});
		});
	} catch (error) {
		console.error('Show upload result error:', error);
		renderError(res, '顯示上傳結果失敗', '/upload/');
	}
};

// 新增：獲取導入日誌
exports.getImportLogs = async function (req, res) {
	try {
		const logsDir = './public/logs/';
		if (!fs.existsSync(logsDir)) {
			return res.json({ logs: [] });
		}

		const files = fs.readdirSync(logsDir)
			.filter(file => file.startsWith('import_') && file.endsWith('.json'))
			.sort()
			.reverse()
			.slice(0, 10); // 只顯示最近10個日誌

		const logs = files.map(file => {
			const filePath = pathLib.join(logsDir, file);
			const data = fs.readFileSync(filePath, 'utf8');
			return JSON.parse(data);
		});

		res.json({ logs });
	} catch (error) {
		console.error('Get import logs error:', error);
		res.status(500).json({ error: '獲取日誌失敗' });
	}
};

// Add Office Page
exports.addOffice = async function (req, res) {
	try {
		const offices = await My_office.findAll({ order: ['sid'] });
		renderPage(req, res, 'addoffice', {
			offices,
			page: 'index'
		});
	} catch (error) {
		console.error('Add office page error:', error);
		renderError(res, '獲取辦公室資料失敗', '/addoffice/');
	}
};

// Add Office Action
exports.doaddOffice = async function (req, res) {
	try {
		const { sid, username, usernamel, password, age, sex } = req.body;
		const oDate = getTaipeiTime(); // 每次調用都獲取新的時間
		//const id = generateTimestamp(oDate);
		const updatedAt = formatDateTime(oDate);
		const createdAt = updatedAt;
		const jub = 'D';
		const src = '891.jpg';

		const Offices = await My_office.findAll({ where: { sid } });
		if (!sid || typeof (sid) !== 'number' || !Number.isInteger(sid) || sid >= 1000000 || sid <= 99999 || !username || !usernamel || !password || !age || !sex || Offices.length === 1) {
			return renderError(res, '無法新增，請檢查輸入資料', '/addoffice/');
		}

		const json = { sid, username, usernamel, password, age, sex, jub, src, createdAt, updatedAt };
		await My_office.create(json, { logging: false });
		res.redirect("/lawyers/");
	} catch (error) {
		console.error('Add office action error:', error);
		renderError(res, '新增辦公室成員失敗', '/addoffice/');
	}
};

// Lawyers Page
exports.lawyers = async function (req, res) {
	try {
		function user(jub) {
			return My_office.findAll({ where: { jub }, order: ['sid'] });
		}
		const userA = await user('A');
		const userB = await user('B');
		const userC = await user('C');
		const userD = await user('D');

		renderPage(req, res, 'lawyers', {
			usersA: userA,
			usersB: userB,
			usersC: userC,
			usersD: userD
		});
	} catch (error) {
		console.error('Lawyers page error:', error);
		renderError(res, '獲取律師資料失敗 !', '/lawyers/');
	}
};

// Law API
exports.law = async function (req, res) {
	try {
		const [result, usersA, usersB, usersC, usersD] = await Promise.all([
			My_office.findAll({ order: ['sid'] }),
			My_office.findAll({ where: { jub: 'A' }, order: ['sid'] }),
			My_office.findAll({ where: { jub: 'B' }, order: ['sid'] }),
			My_office.findAll({ where: { jub: 'C' }, order: ['sid'] }),
			My_office.findAll({ where: { jub: 'D' }, order: ['sid'] })
		]);
		res.send({ good: result, usersA, usersB, usersC, usersD });
	} catch (error) {
		console.error('Law API error:', error);
		res.status(500).send("Internal Server Error");
	}
};

// Demo Pages
exports.demo_a = function (req, res) {
	try {
		renderPage(res, req, 'demo/demo_a', {});
	} catch (error) {
		console.error('Demo A page error:', error);
		renderError(res, '顯示頁面失敗', '/demo_a/');
	}
};

// Logout
exports.logout = function (req, res) {
	try {
		req.session.destroy((err) => {
			if (err) {
				console.error('Logout error:', err);
			}
			res.redirect('/');
		});
	} catch (error) {
		console.error('Logout error:', error);
		renderError(res, '登出失敗', '/');
	}
};

// 修改 showMindiao 函數
exports.showMindiao = async function (req, res) {
	try {
		// 從資料庫獲取圖表數據
		const chartData = await My_mindiao.findAll({
			order: [['id', 'ASC']]
		});

		renderPage(req, res, 'mindiao', {
			page: 'about',
			chartData: chartData
		});
	} catch (error) {
		console.error('獲取圖表數據失敗:', error);
		renderError(res, '獲取圖表數據失敗', '/mindiao/');
	}
};

// 新增：獲取圖表數據的 API
exports.getChartData = async function (req, res) {
	try {
		const chartData = await My_mindiao.findAll({
			order: [['id', 'ASC']]
		});

		res.json({
			success: true,
			data: chartData
		});
	} catch (error) {
		console.error('獲取圖表數據失敗:', error);
		res.json({
			success: false,
			message: '獲取圖表數據失敗'
		});
	}
};

exports.demo_b = function (req, res) {
	try {
		renderPage(res, req, 'demo/demo_b', {});
	} catch (error) {
		console.error('Demo B page error:', error);
		renderError(res, '顯示頁面失敗', '/demo_b/');
	}
};