global.Exporter=require('./export');
global.Quality=require('./quality');
global.Layout=require('./layout');
global.Visual=require("./visual.js");
global.Writing=require('./writing.js');
global.Research=require('./research.js');
const assert=require('node:assert/strict'), M=require('./model');const b=M.book('योग','guide');assert.equal(b.chapters.length,4);assert.equal(M.words('योग और स्वास्थ्य'),3);const {chapters,...old}=b;assert.equal(M.decode({schemaVersion:1,projects:[old]})[0].chapters.length,0);assert.deepEqual(M.decode({schemaVersion:2,projects:[b]}),[b]);assert.notEqual(M.merge([b],[b])[1].id,b.id);assert.throws(()=>M.decode({schemaVersion:2,projects:[b,b]}));console.log('Model checks passed');
