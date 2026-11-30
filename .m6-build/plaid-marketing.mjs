import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {PresentationFile,FileBlob} from '@oai/artifact-tool';
import {finalizePresentation} from '/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='/Users/eva/Desktop/CSE-416-Project',skill='/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations',dir=`${root}/.m6-build/plaid-marketing`,source=`${root}/output/Divvy-M6-Condensed.pptx`;
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const C={green:'#216F55',cream:'#F6F4EB',ink:'#1A2421',mint:'#C7E5D1',muted:'#66756C'};
function txt(s,t,x,y,w,h,size=20,color=C.ink,bold=false){const a=s.shapes.add({geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});a.text=t;a.text.insets=0;a.text.style={typeface:'Helvetica Neue',fontSize:size,color,bold};return a;}
function slide(n,title,dark=false){const s=p.slides.items[n-1];for(const x of s.shapes.items)x.text='';s.background.fill=dark?C.green:C.cream;if(title)txt(s,title,60,43,840,66,36,dark?C.cream:C.ink,true);return s;}
function block(s,h,b,x,y,w=380,color=C.green){txt(s,h,x,y,w,36,24,color,true);txt(s,b,x,y+46,w,Math.min(115,510-y-46),20,color===C.mint?C.cream:C.ink);}



const upgrade=p.slides.addCopy(p.slides.items[5].copy());
for(const x of upgrade.shapes.items)x.text='';
upgrade.background.fill=C.cream;
txt(upgrade,'How we upgraded Plaid',60,43,840,66,36,C.ink,true);
block(upgrade,'Why we upgraded','More bank connections for user testing.\nWe kept the existing Plaid integration\nso we could continue gathering feedback.',60,142,405);
block(upgrade,'Plan and account changes','[Previous plan and connection limit]\n[New plan, cost, and connection limit]\n[Dashboard steps or approval process]',520,142,380);
block(upgrade,'How the upgrade took effect','[Account, environment, or key changes]\n[Code or deployment changes, if any]\n[Time from request to access]',60,330,405);
block(upgrade,'What happened next','[New connections tested successfully]\n[Transaction sync and budget checks]\n[Issues encountered and how we fixed them]',520,330,380);
upgrade.speakerNotes.text='Presenter: [name]\nSource: team M6 notes confirm that the team upgraded its Plaid plan to support more bank connections and user testing. The exact plan, price, limits, approval steps, environment, credential changes, code changes, timing, and verification outcomes have not been supplied. Fill these fields with what the team actually did. If no code or deployment change was needed, say so. Suggested validation topics are connecting an account, importing transactions, checking category mapping and personal-budget totals, and reconnecting without duplicates. These are prompts for the team, not claims of completed checks.';
const closing=slide(15,'Next: release and marketing');
txt(closing,'Keep improving Divvy.\nHelp more users find it.',60,143,840,120,42,C.green,true);
block(closing,'Marketing and outreach','We started with a Google Form on Piazza.\n[Next audience and outreach channels]\n[Launch message and app or signup link]',60,304,405);
block(closing,'Learning from the launch','[Outreach owner and timing]\n[How we will track interest and feedback]\n[How feedback will shape the next update]',520,304,380);
txt(closing,'Thank you. Questions?',60,479,840,35,24,C.green,true);
closing.speakerNotes.text='Presenter: [name]\nSource: updated team M6 notes confirm Piazza outreach through a Google Form and preparation for full release. The user requested marketing on the closing slide. Future audiences, channels, launch timing, and measurements are intentionally placeholders. Possible topics for team discussion include campus groups, a short product demo, a clear download or signup link, and tracking form responses or signups. These are suggestions, not completed marketing activities.\n[One final reflection from the team.]';
const originals=p.slides.items.map(x=>x.copy());
const order=[0,1,2,3,4,15,...Array.from({length:10},(_,i)=>i+5)];
const start=p.slides.items.length;
for(const i of order)p.slides.addCopy(originals[i]);
p.slides.keep(order.map((_,i)=>start+i));
for(let i=0;i<p.slides.items.length;i++)await fs.writeFile(`${dir}/slide-${i+1}.png`,new Uint8Array(await(await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));
await fs.writeFile(`${dir}/montage.webp`,new Uint8Array(await(await p.export({format:'webp',montage:true})).arrayBuffer()));
await(await PresentationFile.exportPptx(p)).save(`${dir}/draft.pptx`);
console.log(await finalizePresentation({workspaceDir:root,candidatePath:`${dir}/draft.pptx`,finalPath:`${root}/output/Divvy-M6-Plaid-and-Marketing.pptx`,pythonExecutable:'/Users/eva/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',integrityValidatorPath:`${skill}/container_tools/inspect_presentation_package_integrity.py`,layoutValidatorPath:`${skill}/container_tools/inspect_presentation_layout_geometry.py`,layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-heading-fit'],explicitTotalSlideCount:16,fontPolicy:{basis:'reference',families:['Helvetica Neue'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:`${dir}/validation-final.json`}));
