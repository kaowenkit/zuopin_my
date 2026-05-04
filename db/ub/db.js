//mysql 範例
var mysql=require('mysql');
 
var pool = mysql.createPool({     
  host     : 'localhost',       
  user     : 'root',              
  password : 'kitkit111',       
  port     : '3306',                   
  database : 'my_data' 
}); 
  
function query(sql,callback){
    pool.getConnection(function(err,connection){
        connection.query(sql,function(err,rows){
            callback(err,rows);
            connection.release();
        });
    });
}
exports.query=query;