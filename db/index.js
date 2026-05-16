const My_home = require('./my_homes');
const My_mindiao = require('./my_mindiao');
const My_news = require('./my_news');
const My_office = require('./my_office');
const My_user = require('./my_users');
const My_menu = require('./my_menu');
const My_practices = require('./my_practices');
const D_question = require('./d_question');
const D_answer = require('./d_answer');
const { sequelize } = require('../config/database');

// 可以在此處定義模型之間的關聯關係
// 例如：
// My_office.hasMany(My_news, { foreignKey: 'sid', sourceKey: 'sid' });
// My_news.belongsTo(My_office, { foreignKey: 'sid', targetKey: 'sid' });

module.exports = {
    My_home,
    My_news,
    My_mindiao,
    My_office,
    My_user,
    My_menu,
    My_practices,
    D_question,
    D_answer,
    sequelize
};