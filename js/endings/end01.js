import {p,n,mio,scene,walk,auto,wait,action,cue,ending} from './steps.js';
export const END01=[
 scene('road'),p('……北の方へ行った人は、誰も戻ってこなかった。'),p('……帰れたのかもしれない。'),walk(7,'農道を進む'),
 scene('mio-road'),mio('……よかった……人がいた……。'),mio('ずっと歩いてるのに、どこにも着かなくて……。'),mio('お願いです。一緒に行ってもらえませんか……？'),action('一緒に進む'),scene('road-companion'),walk(5,'美緒と一緒に進む'),
 scene('road-warning','rift'),walk(5,'真っ直ぐ進む'),mio('……空が、赤くなってる……。'),scene('road-wrath','quake'),cue('rumble'),walk(5,'地鳴りの中を進む'),mio('……戻ろうよ……！'),scene('road-collapse','quake'),cue('rumble'),wait(1.5),mio('……っ！！'),scene('road-rift','quake',{reset:false}),action('美緒の手を掴む'),wait(2),mio('……！！'),action('手を放して逃げる'),scene('road','rift'),walk(4,'裂け目から離れる'),scene('road-aftershock','rift'),wait(1.2),
 p('……仕方なかったんだ。'),p('……戻ってたら、俺も……。'),scene('black','black'),wait(2),scene('road-loop'),p('美緒……？ どこにいるんだ……？'),walk(6,'農道を進む'),scene('road-loop-dense'),p('……小屋が、増えてる……？'),{type:'walk',seconds:8,hint:'進む／小屋を調べる',shed:true},scene('black','black'),wait(1.2),scene('road-lost'),p('……誰か、いないのか……？'),p('おーい……。'),p('……寂しいよ……。'),scene('road-stranger'),auto(2),scene('black','black'),wait(1.8),
 ending('01','常夜',['生きるために、彼女を見捨てた。','それから彼は、誰かを求め続けた。'])
];
