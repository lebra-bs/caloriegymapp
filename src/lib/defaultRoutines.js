const makeSets = (n, reps = 10, weight = 0) =>
  Array.from({ length: n }, () => ({ reps, weight }));

export const DEFAULT_ROUTINE = {
  id: "default-full-body",
  name: "Full Body",
  exercises: [
    { name: "Bench press", setConfig: makeSets(3) },
    { name: "Squat", setConfig: makeSets(3) },
    { name: "Barbell row", setConfig: makeSets(3) },
    { name: "Overhead press", setConfig: makeSets(3) },
    { name: "Romanian deadlift", setConfig: makeSets(3) },
  ],
};
