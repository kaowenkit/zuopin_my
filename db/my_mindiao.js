const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const My_mindiao = sequelize.define('My_mindiao', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  chart_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    charset: 'utf8',
    collate: 'utf8_unicode_ci'
  },
  jan_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  feb_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  mar_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  apr_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  may_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  jun_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  jul_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  aug_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  sep_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  oct_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  nov_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  dec_value: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'monthly_chart',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = My_mindiao;