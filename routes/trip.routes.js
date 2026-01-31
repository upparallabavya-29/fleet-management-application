const express = require('express');
const router = express.Router();
const tripController = require('../controllers/trip.controller');

router.post('/create', tripController.createTrip);
router.patch('/update/:tripId', tripController.updateTrip);
router.get('/:tripId', tripController.getTrip);
router.delete('/delete/:tripId', tripController.deleteTrip);
router.patch('/end/:tripId', tripController.endTrip);

module.exports = router;
