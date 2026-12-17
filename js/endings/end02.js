import {p,n,line,scene,walk,wait,ending} from './steps.js';
export const END02=[
 scene('scarecrows'),walk(7,'案山子の間を進む'),p('……あそこに、光が……。'),scene('streetlight'),walk(4,'遠くの光へ進む'),scene('black','black'),wait(1.5),
 scene('village','dawn'),n('気がつくと、空が明るくなっていた。'),n('服は古び、持っていたはずの現代の物がなくなっていた。'),walk(3,'村の中を進む'),p('……全員、死んでるのか……？'),line('村人','……食い物を……。'),line('村人','……腹が……減った……。'),
 scene('village','dawn'),walk(5,'村から離れる'),scene('black','black'),wait(1),scene('village','dawn'),p('……また、ここだ……。'),p('……腹が減った。'),walk(3,'歩き続ける'),p('……なんだよ……さっきから……。'),p('……何か……食べないと……。'),scene('village','dawn',{pitch:-.42}),wait(2.4),scene('black','black'),wait(1.5),
 ending('02','飢土',['生きるために、神の土地を侵した。','故に、死ぬことさえ許されなかった。'])
];
