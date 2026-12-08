
import {useEffect,useState} from "react";
import {CHARACTERS,startGame,revealHand,submitCard,revealQuestion,judge,nextTurn,pileCount,type Game,type Kind} from "./game";

function character(kind:Kind){return CHARACTERS.find(c=>c.id===kind)!;}
function CharacterArt({kind}:{kind:Kind}){
 const c=character(kind);
 return <span className={`character-art art-${kind}`} role="img" aria-label={`${c.ja}のイラスト`}/>;
}
function CardTile({kind,count,selected,onClick,disabled=false}:{kind:Kind;count?:number;selected?:boolean;onClick?:()=>void;disabled?:boolean}){
 const c=character(kind);
 return <button type="button" className={"card-tile"+(selected?" selected":"")} style={{"--accent":c.color} as React.CSSProperties} onClick={onClick} disabled={disabled} aria-pressed={selected}>
  <CharacterArt kind={kind}/><span className="tile-name">{c.ja}</span>
  {count!==undefined&&<span className="tile-count">{count}枚</span>}
 </button>;
}
export default function App(){
 const [number,setNumber]=useState(4);
 const [names,setNames]=useState(Array.from({length:6},(_,i)=>"プレイヤー"+(i+1)));
 const [game,setGame]=useState<Game|null>(null);
 const [selected,setSelected]=useState<number|null>(null);
 const [target,setTarget]=useState<number|null>(null);
 const [claim,setClaim]=useState<Kind|null>(null);
 const [rules,setRules]=useState(false);
 const [error,setError]=useState("");
 const [flipped,setFlipped]=useState(false);
 useEffect(()=>{window.scrollTo(0,0);},[game?.stage,game?.round]);
 useEffect(()=>{setFlipped(false);if(game?.stage!=="reveal")return;const timer=window.setTimeout(()=>setFlipped(true),800);return ()=>window.clearTimeout(timer);},[game?.stage,game?.round]);
 const choose=(n:number)=>{setNumber(n);setError("");};
 const begin=()=>{try{setGame(startGame(names.slice(0,number)));setSelected(null);setTarget(null);setClaim(null);setError("");}catch(e){setError(String(e));}};
 const advance=()=>{if(!game)return;setGame(nextTurn(game));setSelected(null);setTarget(null);setClaim(null);};
 const send=()=>{if(!game)return;if(selected===null||target===null||claim===null){setError("カード・渡す相手・宣言するカード名をすべて選んでください。");return;}try{setGame(submitCard(game,selected,target,claim));setError("");}catch(e){setError(e instanceof Error?e.message:String(e));}};
 const pileInfo=(g:Game,p:number)=><div className="pile-icons">{CHARACTERS.map(c=>{const n=pileCount(g,p,c.id)-(g.stage==="reveal"&&!flipped&&g.verdict?.taker===p&&g.verdict.actual===c.id?1:0);return n>0?<span key={c.id} className={"pile-chip"+(n===2?" danger":"")} style={{borderColor:c.color}} title={c.ja}><CharacterArt kind={c.id}/> ×{n}</span>:null;})}</div>;
 const viewingHand=game?.stage==="select";
 return <div className="site">
  <header className="mast"><div className="mast-inner"><span className="mast-star">★</span><div><div className="brand">ダウトバトル！</div><div className="tagline">DOUBT BATTLE • THE OFFICE BLUFF GAME</div></div><span className="mast-star">★</span></div></header>
  <main className="frame">
   {!game&&<section className="hero">
    <div className="stamp">ブラフ × パーティー</div>
    <h1>そのカード、<br/><em>ホントに本当？</em></h1>
    <p>嘘をつくか、見破るか。<br/>3枚そろえたらあなたの負け！</p>
    <div className="splash-grid">{CHARACTERS.map(c=><div className="splash-item" key={c.id} style={{background:c.color}}><CharacterArt kind={c.id}/><small>{c.ja}</small></div>)}</div>
    <div className="panel">
     <h2>人数を選ぼう</h2>
     <div className="choice-row">{[3,4,5,6].map(n=><button key={n} className={n===number?"choice active":"choice"} onClick={()=>choose(n)}>{n}人</button>)}</div>
     <div className="name-fields">{names.slice(0,number).map((name,i)=><label key={i}>プレイヤー{i+1}<input maxLength={16} value={name} onChange={e=>setNames(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}</div>
     <button className="primary" onClick={begin}>ゲームスタート <span>▶</span></button>
     <button className="subtle-button" onClick={()=>setRules(!rules)}>遊び方を見る {rules?"▲":"▼"}</button>
     {rules&&<div className="rules"><p>①カードは6種類、それぞれ8枚ずつの合計48枚。シャッフルして全員に配り切ります。</p><p>②自分のカードを選び、相手と宣言名を選択する。嘘でもOK。</p><p>③相手は「本当」「嘘」で回答。正解なら送り手、不正解なら回答者がカードを引き取る。</p><p>④同じ種類が3枚になった人が負けで終了。</p><p>※スマホを交代で使うルール検証版です。</p></div>}
    </div>
   </section>}
   {game&&<div>
    <div className="topline"><span className="round">TURN {game.round}</span><span>参加 {game.players.length}人</span><button className="link-button" onClick={()=>{if(window.confirm("ゲームを終了しますか？"))setGame(null);}}>ゲーム終了</button></div>
    <section className="scoreboard"><h2>みんなの公開カード</h2><p className="deck-info">カードは全6種類・各8枚（合計48枚）</p><div className="scores">{game.players.map((p,i)=><div className={"player-box"+(i===game.turn?" current":"")} key={i}><div className="player-head"><strong>{p}</strong><small>手札 {game.hands[i].length}</small></div>{pileInfo(game,i)}</div>)}</div></section>
    {game.stage==="handoff"&&<section className="center-panel"><div className="handoff-icon">📱</div><h2>{game.players[game.turn]} の番！</h2><p>この人にスマホを渡してね。<br/>ほかの人は手札を見ないでください。</p><button className="primary" onClick={()=>setGame(revealHand(game))}>自分の手札を見る</button></section>}
    {viewingHand&&<section className="play-panel"><div className="section-head"><span className="step">STEP 1</span><h2>{game.players[game.turn]}の手札</h2></div><p>出すカードを選んでね。種類別に枚数を表示します。</p><div className="card-grid">{CHARACTERS.map(c=>{const count=game.hands[game.turn].filter(x=>x.kind===c.id).length;const active=game.hands[game.turn].find(x=>x.id===selected)?.kind===c.id;return count>0?<CardTile key={c.id} kind={c.id} count={count} selected={active} onClick={()=>{setSelected(game.hands[game.turn].find(x=>x.kind===c.id)?.id??null);setError("");}}/>:null;})}</div>
     <div className="section-head"><span className="step">STEP 2</span><h2>誰に渡す？</h2></div><div className="choice-row wrap">{game.players.map((p,i)=>i!==game.turn&&<button className={i===target?"choice active":"choice"} aria-pressed={i===target} key={i} onClick={()=>{setTarget(i);setError("");}}>{p}</button>)}</div>
     <div className="section-head"><span className="step">STEP 3</span><h2>何のカードだと言う？</h2></div><p>本当でも嘘でもOK！</p><div className="choice-row wrap">{CHARACTERS.map(c=><button className={claim===c.id?"choice active":"choice"} aria-pressed={claim===c.id} key={c.id} onClick={()=>{setClaim(c.id);setError("");}}>{c.icon} {c.ja}</button>)}</div>
     <div className="summary"><span>選んだカード：{selected===null?"未選択":character(game.hands[game.turn].find(c=>c.id===selected)!.kind).ja}</span><span>相手：{target===null?"未選択":game.players[target]}</span><span>宣言：{claim===null?"未選択":character(claim).ja}</span></div>
     {(selected===null||target===null||claim===null)&&<p className="selection-help" role="status">あと選ぶもの：{[selected===null&&"カード",target===null&&"渡す相手",claim===null&&"宣言するカード名"].filter(Boolean).join("・")}</p>}
     {error&&<p className="error" role="alert">{error}</p>}
     <button className="primary" onClick={send}>カードを裏向きで渡す ➜</button>
    </section>}
    {game.stage==="answer-handoff"&&game.pending&&<section className="center-panel"><div className="handoff-icon">📱</div><h2>{game.players[game.pending.to]} に渡してね！</h2><p>送り手は選んだキャラクター名を<br/>「これは○○です！」と声に出して伝えてね。</p><button className="primary" onClick={()=>setGame(revealQuestion(game))}>回答画面を開く</button></section>}
    {game.stage==="answer"&&game.pending&&<section className="center-panel"><p className="eyebrow">{game.players[game.pending.from]} からカードが届いた！</p><div className="card-back"><span>?</span><small>DOUBT BATTLE</small></div><p>声で聞いた宣言を思い出してね。</p><h2>本当？ それとも嘘？</h2><div className="answer-row"><button className="truth" onClick={()=>setGame(judge(game,true))}>✓ 本当！</button><button className="lie" onClick={()=>setGame(judge(game,false))}>✕ 嘘！</button></div></section>}
    {game.stage==="reveal"&&game.verdict&&<section className="center-panel"><div className="flip-scene"><div className="flip-inner"><div className="flip-back">?</div><div className="flip-front" style={{background:character(game.verdict.actual).color}}><CharacterArt kind={game.verdict.actual}/><strong>{character(game.verdict.actual).ja}</strong></div></div></div>{flipped&&<><div className="stamp">{game.verdict.correct?"正解！見破った！":"残念！だまされた！"}</div><p className="declaration">{game.players[game.verdict.taker]} が引き取り！</p><p>{game.verdict.correct?"回答が正しかったので送り手が回収。":"回答が外れたので回答者が回収。"}</p>{game.loser!==null&&<div className="lose-alert">同じカードが3枚！<br/>{game.players[game.loser]} の負け！</div>}<button className="primary" onClick={advance}>{game.loser!==null?"結果を見る":"次のターンへ ➜"}</button></>}</section>}
    {game.stage==="finished"&&<section className="center-panel result"><div className="handoff-icon">🏆</div><h1>ゲーム終了！</h1>{game.draw?<h2>引き分け！</h2>:<><h2>{game.players[game.loser!]}の負け！</h2>{game.verdict&&<p>「{character(game.verdict.actual).ja}」が3枚そろいました。</p>}<p>勝者：{game.players.filter((_,i)=>i!==game.loser).join("、")}</p></>}<button className="primary" onClick={begin}>もう一度遊ぶ ↻</button><button className="subtle-button" onClick={()=>setGame(null)}>ホームへ</button></section>}
   </div>}
   {error&&!viewingHand&&<div className="error" role="alert">{error}</div>}
  </main>
  <footer>DOUBT BATTLE · LOCAL WEB PROTOTYPE v0.1<br/>※ QR参加・オンライン対戦・Android版は未実装</footer>
 </div>;
}
