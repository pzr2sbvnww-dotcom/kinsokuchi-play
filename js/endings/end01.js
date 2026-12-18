import {p,line,mio,scene,walk,auto,wait,action,hold,cue,ending} from './steps.js?v=20261218-flow1';
const north=(name,effect='',mode)=>scene(name,effect,{reset:false,journey:'north',mio:mode});
export const END01=[
 scene('road','',{journey:'north',mio:'waiting'}),p('……北の方へ行った人は、誰も戻ってこなかった。'),p('……帰れたのかもしれない。'),walk(8,'農道を進む'),
 north('mio-road','','waiting'),p('……人がいる……？'),line('少女','……あっ……！'),line('少女','よかった……。ちゃんと、人ですよね……？'),p('ああ。……怪我はない？'),line('少女','はい。ずっと歩いてるのに、どこにも着かなくて……。'),line('少女','お願いです。一緒に行ってもらえませんか……？'),p('もちろん。俺も帰る方法を探してる。'),mio('ありがとうございます……。私、美緒っていいます。'),action('一緒に進む'),
 north('road-companion','','follow'),walk(8,'美緒と一緒に進む'),
 mio('私、学校から帰る途中だったんです。いつもはこんな道、通らないんですけど。'),p('俺も近道しようとして、ここに迷い込んだ。'),mio('……同じですね。なんか、少し安心しました。'),walk(8,'一緒に農道を進む'),
 mio('お母さんから、晩ごはんできたよって連絡が来てて……。返事しないと、心配しますよね。'),p('帰ったら連絡してあげよう。何食べたかったんだ？'),mio('カレーです。お母さんのカレー、すごくおいしいんですよ。'),p('……いいな。早く帰らないとな。'),mio('ふふっ。はい。'),
 north('road-warning','','follow'),walk(9,'道なりに進む'),mio('一人だった時、ずっと怖くて……。誰かと話せるだけで、こんなに違うんですね。'),p('もう一人じゃない。絶対、一緒に帰ろう。'),mio('……約束ですよ。'),
 north('road-wrath','','follow'),walk(9,'農道を進む'),mio('……ねえ。さっきから、空の色……変じゃないですか？'),p('……ああ。少しずつ、何かおかしくなってる。'),mio('……そばにいてもらえますか……？'),p('……大丈夫。離れないようにしよう。'),
 walk(8,'美緒と一緒に進む'),mio('……戻ろうよ……！'),p('……待って。足元、気をつけて。'),walk(5,'ゆっくり進む'),
 north('road-collapse','quake','rescue'),cue('rumble'),wait(1.5),mio('……っ！！'),north('road-rift','quake','rescue'),hold('美緒の手を掴む',4,[],'quake',{feedback:'grip'}),wait(.9),mio('お願い……！　置いていかないで……！'),p('……っ……。'),mio('一緒に帰るって……言ったじゃないですか……！'),action('手を放して逃げる'),
 north('road-aftershock','rift','gone'),walk(9,'裂け目から離れる'),wait(1.2),
 p('……仕方なかったんだ。'),p('……戻ってたら、俺も……。'),scene('black','black'),wait(2),scene('road-loop'),p('美緒……？ どこにいるんだ……？'),walk(10,'農道を進む'),scene('road-loop-dense','',{reset:false}),p('……小屋が、増えてる……？'),{type:'walk',seconds:13,hint:'進む／小屋を調べる',shed:true},scene('black','black'),wait(1.2),scene('road-lost'),p('……誰か、いないのか……？'),p('おーい……。'),p('……寂しいよ……。'),scene('road-stranger'),auto(2),scene('black','black'),wait(1.8),
 ending('01','常夜',['生きるために、彼女を見捨てた。','それから彼は、誰かを求め続けた。'])
];
