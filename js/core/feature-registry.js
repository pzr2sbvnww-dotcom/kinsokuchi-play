// Each feature can see only its declared dependencies. Lazy access allows safe
// runtime cycles without relying on ESM initialization or implicit globals.
export function createRegistry(){
  const features = new Map();
  return Object.freeze({
    install(name, feature){
      if(features.has(name)) throw Error(`Duplicate feature: ${name}`);
      const context = Object.create(null);
      for(const dep of feature.dependencies){
        if(dep===name) throw Error(`Self dependency: ${name}`);
        Object.defineProperty(context,dep,{enumerable:true,get(){
          if(!features.has(dep)) throw Error(`Feature ${name} accessed ${dep} before initialization`);
          return features.get(dep);
        }});
      }
      const api=feature.init(Object.freeze(context));
      features.set(name,api);
      return api;
    },
    get(name){if(!features.has(name))throw Error(`Unknown feature: ${name}`);return features.get(name);}
  });
}
