import {p,line,mio,scene,walk,auto,wait,action,hold,cue,ending} from './steps.js?v=20261218-bond2';
const walkingTalk=(seconds,hint,...lines)=>({...walk(seconds,hint),lines});
const north=(name,effect='',mode,extra={})=>scene(name,effect,{reset:false,journey:'north',mio:mode,...extra});
export const END01=[
 scene('road','',{journey:'north',mio:'waiting'}),p('……北の方へ行った人は、誰も戻ってこなかった。'),p('……帰れたのかもしれない。'),walk(8,'農道を進む'),
 north('mio-road','','waiting'),p('……誰か、泣いてる……？'),action('声をかける'),north('mio-road','','greet'),p('……大丈夫？'),line('少女','……あっ……！'),line('少女','よかった……。ちゃんと、人ですよね……？'),p('ああ。……怪我はない？'),line('少女','はい。ずっと歩いてるのに、どこにも着かなくて……。'),line('少女','お願いです。一緒に行ってもらえませんか……？'),p('もちろん。俺も帰る方法を探してる。'),mio('ありがとうございます……。私、美緒っていいます。'),action('一緒に進む'),
 north('road-companion','','follow'),walk(14,'美緒と一緒に進む'),
 mio('私、学校から帰る途中だったんです。いつもはこんな道、通らないんですけど。'),p('俺も近道しようとして、ここに迷い込んだ。'),mio('……同じですね。なんか、少し安心しました。'),walk(14,'一緒に農道を進む'),
 walkingTalk(16,'農道を進む',mio('お母さんから、晩ごはんできたよって連絡が来てて……。返事しないと、心配しますよね。'),p('帰ったら連絡してあげよう。何食べたかったんだ？'),mio('カレーです。お母さんのカレー、すごくおいしいんですよ。'),p('……いいな。早く帰らないとな。'),mio('ふふっ。はい。')),
 mio('あの、明日、友達と約束してるんです。ずっと楽しみにしてたから……。'),p('だったら、絶対に間に合わないとな。'),mio('……はい。約束、破りたくないです。'),mio('……もしよかったら、手、繋いでもらえませんか？'),p('……ああ。離れないようにね。'),action('美緒の手を繋ぐ'),north('road-companion','','follow',{hand:true}),wait(.8),mio('……あったかい。よかった……。'),walk(16,'手を繋いで進む'),
 north('road-warning','','follow'),mio('一人だった時、ずっと怖くて……。誰かと話せるだけで、こんなに違うんですね。'),p('もう一人じゃない。絶対、一緒に帰ろう。'),mio('……約束ですよ。'),walk(14,'道なりに進む'),
 walkingTalk(16,'美緒と農道を進む',mio('……あれ？　さっきの家、こんなにたくさんありましたっけ……？'),p('……気のせいだといいんだけど。'),mio('……手、離さないでくださいね。')),
 north('road-wrath','','follow'),walkingTalk(16,'農道を進む',mio('……ねえ。空の色……変じゃないですか？'),p('……ああ。少しずつ、何かおかしくなってる。'),mio('……二人なら、何か手掛かりを見つけられるかもしれません。'),p('大丈夫。前だけ見ていこう。')),
 walkingTalk(14,'美緒と一緒に進む',mio('帰ったら、ちゃんとお礼を言いたいんです。名前、聞いてもいいですか？'),p('……帰ったらね。まずはここを出よう。'),mio('ふふ……じゃあ、絶対ですよ。')),
 north('road-pursuit','','follow',{pursuit:true}),cue('step'),wait(1.15),line('徘徊者','……おーい……。'),mio('……え？　後ろ……誰か……！'),p('……走れ！！'),north('road-pursuit','','follow',{focus:'ahead'}),wait(1.1),{type:'walk',seconds:28,hint:'逃げろ！！',chase:true},
 north('road-collapse','quake','rescue',{hand:false}),cue('rumble'),wait(.8),mio('……っ！！　いやっ！！'),north('road-rift','quake','rescue'),hold('美緒の手を掴む',6,[['美緒','お願い……！　置いていかないで……！'],['主人公','……くそっ、抜けない……！']],'quake',{feedback:'grip'}),
 north('road-threat','quake','rescue',{focus:'enemy'}),wait(1),line('徘徊者','……見つけた。'),p('……っ、すぐ後ろに……！'),north('road-rift','quake','rescue',{focus:'mio'}),wait(1),mio('一緒に帰るって……言ったじゃないですか……！'),p('……ごめん……。'),wait(2.5),action('手を放して逃げる'),
 north('road-aftershock','rift','gone',{hand:false}),{...walkingTalk(9,'逃げる',mio('いやあああああっ！！'),p('ごめん……ごめん……')),escape:true},wait(1.2),
 p('……仕方なかったんだ。'),p('……戻ってたら、俺も……。'),scene('black','black'),wait(2),scene('road-loop'),p('美緒……？ どこにいるんだ……？'),walk(10,'農道を進む'),scene('road-loop-dense','',{reset:false}),p('……小屋が、増えてる……？'),{type:'walk',seconds:13,hint:'進む／小屋を調べる',shed:true},scene('black','black'),wait(1.2),scene('road-lost'),p('……誰か、いないのか……？'),p('おーい……。'),p('……寂しいよ……。'),scene('road-stranger'),auto(2),scene('black','black'),wait(1.8),
 ending('01','常夜',['生きるために、彼女を見捨てた。','それから彼は、誰かを求め続けた。'])
];
