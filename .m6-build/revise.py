from pathlib import Path
p=Path('.m6-build/build.mjs')
s=p.read_text()
s=s.replace("dir=`${root}/.m6-build`", "dir=`${root}/.m6-build/revised`")
s=s.replace("Divvy-M6-Final-Wrap-Up.pptx", "Divvy-M6-Final-Wrap-Up-v2.pptx")
s=s.replace("rows('What we built',[", r"""rows('After M5: feedback and iteration',[
['Our priority','Get Divvy into more users’ hands, collect feedback,\nand keep improving the app before full release.'],
['Making testing possible','We upgraded Plaid for more bank connections and implemented\ncaching to address the database problem discussed in M5.'],
['Reaching users and preparing for release','We shared a Google Form through Piazza and continued outreach.\nWe also cleaned up the repository and app documentation.']
],'Source: updated team M6 notes. The post-M5 focus was user feedback and iteration. The team confirms a Plaid plan upgrade, caching, Piazza outreach using a Google Form, continued improvements, and repository/documentation cleanup. Do not invent plan limits, response counts, or release dates.');
rows('What we built',[""")
start=s.index("rows('What did not work: replacing Plaid',[")
end=s.index("rows('How we used AI',[",start)
s=s[:start]+r"""rows('Plaid: the decision after M5',[
['What made replacement difficult','Cost concerns and limited alternatives complicated the switch.\nTeller approval and migration work added delays in M5.'],
['Our decision for M6','We upgraded our Plaid plan to allow more bank connections\nand support broader user testing with the existing integration.'],
['What we learned','Keeping the integration let us focus on feedback and iteration.\nProvider cost and capacity need to be part of release planning.']
],'Sources: updated team M6 notes supersede the earlier pending-provider decision; M5 slides 13–17 provide the history. The team confirms the Plaid upgrade for more bank connections. No exact plan name, price, connection allowance, or completed Teller migration is claimed.');
rows('Database limits: our response',[
['The problem carried over from M5','Database usage limits disrupted access and testing.\nRepeated requests made efficient data loading a priority.'],
['Caching and fewer repeated reads','We implemented caching to help prevent the same problem.\nLess polling and paginated history also reduce database traffic.'],
['Keeping financial data current','Writes invalidate cached reads so updates can refresh.\n[Observed usage and reliability after the changes]']
],'Sources: updated team M6 notes; docs/database-transfer.md; server/tests/transfer-efficiency.test.ts. Team notes describe caching as part of the post-M5 response. GET results share a 15-second in-memory cache and writes invalidate cached reads. Visible-screen refresh runs once per minute and pauses when hidden. Open obligations remain complete while history is paginated. Caching reduces repeated reads but does not guarantee that quotas can never be exceeded. No measured production reduction is available. Earlier infrastructure history: docs/prisma-postgres-migration.md records the move from Neon to Prisma Postgres and that old Neon records were not imported.');
"""+s[end:]
start=s.index("rows('Final user testing and demo',[")
s=s[:start]+r"""rows('Outreach and user feedback',[
['Reaching potential users','We posted a Google Form through Piazza\nas part of our outreach for feedback.'],
['Turning feedback into improvements','After M5, we prioritized hearing from users\nand iterating on their experience with Divvy.'],
['Feedback to highlight','[Number of responses and main feedback themes]\n[One suggestion, the change we made, and the follow-up result]']
],'Source: updated team M6 notes. The Google Form and Piazza post are confirmed outreach activities. Add the actual form link and response details if useful. No response count, participant profile, survey question, or measured improvement has been supplied.');
rows('Repository and documentation cleanup',[
['A clearer project story','We cleaned up the repository and documentation\nto reflect what Divvy does today.'],
['Complete and current information','We want users to have access to up-to-date app information\nas we prepare for full release.'],
['Release preparation','The app and its documentation should tell the same story.\n[Public repository or documentation link]']
],'Source: updated team M6 notes confirms repository and documentation cleanup and the goal of complete, current user information before full release. Existing references include README.md and docs/. Add specific pages updated, public access details, or a documentation screenshot if the team wants examples. Do not imply that full release has already happened.');
"""+s[start:]
s=s.replace("['Integration and release follow-through','Confirm the bank-provider decision and migration scope.\\nFinish physical-device sign-in and production bank OAuth checks.']", "['Feedback and release follow-through','Continue outreach, review feedback, and prioritize improvements.\\n[Final device checks, release blockers, and launch target]']")
s=s.replace("['Operational follow-through','Measure database usage and preserve a final backup.\\n[Next priority, owner, and handoff plan]']", "['Operational follow-through','Monitor database usage and keep app documentation current.\\n[Next priority, owner, and handoff plan]']")
s=s.replace("['What we learned','Team coordination and human review mattered throughout.\\nExternal service costs and limits shaped what we could ship.']", "['Our focus after M5','Broader testing, user feedback, and continued improvements.\\nA clearer repository and current documentation for full release.']")
s=s.replace("Sources: team M6 notes, README.md, M5 provider discussion, and database cutover documentation. Suggested closing reflection: evaluate external-service constraints earlier and keep testing the complete financial workflow as features evolve.", "Sources: updated team M6 notes and README.md. Full release is in preparation. Suggested closing reflection: feedback and reliable access matter alongside feature completion, and users need documentation that matches the app.")
Path('.m6-build/build-v2.mjs').write_text(s)
Path('.m6-build/revised').mkdir(exist_ok=True)
