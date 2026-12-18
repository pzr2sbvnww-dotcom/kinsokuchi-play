import {p,line,scene,walk,wait,choice,cue} from './steps.js?v=20261218-flow1';
export const LEFT=[
 scene('field','',{journey:'field',mio:'waiting'}),walk(9,'あぜ道を進む'),scene('field','signal',{reset:false,journey:'field'}),cue('ring'),p('……あっ、電波が入った。'),wait(.8),scene('field','no-signal',{reset:false,journey:'field'}),p('……この辺りのはずなんだけど……。'),
 line('？？？','……誰か……いませんか……？'),line('？？？','……誰か……助けてください……。'),p('……人の声……？'),p('……待てよ。'),scene('black','black',{reset:false,journey:'field'}),line('徘徊者','おーい……。'),line('徘徊者','誰かいないのか……。'),scene('field','',{reset:false,journey:'field'}),p('……また、あいつみたいな奴だったら……。'),p('……でも、本当に人がいるのかもしれない。'),
 choice([['03','声のする方へ進む。','危険かもしれないが、他にも迷い込んだ人がいるのかもしれない。'],['05','来た道を少し戻る。','声の主が人間とは限らない。先ほど電波が入った場所に戻ろう。']])
];
