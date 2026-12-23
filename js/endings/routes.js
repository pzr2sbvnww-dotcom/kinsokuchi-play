// Each route is independent. Only this catalogue knows how to select it.
import {END01} from './end01.js?v=20261223-control-log1';
import {END02} from './end02.js?v=20261218-bond2';
import {LEFT} from './left.js?v=20261218-bond2';
import {END03} from './end03.js?v=20261223-control-log1';
import {END04} from './end04.js?v=20261218-memory3';
import {END05} from './end05.js?v=20261218-bond2';
import {END06} from './end06.js?v=20261218-memory3';
export const ROUTES={'01':END01,'02':END02,'03':END03,'04':END04,'05':END05,'06':END06,left:LEFT};
export const JUNCTION=[
 ['01','真っ直ぐ進む。','暗闇の奥まで農道が真っ直ぐ続いている。'],
 ['02','右へ進む。','生い茂った草むらに、無数の案山子が立っている。'],
 ['left','左へ進む。','田んぼの間に、人一人が通れるほどの細いあぜ道がある。'],
 ['04','斜め左の道へ進む。','道の先に、古びた鳥居が見える。']
];
