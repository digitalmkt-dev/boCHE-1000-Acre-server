const express = require("express");
const router = express.Router();
const { submitForm, submitContactForm, submitSubscriber } = require("../controllers/clientController");
const verifyTurnstile = require("../middlewares/verifyTurnstile");

router.post('/submit', verifyTurnstile, submitForm);
router.post('/contact', verifyTurnstile, submitContactForm);
router.post('/subscribe', submitSubscriber);

module.exports = router;