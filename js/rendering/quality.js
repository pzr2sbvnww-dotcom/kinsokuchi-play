export const PRESETS=Object.freeze({
 low:Object.freeze({level:0,scale:.85,maxWidth:900,near:20,far:37,shadow:0}),
 medium:Object.freeze({level:1,scale:1.15,maxWidth:1300,near:32,far:60,shadow:512}),
 high:Object.freeze({level:2,scale:1.5,maxWidth:1800,near:46,far:85,shadow:768}),
});
export function chooseQuality(){
 let choice;try{choice=new URLSearchParams(location.search).get('quality')||localStorage.getItem('ks-quality');}catch{}
 if(choice&&Object.hasOwn(PRESETS,choice))return choice;
 return typeof navigator!=='undefined'&&(/iPhone|iPad|Android/i.test(navigator.userAgent)||navigator.maxTouchPoints>1)?'low':'medium';
}
