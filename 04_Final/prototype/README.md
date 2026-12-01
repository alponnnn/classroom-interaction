# Classroom Interaction System — Prototype

A pure front-end (HTML / CSS / JavaScript) prototype of the Classroom Interaction
System for the University Mathematics demo subject. No build step, no backend, no
third-party libraries — just open the file in a browser.

## How to run

1. Open `index.html` in a browser (double-click, or File → Open).
2. Open it **a second time in another window/tab**.
3. In one window choose **Lecturer**, in the other choose **Student**.
4. The two windows stay in sync via `localStorage` + `storage` events
   (same-origin windows, per ADR-001 — single machine only).

> Reset anytime with the **Reset demo** button in the Lecturer top bar.

## Demo accounts

| Student    | Student ID |
|------------|------------|
| Student A  | 2410031    |
| Student B  | 2410074    |
| Student C  | 2410119    |
| Student D  | 2410163    |
| Student E  | 2410208    |
| Student F  | 2410255    |
| Student G  | 2410299    |
| Student H  | 2410343    |
| Student I  | 2410387    |
| Student J  | 2410431    |
| Student K  | 2410475    |
| Student L  | 2410519    |
| Student M  | 2410563    |
| Student N  | 2410607    |
| Student O  | 2410651    |
| Student P  | 2410695    |
| Student Q  | 2410739    |
| Student R  | 2410783    |
| Student S  | 2410827    |
| Student T  | 2410871    |
| Student U  | 2410915    |
| Student V  | 2410959    |
| Student W  | 2411003    |
| Student X  | 2411047    |
| Student Y  | 2411091    |
| Student Z  | 2411135    |
| Student AA | 2411179    |
| Student AB | 2411223    |
| Student AC | 2411267    |
| Student AD | 2411311    |
| Student AE | 2411355    |
| Student AF | 2411399    |

The seeded history places all 32 across the three risk bands:
**18 Green · 9 Amber · 5 Red** (S1–S18 Green, S19–S27 Amber, S28–S32 Red).

## Demo flow (full loop)

1. **Lecturer** → Session Console → type a topic → **Start check-in**.
   A 6-digit code appears and rotates every 30 seconds (10 s grace).
2. **Student** → Sign in (name + 7-digit ID) → enter the code → **Check in**.
   The Lecturer's attendance list updates live.
3. **Lecturer** → pick a question → **Launch question**.
   The Student sees it, answers, and gets instant correct/incorrect feedback.
4. **Lecturer** → see the live answer distribution → **Risk Dashboard** →
   watch the student's participation move and the score update.

## The three algorithms

| Algorithm | File | Notes |
|---|---|---|
| Dynamic check-in code | `js/algorithms/checkin-code.js` | Derived from (session seed + 30 s epoch), not broadcast; 10 s grace |
| Answer judging | `js/algorithms/answer-judge.js` | single / multiple (set equality) / numeric (0.01 tolerance) |
| Risk scoring | `js/algorithms/risk-score.js` | `40(1−att) + 35(1−acc) + 25(1−part)`, bands Green < 30 / Amber 30–59 / Red ≥ 60 |

Each algorithm is a pure function (no DOM, no global state) and can be run in
Node for testing:

```bash
node js/algorithms/checkin-code.js   # (defines the module; see test runner)
```

## File layout

```
index.html                 # single entry: role select + lecturer/student views
css/styles.css
js/seed-data.js            # 32 students + 30-question bank (embedded, file://-safe)
js/algorithms/*.js         # the 3 pure-function algorithms
js/store.js                # localStorage state layer
js/sync.js                 # cross-window sync (storage events)
js/app.js                  # UI logic: role switch, six views, interactions
```
