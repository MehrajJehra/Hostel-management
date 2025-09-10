const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;


// ✅ Connect to local MongoDB Community Server
mongoose.connect('mongodb://127.0.0.1:27017/HostelMangement', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected: HostelMangement'))
.catch(err => console.error('❌ MongoDB connection error:', err));


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static('public'));

// MongoDB Connection
// mongoose.connect('mongodb://localhost:27017/HostelMangement/admin/DDCC', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true
// });

// const db = mongoose.connection;
// db.on('error', console.error.bind(console, 'MongoDB connection error:'));
// db.once('open', () => {
//     console.log('Connected to MongoDB');
// });

// Schemas
const outingSchema = new mongoose.Schema({
    personType: {
        type: String,
        enum: ['student', 'staff'],
        required: true
    },
    personName: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    outingDateTime: {
        type: Date,
        required: true
    },
    entryDateTime: {
        type: Date,
        required: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const schoolOutingSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    allStudents: {
        type: Boolean,
        default: true
    },
    accompanyingStaff: {
        type: String,
        required: true
    },
    notes: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const visitorSchema = new mongoose.Schema({
    visitorName: {
        type: String,
        required: true
    },
    visitorType: {
        type: String,
        enum: ['relative', 'team'],
        required: true
    },
    relationshipOrTeamType: {
        type: String,
        required: true
    },
    studentName: {
        type: String,
        required: function() { return this.visitorType === 'relative'; }
    },
    visitDateTime: {
        type: Date,
        required: true
    },
    purpose: {
        type: String,
        required: true
    },
    exitDateTime: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Models
const Outing = mongoose.model('Outing', outingSchema);
const SchoolOuting = mongoose.model('SchoolOuting', schoolOutingSchema);
const Visitor = mongoose.model('Visitor', visitorSchema);

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Individual Outing Routes
app.post('/api/outings', async (req, res) => {
    try {
        const outing = new Outing(req.body);
        await outing.save();
        res.status(201).json({ success: true, data: outing });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.get('/api/outings', async (req, res) => {
    try {
        const outings = await Outing.find().sort({ createdAt: -1 });
        res.json({ success: true, data: outings });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/outings/:id/entry', async (req, res) => {
    try {
        const { entryDateTime } = req.body;
        const outing = await Outing.findByIdAndUpdate(
            req.params.id,
            { entryDateTime: new Date(entryDateTime) },
            { new: true }
        );
        res.json({ success: true, data: outing });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// School Outing Routes
app.post('/api/school-outings', async (req, res) => {
    try {
        const schoolOuting = new SchoolOuting(req.body);
        await schoolOuting.save();
        res.status(201).json({ success: true, data: schoolOuting });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.get('/api/school-outings', async (req, res) => {
    try {
        const schoolOutings = await SchoolOuting.find().sort({ createdAt: -1 });
        res.json({ success: true, data: schoolOutings });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Visitor Routes
app.post('/api/visitors', async (req, res) => {
    try {
        const visitor = new Visitor(req.body);
        await visitor.save();
        res.status(201).json({ success: true, data: visitor });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.get('/api/visitors', async (req, res) => {
    try {
        const visitors = await Visitor.find().sort({ createdAt: -1 });
        res.json({ success: true, data: visitors });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.put('/api/visitors/:id/exit', async (req, res) => {
    try {
        const { exitDateTime } = req.body;
        const visitor = await Visitor.findByIdAndUpdate(
            req.params.id,
            { exitDateTime: new Date(exitDateTime) },
            { new: true }
        );
        res.json({ success: true, data: visitor });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;