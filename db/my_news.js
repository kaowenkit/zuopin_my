const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_news = sequelize.define('My_news', {
  sid: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  editor: {
    type: DataTypes.STRING,
    allowNull: false
  },
  area: {
    type: DataTypes.STRING,
    allowNull: false
  },
  easy: {
    type: DataTypes.STRING,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  no: {
    type: DataTypes.STRING,
    allowNull: false
  },
  src: {
    type: DataTypes.STRING,
    allowNull: false
  },
  story: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'my_news',
  timestamps: true,
  underscored: false
});

module.exports = My_news;