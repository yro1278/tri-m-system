const express = require('express');
const router = express.Router();
const ReservationController = require('../controllers/reservationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', ReservationController.getAll);
router.get('/report', ReservationController.getReport);
router.get('/status-report', ReservationController.getStatusReport);
router.get('/:id', ReservationController.getById);
router.post('/', ReservationController.create);
router.put('/:id/status', ReservationController.updateStatus);

module.exports = router;
