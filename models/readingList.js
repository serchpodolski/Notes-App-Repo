const { Model, DataTypes } = require('sequelize');

const { sequelize } = require('../util/db');

class ReadingList extends Model {}

ReadingList.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  blogId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'blogs',
      key: 'id'
    }
  },
  read: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: 'unread'
  }
}, {
  sequelize,
  underscored: true,
  timestamps: false,
  freezeTableName: true,
  tableName: 'reading_list',
  modelName: 'readingList'
});

module.exports = ReadingList;