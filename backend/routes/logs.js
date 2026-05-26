const router = require('express').Router();
const { getLogs } = require('../controllers/logsController');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);
router.get('/', getLogs);
module.exports = router;
