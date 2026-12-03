const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const jwt = require('jsonwebtoken');
const { createLessonGame, publicQuestion } = require('../src/data/lessonGameBank');

const SECRET = 'lesson-game-test-secret-at-least-32-characters';

test('lesson game bank creates grade-scoped questions for every seeded subject family', () => {
  const lessonFamilies = [
    ['Algebra', ['Number Patterns', 'Missing Numbers', 'Simple Number Sentences', 'Expressions', 'Equations', 'Variables']],
    ['Measurement', ['Length', 'Mass', 'Capacity', 'Time', 'Money', 'Area', 'Perimeter', 'Volume', 'Unit Conversion', 'Time and Distance']],
    ['Problem Solving', ['Simple Word Problems', 'Logical Thinking', 'Multi-Step Problems', 'Fractions in Problems']],
    ['Statistics', ['Sorting Objects', 'Simple Tables', 'Pictographs', 'Collecting Data', 'Bar Graphs', 'Line Graphs', 'Data Interpretation']],
  ];
  let grade = 1;
  for (const [subject, titles] of lessonFamilies) {
    for (const title of titles) {
      const game = createLessonGame({ id: `grade-${grade}-${title}`, subject, title }, grade);
      assert.equal(game.questions.length, 6, `${subject}: ${title}`);
      for (const question of game.questions) {
        assert.ok(question.prompt.length > 10);
        assert.ok(question.explanation.length > 10);
        assert.equal(question.options.length, 4);
        assert.equal(new Set(question.options).size, 4);
        assert.ok(question.options.includes(question.answer));
        assert.ok(!('answer' in publicQuestion(question)));
        assert.ok(!('explanation' in publicQuestion(question)));
      }
      grade = grade === 6 ? 1 : grade + 1;
    }
  }
});

test('lesson game questions use their topic-specific arithmetic and figures', () => {
  const firstAnswer = (subject, title, grade) =>
    createLessonGame({ id: `grade-${grade}-${title}`, subject, title }, grade).questions[0];
  assert.equal(firstAnswer('Algebra', 'Number Patterns', 4).answer, '11');
  assert.equal(firstAnswer('Measurement', 'Area', 4).answer, '10');
  assert.equal(firstAnswer('Measurement', 'Perimeter', 4).answer, '14');
  assert.equal(firstAnswer('Measurement', 'Volume', 6).answer, '24');
  assert.equal(firstAnswer('Measurement', 'Time', 3).answer, '60');
  assert.equal(firstAnswer('Problem Solving', 'Fractions in Problems', 5).answer, '6');
  assert.equal(firstAnswer('Statistics', 'Pictographs', 2).answer, '6');
  assert.match(firstAnswer('Statistics', 'Simple Tables', 2).visual, /Votes/);
});

