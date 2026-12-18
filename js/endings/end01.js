import {p,n,mio,scene,walk,auto,wait,action,hold,survey,cue,ending} from './steps.js?v=20261218-art3';
export const END01=[
 scene('road'),p('……北の方へ行った人は、誰も戻ってこなかった。'),p('……帰れたのかもしれない。'),walk(7,'農道を進む'),
 scene('mio-road'),mio('……よかった……人がいた……。'),mio('ずっと歩いてるのに、どこにも着かなくて……。'),mio('お願いです。一緒に行ってもらえませんか……？'),action('一緒に進む'),scene('road-companion'),walk(5,'美緒と一緒に進む'),
 scene('road-warning','rift'),walk(7,'真っ直ぐ進む'),survey([{x:2.4,z:19,hint:'歪んだ電柱を見上げる'},{x:-3.8,z:21,hint:'農道脇の異変を確かめる'}]),mio('……空が、赤くなってる……。'),scene('road-wrath','quake'),cue('rumble'),walk(9,'地鳴りの中を進む'),mio('……戻ろうよ……！'),scene('road-collapse','quake'),cue('rumble'),wait(1.5),mio('……っ！！'),scene('road-rift','quake',{reset:false}),hold('美緒の手を掴む',4,[],'quake',{feedback:'grip'}),wait(.9),mio('……！！'),action('手を放して逃げる'),scene('road','rift'),walk(9,'裂け目から離れる'),scene('road-aftershock','rift'),wait(1.2),
 p('……仕方なかったんだ。'),p('……戻ってたら、俺も……。'),scene('black','black'),wait(2),scene('road-loop'),p('美緒……？ どこにいるんだ……？'),walk(10,'農道を進む'),scene('road-loop-dense'),p('……小屋が、増えてる……？'),{type:'walk',seconds:13,hint:'進む／小屋を調べる',shed:true},scene('black','black'),wait(1.2),scene('road-lost'),p('……誰か、いないのか……？'),p('おーい……。'),p('……寂しいよ……。'),scene('road-stranger'),auto(2),scene('black','black'),wait(1.8),
 ending('01','常夜',['生きるために、彼女を見捨てた。','それから彼は、誰かを求め続けた。'])
];
