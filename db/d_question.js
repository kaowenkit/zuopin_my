const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const D_question = sequelize.define('D_question', {
  sid: {
    type: DataTypes.STRING,
    allowNull: false
  },
  editor: {
    type: DataTypes.STRING,
    allowNull: false
  },
  no_q: {
    type: DataTypes.STRING,
    allowNull: false
  },
  src: {
    type: DataTypes.STRING,
    allowNull: false
  },
  easy: {
    type: DataTypes.STRING,
    allowNull: false
  },
  huifu: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'd_questions',
  timestamps: true,
  underscored: false
});

module.exports = D_question;