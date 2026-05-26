const router = require('express').Router();
const c = require('../controllers/officialsController');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);
router.get('/', c.getOfficials);
router.post('/', c.createOfficial);
router.put('/:id', c.updateOfficial);
router.delete('/:id', c.deleteOfficial);
module.exports = router;
