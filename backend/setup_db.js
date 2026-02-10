const mysql = require('mysql2/promise');

async function setup() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: ''
    });

    await connection.query('CREATE DATABASE IF NOT EXISTS meeting_room_db');
    console.log('Database `meeting_room_db` created or already exists.');
    await connection.end();
  } catch (error) {
    console.error('Error creating database:', error);
  }
}

setup();
