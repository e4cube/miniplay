import assert from 'node:assert/strict';
import {KEY,fresh,restore,getEvent,choose,notes} from '../../public/play/meow-cafe/night/events.mjs';
assert.notEqual(KEY,'meow-cafe-v2');
assert.deepEqual(restore('{'),fresh());
assert.deepEqual(restore('{"phase":7}'),fresh());
for(const [cat,book,last,coins] of [['towel','keep','quiet',12],['snack','read','coffee',20]]){
 let state=fresh();
 assert.equal(choose(state,'bar','brew'),state);
 for(const [i,[place,action]] of [['guest','order'],['bar','brew'],['guest','serve'],['cat',cat],['book',book],['door',last]].entries()){
  assert.ok(getEvent(place,state)[3].some(([a])=>a===action));
  state=choose(state,place,action);
  assert.equal(state.phase,i+1);
  assert.equal(choose(state,place,action),state,'cannot repeat rewards');
  assert.deepEqual(restore(JSON.stringify(state)),state);
 }
 assert.equal(state.coins,coins);
 assert.match(notes(state)[3],last==='coffee'?/灯下/:/檐下/);
}
console.log('Both endings, choice persistence, invalid actions and duplicate rewards passed');
