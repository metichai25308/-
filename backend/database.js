const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('meeting_room_db', 'root', '', {
  host: '127.0.0.1',
  dialect: 'mysql',
  logging: false // Toggle to true to see SQL queries
});

module.exports = sequelize;
