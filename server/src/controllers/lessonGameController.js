const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const prisma = require('../config/prisma');
const { SUBJECTS, createLessonGame, publicQuestion } = require('../data/lessonGameBank');

const startSchema = z.object({ lessonId: z.string().min(1).max(200) });
const answerSchema = z.object({
  token: z.string().min(1).max(20000),
  questionId: z.string().regex(/^q[1-6]$/),
  answer: z.string().max(80),
});
const submitSchema = z.object({ token: z.string().min(1).max(20000) });
const attempts = new Map();
const VERSION = 1;

async function studentFor(userId) {
  return prisma.student.findUnique({ where: { userId }, include: { grade: true } });
}

async function lessonFor(student, lessonId) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { topic: { select: { name: true, gradeId: true } } },
  });
  if (!lesson || lesson.topic.gradeId !== student.gradeId) return null;
  return { ...lesson, subject: lesson.topic.name };
}

function readClaims(token, userId) {
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      audience: 'math-practice-lesson',
      algorithms: ['HS256'],
    });
  } catch {
    return { error: { status: 401, code: 'ATTEMPT_EXPIRED', message: 'This practice session expired. Please start it again.' } };
  }
  if (claims.userId !== userId || claims.version !== VERSION || !Array.isArray(claims.questionIds)) {
    return { error: { status: 403, message: 'This practice session belongs to a different account.' } };
  }
  return { claims };
}

function pruneAttempts() {
  for (const [id, attempt] of attempts) {
    if (attempt.expiresAt < Date.now()) attempts.delete(id);
  }
}

function getAttemptState(claims, userId) {
  pruneAttempts();
  const state = attempts.get(claims.attemptId);
  if (!state || state.userId !== userId || state.lessonId !== claims.lessonId) return null;
  return state;
}

async function authorizedLesson(claims, userId) {
  const student = await studentFor(userId);
  if (!student) return { error: { status: 404, message: 'Student not found.' } };
  if (student.id !== claims.studentId || student.grade.number !== claims.grade) {
    return { error: { status: 403, message: 'Your grade changed. Please start a new practice session.' } };
  }
  const lesson = await lessonFor(student, claims.lessonId);
  if (!lesson) return { error: { status: 404, message: 'Lesson not found for your grade.' } };
  return { student, lesson, game: createLessonGame(lesson, student.grade.number) };
}

function start(req, res) {
  const input = startSchema.safeParse(req.body);
  if (!input.success) return res.status(400).json({ success: false, message: 'Choose a valid lesson to practise.' });
  return startForStudent(req.userId, input.data.lessonId, res);
}

async function startForStudent(userId, lessonId, res) {
  const student = await studentFor(userId);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
  const lesson = await lessonFor(student, lessonId);
  if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found for your grade.' });

  let game;
  try {
    game = createLessonGame(lesson, student.grade.number);
  } catch (error) {
    if (error.message === 'Unsupported lesson' || error.message === 'Unsupported grade') {
      return res.status(422).json({ success: false, message: 'This lesson is not available for game practice yet.' });
    }
    throw error;
  }

  const attemptId = crypto.randomUUID();
  const questionIds = game.questions.map((question) => question.id);
  const expiresAt = Date.now() + 2 * 60 * 60 * 1000;
  pruneAttempts();
  if (attempts.size >= 2000) {
    return res.status(503).json({ success: false, message: 'Please start a practice session again shortly.' });
  }
  const token = jwt.sign({
    version: VERSION,
    userId,
    studentId: student.id,
    grade: student.grade.number,
    lessonId: lesson.id,
    questionIds,
    attemptId,
  }, process.env.JWT_SECRET, {
    audience: 'math-practice-lesson',
    expiresIn: '2h',
    algorithm: 'HS256',
  });

  attempts.set(attemptId, {
    userId,
    studentId: student.id,
    grade: student.grade.number,
    lessonId: lesson.id,
    expiresAt,
    answers: new Map(),
    result: null,
    submission: null,
  });

  return res.status(201).json({
    success: true,
    student: { name: student.name, grade: student.grade.number },
    attempt: {
      token,
      lessonId: lesson.id,
      title: game.title,
      subject: game.subject,
      grade: game.grade,
      summary: game.summary,
      steps: game.steps,
      example: game.example,
      questions: game.questions.map(publicQuestion),
    },
  });
}

