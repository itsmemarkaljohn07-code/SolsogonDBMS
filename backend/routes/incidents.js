const router = require('express').Router();
const c = require('../controllers/incidentsController');
const { authenticate } = require('../middleware/auth');
router.use(authenticate);
router.get('/', c.getIncidents);
router.post('/', c.createIncident);
router.put('/:id', c.updateIncident);
router.delete('/:id', c.deleteIncident);
module.exports = router;
