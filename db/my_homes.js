const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_home = sequelize.define('My_home', {
  sid: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  sex: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'my_homes',
  timestamps: true,
  underscored: false
});

module.exports = My_home;