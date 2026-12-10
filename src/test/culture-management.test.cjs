const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../original.html'),'utf8');
function setup({confirm=true,write=true}={}) {
 const current={id:'a',name:'1号皿',species:['pen'],medium:'pda',method:'point',temperature:27,light:1,colonies:[{id:1}],observations:[{}],hours:48,life:{dead:true}};
 const other={id:'b',name:'2号皿',colonies:[{id:2}]};
 const elements=new Map();
 const c={firstRecord:current,firstActive:true,momentBusy:false,planting:null,appMeta:{dishes:[other],frames:[{dishId:'a'},{dishId:'b'}],events:[{dishId:'a'},{dishId:'b'}]},window:{confirm:()=>confirm},crypto:{randomUUID:()=> 'fresh'},Date,Life:{ensure:r=>r.life={dead:false}},syncStorage:()=>false,appRestoreReplay(){},writeFirstDish:r=>{if(write)c.disk=structuredClone(r);return write;},saveAppMeta:()=>true,setupIdentity:r=>r.id,appNavigate:(...args)=>c.navigation=args,appToast:t=>c.toast=t,document:{getElementById:id=>{if(!elements.has(id))elements.set(id,{});return elements.get(id);}},appDishes:()=>[c.firstRecord,...c.appMeta.dishes],appOpenDish(){}};
 vm.createContext(c);
 vm.runInContext(source.slice(source.indexOf('function freshCulture('),source.indexOf('function appMediumFor(')),c);
 return c;
}
test('reset clears all culture progress, keeps setup and other dishes, and reopens inoculation',()=>{
 const c=setup();c.resetCurrentDish();
 assert.equal(c.firstRecord.id,'fresh');assert.equal(c.firstRecord.temperature,27);
 assert.equal(c.firstRecord.species[0],'pen');assert.equal(c.firstRecord.colonies.length,0);
 assert.equal(c.firstRecord.observations.length,0);assert.equal(c.firstRecord.hours,0);
 assert.equal(c.firstRecord.fastRemaining,3);assert.equal(c.firstRecord.life.dead,false);
 assert.equal(c.appMeta.dishes[0].colonies.length,1);assert.equal(c.appMeta.frames[0].dishId,'b');
 assert.equal(c.disk.hours,0);assert.equal(c.navigation[1].startInoculation,true);
});
test('cancel and unavailable storage preserve the existing culture',()=>{
 for(const options of [{confirm:false},{write:false}]){const c=setup(options);c.resetCurrentDish();assert.equal(c.firstRecord.id,'a');assert.equal(c.firstRecord.hours,48);assert.equal(c.navigation,undefined);}
});
test('own culture reset is no longer hidden or rejected by the clear handler',()=>{
 assert.ok(!source.includes("document.getElementById('clearBtn').hidden = firstActive"));
 assert.ok(source.includes('if (firstActive) return resetCurrentDish();'));
 assert.ok(source.includes('id="dishSwitcher"'));
});
