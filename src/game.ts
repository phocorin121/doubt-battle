
export const CHARACTERS = [
 {id:"hair",ja:"ハゲ回避",en:"Hair Panic",icon:"💇",color:"#F2BD51",note:"髪を必死に守る会社員"},
 {id:"broke",ja:"金欠キング",en:"Broke King",icon:"👑",color:"#B96B42",note:"財布が空っぽの王様"},
 {id:"late",ja:"遅刻の神",en:"Late Legend",icon:"⏰",color:"#EF7355",note:"時計と競争中"},
 {id:"quit",ja:"三日坊主",en:"Quitter",icon:"💤",color:"#4B9D80",note:"やる気は初日だけ"},
 {id:"battery",ja:"充電1％マン",en:"One Percent Man",icon:"🪫",color:"#DF4D63",note:"電池切れ寸前"},
 {id:"seen",ja:"既読無視大臣",en:"Seen Minister",icon:"📱",color:"#8A69CB",note:"既読はつける"}
] as const;
export type Kind = typeof CHARACTERS[number]["id"];
export type Card = {id:number;kind:Kind};
export type Stage = "handoff"|"select"|"answer-handoff"|"answer"|"reveal"|"finished";
export type Pending = {card:Card;from:number;to:number;claim:Kind};
export type Verdict = {correct:boolean;taker:number;actual:Kind;claimed:Kind;answeredTruth:boolean};
export type Game = {players:string[];hands:Card[][];piles:Card[][];stage:Stage;turn:number;pending:Pending|null;verdict:Verdict|null;loser:number|null;draw:boolean;round:number};
const random=(max:number,rng:()=>number)=>Math.min(max-1,Math.floor(rng()*max));
export function makeDeck():Card[]{
 return CHARACTERS.flatMap((c,index)=>Array.from({length:8},(_,i)=>({id:index*8+i,kind:c.id})));
}
export function shuffle<T>(cards:readonly T[],rng:()=>number=Math.random):T[]{
 const a=[...cards];
 for(let i=a.length-1;i>0;i--){const j=random(i+1,rng);[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function startGame(names:string[],rng:()=>number=Math.random):Game{
 if(names.length<3||names.length>6)throw Error("3〜6人で遊んでください");
 const players=names.map((n,i)=>n.trim().slice(0,16)||"プレイヤー"+(i+1));
 const hands=players.map(()=>[] as Card[]);
 const dealingOrder=shuffle(players.map((_,i)=>i),rng);
 shuffle(makeDeck(),rng).forEach((c,i)=>hands[dealingOrder[i%players.length]].push(c));
 return {players,hands,piles:players.map(()=>[]),stage:"handoff",turn:random(players.length,rng),pending:null,verdict:null,loser:null,draw:false,round:1};
}
export function revealHand(g:Game):Game{return g.stage==="handoff"?{...g,stage:"select"}:g;}
export function submitCard(g:Game,cardId:number,to:number,claim:Kind):Game{
 if(g.stage!=="select")return g;
 if(!CHARACTERS.some(c=>c.id===claim))throw Error("無効な宣言");
 if(!Number.isInteger(to)||to<0||to>=g.players.length||to===g.turn)throw Error("自分以外を選んでください");
 const card=g.hands[g.turn].find(c=>c.id===cardId);
 if(!card)throw Error("手札にないカード");
 const hands=g.hands.map(h=>[...h]);
 hands[g.turn]=hands[g.turn].filter(c=>c.id!==cardId);
 return {...g,hands,stage:"answer-handoff",pending:{card,from:g.turn,to,claim},verdict:null};
}
export function revealQuestion(g:Game):Game{return g.stage==="answer-handoff"?{...g,stage:"answer"}:g;}
export function judge(g:Game,truth:boolean):Game{
 if(g.stage!=="answer"||!g.pending)return g;
 const {from,to,claim,card}=g.pending,correct=(claim===card.kind)===truth,taker=correct?from:to;
 const piles=g.piles.map(p=>[...p]);piles[taker].push(card);
 const loser=piles[taker].filter(c=>c.kind===card.kind).length>=3?taker:null;
 return {...g,piles,pending:null,stage:"reveal",loser,verdict:{correct,taker,actual:card.kind,claimed:claim,answeredTruth:truth}};
}
export function nextTurn(g:Game):Game{
 if(g.stage!=="reveal"||!g.verdict)return g;
 if(g.loser!==null)return {...g,stage:"finished"};
 if(g.hands.every(h=>h.length===0))return {...g,draw:true,stage:"finished"};
 let next=g.verdict.taker;
 for(let i=0;i<g.players.length&&g.hands[next].length===0;i++)next=(next+1)%g.players.length;
 return {...g,stage:"handoff",turn:next,pending:null,verdict:null,round:g.round+1};
}
export function pileCount(g:Game,p:number,k:Kind):number{return g.piles[p].filter(c=>c.kind===k).length;}
export function inventory(g:Game):{count:number;unique:number}{
 const all=[...g.hands.flat(),...g.piles.flat(),...(g.pending?[g.pending.card]:[])];
 return {count:all.length,unique:new Set(all.map(c=>c.id)).size};
}
