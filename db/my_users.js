const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_user = sequelize.define('My_user', {
  sid: {
    type: DataTypes.STRING,
    allowNull: false
  },
  FirstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  LastName: {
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
  src: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'my_users',
  timestamps: true,
  underscored: false
});

module.exports = My_user;