const router = require('express').Router();
const c = require('../controllers/complaintsController');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);
router.get('/', c.getComplaints);
router.post('/', c.createComplaint);
router.put('/:id', c.updateComplaint);
router.delete('/:id', c.deleteComplaint);
module.exports = router;
