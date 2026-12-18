import {p,n,line,scene,walk,wait,survey,ending} from './steps.js?v=20261218-art3';
export const END02=[
 scene('scarecrows'),walk(5,'案山子の間を進む'),survey([{x:-2.8,z:10,hint:'左の案山子を確かめる'},{x:3.2,z:13,hint:'草むらの案山子を確かめる'}]),walk(7,'案山子の間を抜ける'),p('……あそこに、光が……。'),scene('streetlight'),walk(8,'遠くの光へ進む'),scene('black','black'),wait(1.5),
 scene('village','dawn'),n('気がつくと、空が明るくなっていた。'),n('服は古び、持っていたはずの現代の物がなくなっていた。'),walk(3,'村の中を進む'),survey([{x:-2.5,z:8.5,hint:'道端の村人を確かめる'},{x:2.1,z:8,hint:'土の上の器を確かめる'}]),p('……全員、死んでるのか……？'),line('村人','……食い物を……。'),line('村人','……腹が……減った……。'),
 scene('village','dawn'),walk(9,'村から離れる'),scene('black','black'),wait(1),scene('village','dawn'),p('……また、ここだ……。'),p('……腹が減った。'),walk(6,'歩き続ける'),p('……なんだよ……さっきから……。'),p('……何か……食べないと……。'),scene('village','dawn',{pitch:-.42}),wait(2.4),scene('black','black'),wait(1.5),
 ending('02','飢土',['生きるために、神の土地を侵した。','故に、死ぬことさえ許されなかった。'])
];
