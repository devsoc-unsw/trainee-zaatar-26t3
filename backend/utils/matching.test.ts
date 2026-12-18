import { test } from "node:test";
import assert from "node:assert/strict";
import { pairLeads, assignTrainees } from "./matching";

// no answers for anyone, so only picks and ids decide
const noAnswers = { focus: null, timeline: null };
const member = (id: string) => ({ id, answers: noAnswers });

const coleadPicks = {
  A: ["C", "D", "B"],
  B: ["A", "C", "D"],
  C: ["D", "A", "B"],
  D: ["C", "B", "A"],
};

const teams = [
  { id: "T1", leadIds: ["A", "B"] },
  { id: "T2", leadIds: ["C", "D"] },
  { id: "T3", leadIds: ["E", "F"] },
];

test("co-leads who ranked each other 1st are paired first", () => {
  // c and d ranked each other 1st so they pair first, then a and b
  const fourLeads = pairLeads(["A", "B", "C", "D"].map(member), coleadPicks);
  assert.deepEqual(fourLeads, [
    ["C", "D"],
    ["A", "B"],
  ]);
});

test("co-lead pairing doesn't depend on input order", () => {
  // same leads and picks, reversed order
  const inOrder = pairLeads(["A", "B", "C", "D", "E"].map(member), coleadPicks);
  const reversed = pairLeads(
    ["E", "D", "C", "B", "A"].map(member),
    coleadPicks,
  );
  assert.deepEqual(reversed, inOrder);
});

test("odd number of leads makes one trio", () => {
  // e joins one of the pairs as a trio
  const fiveLeads = pairLeads(
    ["A", "B", "C", "D", "E"].map(member),
    coleadPicks,
  );
  assert.equal(fiveLeads.length, 2);
  assert.ok(fiveLeads.some((team) => team.length === 3 && team.includes("E")));
});

test("trainees are spread evenly and everyone is placed once", () => {
  // 7 trainees, 3 teams so sizes 3, 2, 2
  // t1 is most picked so it gets the extra slot, lead A picked t4 and t4 picked t1
  const traineeIds = ["t1", "t2", "t3", "t4", "t5", "t6", "t7"];
  const leadPicks = { A: ["t4"] };
  const traineePicks = {
    t1: ["T1"],
    t2: ["T1"],
    t3: ["T1"],
    t4: ["T1"],
    t5: ["T2"],
    t7: ["T3", "T2"],
    // t6 submitted nothing
  };

  const assigned = assignTrainees(
    teams,
    traineeIds.map(member),
    leadPicks,
    traineePicks,
    {},
  );
  assert.equal(assigned["T1"].length, 3);
  assert.equal(assigned["T2"].length + assigned["T3"].length, 4);
  assert.ok(assigned["T1"].includes("t4"));
  // everyone placed exactly once
  assert.deepEqual(Object.values(assigned).flat().sort(), traineeIds);
});

test("more teams than trainees leaves a team with no trainees", () => {
  // one team stays empty and nothing crashes
  const few = assignTrainees(teams, ["t1", "t2"].map(member), {}, {}, {});
  const traineeCounts = Object.values(few)
    .map((team) => team.length)
    .sort();
  assert.deepEqual(traineeCounts, [0, 1, 1]);
});

// a and c answered the same, b and d answered the same
const answer = (id: string, focus: string, timeline: string) => ({
  id,
  answers: { focus, timeline },
});

const answeredLeads = [
  answer("A", "challenge", "in term"),
  answer("B", "learning", "holidays"),
  answer("C", "challenge", "in term"),
  answer("D", "learning", "holidays"),
];

test("unranked co-leads are paired by matching answers", () => {
  // nobody picked anyone, so matching answers decide
  // ids alone would pair a and b first
  const paired = pairLeads(answeredLeads, {});
  assert.deepEqual(paired, [
    ["A", "C"],
    ["B", "D"],
  ]);
});

test("a real pick beats matching answers", () => {
  // a picked d even though a matches c on both questions
  const paired = pairLeads(answeredLeads, { A: ["D"] });
  assert.deepEqual(paired, [
    ["A", "D"],
    ["B", "C"],
  ]);
});

test("trainees with no picks go to the team whose leads match their answers", () => {
  // team AB answered challenge + in term, team CD answered learning + holidays
  // ids alone would put the learner in team AB
  const answeredTeams = [
    { id: "AB", leadIds: ["A", "B"] },
    { id: "CD", leadIds: ["C", "D"] },
  ];
  const answersById = {
    A: { focus: "challenge", timeline: "in term" },
    B: { focus: "challenge", timeline: "in term" },
    C: { focus: "learning", timeline: "holidays" },
    D: { focus: "learning", timeline: "holidays" },
  };
  const trainees = [
    answer("learner", "learning", "holidays"),
    answer("challenger", "challenge", "in term"),
  ];

  const assigned = assignTrainees(answeredTeams, trainees, {}, {}, answersById);
  assert.deepEqual(assigned, { AB: ["challenger"], CD: ["learner"] });
});

test("trainee assignment doesn't depend on input order", () => {
  // same trainees, teams and picks, just listed backwards
  const trainees = ["t1", "t2", "t3", "t4", "t5"].map(member);
  const traineePicks = { t1: ["T1"], t2: ["T1"], t3: ["T2"] };

  const backwardsTeams = [...teams].reverse();
  const backwardsTrainees = [...trainees].reverse();

  const forwards = assignTrainees(teams, trainees, {}, traineePicks, {});
  const backwards = assignTrainees(
    backwardsTeams,
    backwardsTrainees,
    {},
    traineePicks,
    {},
  );
  assert.deepEqual(backwards, forwards);
});

test("fewer than 2 leads can't be paired", () => {
  // one lead has no one to pair with
  assert.throws(() => pairLeads([member("A")], {}));
});

test("trainees can't be assigned without teams", () => {
  assert.throws(() => assignTrainees([], [member("t1")], {}, {}, {}));
});
