const express = require('express');
const cors = require('cors');
const { Op } = require('sequelize');
const { User, Room, Booking, initDB } = require('./models');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Initialize Database
initDB();

app.get('/', (req, res) => {
  res.send('Meeting Room Booking API is running (with MySQL)');
});

// Auth Routes
app.post('/api/register', async (req, res) => {
    console.log('Register request received:', req.body); // Debug Log
    try {
        const { username, password } = req.body;
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            console.log('User already exists');
            return res.status(400).json({ message: 'User already exists' });
        }
        const newUser = await User.create({ username, password });
        console.log('User created in DB:', newUser.toJSON()); // Debug Log
        res.status(201).json({ message: 'User registered successfully', user: newUser });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ message: 'Error registering user', error });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username, password } });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        res.json({ message: 'Login successful', user });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error });
    }
});

// Room Routes
app.get('/api/rooms', async (req, res) => {
    try {
        const rooms = await Room.findAll();
        const now = new Date();
        
        // Find bookings happening RIGHT NOW
        const activeBookings = await Booking.findAll({
            where: {
                status: 'approved',
                startTime: { [Op.lte]: now },
                endTime: { [Op.gte]: now }
            }
        });

        const roomsWithStatus = rooms.map(room => {
            const isBusy = activeBookings.some(b => b.RoomId === room.id);
            return {
                ...room.toJSON(),
                status: isBusy ? 'busy' : 'available'
            };
        });
        res.json(roomsWithStatus);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching rooms', error });
    }
});

app.get('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findByPk(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });
        res.json(room);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching room', error });
    }
});

// Booking Routes
app.get('/api/bookings', async (req, res) => {
    try {
        const { roomId, userId, date } = req.query;
        const whereClause = { status: { [Op.ne]: 'cancelled' } };

        if (roomId) whereClause.RoomId = roomId;
        if (userId) whereClause.UserId = userId;
        
        // Filter by specific date (Full day)
        if (date) {
            const startOfDay = new Date(`${date}T00:00:00`);
            const endOfDay = new Date(`${date}T23:59:59`);
            whereClause.startTime = { [Op.between]: [startOfDay, endOfDay] };
        }

        const bookings = await Booking.findAll({
            where: whereClause,
            include: [{ model: Room, attributes: ['name'] }]
        });

        const results = bookings.map(b => ({
            ...b.toJSON(),
            roomName: b.Room ? b.Room.name : 'Unknown Room'
        }));

        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching bookings', error });
    }
});

app.post('/api/bookings', async (req, res) => {
    try {
        const { roomId, userId, topic, startTime, endTime } = req.body;
        
        const start = new Date(startTime);
        const end = new Date(endTime);
        const now = new Date();
        
        if (start < now) {
            return res.status(400).json({ message: 'Cannot book in the past' });
        }
        if (end <= start) {
            return res.status(400).json({ message: 'End time must be after start time' });
        }

        // Check availability
        // Overlap condition: (StartA < EndB) and (EndA > StartB)
        const isConflict = await Booking.count({
            where: {
                RoomId: roomId,
                status: 'approved',
                startTime: { [Op.lt]: end },
                endTime: { [Op.gt]: start }
            }
        });

        if (isConflict > 0) {
            return res.status(409).json({ message: 'Room is not available for this time slot' });
        }

        const newBooking = await Booking.create({
            RoomId: roomId,
            UserId: userId,
            topic,
            startTime,
            endTime,
            status: 'approved'
        });
        
        res.status(201).json({ message: 'Booking created successfully', booking: newBooking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating booking', error });
    }
});

app.delete('/api/bookings/:id', async (req, res) => {
    try {
        const booking = await Booking.findByPk(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        if (new Date(booking.startTime) < new Date()) {
            return res.status(400).json({ message: 'Cannot cancel past or ongoing bookings' });
        }

// ... existing booking cancellation ...
        booking.status = 'cancelled';
        await booking.save();
        
        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error cancelling booking', error });
    }
});

// Admin API
app.post('/api/setup-admin', async (req, res) => {
    try {
        const { username, password } = req.body;
        const existingAdmin = await User.findOne({ where: { username } });
        if (existingAdmin) {
            return res.status(400).json({ message: 'Admin user already exists' });
        }
        const admin = await User.create({ username, password, role: 'admin' });
        res.status(201).json({ message: 'Admin created successfully', user: admin });
    } catch (error) {
        res.status(500).json({ message: 'Error creating admin', error });
    }
});

const multer = require('multer');
const path = require('path');

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
    }
});

const upload = multer({ storage: storage });

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// ... (existing routes)

app.post('/api/upload', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const fileUrl = `http://localhost:${port}/uploads/${req.file.filename}`;
        res.json({ url: fileUrl });
    } catch (error) {
        res.status(500).json({ message: 'Error uploading file', error });
    }
});

app.post('/api/rooms', async (req, res) => {
    try {
        const { name, capacity, image, description, facilities } = req.body;
        const newRoom = await Room.create({ name, capacity, image, description, facilities });
        res.status(201).json(newRoom);
    } catch (error) {
        res.status(500).json({ message: 'Error creating room', error });
    }
});

app.put('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findByPk(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        const { name, capacity, image, description, facilities } = req.body;
        await room.update({ name, capacity, image, description, facilities });
        res.json(room);
    } catch (error) {
        res.status(500).json({ message: 'Error updating room', error });
    }
});

app.delete('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findByPk(req.params.id);
        if (!room) return res.status(404).json({ message: 'Room not found' });
        
        await room.destroy();
        res.json({ message: 'Room deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting room', error });
    }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
