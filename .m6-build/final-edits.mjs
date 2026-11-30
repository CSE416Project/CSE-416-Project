import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {PresentationFile,FileBlob} from '@oai/artifact-tool';
import {finalizePresentation} from '/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='/Users/eva/Desktop/CSE-416-Project',skill='/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations',dir=`${root}/.m6-build/final-edits`,source=`${root}/output/Divvy-M6-Updated-Layouts.pptx`;
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const C={green:'#216F55',cream:'#F6F4EB',ink:'#1A2421',mint:'#C7E5D1',muted:'#66756C'};
function txt(s,t,x,y,w,h,size=20,color=C.ink,bold=false){const a=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});a.text=t;a.text.insets=0;a.text.style={typeface:'Helvetica Neue',fontSize:size,color,bold};return a;}
function slide(n,title,dark=false){const s=p.slides.items[n-1];for(const x of s.shapes.items)x.text='';s.background.fill=dark?C.green:C.cream;if(title)txt(s,title,60,43,840,66,36,dark?C.cream:C.ink,true);return s;}
function block(s,h,b,x,y,w=380,color=C.green){txt(s,h,x,y,w,36,24,color,true);txt(s,b,x,y+46,w,Math.min(115,510-y-46),20,color===C.mint?C.cream:C.ink);}

let s=slide(2,'After M5: our focus');
txt(s,'User feedback and\ncontinued iteration',60,145,840,135,48,C.green,true);
txt(s,'With the core app in place, we focused on broader testing\nand improvements before full release.',60,306,840,77,26);
txt(s,'Plaid upgrade',60,440,260,33,22,C.green,true);txt(s,'Database caching',350,440,260,33,22,C.green,true);txt(s,'User outreach',640,440,260,33,22,C.green,true);
s.speakerNotes.text+='\nTransition after the app overview: explain how the team shifted toward user feedback and iteration after M5. The next slide highlights continued product improvements.';
s=slide(16,'');
txt(s,'Divvy',60,62,840,80,60,C.green,true);txt(s,'Shared expenses.\nPersonal budgets.\nBuilt together.',60,177,840,193,48,C.ink,true);
txt(s,'User feedback and continued improvements\nas we prepare for full release.',60,387,840,75,24,C.green);txt(s,'Questions?',60,480,840,35,24,C.green,true);
s=slide(11,'Specific behaviors we test');
block(s,'Splits balance to the cent','Equal and item-based splits preserve\nthe total, including uneven rounding.\nServer results match the client preview.',60,143,405);
block(s,'Bank matches stay conservative','One exact nearby charge can match.\nAmbiguous charges stay for review.\nZelle repayments match the recipient.',520,143,380);
block(s,'Payments avoid double counting','Only the recipient confirms payment.\nRetries do not count a payment twice.\nStale settlement previews are rejected.',60,331,405);
block(s,'Cached reads stay safe','Writes invalidate cached reads.\nLogout clears private cached results.\nFailed requests are never cached.',520,331,380);
s.speakerNotes.text='Presenter: [name]\nConcrete examples from the repository, not a claim that the latest test run passed.\nSources: server/tests/expense-calculation.test.ts tests EQUAL and ITEMS for 2–8 participants and varying prices, quantities, tax, tip, and fees, comparing client/server shares and sums. server/tests/bank-matching.test.ts tests an exact nearby charge, ambiguous payer charges, and a clear Zelle recipient match. server/tests/settlements.test.ts tests recipient-only confirmation, retry safety, stale previews, and concurrent initialization. client/src/api/client.test.ts tests read deduplication, expiry, write invalidation, logout isolation for cached and in-flight results, failed-request exclusion, and visibility revalidation. Additional coverage includes history pagination and membership checks in server/tests/transfer-efficiency.test.ts and expense persistence across reload in e2e/group-expense.spec.ts.';
const ci=p.slides.addCopy(p.slides.items[10].copy());
for(const x of ci.shapes.items)x.text='';
ci.background.fill=C.cream;
txt(ci,'What CI checks on every push and PR',60,43,840,66,36,C.ink,true);
block(ci,'01  Lint and type-check','ESLint catches code-rule violations.\nTypeScript checks type compatibility\nacross the client, server, and shared code.',60,132,405);
block(ci,'02  Run automated tests','Vitest runs client and server tests.\nA PostgreSQL test database supports\nAPI and database integration checks.',520,132,380);
block(ci,'03  Build and exercise the app','Compile shared code and the server,\nand bundle the client with Vite. Then run\nPostman API and Playwright browser tests.',60,300,405);
block(ci,'04  Check the iPhone build','A separate job syncs the client to iOS,\nchecks Google configuration, and compiles\nan unsigned simulator build.',520,300,380);
txt(ci,'A failing check fails its CI job. Humans still review and test on devices.',60,467,840,49,22,C.green,true);
ci.speakerNotes.text='Presenter: [name]\nSources: .github/workflows/ci.yml, eslint.config.js, package.json, client/package.json, server/package.json, shared/package.json. CI triggers on push and pull_request. The quality job installs dependencies, validates Prisma, generates the client, applies migrations to PostgreSQL 16, and checks migration status. It then runs npm run lint, npm run typecheck, npm test, npm run build, npm run test:api:ci, and npm run test:e2e. ESLint uses recommended JavaScript and TypeScript rules and can flag unused variables and other code issues; it does not execute business behavior. Type-checking includes shared, client, server, and api. npm test runs Vitest in client and server. The build compiles shared/server TypeScript and runs tsc plus Vite for the client. Newman executes Postman collections against a started server. Playwright tests browser workflows, including expenses persisting across reload and multi-user payment confirmation; failure reports are uploaded. The independent macOS iOS job syncs the client, checks native Google metadata, and builds an unsigned iOS simulator app. A failed step fails that job and stops its subsequent ordinary steps; this is distinct from an enforced merge gate. Branch protection and the latest CI outcome were not verified. npm run build alone does not invoke the full lint/test pipeline. [Final CI run and remaining release checks]';
// Put the app overview first, then the post-M5 transition. Add CI after test examples.
const order=[0,2,3,4,1,5,6,7,8,9,10,16,11,12,13,14,15];
const originals=p.slides.items.map(x=>x.copy());
const start=p.slides.items.length;
for(const i of order)p.slides.addCopy(originals[i]);
p.slides.keep(order.map((_,i)=>start+i));
for(let i=0;i<p.slides.items.length;i++)await fs.writeFile(`${dir}/slide-${i+1}.png`,new Uint8Array(await(await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));
await fs.writeFile(`${dir}/montage.webp`,new Uint8Array(await(await p.export({format:'webp',montage:true})).arrayBuffer()));
await(await PresentationFile.exportPptx(p)).save(`${dir}/draft.pptx`);
console.log(await finalizePresentation({workspaceDir:root,candidatePath:`${dir}/draft.pptx`,finalPath:`${root}/output/Divvy-M6-Revised-Flow-and-Testing.pptx`,pythonExecutable:'/Users/eva/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',integrityValidatorPath:`${skill}/container_tools/inspect_presentation_package_integrity.py`,layoutValidatorPath:`${skill}/container_tools/inspect_presentation_layout_geometry.py`,layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-heading-fit'],explicitTotalSlideCount:17,fontPolicy:{basis:'reference',families:['Helvetica Neue'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:`${dir}/validation-final.json`}));
