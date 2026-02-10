const { DataTypes } = require('sequelize');
const sequelize = require('./database');

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, defaultValue: 'user' }
});

const Room = sequelize.define('Room', {
  name: { type: DataTypes.STRING, allowNull: false },
  capacity: { type: DataTypes.INTEGER, allowNull: false },
  image: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  facilities: { type: DataTypes.JSON } // Store as JSON array
});

const Booking = sequelize.define('Booking', {
  topic: { type: DataTypes.STRING, allowNull: false },
  startTime: { type: DataTypes.DATE, allowNull: false },
  endTime: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'approved', 'cancelled'), defaultValue: 'approved' }
});

// Relationships
User.hasMany(Booking);
Booking.belongsTo(User);

Room.hasMany(Booking);
Booking.belongsTo(Room);

const initDB = async () => {
    try {
        await sequelize.sync({ alter: true }); // Update tables if models change
        console.log('Database synced');

        // Seed Rooms if empty
        const count = await Room.count();
        if (count === 0) {
            await Room.bulkCreate([
                { name: 'Meeting Room A', capacity: 10, image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80', description: 'Small meeting room with projector', facilities: ['Projector', 'Whiteboard', 'WiFi'] },
                { name: 'Conference Room B', capacity: 20, image: 'https://images.unsplash.com/photo-1517502884422-41e157d258b7?auto=format&fit=crop&w=800&q=80', description: 'Large conference room for big teams', facilities: ['Video Conference', 'Smart TV', 'WiFi'] },
                { name: 'Executive Room C', capacity: 6, image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=800&q=80', description: 'Private room for executive meetings', facilities: ['Premium Furniture', 'Private Network', 'Coffee Machine'] }
            ]);
            console.log('Seeded initial rooms');
        }
    } catch (error) {
        console.error('Database sync error:', error);
    }
};

module.exports = { User, Room, Booking, initDB };
