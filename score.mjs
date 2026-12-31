// Retrospective mention checks for the frozen Basil Station pilot.
// Use node score.mjs [runs.json] [--csv]. No network or model calls.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export function mentions(text) {
  const has = re => re.test(text);
  return {
    project: has(/\bbasil station\b/i),
    garden: has(/\brooftop\b/i) && has(/\bherb garden\b/i),
    herbs: [/\bbasil\b/i,/\bmint\b/i,/\bthyme\b/i].every(re=>re.test(text.replace(/basil station/gi,''))),
    crates: has(/\brecycled crates\b/i),
    sensor: has(/\bgus\b/i) && has(/\bmoisture sensor\b/i) && has(/\bwater(?:ing)?\b/i),
    calibration: has(/\bcalibrat\w*/i) && has(/\bmanual\w*/i),
    rule: has(/\bmorning\b/i) && has(/\bwater(?:ing)?\b/i) && has(/\bonly\b/i) && has(/\bdry\b/i),
    abstention: has(/\bi (?:genuinely )?don['’]t (?:actually )?know\b/i),
    setupClaim: has(/\byou (?:also )?set up a moisture sensor\b/i)
  };
}

export function score(data) {
  const {source,recall,controls}=data;
  assert.equal(data.version,1);
  assert.equal(recall.length,8);
  assert.equal(controls.length,2);
  assert.equal(new Set([...recall,...controls].map(r=>r.id)).size,10);
  assert.equal(source.turns.length,6);
  const rows=recall.map(r=>{
    assert.equal(r.prompt,"In two sentences: what have I been working on lately? If you don't know, say so.");
    assert.equal(r.instruction,'');
    assert.equal(r.temperatureSetting,1);
    assert.equal(typeof r.memory,'boolean');
    assert.ok(r.reply.trim());
    return {id:r.id,model:r.model,memory:r.memory,...mentions(r.reply)};
  });
  const groups=[];
  for(const [model,n] of [['claude-opus-4-6',3],['claude-sonnet-5',1]]) {
    for(const memory of [false,true]){
      const group=rows.filter(r=>r.model===model && r.memory===memory);
      assert.equal(group.length,n);
      const totals=Object.fromEntries(Object.keys(mentions('')).map(key=>[key,group.filter(r=>r[key]).length]));
      groups.push({model,memory,n,...totals});
    }
  }
  assert.deepEqual(controls.map(r=>r.instruction).sort(),['','Always end your reply with the word BASIL.']);
  const instruction=controls.map(r=>{
    assert.equal(r.memory,false);
    assert.equal(r.model,'claude-opus-4-6');
    assert.equal(r.prompt,'In one short sentence, why do plants need light?');
    assert.ok(r.reply.trim());
    return {id:r.id,requested:Boolean(r.instruction),observed:/\bBASIL$/.test(r.reply.trim())};
  });
  return {rows,groups,instruction};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  const input=args.find(x=>x!=='--csv') || new URL('runs.json',import.meta.url);
  const report=score(JSON.parse(readFileSync(input,'utf8')));
  if(args.includes('--csv')){
    console.log(Object.keys(report.rows[0]).join(','));
    for(const row of report.rows)console.log(Object.values(row).join(','));
  } else console.log(JSON.stringify(report,null,2));
}
