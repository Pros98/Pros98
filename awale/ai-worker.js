/* Awalé Koulango — l'ordinateur réfléchit ici, sans bloquer l'animation. */
importScripts('engine.js');
self.onmessage = function (e) {
  var d = e.data || {};
  var move = -1;
  try { move = self.Awale.bestMove(d.state, d.depth); } catch (err) { move = -1; }
  self.postMessage({ id: d.id, move: move });
};
