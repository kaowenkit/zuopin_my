const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const D_answer = sequelize.define('D_answer', {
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
  no_a: {
    type: DataTypes.STRING,
    allowNull: false
  },
  easy: {
    type: DataTypes.STRING,
    allowNull: false
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: 'd_answers',
  timestamps: true,
  underscored: false
});

module.exports = D_answer;