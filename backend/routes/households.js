const router = require('express').Router();
const c = require('../controllers/householdsController');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);
router.get('/', c.getHouseholds);
router.post('/', c.createHousehold);
router.put('/:id', c.updateHousehold);
router.delete('/:id', c.deleteHousehold);
module.exports = router;
