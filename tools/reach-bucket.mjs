// Preview only. Every object disappears when the local server exits.
export function memoryBucket() {
  const objects=new Map();
  return {
    async put(k,body,options) {
      if(options?.onlyIf&&objects.has(k))return null;
      const data=Buffer.from(await new Response(body).arrayBuffer());
      objects.set(k,data);
      return {size:data.length};
    },
    async get(k,options) {
      const data=objects.get(k),range=options?.range;
      if(!data)return null;
      return {size:data.length,body:new Response(range?data.subarray(range.offset,range.offset+range.length):data).body};
    },
    async head(k){return objects.has(k)?{size:objects.get(k).length}:null;},
    async delete(keys){for(const k of [keys].flat())objects.delete(k);}
  };
}
