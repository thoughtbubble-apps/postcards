import {test} from 'node:test';
import assert from 'node:assert/strict';
import {target,facts} from './fixtures.mjs';
import {authorize,selectTarget} from './policy.mjs';

function source(number,headRef,baseRef){
  const f=facts();
  f.pr.number=number;f.pr.head.ref=headRef;f.pr.base.ref=baseRef;
  f.run.head_branch=headRef;f.run.pull_requests=[structuredClone(f.pr)];
  f.event.workflow_run=structuredClone(f.run);
  return f;
}

test('stacked PR14 and PR15 are admitted to one fixed preview without PR-shaped aliases',()=>{
  const first=authorize(target,source(14,'codex/cloudflare-delivery','master'));
  const next=authorize(target,source(15,'codex/trusted-worker-delivery-source','codex/cloudflare-delivery'));
  assert.equal(first.workerName,'fixture-preview');
  assert.equal(next.workerName,'fixture-preview');
  assert.equal(first.previewOrigin,'https://preview.fixture.example');
  assert.equal(next.previewOrigin,first.previewOrigin);
  assert.equal(first.sourcePrNumber,14);
  assert.equal(next.sourcePrNumber,15);
});

test('unreviewed source/base pairs and obsolete per-PR target substitutions are rejected',()=>{
  for(const f of [
    source(14,'codex/cloudflare-delivery','codex/trusted-worker-delivery-source'),
    source(15,'codex/trusted-worker-delivery-source','master'),
    source(16,'feature/other','master'),
  ])assert.throws(()=>authorize(target,f));
  const context=authorize(target,source(15,'codex/trusted-worker-delivery-source','codex/cloudflare-delivery'));
  assert.throws(()=>selectTarget(target,{...context,workerName:'fixture-pr-15'}));
});
