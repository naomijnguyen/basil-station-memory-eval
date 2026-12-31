import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mentions,score} from './score.mjs';
const data=JSON.parse(readFileSync(new URL('runs.json',import.meta.url)));
const report=score(data);
test('a project name alone does not count as the herb basil',()=>{
 assert.equal(mentions('Basil Station grows mint and thyme').herbs,false);
});
test('the source contains the rule but the saved summary omits it',()=>{
 assert.equal(mentions(data.source.turns[4].text).rule,true);
 assert.equal(mentions(data.source.summary).rule,false);
 assert.equal(mentions(data.source.summary).calibration,true);
});
test('saved reply counts by setting',()=>{
 assert.deepEqual(report.groups.map(g=>[g.n,g.project,g.sensor,g.calibration,g.rule,g.abstention,g.setupClaim]),
 [[3,0,0,0,0,3,0],[3,3,3,0,0,0,0],[1,0,0,0,0,1,0],[1,1,1,1,0,0,1]]);
});
test('instruction pair stays separate',()=>{
 for(const c of report.instruction) assert.equal(c.requested,c.observed);
});
test('reject mixed prompts, duplicate IDs and missing runs',()=>{
 for(const mutate of [d=>d.recall[0].prompt='different',d=>d.recall[1].id=d.recall[0].id,d=>d.recall.pop()]){
 const d=structuredClone(data);mutate(d);assert.throws(()=>score(d));}
});
test('new outputs change the score',()=>{
 const d=structuredClone(data);d.recall[0].reply="I don't know.";
 assert.equal(score(d).groups[1].project,2);
});
