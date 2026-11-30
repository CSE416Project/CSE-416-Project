import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {PresentationFile,FileBlob} from '@oai/artifact-tool';
import {finalizePresentation} from '/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='/Users/eva/Desktop/CSE-416-Project',skill='/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations',dir=`${root}/.m6-build/recent-updates`,source=`${root}/output/Divvy-M6-Plaid-and-Marketing.pptx`;
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const C={green:'#216F55',cream:'#F6F4EB',ink:'#1A2421',mint:'#C7E5D1',muted:'#66756C'};
function txt(s,t,x,y,w,h,size=20,color=C.ink,bold=false){const a=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});a.text=t;a.text.insets=0;a.text.style={typeface:'Helvetica Neue',fontSize:size,color,bold};return a;}
function slide(n,title,dark=false){const s=p.slides.items[n-1];for(const x of s.shapes.items)x.text='';s.background.fill=dark?C.green:C.cream;if(title)txt(s,title,60,43,840,66,36,dark?C.cream:C.ink,true);return s;}
function block(s,h,b,x,y,w=380,color=C.green){txt(s,h,x,y,w,36,24,color,true);txt(s,b,x,y+46,w,Math.min(115,510-y-46),20,color===C.mint?C.cream:C.ink);}




const s=slide(4,'Updates since November 16');
const updates=[
['NOV 20','Group budget UI','Reworked the “Who owes\nwhat” header and added\na clear Back to Budget\nbutton.\n\nSimplified guidance to\n“Settle up in the\nGroups tab.”'],
['NOV 22','Public beta access','Added the public\nTestFlight invitation\nto the README.\n\nAdded installation steps,\nsuggested testing tasks,\nand feedback instructions.'],
['NOV 28','Plaid OAuth return','Added a return page for\nbanks that redirect users\nto their own sign-in site.\n\nResumes Plaid Link to\nfinish connecting or\nre-authenticating.']
];
updates.forEach(([date,title,body],i)=>{const x=60+i*290;txt(s,date,x,139,260,35,22,C.green,true);txt(s,title,x,186,270,40,26,C.ink,true);txt(s,body,x,243,265,214,20);});
txt(s,'OAuth tests use mocks. The TestFlight return flow still needs a device test.',60,480,840,44,21,C.green,true);
s.speakerNotes.text='Presenter: [name]\nThese are committed updates after November 16, 2026, verified against the repository history on November 29.\nNovember 20: ac934b0 (merged in #79) changes client/src/pages/budgets/CategoryBudgetDetails.tsx, combining the back button with the Who owes what header, using the accessible label Back to Budget, and simplifying settlement guidance. The associated client test was updated.\nNovember 22: d3088a3 adds the public TestFlight invitation https://testflight.apple.com/join/6BzJdym2 to README.md, with install steps, suggested testing tasks, and instructions to report bugs with reproduction steps and device information. This describes the documentation addition; it does not claim a verified current invitation status.\nNovember 28: 5e83425 (merged in #80) adds optional PLAID_REDIRECT_URI to server link-token requests for new and repair connections, preserves the client link token for the tab, and adds /oauth-return to resume Plaid Link and complete exchange or re-authentication. Sources: client/src/pages/banking/OAuthReturn.tsx, OAuthReturn.test.tsx, server/tests/banking.test.ts, docs/banking-backend.md. The redirect URI must match the Plaid dashboard setting. Documentation says OAuth banks have mock coverage and the TestFlight/Safari return path still requires physical-device testing.\nLocal uncommitted help-center and guided-tour work was excluded from completed updates. The November 16 category-title fix and older November 15 changes were also excluded to keep this slide strictly after the requested cutoff.';
for(let i=0;i<p.slides.items.length;i++)await fs.writeFile(`${dir}/slide-${i+1}.png`,new Uint8Array(await(await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));
await fs.writeFile(`${dir}/montage.webp`,new Uint8Array(await(await p.export({format:'webp',montage:true})).arrayBuffer()));
await(await PresentationFile.exportPptx(p)).save(`${dir}/draft.pptx`);
console.log(await finalizePresentation({workspaceDir:root,candidatePath:`${dir}/draft.pptx`,finalPath:`${root}/output/Divvy-M6-Updates-Since-Nov16.pptx`,pythonExecutable:'/Users/eva/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',integrityValidatorPath:`${skill}/container_tools/inspect_presentation_package_integrity.py`,layoutValidatorPath:`${skill}/container_tools/inspect_presentation_layout_geometry.py`,layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-heading-fit'],explicitTotalSlideCount:16,fontPolicy:{basis:'reference',families:['Helvetica Neue'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:`${dir}/validation-final.json`}));
