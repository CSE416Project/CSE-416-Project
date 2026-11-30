import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {PresentationFile,FileBlob} from '@oai/artifact-tool';
import {finalizePresentation} from '/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='/Users/eva/Desktop/CSE-416-Project',skill='/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations',dir=`${root}/.m6-build/condensed`,source=`${root}/output/Divvy-M6-Revised-Flow-and-Testing.pptx`;
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const C={green:'#216F55',cream:'#F6F4EB',ink:'#1A2421',mint:'#C7E5D1',muted:'#66756C'};
function txt(s,t,x,y,w,h,size=20,color=C.ink,bold=false){const a=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});a.text=t;a.text.insets=0;a.text.style={typeface:'Helvetica Neue',fontSize:size,color,bold};return a;}
function slide(n,title,dark=false){const s=p.slides.items[n-1];for(const x of s.shapes.items)x.text='';s.background.fill=dark?C.green:C.cream;if(title)txt(s,title,60,43,840,66,36,dark?C.cream:C.ink,true);return s;}
function block(s,h,b,x,y,w=380,color=C.green){txt(s,h,x,y,w,36,24,color,true);txt(s,b,x,y+46,w,Math.min(115,510-y-46),20,color===C.mint?C.cream:C.ink);}


const s=slide(2,'Divvy: a brief recap');
txt(s,'Shared expenses and personal budgets\nin one app',60,148,840,115,40,C.green,true);
txt(s,'Split group costs, track repayments, and count each person’s\nshare once in their personal budget.',60,291,840,82,26);
txt(s,'M6 focuses on user feedback, improvements, and release preparation.',60,436,840,65,25,C.green,true);
s.speakerNotes.text='Presenter: [name]\nKeep this recap brief because the audience has seen the product throughout the semester. Divvy combines group expense splitting and repayment tracking with personal budgets. The defining behavior is that each participant’s share reaches their budget once. Move directly to the post-M5 priorities on the next slide. Sources: README.md and the prior M6 deck. Detailed workflow and budget examples were removed to avoid repeating previous milestones.';
const originals=p.slides.items.map(x=>x.copy());
const order=[0,1,...Array.from({length:13},(_,i)=>i+4)];
const start=p.slides.items.length;
for(const i of order)p.slides.addCopy(originals[i]);
p.slides.keep(order.map((_,i)=>start+i));
for(let i=0;i<p.slides.items.length;i++)await fs.writeFile(`${dir}/slide-${i+1}.png`,new Uint8Array(await(await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));
await fs.writeFile(`${dir}/montage.webp`,new Uint8Array(await(await p.export({format:'webp',montage:true})).arrayBuffer()));
await(await PresentationFile.exportPptx(p)).save(`${dir}/draft.pptx`);
console.log(await finalizePresentation({workspaceDir:root,candidatePath:`${dir}/draft.pptx`,finalPath:`${root}/output/Divvy-M6-Condensed.pptx`,pythonExecutable:'/Users/eva/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',integrityValidatorPath:`${skill}/container_tools/inspect_presentation_package_integrity.py`,layoutValidatorPath:`${skill}/container_tools/inspect_presentation_layout_geometry.py`,layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-heading-fit'],explicitTotalSlideCount:15,fontPolicy:{basis:'reference',families:['Helvetica Neue'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:`${dir}/validation-final.json`}));
