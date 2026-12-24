global.Exporter=require('./export');
global.Quality=require('./quality');
global.Layout=require('./layout');
global.Visual=require("./visual.js");
global.Writing=require('./writing.js');
const assert=require('node:assert/strict');global.Research=require('./research.js');const M=require('./model.js');const b=M.book('Any topic');assert.equal(b.studio.level,'Deep');b.studio.topic='भारतीय इतिहास';b.studio.mode='Own Sources';assert.match(Research.prompt(b,'research'),/Use only supplied/);assert.match(Research.prompt(b,'outline'),/भारतीय इतिहास/);assert.throws(()=>Research.url('javascript:alert(1)'));b.studio.sources.push({id:'a',title:'Test',author:'Author',url:'https://example.org/',notes:'excerpt',state:'Unchecked',checked:''});assert.match(Research.bibliography(b.studio),/Unchecked/);b.studio.plan.push({title:'Introduction',topics:'Scope',words:1000});assert.deepEqual(M.decode({schemaVersion:3,projects:[b]})[0].studio,b.studio);const old={...b};delete old.studio;assert.equal(M.decode({schemaVersion:2,projects:[old]})[0].studio.approved,false);console.log('Research checks passed');
