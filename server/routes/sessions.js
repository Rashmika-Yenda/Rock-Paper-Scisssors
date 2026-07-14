import express from 'express';
import { initiateSession, playRound } from '../controllers/sessionController.js';

const router = express.Router();

router.post('/initiate', initiateSession);
router.post('/round', playRound);

export default router;
