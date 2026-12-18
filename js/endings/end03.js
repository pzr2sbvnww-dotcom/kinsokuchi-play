import {p,mio,line,scene,walk,wait,hold,survey,cue,ending} from './steps.js?v=20261218-art3';
export const END03=[
 scene('field'),walk(3,'声のする方へ進む'),scene('field-mio'),mio('……あっ！ 人だ……！'),mio('ここ、どこなんですか……？ ずっと圏外で……。'),p('この辺りに電波が入る場所があるらしい。'),mio('本当ですか！？ 私も一緒に行っていいですか？'),
 scene('field-companion'),walk(5,'美緒と電波を探す'),survey([{x:1.6,z:11,hint:'電波の途切れる田んぼを確かめる'}]),walk(3,'あぜ道を進む'),scene('field-mio-grab'),cue('splash'),mio('……っ！！'),hold('美緒の手を引く',4,[],'quake',{feedback:'grip'}),p('……大丈夫か！？'),mio('……はぁ……はぁ……。'),p('うわっ！！'),mio('……っ！！'),p('美緒！！ 手を貸してくれ！！'),mio('……っ、抜けない……！'),scene('field-player-grab','quake',{reset:false}),wait(1),scene('black','black'),line('徘徊者','おーい……。'),scene('field-player-grab'),mio('……いや……。'),mio('……もう、いや……。'),p('美緒……？'),mio('……ごめんなさい……！！'),scene('field-underwater','submerged'),p('待ってくれ！！'),p('美緒！！'),p('……頼むから……！！'),cue('splash'),wait(2),scene('black','black'),wait(2),
 scene('field-underwater','submerged'),p('……どれくらい経ったんだろう。'),p('……誰か……。'),scene('streetlight','submerged'),p('……人だ……。'),p('……助けて……。'),scene('field-underwater','submerged'),cue('splash'),wait(1),scene('black','black'),wait(1.5),
 ending('03','身代',['差し伸べた手は、振りほどかれた。','それでも彼は、誰かの手を求め続けた。'])
];
