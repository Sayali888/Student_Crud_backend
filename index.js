// index.js — full backend in one file
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname,'public')));
app.set('view engine','ejs');

// DB connect
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studentdb', {
  useNewUrlParser: true, useUnifiedTopology: true
}).then(()=> console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Schema + Model
const studentSchema = new mongoose.Schema({
  name: {type: String, required: true},
  email: String,
  contactNumber: String,
  course: String,
  batchCode: String,
  joiningDate: String,
  remarks: String
});
const Student = mongoose.model('Student', studentSchema);

/* ----------------------
   Routes (GET + POST)
   ---------------------- */

// READ — Show all students
app.get('/', async (req, res) => {
  const students = await Student.find().lean();
  res.render('index', { students });
});

// SHOW add form
app.get('/add', (req, res) => {
  res.render('form', { student: {} , action: '/add', buttonText: 'Add Student' });
});

// CREATE — Insert student
app.post('/add', async (req, res) => {
  try {
    const body = {
      name: req.body.name,
      email: req.body.email,
      contactNumber: req.body.contactNumber,
      course: req.body.course,
      batchCode: req.body.batchCode,
      joiningDate: req.body.joiningDate,
      remarks: req.body.remarks
    };
    await Student.create(body);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Error creating student');
  }
});

// SHOW edit form (pre-filled)
app.get('/edit/:id', async (req, res) => {
  const student = await Student.findById(req.params.id).lean();
  if(!student) return res.redirect('/');
  res.render('edit', { student });
});

// UPDATE — Using POST (since only POST allowed)
app.post('/update/:id', async (req, res) => {
  try {
    await Student.findByIdAndUpdate(req.params.id, {
      name: req.body.name,
      email: req.body.email,
      contactNumber: req.body.contactNumber,
      course: req.body.course,
      batchCode: req.body.batchCode,
      joiningDate: req.body.joiningDate,
      remarks: req.body.remarks
    });
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Error updating student');
  }
});

// DELETE — Using GET (per spec)
app.get('/delete/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Error deleting student');
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
