const express = require('express');
const router = express.Router();
const MerchandiseController = require('../controllers/merchandiseController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', MerchandiseController.getAll);
router.get('/summary', MerchandiseController.getSummary);
router.get('/:id', MerchandiseController.getById);
router.post('/', MerchandiseController.create);
router.put('/:id', MerchandiseController.update);
router.delete('/:id', MerchandiseController.delete);

module.exports = router;
