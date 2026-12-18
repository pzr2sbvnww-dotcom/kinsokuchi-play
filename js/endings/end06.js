import {p,n,s,line,scene,walk,auto,wait,action,hold,cue,ending} from './steps.js?v=20261218-bond2';
import {INTRO,ACTS} from './sacred-dialogue.js';
const remember=photo=>scene('memory','memory',{reset:false,photo});
const house=()=>scene('house','silent',{reset:false});
const thought=(name,text)=>line(name,'（'+text+'）');
const recalled=text=>thought('宗明',text);
const inserts={
 '1:1':remember('memory-village'),'1:5':remember('memory-field'),'1:9':remember('memory-hunger'),'1:15':remember('memory-family'),'1:19':house(),
 '2:10':remember('memory-plea'),'2:16':house(),
 '3:4':remember('memory-calamity'),'3:8':remember('memory-cursed-fields'),'3:15':remember('memory-cursed-hunger'),'3:26':house(),
 '4:19':remember('memory-wanderer'),'4:20':remember('memory-scarecrow'),'4:21':remember('memory-jizo'),'4:31':house()
};
// Preserve every canonical line in order, only insert visual flashback cues.
const canonical=ACTS.flatMap((act,a)=>act.flatMap(([name,text],i)=>[...(inserts[a+':'+i]?[inserts[a+':'+i]]:[]),line(name,text)]));
export const END06=[
 scene('house-empty','silent'),walk(2,'古民家に戻る'),scene('house-empty','silent',{reset:false}),...INTRO.slice(0,2).map(n),action('押し入れに身を隠す'),scene('black','black'),...INTRO.slice(2).map(n),cue('door'),cue('step'),wait(1.5),s('……戻ったぞ。'),n('宗明の声だった。'),n('私は安堵し、押し入れから出た。'),scene('house','silent'),...canonical.slice(3),
 // Eighth act: no divine figure or eyes.
 scene('black','black'),n('私は宗明の後についていった。'),n('どれほど歩いただろう。'),n('やがて、深い森の中へと足を踏み入れた。'),
 scene('forest'),walk(5,'宗明の後についていく'),s('……ここから先は、神の御座す場所だ。'),s('決して余計なことはせず、私の後について参れ。'),p('……はい。'),walk(6,'宗明の後についていく'),scene('tree'),walk(2.5,'御神木の方へ'),p('……血……？'),s('……ここに座れ。'),action('膝をつく'),scene('tree','kneel',{reset:false}),p('…………。'),
 // Ninth act: replace the petition with an apology, without a success signal.
 hold('祈る',6,[['主人公','（……お願いします。）'],['主人公','（元の世界に帰してください……。）'],['主人公','（……どうか、お願いします……。）']]),cue('rumble'),
 recalled('親が子を看取り、子が親を看取る。'),recalled('私は村人たちに、神の土地を耕すことを許した。'),recalled('千年近く経った今も、あの者たちは飢え続けておる。'),recalled('だが、私には謝罪をやめる理由も、資格もない。'),thought('主人公','…………。'),cue('rumble'),wait(2.5),
 hold('謝る',6,[['主人公','（……ごめんなさい。）'],['主人公','（……何も知らずに、踏み込んでしまって……。）'],['主人公','（……本当に、ごめんなさい……。）']]),cue('rumble'),
 // Tenth act: the priest's punishment is heard, never directly shown.
 scene('black','black'),thought('主人公','……本当に、ごめんなさい……。'),s('……どうか、私の罪をお許しくだされ。'),cue('rumble'),s('……誠に、申し訳ございませぬ。'),cue('crush'),wait(.8),p('……っ！？'),
 scene('tree-blood','quake',{pitch:-.22}),wait(1.2),p('…………。'),p('……宗明さん……？'),cue('rumble'),wait(1),p('……うわっ……！！'),scene('black','black'),wait(3),
 // Eleventh act: the genuine return differs from END05.
 cue('car'),p('……ん……。'),scene('real','kneel',{pitch:-.28}),p('……ここ……。'),action('起き上がる'),scene('real'),cue('car'),p('……まさか……。'),action('スマホを確認する'),scene('real','connected',{reset:false}),p('……帰ってきた……。'),p('……帰って、これた……。'),scene('real','kneel',{reset:false}),wait(2),action('立ち上がる'),scene('real'),auto(1.5),
 recalled('そこは神の御座す場所。'),recalled('人が足を踏み入れることも、木々を切ることも、土を掘り返すことも許されてはおらなんだ。'),p('…………。'),p('……そうか……。'),p('……千年前から、何も変わってないんだ。'),recalled('だが、私には謝罪をやめる理由も、資格もない。'),recalled('あの者たちの苦しみは、今も終わっておらぬのだから。'),
 recalled('ところで……お主のいた世界は栄えておるのか？'),recalled('人で溢れておるのか？'),recalled('そうか……。'),p('…………。'),p('……じゃあ、あの人たちはまだ……。'),wait(2),scene('black','black'),wait(2),
 ending('06','神域',['千年の時が流れた。','人は今も、神の土地に生きている。','罰は終わらない。'])
];
