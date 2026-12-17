// Independent full-screen diary reader. Game loop supplies elapsed seconds.
const fonts=['"Klee One"','"Yomogi"','"Hachi Maru Pop"','"Yuji Boku"'];
export function createDiaryReader(){
 const root=document.createElement('div'),title=document.createElement('div'),body=document.createElement('div'),next=document.createElement('button'),skip=document.createElement('button'),style=document.createElement('style');
 style.textContent='@import url("https://fonts.googleapis.com/css2?family=Klee+One:wght@600&family=Yomogi&family=Hachi+Maru+Pop&family=Yuji+Boku&display=swap");';
 document.body.appendChild(style);
 root.id='diaryReader';body.id='diaryText';next.id='diaryNext';skip.id='diarySkip';
 Object.assign(root.style,{position:'fixed',inset:'0',zIndex:'10000',display:'none',flexDirection:'column',boxSizing:'border-box',padding:'max(20px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-right)) max(18px, env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left))',background:'radial-gradient(ellipse at center,#e8dfc7 15%,#c6b18a 100%)',color:'#30271f',touchAction:'pan-y'});
 Object.assign(title.style,{fontSize:'16px',borderBottom:'1px solid #8d795c',paddingBottom:'10px'});
 Object.assign(body.style,{flex:'1',overflowY:'auto',whiteSpace:'pre-wrap',lineHeight:'1.85',fontSize:'clamp(17px, 2.6vw, 24px)',padding:'16px 0',minHeight:'0',overflowWrap:'anywhere'});
 for(const b of [next,skip])Object.assign(b.style,{padding:'12px',marginTop:'6px',background:'#403529',color:'#f4ead5',border:'1px solid #76654c',borderRadius:'4px',fontSize:'16px'});
 root.appendChild(title);root.appendChild(body);root.appendChild(next);document.body.appendChild(root);
 let pages=[],page=0,chars=[],shown=0,elapsed=0,done=null,active=false;
 function reveal(){shown=chars.length;body.textContent=chars.join('');next.disabled=false;skip.style.display='none'}
 function render(){chars=Array.from(pages[page]);shown=0;elapsed=0;body.textContent='';body.scrollTop=0;title.textContent=author+'　'+(page+1)+' / '+pages.length;next.textContent=page===pages.length-1?'日記を閉じる':'次のページへ';reveal()}
 let author='';
 function close(){active=false;root.style.display='none';done=null}
 function open(i,name,entries,onDone){author=name;pages=entries;page=0;done=onDone;active=true;body.style.fontFamily=fonts[i]+', cursive, sans-serif';body.style.fontWeight=i===0?'600':'400';body.style.letterSpacing=i===3?'.07em':'.025em';root.style.display='flex';render()}
 skip.onclick=()=>{if(active)reveal()};
 next.onclick=()=>{if(!active||shown<chars.length)return;if(page+1<pages.length){page++;render()}else{const fn=done;close();fn?.()}};
 function update(){}
 return {open,close,update};
}
