// RHS PRMS Backend Server - MongoDB Integration
// Node.js + Express + MongoDB

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const feeRoutes = require('./fee-routes');

const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));
app.use('/api/fee', feeRoutes);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'your_mongodb_connection_string_here';
const JWT_SECRET = process.env.JWT_SECRET || 'rhs_prms_secret_key_2026';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// ============================================
// SCHEMAS & MODELS
// ============================================

// User Schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'teacher', 'viewer'], default: 'viewer' },
    createdAt: { type: Date, default: Date.now }
});

// Exam Schema
const examSchema = new mongoose.Schema({
    name: String,
    type: String,
    year: String,
    startDate: Date,
    endDate: Date,
    status: String,
    createdBy: String,
    createdAt: { type: Date, default: Date.now }
});

// Exam Timetable Schema
const timetableSchema = new mongoose.Schema({
    examId: mongoose.Schema.Types.ObjectId,
    date: Date,
    session: String,
    startTime: String,
    duration: Number,
    classId: String,
    className: String,
    subject: String,
    subjectCode: String,
    maxMarks: Number,
    room: String,
    invigilator: String,
    createdAt: { type: Date, default: Date.now }
});

// Hall Schema
const hallSchema = new mongoose.Schema({
    name: String,
    capacity: Number,
    location: String,
    status: String,
    createdAt: { type: Date, default: Date.now }
});

// Class Schema
const classSchema = new mongoose.Schema({
    name: String,
    section: String,
    classTeacher: String,
    strength: Number,
    createdAt: { type: Date, default: Date.now }
});

// Subject Schema
const subjectSchema = new mongoose.Schema({
    name: String,
    code: String,
    type: String,
    createdAt: { type: Date, default: Date.now }
});

// Teacher Schema
const teacherSchema = new mongoose.Schema({
    name: String,
    empId: String,
    subject: String,
    phone: String,
    email: String,
    createdAt: { type: Date, default: Date.now }
});

// Student Schema
const studentSchema = new mongoose.Schema({
    name: String,
    rollNo: String,
    classId: String,
    section: String,
    dateOfBirth: Date,
    createdAt: { type: Date, default: Date.now }
});

// Models
const User = mongoose.model('User', userSchema);
const Exam = mongoose.model('Exam', examSchema);
const Timetable = mongoose.model('Timetable', timetableSchema);
const Hall = mongoose.model('Hall', hallSchema);
const Class = mongoose.model('Class', classSchema);
const Subject = mongoose.model('Subject', subjectSchema);
const Teacher = mongoose.model('Teacher', teacherSchema);
const Student = mongoose.model('Student', studentSchema);

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (error) {
        res.status(403).json({ error: 'Invalid token' });
    }
};

// ============================================
// AUTH ROUTES
// ============================================

// Register (First time setup)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = new User({
            username,
            password: hashedPassword,
            role: role || 'viewer'
        });

        await user.save();
        res.json({ message: 'User registered successfully', username: user.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Check user
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ error: 'Invalid username or password' });
        }

        // Validate password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Invalid username or password' });
        }

        // Create token
        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// EXAM ROUTES
// ============================================

// Get all exams
app.get('/api/exams', authenticateToken, async (req, res) => {
    try {
        const exams = await Exam.find().sort({ createdAt: -1 });
        res.json(exams);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create exam
app.post('/api/exams', authenticateToken, async (req, res) => {
    try {
        const exam = new Exam({
            ...req.body,
            createdBy: req.user.username
        });
        await exam.save();
        res.json(exam);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update exam
app.put('/api/exams/:id', authenticateToken, async (req, res) => {
    try {
        const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(exam);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete exam
app.delete('/api/exams/:id', authenticateToken, async (req, res) => {
    try {
        await Exam.findByIdAndDelete(req.params.id);
        await Timetable.deleteMany({ examId: req.params.id });
        res.json({ message: 'Exam deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// TIMETABLE ROUTES
// ============================================

// Get timetable for exam
app.get('/api/timetables/:examId', authenticateToken, async (req, res) => {
    try {
        const timetables = await Timetable.find({ examId: req.params.examId }).sort({ date: 1 });
        res.json(timetables);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create timetable entry
app.post('/api/timetables', authenticateToken, async (req, res) => {
    try {
        const timetable = new Timetable(req.body);
        await timetable.save();
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update timetable entry
app.put('/api/timetables/:id', authenticateToken, async (req, res) => {
    try {
        const timetable = await Timetable.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete timetable entry
app.delete('/api/timetables/:id', authenticateToken, async (req, res) => {
    try {
        await Timetable.findByIdAndDelete(req.params.id);
        res.json({ message: 'Timetable entry deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// HALL ROUTES
// ============================================

// Get all halls
app.get('/api/halls', authenticateToken, async (req, res) => {
    try {
        const halls = await Hall.find();
        res.json(halls);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create hall
app.post('/api/halls', authenticateToken, async (req, res) => {
    try {
        const hall = new Hall(req.body);
        await hall.save();
        res.json(hall);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update hall
app.put('/api/halls/:id', authenticateToken, async (req, res) => {
    try {
        const hall = await Hall.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(hall);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete hall
app.delete('/api/halls/:id', authenticateToken, async (req, res) => {
    try {
        await Hall.findByIdAndDelete(req.params.id);
        res.json({ message: 'Hall deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// CLASS ROUTES
// ============================================

app.get('/api/classes', authenticateToken, async (req, res) => {
    try {
        const classes = await Class.find();
        res.json(classes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/classes', authenticateToken, async (req, res) => {
    try {
        const classData = new Class(req.body);
        await classData.save();
        res.json(classData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// SUBJECT ROUTES
// ============================================

app.get('/api/subjects', authenticateToken, async (req, res) => {
    try {
        const subjects = await Subject.find();
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/subjects', authenticateToken, async (req, res) => {
    try {
        const subject = new Subject(req.body);
        await subject.save();
        res.json(subject);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// TEACHER ROUTES
// ============================================

app.get('/api/teachers', authenticateToken, async (req, res) => {
    try {
        const teachers = await Teacher.find();
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/teachers', authenticateToken, async (req, res) => {
    try {
        const teacher = new Teacher(req.body);
        await teacher.save();
        res.json(teacher);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// STUDENT ROUTES
// ============================================

app.get('/api/students', authenticateToken, async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/students', authenticateToken, async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();
        res.json(student);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'RHS PRMS Backend API Running',
        timestamp: new Date(),
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
});

// Root route
app.get('/', (req, res) => {
    res.send(`
        <html>
            <head><title>RHS PRMS Backend</title></head>
            <body style="font-family: Arial; padding: 50px; text-align: center;">
                <h1>🎓 RHS PRMS Backend API</h1>
                <p>Server is running successfully!</p>
                <p>MongoDB Status: ${mongoose.connection.readyState === 1 ? '✅ Connected' : '❌ Disconnected'}</p>
                <p><a href="/api/health">Check Health</a></p>
            </body>
        </html>
    `);
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Connecting...'}`);
});

// Error handling
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
});
