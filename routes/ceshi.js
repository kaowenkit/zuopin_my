const D_answer = require('../db/d_answer');
const HandleDB = require('../db/handleDB')
const md5 = require('md5');

//let b = 'bbb' 

//刪除 destroy
//查詢 findAll
/*let y ={FirstName:'ggg',LastName:'bbb',sex:'male'};
HandleDB.kaoupdate(100004,y)*/
//let y ={FirstName:'jia-ying'};
//HandleDB.kaoAllp('findAll')
//新增 create
/*寫入對映欄位名稱的資料內容
  let sid = 100002;
  let FirstName = 'xiao-yu';
  let LastName = 'Kao';
  let sex = 'female';
  let age = 42;
  let oDate= new Date();
  function toDo(n){
    if(n<10){
      return '0'+n;
    }else{
      return ''+n;
    }
  }
  let id = (oDate.getFullYear())+''+toDo(oDate.getMonth()+1)+''+toDo(oDate.getDate())+
    ''+toDo(oDate.getHours())+''+toDo(oDate.getMinutes())+''+toDo(oDate.getSeconds());
  let updatedAt = (oDate.getFullYear())+'-'+toDo(oDate.getMonth()+1)+'-'+toDo(oDate.getDate())+
    ' '+toDo(oDate.getHours())+':'+toDo(oDate.getMinutes())+':'+toDo(oDate.getSeconds());
  let createdAt = updatedAt;
  let src = '2.jpg'
  let json = {id,sid,FirstName,LastName,src,age,sex};
HandleDB.kaoinsert(json)*/
	
	//let LastName = req.body.LastName;
	let question = 'why ?';
	let answer = 'becausekkkk !';
	let editor = 'wen-kit kao';
	let oDate= new Date();
	function toDo(n){
		if(n<10){
			return '0'+n;
		}else{
			return ''+n;
		}
	}
	let id = (oDate.getFullYear())+''+toDo(oDate.getMonth()+1)+''+toDo(oDate.getDate())+
		''+toDo(oDate.getHours())+''+toDo(oDate.getMinutes())+''+toDo(oDate.getSeconds());
	let b = '999999';
	//let b = '2aee4e97322fe55fe1a95a63af9318e4';
	let methodname = 'destroy';
	let story = 'xiao-yu 1445';
	let updatedAt = (oDate.getFullYear())+'-'+toDo(oDate.getMonth()+1)+'-'+toDo(oDate.getDate())+
		' '+toDo(oDate.getHours())+':'+toDo(oDate.getMinutes())+':'+toDo(oDate.getSeconds());
	let createdAt = updatedAt;
	let str = createdAt+editor;
	let no_q = '770f7d636e1a691f8a0935f5f27fcc62';
	let no_a = md5(str);
	let json = {editor:'editorllllll',story:'lllllllaqaqaaqaq'};
	HandleDB.kaoupdate(b,json)		