function fixture() {
  const student = {
    id: 'student-3',
    name: 'Test Learner',
    gradeId: 'grade-3',
    grade: { number: 3 },
  };
  const lesson = {
    id: 'grade-3-Measurement-lesson-1',
    title: 'Length',
    subject: 'Measurement',
    topic: { name: 'Measurement', gradeId: 'grade-3' },
  };
  const progress = { value: null };
  const prisma = {
    student: { findUnique: async () => student },
    lesson: { findUnique: async ({ where }) => where.id === lesson.id ? lesson : null },
    $transaction: async (callback) => callback(prisma),
    studentProgress: {
      findMany: async () => [
        ...(progress.value ? [{ ...progress.value, lesson }] : []),
        {
          lessonId: 'grade-3-practice-patterns',
          score: 90,
          completed: true,
          attempts: 2,
          lesson: { id: 'grade-3-practice-patterns', title: 'Patterns and missing numbers', topic: { name: 'Algebra', gradeId: 'grade-3' } },
        },
        {
          lessonId: 'previous-grade-lesson',
          score: 100,
          completed: true,
          attempts: 1,
          lesson: { id: 'previous-grade-lesson', title: 'Old lesson', topic: { name: 'Algebra', gradeId: 'grade-2' } },
        },
      ],
      upsert: async ({ create, update }) => {
        if (!progress.value) progress.value = { ...create };
        else progress.value = { ...progress.value, attempts: progress.value.attempts + update.attempts.increment };
        return progress.value;
      },
      updateMany: async ({ where, data }) => {
        if (!progress.value) return { count: 0 };
        if (data.score !== undefined && (progress.value.score === null || progress.value.score < data.score)) {
          progress.value.score = data.score;
        }
        if (data.completed !== undefined && progress.value.completed === where.completed) {
          progress.value.completed = data.completed;
        }
        return { count: 1 };
      },
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/controllers/lessonGameController.js'), 'utf8'), {
    module,
    require(name) {
      if (name === '../config/prisma') return prisma;
      if (name === '../data/lessonGameBank') return require('../src/data/lessonGameBank');
      return require(name);
    },
    process: { env: { JWT_SECRET: SECRET } },
    Date,
    Map,
    Number,
    Math,
    Array,
    Object,
    Set,
    String,
    Boolean,
  }, { filename: 'lessonGameController.js' });

  async function call(action, body, userId = 'user-3') {
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(value) { this.body = value; return this; },
    };
    await module.exports[action]({ userId, body }, res);
    return res;
  }
  return { call, lesson, progress, student };
}

test('lesson game checks answers, supports retries, and saves first-try score to the curriculum lesson', async () => {
  const f = fixture();
  const started = await f.call('start', { lessonId: f.lesson.id });
  assert.equal(started.statusCode, 201);
  const attempt = started.body.attempt;
  assert.equal(attempt.grade, 3);
  assert.equal(attempt.questions.length, 6);
  assert.ok(attempt.questions.every((question) => !('answer' in question) && !('explanation' in question)));
  assert.equal(jwt.verify(attempt.token, SECRET, { audience: 'math-practice-lesson' }).lessonId, f.lesson.id);

  const first = attempt.questions[0];
  assert.equal((await f.call('answer', { token: attempt.token, questionId: first.id, answer: '999999' })).statusCode, 400);
  const correctAnswer = createLessonGame(f.lesson, 3).questions[0].answer;
  const wrongAnswer = first.options.find((option) => option !== correctAnswer);
  const checkedWrong = await f.call('answer', { token: attempt.token, questionId: first.id, answer: wrongAnswer });
  assert.equal(checkedWrong.body.correct, false);
  assert.ok(first.options.includes(checkedWrong.body.correctAnswer));
  assert.ok(checkedWrong.body.explanation);

  const checkedRight = await f.call('answer', { token: attempt.token, questionId: first.id, answer: checkedWrong.body.correctAnswer });
  assert.equal(checkedRight.body.correct, true);
  assert.equal(checkedRight.body.solved, true);

  const result = await f.call('submit', { token: attempt.token });
  assert.equal(result.body.result.score, 0);
  assert.equal(result.body.result.solved, 1);
  assert.equal(f.progress.value.lessonId, f.lesson.id);
  assert.equal(f.progress.value.completed, false);
  const duplicate = await f.call('submit', { token: attempt.token });
  assert.equal(duplicate.body.result.attemptId, result.body.result.attemptId);
  assert.equal(f.progress.value.attempts, 1);
  const savedProgress = await f.call('progress', {});
  assert.deepEqual(savedProgress.body.lessons.map((item) => item.id), [f.lesson.id]);
});

test('lesson games reject other grades, invalid question IDs, and foreign users', async () => {
  const f = fixture();
  assert.equal((await f.call('start', { lessonId: 'grade-4-Algebra-lesson-1' })).statusCode, 404);
  const started = await f.call('start', { lessonId: f.lesson.id });
  const token = started.body.attempt.token;
  assert.equal((await f.call('answer', { token, questionId: 'q7', answer: '1' })).statusCode, 400);
  assert.equal((await f.call('answer', { token, questionId: 'q1', answer: '1' }, 'another-user')).statusCode, 403);
});
