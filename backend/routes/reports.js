const router = require('express').Router();
const { getReports } = require('../controllers/reportsController');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);
router.get('/', getReports);
module.exports = router;
