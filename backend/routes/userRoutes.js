const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', UserController.getAll);
router.get('/count', UserController.getCount);
router.get('/:id', UserController.getById);
router.post('/', authorize('Administrator', 'Admin', 'Manager'), UserController.create);
router.put('/:id', authorize('Administrator', 'Admin', 'Manager'), UserController.update);
router.delete('/:id', authorize('Administrator', 'Admin'), UserController.delete);

module.exports = router;
