import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {PresentationFile,FileBlob} from '@oai/artifact-tool';
import {finalizePresentation} from '/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations/container_tools/artifact_tool_utils.mjs';
const root='/Users/eva/Desktop/CSE-416-Project', skill='/Users/eva/.codex/plugins/cache/openai-primary-runtime/presentations/26.1123.11515/skills/presentations';
const source=`${root}/output/Divvy-M5-User-Testing.pptx`, dir=`${root}/.m6-build`;
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const cover=p.slides.items[0].copy(), base=p.slides.items[12].copy();
const start=p.slides.items.length;
const c=p.slides.addCopy(cover);
for(const s of c.shapes.items){if(s.text.toString()==='Milestone 5')s.text='Milestone 6';if(s.text.toString()==='Shared expenses and personal budgets')s.text='Final wrap-up and retrospective';}
c.speakerNotes.text='Presenter: [name]\nDivvy combines shared expenses with personal budgeting. This final milestone summarizes the implemented product, the team process, and the lessons we will carry forward.\nSources: team M6 notes and README.md.';
function rows(title,parts,notes){const s=p.slides.addCopy(base);const vals=[title,...parts.flat()];s.shapes.items.forEach((x,i)=>x.text=vals[i]||'');s.speakerNotes.text='Presenter: [name]\n'+notes;return s;}
rows('What we built',[
['One place for shared and personal spending','Divvy connects group expense splitting and settlements\nwith bank transactions and monthly personal budgets.'],
['A complete core workflow','Create a group, split an expense, track repayment,\nand count each participant’s share in their budget.'],
['Web and iPhone access','A responsive React app with an Express and PostgreSQL backend.\nA Capacitor iOS app supports TestFlight distribution.']
],'Sources: README.md, client/package.json, server/package.json, prisma/schema.prisma, ios/. An initial TestFlight build is documented. Final approval, public access, and device verification need team confirmation.');
rows('Group expenses and settlements',[
['Flexible expense entry','Equal, item-based, and custom splits, plus receipt scanning.\nGuest mode supports quick splits without an account.'],
['Shared costs over time','General, Trip, and Recurring groups, recurring expense cycles,\nmember roles, and persistent expense history.'],
['Payment tracking with confirmation','Members report payments and creditors confirm receipt.\nSettlement periods keep old expenses out of later settlements.']
],'Sources: README.md, docs/expense-backend.md, docs/period-settlements.md, docs/recurring-and-archives.md, server/tests/settlements.test.ts. Receipt extraction uses Azure Document Intelligence and requires user review before applying results. Splits must balance to the cent. Divvy records payments but does not transfer money. Trip planning previews are not fully persisted.');
rows('Personal budgets and bank activity',[
['Monthly planning and review','Category limits, spending history, transaction review,\nsaved What-if scenarios, and CSV export.'],
['Group shares count once','A linked bank charge gives way to the payer’s personal share.\nAmbiguous matches stay available for manual review.'],
['More control over transactions','Automatic categorization, private category overrides,\nexclusions, and duplicate handling on bank reconnection.']
],'Sources: README.md, docs/budget-backend.md, docs/banking-backend.md, server/src/modules/banking/bank.matching.ts, server/tests/bank-matching.test.ts, server/tests/budgets.test.ts. Example: a payer’s $60 group charge split equally among three people contributes $20 to that payer’s budget when correctly linked. This is an illustrative example, not a usage metric.');
rows('Refinements in the final stretch',[
['Clearer budget screens','Category plan combines spending and limits.\nNeeds category highlights transactions that still need review.'],
['Mobile usability','Safe-area and layout fixes, pull-to-refresh, swipe-back,\nand native iPhone sharing for budget CSV exports.'],
['Account access and recovery','Password recovery, private contact matching, and Google linking.\nNative iOS Google sign-in still needs final device verification.']
],'Sources: README.md latest updates, docs/google-auth.md, docs/ios-testflight.md, client/src/pages/banking/TransactionReviewCenter.tsx. These are documented implementation changes, not measured user-testing outcomes. Confirm the final binary and physical-device sign-in before presenting them as release-verified.');
rows('Short retrospective: what worked',[
['Branches and clear ownership','Separate branches for group and individual features\nlet teammates develop their assigned work in parallel.'],
['Weekly meetings and milestones','Regular check-ins surfaced blockers and kept work aligned.\nMilestones gave us smaller, shared delivery targets.'],
['Task splitting and Trello','We divided larger features into manageable tasks\nand tracked ownership and progress in Trello.']
],'Source: team-provided M6 retrospective notes. Optional team example: [a meeting, task handoff, or branch integration that worked especially well]. The repository integrates group shares with personal budgets, which required coordination across feature boundaries.');
rows('What did not work: replacing Plaid',[
['Cost and limited alternatives','Plaid’s cost concerns made the team consider replacements.\nFew alternatives fit our budget and integration needs.'],
['More than a provider swap','M5 selected Teller, but approval timing delayed the switch.\nConnection flows, sync, categories, and schema all needed work.'],
['Final implementation status','The current code still uses Plaid.\n[Teller approval status and final team decision]']
],'Sources: team M6 notes; M5 slides 13–17; server/src/modules/banking/plaid.client.ts; client/src/pages/banking/ConnectedAccounts.tsx; prisma/schema.prisma. The pricing concern and Teller approval delay are historical team assessments, not current vendor-policy claims. No Teller implementation was found in the inspected client/server code. Lesson: evaluate cost, approval lead time, and migration scope early.');
rows('What did not work: database limits',[
['Quota limits interrupted access','Neon reads failed after the transfer allowance ran out.\nThe project moved to Prisma Postgres with a fresh database.'],
['We reduced repeat reads','Short-lived caching, less polling, and paginated history\nreduce repeated requests and large responses.'],
['The trade-off and remaining evidence','Old Neon records were not imported into the new database.\n[Measured usage before and after the changes]']
],'Sources: docs/prisma-postgres-migration.md, docs/database-transfer.md, server/tests/transfer-efficiency.test.ts, README.md. The documented cutover occurred November 9, 2026 after HTTP 402 failures. The old database was not deleted. Users had to register again. GET results share a 15-second in-memory cache; writes invalidate cached reads. Visible-screen refresh runs once per minute and pauses when hidden. Open obligations remain complete while history is paginated. Separate cached photos, count-only badges, and SQL balance aggregation also reduce transfer. No production reduction percentage has been measured in the supplied evidence.');
rows('How we used AI',[
['Claude and Codex during development','The team used both tools to support implementation\nand generate tests alongside new features.'],
['Automated checks on shared code','AI-assisted tests joined the CI/CD workflow.\nPull-request checks exercise key functionality before merging.'],
['Human review stayed in the process','We reviewed generated work and tested the app ourselves.\n[One AI suggestion we corrected or rejected]']
],'Sources: team M6 notes for Claude/Codex use, test generation, and human review; .github/workflows/ci.yml for the actual automation. CI runs on push and pull_request. It validates migrations, lint, types, tests, and builds. Repository settings that require passing checks before merge were not inspected, so this slide does not claim an enforced merge gate. Do not infer which individual tests were AI-written from source files alone.');
rows('Testing and release checks',[
['Financial and access rules','Tests cover split totals, bank matching, settlements,\nprivate group access, and budget calculations.'],
['CI builds and end-to-end checks','GitHub Actions runs lint, types, tests, and app builds,\nplus Postman, Playwright, and an iOS simulator build.'],
['Manual testing completes the picture','Human review checks usability and real-device behavior.\n[Final CI run, device checks, and unresolved issues]']
],'Sources: .github/workflows/ci.yml, server/tests/expense-calculation.test.ts, server/tests/settlements.test.ts, server/tests/bank-matching.test.ts, server/tests/transfer-efficiency.test.ts, e2e/group-expense.spec.ts, e2e/settlements.spec.ts, e2e/google-auth.spec.ts. These statements describe checks present in the repository, not a claim that the latest run passed. The iOS CI build is unsigned for the simulator, not a production release. Human testing is supported by the team’s supplied notes.');
rows('Final user testing and demo',[
['Who tested and what they tried','[Testers, devices, and test dates]\n[Tasks: split an expense, confirm a payment, review a budget]'],
['What changed after feedback','[Most important finding and the change we made]\n[Retest result or remaining issue]'],
['Final demo and release','[Demo link or TestFlight invitation]\n[Final build, release status, and presenter]']
],'Sources: M5 user-testing slides contain fill-in fields, so no tester counts, quotes, or success rates are available. Use actual observations and distinguish a completed fix from a verified improvement. Suggested demo: create a group expense, check a personal share, report payment, and confirm receipt.');
rows('Remaining work and future direction',[
['Integration and release follow-through','Confirm the bank-provider decision and migration scope.\nFinish physical-device sign-in and production bank OAuth checks.'],
['Product scope beyond this project','Real-money transfers, multiple currencies, and offline writes\nremain outside the implemented core workflow.'],
['Operational follow-through','Measure database usage and preserve a final backup.\n[Next priority, owner, and handoff plan]']
],'Sources: README.md scope and implementation caveats, docs/google-auth.md, docs/ios-testflight.md, docs/prisma-postgres-migration.md. These are remaining tasks and future directions, not commitments to complete after the course. Cross-group debt netting and fully persisted trip planning are also possible future work.');
rows('Final takeaways',[
['What we delivered','An integrated app for shared expenses, repayment tracking,\nand personal budgets that reflect each person’s share.'],
['What we learned','Team coordination and human review mattered throughout.\nExternal service costs and limits shaped what we could ship.'],
['Thank you','[One final reflection from the team]\nQuestions?']
],'Sources: team M6 notes, README.md, M5 provider discussion, and database cutover documentation. Suggested closing reflection: evaluate external-service constraints earlier and keep testing the complete financial workflow as features evolve.');
p.slides.keep(Array.from({length:p.slides.items.length-start},(_,i)=>start+i));
for(let i=0;i<p.slides.items.length;i++)await fs.writeFile(`${dir}/slide-${i+1}.png`,new Uint8Array(await(await p.export({slide:p.slides.items[i],format:'png',scale:1})).arrayBuffer()));
await fs.writeFile(`${dir}/montage.webp`,new Uint8Array(await(await p.export({format:'webp',montage:true})).arrayBuffer()));
await(await PresentationFile.exportPptx(p)).save(`${dir}/draft.pptx`);
console.log(await finalizePresentation({workspaceDir:root,candidatePath:`${dir}/draft.pptx`,finalPath:`${root}/output/Divvy-M6-Final-Wrap-Up.pptx`,pythonExecutable:'/Users/eva/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',integrityValidatorPath:`${skill}/container_tools/inspect_presentation_package_integrity.py`,layoutValidatorPath:`${skill}/container_tools/inspect_presentation_layout_geometry.py`,layoutArgs:['--expected-slide-size-emu','9144000,5143500','--validate-heading-fit'],fontPolicy:{basis:'reference',families:['Helvetica Neue'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:`${dir}/validation.json`}));
