import {p,n,line,scene,walk,wait,action,survey,cue,ending} from './steps.js?v=20261218-art3';
export const END05=[
 scene('field'),walk(2,'先ほど電波が入った場所へ戻る'),scene('field','incoming'),cue('ring'),action('応答する'),
 line('母','もしもし？ 今どこ？'),line('母','もう遅いよ。気をつけて帰ってきなさいね。'),p('……母さん……？'),p('……うん。もうすぐ帰る。'),
 scene('road'),walk(8,'農道を進む'),scene('streetlight'),p('……街灯だ。'),p('……もしかして……。'),scene('black','black'),wait(1.5),
 n('農道を抜けると、見慣れた住宅街に出た。'),n('いつもの帰り道だった。'),n('こんなにも家に帰りたいと思ったのは、初めてだった。'),n('ようやく、帰ってきた。'),
 scene('room-hall','silent'),p('……ただいま。'),wait(2),walk(2,'自室へ向かう'),action('自室のドアを開ける'),scene('room','silent'),survey([{x:2.2,z:3,hint:'机の方を向く'},{x:-2.25,z:3,hint:'ベッドの方を向く'}]),
 {type:'explore',items:[['机','いつも使っている机だ。'],['本棚','見慣れた本が並んでいる。'],['服','脱いだ服が置いてある。'],['ベッド','いつものベッドだ。']],label:'横になる'},
 p('……疲れた。'),p('とりあえず、少し休もう……。'),action('横になる'),
 scene('black','black'),n('ようやく、安心して眠れる。'),n('そう思いながら、ベッドに横になった。'),wait(1.5),n('どれくらい経っただろう。'),n('いつまで経っても、家族の声が聞こえてこない。'),n('そういえば、帰り道でも誰にも会わなかった。'),n('……母さんは、どこにいるんだろう。'),
 scene('room','silent'),p('……母さん？'),wait(2),walk(4.5,'自室のドアへ'),action('ドアを開ける'),scene('room-open','silent',{reset:false}),wait(2),action('ドアを閉める'),scene('room','silent',{reset:false}),action('もう一度開ける'),scene('room-open','silent',{reset:false}),p('…………。'),p('……帰ってきたのに……。'),wait(3),scene('black','black'),wait(2),
 ending('05','偽郷',['帰る場所はあった。','帰る世界は、なかった。'])
];
