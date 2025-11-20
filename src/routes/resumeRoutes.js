const express = require('express');
const upload = require('../middleware/multerconfig');
const router = express.Router();
const {uploadResume ,getResume} = require('../controllers/resumeController');

// Route to handle resume upload
router.post('/upload', upload.single('resume'), uploadResume);


// Route to get resume by userId
router.get('/:userId', getResume);

module.exports = router;