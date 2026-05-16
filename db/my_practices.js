const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_practices = sequelize.define('My_practices', {
  no: {
    type: DataTypes.STRING,
    allowNull: false
  },
  sid: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  src: {
    type: DataTypes.STRING,
    allowNull: false
  },
  jub: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'my_practices',
  timestamps: true,
  underscored: false
});

module.exports = My_practices;