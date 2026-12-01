/* P.A Awalé — moteur de règles (Abapa). Pur JS, testable sous Node. */
(function(root){
  const N=12, WIN=25;
  function newGame(){return {pits:Array(N).fill(4),store:[0,0],turn:0,moves:0,over:false,winner:null};}
  const side=(i)=>i<6?0:1;                 // 0 = Sud (0..5), 1 = Nord (6..11)
  const own=(p,i)=>side(i)===p;
  function seedsOf(s,p){let t=0;for(let i=p*6;i<p*6+6;i++)t+=s.pits[i];return t;}
  function clone(s){return {pits:s.pits.slice(),store:s.store.slice(),turn:s.turn,moves:s.moves,over:s.over,winner:s.winner};}
  // Joue un coup sans contrôle de légalité ; renvoie {state, path, captured}
  function sow(s,i){
    const n=clone(s); let k=n.pits[i]; n.pits[i]=0; let j=i; const path=[];
    while(k>0){ j=(j+1)%N; if(j===i)continue; n.pits[j]++; path.push(j); k--; }
    const p=s.turn, opp=1-p; let captured=[];
    // capture en remontant sur le camp adverse
    let c=j, tmp=[];
    while(side(c)===opp && (n.pits[c]===2||n.pits[c]===3)){ tmp.push(c); c=(c-1+N)%N; }
    if(tmp.length){
      const total=tmp.reduce((a,x)=>a+n.pits[x],0);
      // règle du « grand chelem » : on ne prend pas tout l'adversaire
      if(total<seedsOf(n,opp)){ for(const x of tmp){n.store[p]+=n.pits[x];n.pits[x]=0;} captured=tmp; }
    }
    n.turn=opp; n.moves++;
    return {state:n,path,captured};
  }
  function legalMoves(s){
    const p=s.turn, opp=1-p, out=[];
    for(let i=p*6;i<p*6+6;i++){
      if(!s.pits[i])continue;
      if(seedsOf(s,opp)===0){ const r=sow(s,i).state; if(seedsOf(r,opp)===0)continue; } // obligation de nourrir
      out.push(i);
    }
    return out;
  }
  function finish(s){
    // fin : victoire à 25, plus de coup légal (le joueur bloqué ne peut nourrir), ou partie trop longue
    if(s.store[0]>=WIN||s.store[1]>=WIN){s.over=true;}
    else if(legalMoves(s).length===0){
      // personne ne peut plus nourrir : chacun garde les graines de son camp
      s.store[0]+=seedsOf(s,0); s.store[1]+=seedsOf(s,1); s.pits.fill(0); s.over=true;
    } else if(s.moves>=300){ s.store[0]+=seedsOf(s,0); s.store[1]+=seedsOf(s,1); s.pits.fill(0); s.over=true; }
    if(s.over) s.winner = s.store[0]>s.store[1]?0 : s.store[1]>s.store[0]?1 : -1;
    return s;
  }
  function play(s,i){ const r=sow(s,i); finish(r.state); return r; }
  // IA : minimax alpha-bêta, évaluation = écart de graines capturées (+ petit bonus mobilité)
  function evaluate(s,me){ if(s.over) return s.winner===me?1000:s.winner===-1?0:-1000;
    return (s.store[me]-s.store[1-me])*10 + (seedsOf(s,me)-seedsOf(s,1-me))*0.5; }
  function search(s,depth,a,b,me){
    if(depth===0||s.over) return evaluate(s,me);
    const ms=legalMoves(s); if(!ms.length) return evaluate(finish(clone(s)),me);
    if(s.turn===me){ let v=-1e9; for(const m of ms){ v=Math.max(v,search(play(s,m).state,depth-1,a,b,me)); a=Math.max(a,v); if(a>=b)break; } return v; }
    let v=1e9; for(const m of ms){ v=Math.min(v,search(play(s,m).state,depth-1,a,b,me)); b=Math.min(b,v); if(a>=b)break; } return v;
  }
  function bestMove(s,depth,rnd){
    const ms=legalMoves(s); if(!ms.length) return -1;
    rnd=rnd||Math.random;
    if(depth<=0) return ms[Math.floor(rnd()*ms.length)];
    let best=-1e9, list=[];
    for(const m of ms){ const v=search(play(s,m).state,depth-1,-1e9,1e9,s.turn); if(v>best+1e-9){best=v;list=[m];} else if(Math.abs(v-best)<1e-9) list.push(m); }
    return list[Math.floor(rnd()*list.length)];
  }
  const API={newGame,legalMoves,play,sow,bestMove,seedsOf,finish,clone,WIN};
  if(typeof module!=='undefined') module.exports=API; else root.Awale=API;
})(this);