async function answer(req, res) {
  const input = answerSchema.safeParse(req.body);
  if (!input.success) return res.status(400).json({ success: false, message: 'Choose a valid answer.' });
  const { claims, error } = readClaims(input.data.token, req.userId);
  if (error) return res.status(error.status).json({ success: false, code: error.code, message: error.message });
  if (!claims.questionIds.includes(input.data.questionId)) {
    return res.status(400).json({ success: false, message: 'That question is not part of this practice session.' });
  }
  const state = getAttemptState(claims, req.userId);
  if (!state) return res.status(410).json({ success: false, message: 'This practice session is no longer active. Start a new one to try again.' });
  if (state.result) return res.status(409).json({ success: false, message: 'This practice session has already been submitted.' });

  const authorized = await authorizedLesson(claims, req.userId);
  if (authorized.error) return res.status(authorized.error.status).json({ success: false, message: authorized.error.message });
  const question = authorized.game.questions.find((item) => item.id === input.data.questionId);
  const submitted = input.data.answer.trim();
  const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(submitted) && Number.isFinite(Number(submitted));
  if (!numeric) return res.status(400).json({ success: false, message: 'Choose one of the number answers shown.' });
  if (!question.options.includes(submitted)) {
    return res.status(400).json({ success: false, message: 'Choose one of the number answers shown.' });
  }

  const correct = Number(submitted) === Number(question.answer);
  const existing = state.answers.get(question.id);
  state.answers.set(question.id, {
    firstAnswer: existing?.firstAnswer ?? submitted,
    firstCorrect: existing?.firstCorrect ?? correct,
    attempts: (existing?.attempts || 0) + 1,
    solved: existing?.solved || correct,
  });
  return res.json({
    success: true,
    correct,
    solved: state.answers.get(question.id).solved,
    attempts: state.answers.get(question.id).attempts,
    feedback: correct ? 'Brilliant! You got it!' : 'Not quite yet. Have another go!',
    ...(!correct ? { correctAnswer: question.answer, explanation: question.explanation } : { explanation: question.explanation }),
  });
}

async function persistResult(student, lesson, state, game, attemptId) {
  const reviews = game.questions.map((question) => {
    const response = state.answers.get(question.id);
    return {
      id: question.id,
      prompt: question.prompt,
      answer: question.answer,
      unit: question.unit,
      explanation: question.explanation,
      submitted: response?.firstAnswer || '',
      correct: Boolean(response?.firstCorrect),
      solved: Boolean(response?.solved),
      attempts: response?.attempts || 0,
    };
  });
  const correct = reviews.filter((review) => review.correct).length;
  const score = Math.round((correct / reviews.length) * 100);
  const result = {
    attemptId,
    lessonId: lesson.id,
    title: lesson.title,
    subject: lesson.subject,
    grade: student.grade.number,
    correct,
    total: reviews.length,
    solved: reviews.filter((review) => review.solved).length,
    score,
    completed: score >= 70,
    reviews,
  };
  const where = { studentId_lessonId: { studentId: student.id, lessonId: lesson.id } };
  await prisma.$transaction(async (tx) => {
    await tx.studentProgress.upsert({
      where,
      create: { studentId: student.id, lessonId: lesson.id, score, completed: result.completed, attempts: 1 },
      update: { attempts: { increment: 1 } },
    });
    await tx.studentProgress.updateMany({
      where: { studentId: student.id, lessonId: lesson.id, OR: [{ score: null }, { score: { lt: score } }] },
      data: { score },
    });
    if (result.completed) {
      await tx.studentProgress.updateMany({
        where: { studentId: student.id, lessonId: lesson.id, completed: false },
        data: { completed: true },
      });
    }
  }, { maxWait: 10000, timeout: 15000 });
  return result;
}

async function submit(req, res) {
  const input = submitSchema.safeParse(req.body);
  if (!input.success) return res.status(400).json({ success: false, message: 'Invalid practice session submission.' });
  const { claims, error } = readClaims(input.data.token, req.userId);
  if (error) return res.status(error.status).json({ success: false, code: error.code, message: error.message });
  const state = getAttemptState(claims, req.userId);
  if (!state) return res.status(410).json({ success: false, message: 'This practice session is no longer active. Start a new one to try again.' });
  if (state.result) return res.json({ success: true, result: state.result });
  if (state.submission) return res.json({ success: true, result: await state.submission });

  const authorized = await authorizedLesson(claims, req.userId);
  if (authorized.error) return res.status(authorized.error.status).json({ success: false, message: authorized.error.message });
  state.submission = persistResult(authorized.student, authorized.lesson, state, authorized.game, claims.attemptId);
  try {
    state.result = await state.submission;
    return res.json({ success: true, result: state.result });
  } catch (error) {
    state.submission = null;
    throw error;
  }
}

async function progress(req, res) {
  const student = await studentFor(req.userId);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
  const records = await prisma.studentProgress.findMany({
    where: { studentId: student.id },
    orderBy: { updatedAt: 'desc' },
    include: { lesson: { include: { topic: { select: { name: true, gradeId: true } } } } },
  });
  const lessons = records
    .filter((record) =>
      record.lesson.topic.gradeId === student.gradeId
      && SUBJECTS.includes(record.lesson.topic.name)
      && !record.lessonId.startsWith(`${student.gradeId}-practice-`)
    )
    .map((record) => ({
      id: record.lessonId,
      title: record.lesson.title,
      subject: record.lesson.topic.name,
      score: record.score,
      completed: record.completed,
      attempts: record.attempts,
      updatedAt: record.updatedAt,
    }));
  return res.json({ success: true, lessons });
}

module.exports = { start, answer, submit, progress };
