
import assert from "node:assert/strict";
import {test} from "node:test";
import {CHARACTERS,makeDeck,startGame,inventory,revealHand,submitCard,revealQuestion,judge,nextTurn,pileCount} from "./game.ts";
const names=(n:number)=>Array.from({length:n},(_,i)=>"P"+(i+1));
for(const n of [3,4,5,6])test(n+"人に48枚配布",()=>{
 const g=startGame(names(n),()=>.42);assert.deepEqual(inventory(g),{count:48,unique:48});
 assert.deepEqual(g.hands.map(h=>h.length).sort((a,b)=>b-a),n===5?[10,10,10,9,9]:Array(n).fill(48/n));
});
test("各キャラクター8枚、重複IDなし",()=>{
 const deck=makeDeck();assert.equal(new Set(deck.map(c=>c.id)).size,48);
 for(const c of CHARACTERS)assert.equal(deck.filter(x=>x.kind===c.id).length,8);
});
test("5人のとき多く配られるプレイヤーは固定されない",()=>{
 const extra=(r:number)=>startGame(names(5),()=>r).hands.map((h,i)=>h.length===10?i:-1).filter(i=>i>=0);
 assert.notDeepEqual(extra(0),extra(.99));
});
test("正解時は送り手が回収",()=>{
 let g=revealHand(startGame(names(3),()=>.42));const id=g.hands[g.turn][0].id,to=(g.turn+1)%3,kind=g.hands[g.turn][0].kind;
 g=judge(revealQuestion(submitCard(g,id,to,kind)),true);
 assert.equal(g.verdict?.correct,true);assert.equal(g.verdict?.taker,g.turn);assert.deepEqual(inventory(g),{count:48,unique:48});
});
test("不正解時は回答者が回収",()=>{
 let g=revealHand(startGame(names(3),()=>.42));const id=g.hands[g.turn][0].id,to=(g.turn+1)%3,kind=g.hands[g.turn][0].kind;
 g=judge(revealQuestion(submitCard(g,id,to,kind)),false);
 assert.equal(g.verdict?.correct,false);assert.equal(g.verdict?.taker,to);
});
test("同種3枚で即敗北",()=>{
 let g=revealHand(startGame(names(3),()=>.42));const card=g.hands[g.turn][0],to=(g.turn+1)%3;
 const piles=g.piles.map(p=>[...p]);piles[to]=[{id:100,kind:card.kind},{id:101,kind:card.kind}];g={...g,piles};
 g=judge(revealQuestion(submitCard(g,card.id,to,card.kind)),false);
 assert.equal(pileCount(g,to,card.kind),3);assert.equal(g.loser,to);assert.equal(nextTurn(g).stage,"finished");
});
test("手札0プレイヤーを時計回りで飛ばす",()=>{
 let g=revealHand(startGame(names(3),()=>.42));const card=g.hands[g.turn][0],to=(g.turn+1)%3;
 g=judge(revealQuestion(submitCard(g,card.id,to,card.kind)),false);
 const hands=g.hands.map(h=>[...h]);hands[to]=[];g={...g,hands};
 assert.equal(nextTurn(g).turn,(to+1)%3);
});
test("全員手札0は引き分け",()=>{
 let g=revealHand(startGame(names(3),()=>.42));const card=g.hands[g.turn][0],to=(g.turn+1)%3;
 g=judge(revealQuestion(submitCard(g,card.id,to,card.kind)),false);
 g={...g,hands:g.hands.map(()=>[])};const done=nextTurn(g);
 assert.equal(done.stage,"finished");assert.equal(done.draw,true);
});
test("回答の連打は二重適用されない",()=>{
 let g=revealHand(startGame(names(3),()=>.42));const card=g.hands[g.turn][0],to=(g.turn+1)%3;
 g=revealQuestion(submitCard(g,card.id,to,card.kind));const first=judge(g,true);assert.equal(judge(first,true),first);
 assert.deepEqual(inventory(first),{count:48,unique:48});
});
test("不正なカード、自己宛を拒否",()=>{
 const g=revealHand(startGame(names(3)));assert.throws(()=>submitCard(g,-1,(g.turn+1)%3,"hair"));
 assert.throws(()=>submitCard(g,g.hands[g.turn][0].id,g.turn,"hair"));
});
test("3〜6人の対戦を終了まで進めてもカードは重複・消失しない",()=>{
 for(const n of [3,4,5,6]){
  let seed=12345+n;
  const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
  let g=startGame(names(n),rng), turns=0;
  while(g.stage!=="finished"&&turns<48){
   g=revealHand(g);
   const card=g.hands[g.turn][0],to=(g.turn+1)%n;
   assert.ok(card);
   g=submitCard(g,card.id,to,CHARACTERS[turns%CHARACTERS.length].id);
   assert.deepEqual(inventory(g),{count:48,unique:48});
   g=judge(revealQuestion(g),turns%2===0);
   assert.deepEqual(inventory(g),{count:48,unique:48});
   g=nextTurn(g);turns++;
  }
  assert.equal(g.stage,"finished");
 }
});
