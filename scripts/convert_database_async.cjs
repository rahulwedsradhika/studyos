// One-time migration aid. Source changes remain reviewable; this never runs at startup.
const fs = require('node:fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const generate = require('@babel/generator').default;
const t = require('@babel/types');
const testMode=process.argv.includes('--tests');
const root=testMode?'tests':'server';
const excluded = new Set(['db.js','db_mysql.js','demoDataCleanup.js','asyncCollections.js']);
const files = fs.readdirSync(root).filter(f=>(testMode?f.endsWith('.test.mjs'):f.endsWith('.js'))&&!excluded.has(f));
fs.mkdirSync('.local-tools/pre-mysql-server',{recursive:true});
for(const f of files) if(!fs.existsSync('.local-tools/pre-mysql-server/'+f)) fs.copyFileSync(root+'/'+f,'.local-tools/pre-mysql-server/'+f);
const asts = new Map(files.map(f=>[f,parser.parse(fs.readFileSync(root+'/'+f,'utf8'),{sourceType:'module'})]));
const asyncNames = new Set(['authenticate','audit']);
if(testMode)for(const file of fs.readdirSync('server').filter(n=>n.endsWith('.js'))){const ast=parser.parse(fs.readFileSync('server/'+file,'utf8'),{sourceType:'module'});traverse(ast,{Function(p){if(p.node.async){const n=name(p);if(n)asyncNames.add(n);}}});}
function name(p) {
  if(p.node.id?.name)return p.node.id.name;
  if(p.parentPath.isVariableDeclarator())return p.parentPath.node.id.name;
  if(p.parentPath.isObjectProperty())return p.parentPath.node.key.name;
}
function makeAsync(p) {if(p){p.node.async=true;const n=name(p);if(n)asyncNames.add(n);}}
function awaitCall(p) {
  if(p.parentPath.isAwaitExpression())return;
  makeAsync(p.getFunctionParent());p.replaceWith(t.awaitExpression(p.node));p.skip();
}
function dbTerminal(p) {
  const n=p.node;if(!t.isMemberExpression(n.callee))return false;
  const method=n.callee.property.name;
  if(method==='exec'&&t.isIdentifier(n.callee.object,{name:'db'}))return true;
  if(!['get','all','run'].includes(method))return false;
  if(t.isCallExpression(n.callee.object)&&t.isMemberExpression(n.callee.object.callee)&&n.callee.object.callee.property.name==='prepare')return true;
  if(t.isIdentifier(n.callee.object)){
    const binding=p.scope.getBinding(n.callee.object.name),init=binding?.path.node.init;
    return t.isCallExpression(init)&&t.isMemberExpression(init.callee)&&init.callee.property.name==='prepare';
  }
  return false;
}
for(const ast of asts.values())traverse(ast,{CallExpression(p){if(dbTerminal(p))awaitCall(p);}});
for(let iteration=0;iteration<30;iteration++){
  const before=asyncNames.size;
  for(const ast of asts.values())traverse(ast,{
    Function:{exit(p){if(p.node.async){const n=name(p);if(n)asyncNames.add(n);}}},
    CallExpression:{exit(p){
      if(t.isIdentifier(p.node.callee)&&asyncNames.has(p.node.callee.name))awaitCall(p);
      else if(t.isMemberExpression(p.node.callee)&&p.node.arguments.some(a=>t.isFunction(a)&&a.async)){
        const method=p.node.callee.property.name;
        if(method==='throws'&&testMode){p.node.callee.property.name='rejects';awaitCall(p);return;}
        if(!['map','forEach','filter','find','some','every'].includes(method))return;
        const helper={map:'asyncMap',forEach:'asyncEach',filter:'asyncFilter',find:'asyncFind',some:'asyncSome',every:'asyncEvery'}[method];
        p.replaceWith(t.callExpression(t.identifier(helper),[p.node.callee.object,...p.node.arguments]));
        asyncNames.add(helper);awaitCall(p);
      }
    }}
  });
  if(before===asyncNames.size&&iteration>3)break;
}
const helpers=['asyncMap','asyncEach','asyncFilter','asyncFind','asyncSome','asyncEvery'];
for(const [f,ast]of asts){
  const used=new Set();traverse(ast,{CallExpression(p){if(t.isIdentifier(p.node.callee)&&helpers.includes(p.node.callee.name))used.add(p.node.callee.name);}});
  if(used.size)ast.program.body.unshift(t.importDeclaration([...used].map(n=>t.importSpecifier(t.identifier(n),t.identifier(n))),t.stringLiteral(testMode?'../server/asyncCollections.js':'./asyncCollections.js')));
  fs.writeFileSync(root+'/'+f,generate(ast,{retainLines:true,comments:true}).code+'\n');
}
console.log('Converted database consumers; asynchronous functions:',[...asyncNames].sort().join(', '));
