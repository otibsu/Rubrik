// Classic Worker keeps the two-phase tables off the UI thread.
importScripts('../vendor/cube.js', '../vendor/solve.js');
let ready = false;
function initialize() {
  if (!ready) {
    Cube.initSolver();
    ready = true;
  }
}
self.onmessage = ({ data: { id, job, state } }) => {
  try {
    if (job === 'init') {
      initialize();
      self.postMessage({ id, result: true });
      return;
    }
    if (job === 'random') {
      initialize();
      const cube = Cube.random(),
        solution = cube.solve(22);
      self.postMessage({ id, result: { state: cube.asString(), scramble: Cube.inverse(solution) } });
      return;
    }
    const cube = Cube.fromString(state);
    if (cube.asString() !== state) throw Error('Pembacaan kondisi gagal.');
    initialize();
    const result = cube.isSolved() ? '' : cube.solve(22);
    if (!cube.clone().move(result).isSolved()) throw Error('Solusi tidak lolos verifikasi.');
    self.postMessage({ id, result });
  } catch (e) {
    self.postMessage({ id, error: e.message });
  }
};
