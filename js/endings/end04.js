import {p,n,scene,walk,wait,action,hold,cue,ending} from './steps.js?v=20261218-flow1';
export const END04=[
 scene('shrine'),walk(4,'鳥居へ向かう'),scene('shrine','silent',{reset:false}),n('手記には、祈っている間だけ異変が収まると書かれていた。'),wait(2),
 scene('shrine','eyes',{reset:false}),wait(2.3),p('……なんなんだよ！！'),scene('shrine','eyes',{reset:false}),walk(7,'鳥居の方へ逃げる'),scene('shrine','eyes',{reset:false}),cue('rumble'),p('……見るな！！'),p('……こっちを見るなぁ！！'),
 hold('祈る',3,[],'closed'),scene('shrine','silent',{reset:false}),wait(2),action('手を下ろす'),scene('shrine','eyes',{reset:false}),p('……ごめんなさい！！'),p('……もう見ませんから……！！'),p('……お願いです……許してください……！！'),
 hold('祈り続ける',5,[],'closed'),scene('shrine','closed'),wait(2.5),scene('black','black'),n('…………。'),wait(2.5),scene('shrine-statue','silent'),wait(3),scene('black','black'),
 ending('04','人柱',['何を恐れていたのか、もう思い出せない。','それでも、祈りをやめることはできなかった。'])
];
