const My_user = require('./my_users')
const My_home = require('./my_homes')
const My_office = require('./my_office')
const My_news = require('./my_news')
const My_practices = require('./my_practices')
const D_question = require('./d_question')
const D_answer = require('./d_answer')

//------------------------------------------------------------------查詢
exports.kao = function(methodname,b){
  try{
    D_answer[methodname]({where:{no_q:b}}).then(d_answers=>{
      if(d_answers.length==0){
        console.log("no");
      }else{
        for(let i=0;i<d_answers.length;i++){        
          console.log("One:",  JSON.stringify("sid:"+d_answers[i].sid, null, 79));
          //console.log("One:",  JSON.stringify('FirstName:'+My_user[i].FirstName, null, 79));
          console.log('\r')
        }
      }
    })
  }catch(e){
    console.log(e)
    return
  }  
}
exports.kaoAll = function(methodname){
  try{
    My_home[methodname]({}).then(My_home=>{
      //for(let i=0;i<My_home.length;i++){
        console.log("All:"+My_home.length);
      //}
    })
  }catch(e){
    console.log(e)
    return
  }  
}
exports.kaoAllp = function(methodname){
  try{
    My_practices[methodname]({}).then(My_practices=>{
      //for(let i=0;i<My_home.length;i++){
        console.log("One:",  JSON.stringify(My_practices, null, 79));
      //}
    })
  }catch(e){
    console.log(e)
    return
  }  
}
//------------------------------------------------------------------修改
exports.kaoupdate = function(x,y){
  try{
    My_news.findOne({where:{sid:x}})
    .then(My_news => {
      // 在 () 裡面用 {} 大括號包住要更新的內容
      My_news.update(y);
    }).then(() => {
      console.log('update done!');
    });
  }catch(e){
    console.log(e)
    return
  }  
}
exports.kaoupdated = function(x,y){
  try{
    new Promise((resolve,reject) => {
      resolve(y)
    }).then((y) => {
      // 寫入對應欄位名稱的資料內容(set 在前 )
      M.update( {story:y},{where:{sid:x}})
      // 執行成功後會印出文字
      console.log('successfully updated!!') 
    },(error)=>{
      console.log(error)
      return
    });
  }catch(e){
    console.log(err)
    return
  }
}
//------------------------------------------------------------------新增
exports.kaoinsert = function(json){
  D_answer.create(
    // 記得 value 字串要加上引號    
    json,{
      // disable logging; default: console.log
      logging: false   
    }
  ).then(() => {
    // 執行成功後會印出文字
  console.log('successfully created!!') 
  }); 
}