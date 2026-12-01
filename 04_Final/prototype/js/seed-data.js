/**
 * Seed demo data (FR-26).
 * Embedded as JS (not fetched JSON) so the prototype runs from file:// —
 * fetch() of a local .json is blocked by browser CORS on file://.
 *
 * 32 demo students ("Student A"–"Student AF"), each with a 7-digit student ID,
 * plus a 30-question University Mathematics bank covering 4 topics (Limits,
 * Derivatives, Integrals, Matrices) and all 3 supported question types
 * (single / multiple / numeric).
 */
(function (global) {
  'use strict';

  var STUDENTS = [
    { id: 'S1', name: 'Student A', studentId: '2410031' },
    { id: 'S2', name: 'Student B', studentId: '2410074' },
    { id: 'S3', name: 'Student C', studentId: '2410119' },
    { id: 'S4', name: 'Student D', studentId: '2410163' },
    { id: 'S5', name: 'Student E', studentId: '2410208' },
    { id: 'S6', name: 'Student F', studentId: '2410255' },
    { id: 'S7', name: 'Student G', studentId: '2410299' },
    { id: 'S8', name: 'Student H', studentId: '2410343' },
    { id: 'S9', name: 'Student I', studentId: '2410387' },
    { id: 'S10', name: 'Student J', studentId: '2410431' },
    { id: 'S11', name: 'Student K', studentId: '2410475' },
    { id: 'S12', name: 'Student L', studentId: '2410519' },
    { id: 'S13', name: 'Student M', studentId: '2410563' },
    { id: 'S14', name: 'Student N', studentId: '2410607' },
    { id: 'S15', name: 'Student O', studentId: '2410651' },
    { id: 'S16', name: 'Student P', studentId: '2410695' },
    { id: 'S17', name: 'Student Q', studentId: '2410739' },
    { id: 'S18', name: 'Student R', studentId: '2410783' },
    { id: 'S19', name: 'Student S', studentId: '2410827' },
    { id: 'S20', name: 'Student T', studentId: '2410871' },
    { id: 'S21', name: 'Student U', studentId: '2410915' },
    { id: 'S22', name: 'Student V', studentId: '2410959' },
    { id: 'S23', name: 'Student W', studentId: '2411003' },
    { id: 'S24', name: 'Student X', studentId: '2411047' },
    { id: 'S25', name: 'Student Y', studentId: '2411091' },
    { id: 'S26', name: 'Student Z', studentId: '2411135' },
    { id: 'S27', name: 'Student AA', studentId: '2411179' },
    { id: 'S28', name: 'Student AB', studentId: '2411223' },
    { id: 'S29', name: 'Student AC', studentId: '2411267' },
    { id: 'S30', name: 'Student AD', studentId: '2411311' },
    { id: 'S31', name: 'Student AE', studentId: '2411355' },
    { id: 'S32', name: 'Student AF', studentId: '2411399' }
  ];

  var QUESTIONS = [
    {
      id: 'Q1', type: 'single', topic: 'Limits', timeLimit: 45,
      question: 'Evaluate lim(x\u21920) (sin x) / x',
      options: { A: '0', B: '1', C: '\u221e', D: 'Does not exist' },
      answer: 'B'
    },
    {
      id: 'Q2', type: 'single', topic: 'Derivatives', timeLimit: 45,
      question: 'If f(x) = x\u00b2, what is f\u2032(3)?',
      options: { A: '6', B: '9', C: '3', D: '12' },
      answer: 'A'
    },
    {
      id: 'Q3', type: 'single', topic: 'Matrices', timeLimit: 45,
      question: 'The determinant of [[2,0],[0,3]] is:',
      options: { A: '0', B: '5', C: '6', D: '-6' },
      answer: 'C'
    },
    {
      id: 'Q4', type: 'single', topic: 'Integrals', timeLimit: 45,
      question: '\u222b\u2080\u00b9 x dx = ?',
      options: { A: '0', B: '0.5', C: '1', D: '2' },
      answer: 'B'
    },
    {
      id: 'Q5', type: 'multiple', topic: 'Derivatives', timeLimit: 60,
      question: 'Which statements about f(x) = x\u00b2 are TRUE? (select all)',
      options: {
        A: 'f\u2032(x) = 2x',
        B: 'f\u2032(x) = x',
        C: 'f is differentiable everywhere',
        D: 'f\u2033(x) = 2'
      },
      answer: ['A', 'C', 'D']
    },
    {
      id: 'Q6', type: 'multiple', topic: 'Matrices', timeLimit: 60,
      question: 'Which matrices are invertible? (select all)',
      options: {
        A: '[[1,0],[0,1]]',
        B: '[[1,1],[1,1]]',
        C: '[[2,0],[0,3]]',
        D: '[[0,0],[0,0]]'
      },
      answer: ['A', 'C']
    },
    {
      id: 'Q7', type: 'numeric', topic: 'Derivatives', timeLimit: 60,
      question: 'If f(x) = 3x\u00b2, find f\u2032(2). (enter a number)',
      answer: 12, tolerance: 0.01
    },
    {
      id: 'Q8', type: 'numeric', topic: 'Integrals', timeLimit: 60,
      question: 'Compute \u222b\u2080\u00b2 x dx. (enter a number)',
      answer: 2, tolerance: 0.01
    },
    {
      id: 'Q9', type: 'single', topic: 'Limits', timeLimit: 45,
      question: 'Evaluate lim(x\u2192\u221e) 1/x',
      options: { A: '0', B: '1', C: '\u221e', D: '-1' },
      answer: 'A'
    },
    {
      id: 'Q10', type: 'single', topic: 'Limits', timeLimit: 45,
      question: 'Evaluate lim(x\u21922) (x\u00b2 - 4)/(x - 2)',
      options: { A: '2', B: '4', C: '0', D: 'Does not exist' },
      answer: 'B'
    },
    {
      id: 'Q11', type: 'single', topic: 'Limits', timeLimit: 45,
      question: 'Evaluate lim(x\u21920) (1 - cos x)/x\u00b2',
      options: { A: '0', B: '1/2', C: '1', D: '\u221e' },
      answer: 'B'
    },
    {
      id: 'Q12', type: 'numeric', topic: 'Limits', timeLimit: 60,
      question: 'Evaluate lim(x\u21923) (x\u00b2 - 9)/(x - 3). (enter a number)',
      answer: 6, tolerance: 0.01
    },
    {
      id: 'Q13', type: 'single', topic: 'Limits', timeLimit: 45,
      question: 'f(x) = 1/x is discontinuous at:',
      options: { A: 'x = 0', B: 'x = 1', C: 'x = -1', D: 'everywhere' },
      answer: 'A'
    },
    {
      id: 'Q14', type: 'single', topic: 'Derivatives', timeLimit: 45,
      question: 'd/dx (sin x) = ?',
      options: { A: 'cos x', B: '-cos x', C: '-sin x', D: 'tan x' },
      answer: 'A'
    },
    {
      id: 'Q15', type: 'single', topic: 'Derivatives', timeLimit: 45,
      question: 'd/dx (e^x) = ?',
      options: { A: 'x e^(x-1)', B: 'e^x', C: 'ln x', D: '0' },
      answer: 'B'
    },
    {
      id: 'Q16', type: 'single', topic: 'Derivatives', timeLimit: 45,
      question: 'd/dx (ln x) = ?',
      options: { A: '1/x', B: 'ln x', C: 'e^x', D: 'x' },
      answer: 'A'
    },
    {
      id: 'Q17', type: 'single', topic: 'Derivatives', timeLimit: 45,
      question: 'If f(x) = x\u00b3, then f\u2032(x) = ?',
      options: { A: '3x\u00b2', B: 'x\u00b2', C: '3x', D: 'x\u00b3' },
      answer: 'A'
    },
    {
      id: 'Q18', type: 'multiple', topic: 'Derivatives', timeLimit: 60,
      question: 'Which statements about f(x) = x\u00b3 are TRUE? (select all)',
      options: {
        A: 'f\u2032(x) = 3x\u00b2',
        B: 'f\u2032(x) = x\u00b2',
        C: 'f\u2033(x) = 6x',
        D: 'f\u2032(0) = 0'
      },
      answer: ['A', 'C', 'D']
    },
    {
      id: 'Q19', type: 'numeric', topic: 'Derivatives', timeLimit: 60,
      question: 'If f(x) = x\u00b2 + 2x, find f\u2032(1). (enter a number)',
      answer: 4, tolerance: 0.01
    },
    {
      id: 'Q20', type: 'numeric', topic: 'Derivatives', timeLimit: 60,
      question: 'If f(x) = 5x\u00b3, find f\u2032(2). (enter a number)',
      answer: 60, tolerance: 0.01
    },
    {
      id: 'Q21', type: 'single', topic: 'Integrals', timeLimit: 45,
      question: '\u222b cos x dx = ?',
      options: { A: 'sin x + C', B: '-sin x + C', C: 'cos x + C', D: '-cos x + C' },
      answer: 'A'
    },
    {
      id: 'Q22', type: 'single', topic: 'Integrals', timeLimit: 45,
      question: '\u222b (1/x) dx = ?',
      options: { A: 'ln|x| + C', B: '1/x\u00b2 + C', C: 'x ln x + C', D: 'e^x + C' },
      answer: 'A'
    },
    {
      id: 'Q23', type: 'numeric', topic: 'Integrals', timeLimit: 60,
      question: '\u222b\u2080\u00b3 x\u00b2 dx. (enter a number)',
      answer: 9, tolerance: 0.01
    },
    {
      id: 'Q24', type: 'numeric', topic: 'Integrals', timeLimit: 60,
      question: '\u222b\u2080\u00b9 2x dx. (enter a number)',
      answer: 1, tolerance: 0.01
    },
    {
      id: 'Q25', type: 'single', topic: 'Integrals', timeLimit: 45,
      question: 'The definite integral of sin x from 0 to \u03c0 is:',
      options: { A: '0', B: '1', C: '2', D: '\u03c0' },
      answer: 'C'
    },
    {
      id: 'Q26', type: 'single', topic: 'Matrices', timeLimit: 45,
      question: 'The determinant of [[1,2],[3,4]] is:',
      options: { A: '-2', B: '2', C: '10', D: '-10' },
      answer: 'A'
    },
    {
      id: 'Q27', type: 'single', topic: 'Matrices', timeLimit: 45,
      question: 'The 2\u00d72 identity matrix is:',
      options: { A: '[[1,1],[1,1]]', B: '[[1,0],[0,1]]', C: '[[0,0],[0,0]]', D: '[[0,1],[1,0]]' },
      answer: 'B'
    },
    {
      id: 'Q28', type: 'single', topic: 'Matrices', timeLimit: 45,
      question: 'The trace of [[1,2],[3,4]] is:',
      options: { A: '4', B: '5', C: '6', D: '7' },
      answer: 'B'
    },
    {
      id: 'Q29', type: 'multiple', topic: 'Matrices', timeLimit: 60,
      question: 'Which matrices are singular (det = 0)? (select all)',
      options: {
        A: '[[1,0],[0,1]]',
        B: '[[1,1],[2,2]]',
        C: '[[2,4],[1,2]]',
        D: '[[1,2],[3,4]]'
      },
      answer: ['B', 'C']
    },
    {
      id: 'Q30', type: 'numeric', topic: 'Matrices', timeLimit: 60,
      question: 'The determinant of [[3,0],[0,2]] is: (enter a number)',
      answer: 6, tolerance: 0.01
    }
  ];

  global.SEED_DATA = {
    students: STUDENTS,
    questions: QUESTIONS
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.SEED_DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
