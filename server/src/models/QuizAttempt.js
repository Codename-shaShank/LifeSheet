import mongoose from 'mongoose';

const { Schema, model } = mongoose;

/**
 * One document per finished quiz attempt. quizId comes from the client's subject content
 * (e.g. "cs-oops-four-pillars", "cs-oops-final"); questions and answers live in the content
 * files, so the server only keeps the score and which option was picked for each question.
 */
const quizAttemptSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: String, required: true, maxlength: 160 },
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    answers: { type: [Number], default: [] }, // picked option per question, -1 = skipped
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

quizAttemptSchema.index({ userId: 1, quizId: 1, createdAt: -1 });

export const QuizAttempt = model('QuizAttempt', quizAttemptSchema);
