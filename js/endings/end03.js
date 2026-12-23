import {p,mio,line,scene,walk,wait,action,hold,cue,ending} from './steps.js?v=20261218-bond2';
const walkingTalk=(seconds,hint,...lines)=>({...walk(seconds,hint),lines});
const field=(name,effect='',mode)=>scene(name,effect,{reset:false,journey:'field',mio:mode});
export const END03=[
 field('field','','waiting'),walk(5,'声のする方へ進む'),field('field-mio','','waiting'),p('……あそこに、泣いている人がいる。'),action('声をかける'),field('field-mio','','greet'),line('少女','……あっ！ 人だ……！'),line('少女','ここ、どこなんですか……？ ずっと圏外で……。'),p('この辺りに電波が入る場所があるらしい。'),mio('本当ですか！？ 私も一緒に行っていいですか？'),p('ああ、もちろん。'),mio('……ありがとうございます。美緒っていいます。'),
 field('field-companion','','follow'),walk(8,'美緒と電波を探す'),
 walkingTalk(7,'あぜ道を進む',mio('さっきまでずっと、一人で歩いてたんです。何度も同じ場所に戻ってきて……。'),p('……俺もだ。でも、手掛かりはある。'),mio('一人じゃないって、すごく安心しますね。')),mio('帰ったら、お母さんに電話したいです。何も言わず遅くなっちゃって……。'),p('電波が入ったら、すぐかけよう。'),mio('はい。……そしたら、あなたにもお礼を……。'),p('そんなの、帰れてからでいいよ。'),mio('……ふふっ。'),
 mio('……手を繋いでも、いいですか？'),p('ああ。転ばないようにね。'),action('美緒の手を繋ぐ'),scene('field-companion','',{reset:false,journey:'field',mio:'follow',hand:true}),wait(.7),walk(7,'電波を探して進む'),walkingTalk(6,'足元に気をつけて進む',mio('……あの。もし、また何か起きても……二人で帰れますよね？'),p('ああ。一緒に帰ろう。'),mio('……約束ですよ。')),scene('field-mio-grab','',{reset:false,journey:'field',mio:'rescue',hand:false}),cue('splash'),mio('……っ！！'),hold('美緒の手を引く',4,[['美緒','……助けて……！！']],'quake',{feedback:'grip'}),p('……大丈夫か！？'),mio('……はぁ……はぁ……。ありがとう……。'),p('うわっ！！'),mio('……っ！！'),field('field-player-grab','quake','rescued'),p('美緒！！ 手を貸してくれ！！'),mio('……っ、抜けない……！'),wait(1),field('black','black','rescued'),line('徘徊者','おーい……。'),field('field-player-grab','','rescued'),mio('……いや……。'),mio('……もう、いや……。'),p('美緒……？'),mio('……ごめんなさい……！！'),field('field-underwater','submerged','gone'),p('待ってくれ！！'),p('美緒！！'),p('……頼むから……！！'),cue('splash'),wait(2),scene('black','black'),wait(2),
 scene('field-underwater','submerged'),p('……どれくらい経ったんだろう。'),p('……誰か……。'),scene('streetlight','submerged'),p('……人だ……。'),p('……助けて……。'),scene('field-underwater','submerged'),cue('splash'),wait(1),scene('black','black'),wait(1.5),
 ending('03','身代',['差し伸べた手は、振りほどかれた。','それでも彼は、誰かの手を求め続けた。'])
];
