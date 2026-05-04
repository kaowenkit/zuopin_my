const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_menu = sequelize.define('My_menu', {
  sid: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  menuName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  hrefName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  no: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'my_menus',
  timestamps: true,
  underscored: false
});

module.exports = My_menu;