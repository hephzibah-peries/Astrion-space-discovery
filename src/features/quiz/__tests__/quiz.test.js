const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '../../../..');

function loadCommonJsTs(relativePath, customRequires = {}) {
  const fullPath = path.join(ROOT_DIR, relativePath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (customRequires[specifier]) {
      return customRequires[specifier];
    }
    if (specifier.startsWith('.')) {
      const resolved = path.normalize(path.join(path.dirname(relativePath), `${specifier}.ts`));
      if (fs.existsSync(path.join(ROOT_DIR, resolved))) {
        return loadCommonJsTs(resolved, customRequires);
      }
    }
    return require(specifier);
  };

  const wrapped = `(function(exports, require, module) {\n${transpiled.outputText}\n})`;
  const compiledFn = vm.runInThisContext(wrapped, { filename: fullPath });
  compiledFn(mod.exports, localRequire, mod);
  return mod.exports;
}

const reactStub = {
  useCallback: (fn) => fn,
  useMemo: (fn) => fn(),
  useReducer: (reducer, initArg, init) => [init ? init(initArg) : initArg, () => {}],
};

const quizTypes = loadCommonJsTs('src/features/quiz/types/quiz.types.ts');
const quizData = loadCommonJsTs('src/features/quiz/data/quizQuestions.ts');
const quizUtils = loadCommonJsTs('src/features/quiz/utils/quizUtils.ts');
const useQuizMod = loadCommonJsTs('src/features/quiz/hooks/useQuiz.ts', {
  react: reactStub,
});

describe('Space Quiz Question Bank & Filtering', () => {
  it('validates every local question for unique IDs, 4 unique options, valid answer, and explanation', () => {
    const questions = quizData.QUIZ_QUESTIONS;
    assert.strictEqual(questions.length, 50);

    const ids = new Set();
    for (const q of questions) {
      assert.ok(q.id && !ids.has(q.id), `Duplicate or missing id: ${q.id}`);
      ids.add(q.id);
      assert.ok(quizTypes.QUIZ_CATEGORIES.includes(q.category), `Invalid category: ${q.category}`);
      assert.ok(
        quizTypes.QUIZ_DIFFICULTIES.includes(q.difficulty),
        `Invalid difficulty: ${q.difficulty}`
      );
      assert.ok(q.question.trim().length > 10);
      assert.strictEqual(q.options.length, 4);
      assert.strictEqual(new Set(q.options).size, 4, `Duplicate options in ${q.id}`);
      assert.ok(q.options.includes(q.correctAnswer), `Correct answer missing in options for ${q.id}`);
      assert.ok(q.explanation.trim().length > 10);
    }
  });

  it('filters accurately by category, difficulty, and combined filters', () => {
    for (const category of quizTypes.QUIZ_CATEGORIES) {
      const byCategory = quizUtils.filterQuizQuestions(category, 'All Levels');
      assert.strictEqual(byCategory.length, 10, `Expected 10 questions for ${category}`);
      assert.ok(byCategory.every((q) => q.category === category));
    }

    for (const difficulty of quizTypes.QUIZ_DIFFICULTIES) {
      const byDiff = quizUtils.filterQuizQuestions('All Categories', difficulty);
      assert.ok(byDiff.length >= 15);
      assert.ok(byDiff.every((q) => q.difficulty === difficulty));
    }

    const planetsHard = quizUtils.filterQuizQuestions('Planets', 'Hard');
    assert.strictEqual(planetsHard.length, 3);
    assert.ok(planetsHard.every((q) => q.category === 'Planets' && q.difficulty === 'Hard'));
  });

  it('selects a balanced 10-question session deterministically for All Categories', () => {
    const selected = quizUtils.selectQuizQuestions('All Categories', 'All Levels', 10);
    assert.strictEqual(selected.length, 10);

    const categoriesRepresented = new Set(selected.map((q) => q.category));
    assert.strictEqual(categoriesRepresented.size, 5);
  });

  it('calculates progress and final result summaries accurately', () => {
    assert.deepStrictEqual(quizUtils.calculateQuizProgress(0, 10), {
      currentNumber: 1,
      totalQuestions: 10,
      percentage: 10,
    });
    assert.deepStrictEqual(quizUtils.calculateQuizProgress(9, 10), {
      currentNumber: 10,
      totalQuestions: 10,
      percentage: 100,
    });
    assert.deepStrictEqual(quizUtils.calculateQuizProgress(0, 0), {
      currentNumber: 0,
      totalQuestions: 0,
      percentage: 0,
    });

    const summary = quizUtils.buildQuizResultSummary({
      category: 'Astronomy',
      difficulty: 'Medium',
      score: 8,
      totalQuestions: 10,
    });
    assert.strictEqual(summary.correctCount, 8);
    assert.strictEqual(summary.incorrectCount, 2);
    assert.strictEqual(summary.percentage, 80);
    assert.strictEqual(summary.performanceTitle, 'Orbital Specialist');
  });
});

