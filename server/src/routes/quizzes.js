import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { asyncHandler, HttpError } from '../middleware/errors.js';

const router = Router();

// Same shape as Core CS topic ids: "cs-<subject>-<section>" or "cs-<subject>-final".
const QUIZ_ID = /^cs-[a-z0-9][a-z0-9-]{0,150}$/;
const MAX_QUESTIONS = 100;

router.param('quizId', (_req, _res, next, id) => (QUIZ_ID.test(id) ? next() : next(new HttpError(400, 'Invalid quiz id'))));

const attemptBody = z
  .object({
    total: z.number().int().min(1).max(MAX_QUESTIONS),
    score: z.number().int().min(0),
    answers: z.array(z.number().int().min(-1).max(9)).max(MAX_QUESTIONS),
  })
  .strict()
  .refine((o) => o.score <= o.total, 'score can’t be more than total')
  .refine((o) => o.answers.length === o.total, 'Send one answer per question');

/** Per quiz: attempt count, best percentage (0-100) and the latest score. */
async function summaries(userId, quizId) {
  const match = { userId: new mongoose.Types.ObjectId(userId) };
  if (quizId) match.quizId = quizId;
  const rows = await QuizAttempt.aggregate([
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$quizId',
        attempts: { $sum: 1 },
        best: { $max: { $round: [{ $multiply: [{ $divide: ['$score', '$total'] }, 100] }, 0] } },
        lastScore: { $first: '$score' },
        lastTotal: { $first: '$total' },
        lastAt: { $first: '$createdAt' },
      },
    },
  ]);
  return rows.map(({ _id, ...rest }) => ({ quizId: _id, ...rest }));
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await summaries(req.user.id));
  }),
);

router.post(
  '/:quizId/attempts',
  asyncHandler(async (req, res) => {
    const body = attemptBody.parse(req.body ?? {});
    await QuizAttempt.create({ userId: req.user.id, quizId: req.params.quizId, ...body });
    const [row] = await summaries(req.user.id, req.params.quizId);
    res.status(201).json(row);
  }),
);

export default router;
