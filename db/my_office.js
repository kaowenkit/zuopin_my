const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_office = sequelize.define('My_office', {
  sid: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false
  },
  usernamel: {
    type: DataTypes.STRING,
    allowNull: false
  },
  password: {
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
  },
  jub: {
    type: DataTypes.STRING,
    allowNull: false
  },
  src: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'my_offices',
  timestamps: true,
  underscored: false
});

module.exports = My_office;