describe('Space Quiz Gameplay State & Safeguards', () => {
  const { createInitialQuizState, quizReducer } = useQuizMod;
  const sampleQuestions = quizData.QUIZ_QUESTIONS.slice(0, 3);

  it('detects correct and incorrect answers and updates score accurately', () => {
    let state = createInitialQuizState('Solar System', 'Easy', sampleQuestions);
    assert.strictEqual(state.score, 0);
    assert.strictEqual(state.currentIndex, 0);

    // Correct answer on Q1
    state = quizReducer(state, {
      type: 'SELECT_OPTION',
      option: sampleQuestions[0].correctAnswer,
    });
    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    assert.strictEqual(state.isSubmitted, true);
    assert.strictEqual(state.score, 1);

    // Advance to Q2
    state = quizReducer(state, { type: 'NEXT_QUESTION' });
    assert.strictEqual(state.currentIndex, 1);
    assert.strictEqual(state.isSubmitted, false);
    assert.strictEqual(state.selectedOption, null);

    // Incorrect answer on Q2
    const wrongOption = sampleQuestions[1].options.find(
      (opt) => opt !== sampleQuestions[1].correctAnswer
    );
    state = quizReducer(state, { type: 'SELECT_OPTION', option: wrongOption });
    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    assert.strictEqual(state.isSubmitted, true);
    assert.strictEqual(state.score, 1);
    assert.strictEqual(state.answers[1].isCorrect, false);
  });

  it('prevents duplicate submissions, option changes after submit, and double scoring', () => {
    let state = createInitialQuizState('Solar System', 'Easy', sampleQuestions);
    const correct = sampleQuestions[0].correctAnswer;
    const wrong = sampleQuestions[0].options.find((opt) => opt !== correct);

    // Cannot submit before selecting an option
    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    assert.strictEqual(state.isSubmitted, false);
    assert.strictEqual(state.score, 0);

    // Select & submit once
    state = quizReducer(state, { type: 'SELECT_OPTION', option: correct });
    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    assert.strictEqual(state.score, 1);
    assert.strictEqual(state.answers.length, 1);

    // Attempt to change option or submit again
    state = quizReducer(state, { type: 'SELECT_OPTION', option: wrong });
    assert.strictEqual(state.selectedOption, correct);

    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    assert.strictEqual(state.score, 1);
    assert.strictEqual(state.answers.length, 1);
  });

  it('prevents skipping questions and handles last question + restart cleanly', () => {
    let state = createInitialQuizState('Solar System', 'Easy', sampleQuestions.slice(0, 2));

    // Cannot advance before submitting
    state = quizReducer(state, { type: 'NEXT_QUESTION' });
    assert.strictEqual(state.currentIndex, 0);

    // Complete Q1
    state = quizReducer(state, { type: 'SELECT_OPTION', option: sampleQuestions[0].correctAnswer });
    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    state = quizReducer(state, { type: 'NEXT_QUESTION' });
    assert.strictEqual(state.currentIndex, 1);
    assert.strictEqual(state.isCompleted, false);

    // Complete Q2 (last question)
    state = quizReducer(state, { type: 'SELECT_OPTION', option: sampleQuestions[1].correctAnswer });
    state = quizReducer(state, { type: 'SUBMIT_ANSWER' });
    state = quizReducer(state, { type: 'NEXT_QUESTION' });
    assert.strictEqual(state.isCompleted, true);
    assert.strictEqual(state.score, 2);

    // Out-of-bounds NEXT_QUESTION after completion is ignored
    const afterDone = quizReducer(state, { type: 'NEXT_QUESTION' });
    assert.strictEqual(afterDone.currentIndex, 1);
    assert.strictEqual(afterDone.isCompleted, true);

    // Restart resets session cleanly
    const restarted = quizReducer(afterDone, {
      type: 'RESTART_QUIZ',
      category: 'Planets',
      difficulty: 'Medium',
    });
    assert.strictEqual(restarted.currentIndex, 0);
    assert.strictEqual(restarted.score, 0);
    assert.strictEqual(restarted.answers.length, 0);
    assert.strictEqual(restarted.isCompleted, false);
    assert.strictEqual(restarted.category, 'Planets');
    assert.strictEqual(restarted.difficulty, 'Medium');
  });

  it('operates completely offline and integrates cleanly into navigators', () => {
    const dataSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/features/quiz/data/quizQuestions.ts'),
      'utf8'
    );
    const hookSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/features/quiz/hooks/useQuiz.ts'),
      'utf8'
    );
    const tabNavSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/navigation/TabNavigator.tsx'),
      'utf8'
    );
    const mainNavSrc = fs.readFileSync(
      path.join(ROOT_DIR, 'src/navigation/MainNavigator.tsx'),
      'utf8'
    );

    assert.doesNotMatch(dataSrc, /\bfetch\s*\(/);
    assert.doesNotMatch(hookSrc, /\bfetch\s*\(/);
    assert.match(tabNavSrc, /name="Quiz"/);
    assert.match(mainNavSrc, /name="QuizGameplay"/);
    assert.match(mainNavSrc, /name="QuizResults"/);
  });
});
