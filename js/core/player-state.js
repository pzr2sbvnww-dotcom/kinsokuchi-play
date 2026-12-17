// Feature owns its private state. Only the API below is shared.
export const dependencies = [];
export function init(ctx){
let px=0,pz=0,yaw=0,pitch=0,lamp=true,run=false,active=false,axes=[0,0],keys={},joy=null,look=null;
return Object.freeze({
    get active(){return active;},
    set active(value){active=value;},
    get axes(){return axes;},
    set axes(value){axes=value;},
    get joy(){return joy;},
    set joy(value){joy=value;},
    get keys(){return keys;},
    set keys(value){keys=value;},
    get lamp(){return lamp;},
    set lamp(value){lamp=value;},
    get look(){return look;},
    set look(value){look=value;},
    get pitch(){return pitch;},
    set pitch(value){pitch=value;},
    get px(){return px;},
    set px(value){px=value;},
    get pz(){return pz;},
    set pz(value){pz=value;},
    get run(){return run;},
    set run(value){run=value;},
    get yaw(){return yaw;},
    set yaw(value){yaw=value;}
});
}
