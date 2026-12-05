# PhysioVerse AI

A visual, interactive learning platform for Doctor of Physical Therapy (DPT) students. It covers 30 subjects across 5 years, with 3D models, Urdu explanations, mnemonics, flashcards, MCQs and an exam mode.

**Live site:** https://syedhassan1214.github.io/physioverse-ai/

## Features
- Dashboard with XP, levels, streaks, badges, and weak/strong areas
- 8 complete lessons: Brachial Plexus, Sarcomere, Cardiac Cycle, Inflammation, ACL, Stroke, Lever Systems, Cranial Nerves
- 3D Lab built with three.js: upper limb and brachial plexus, knee (ACL tear and Lachman test), beating heart, sarcomere, brain and cranial nerves, lever systems, plus nerve conduction and gait animations
- Flashcards with spaced repetition and filterable MCQs
- Exam Survival mode

The AI features (tutor, lesson generator, quiz/mnemonic/case generators, voice and the shared leaderboard) use claude.ai's artifact runtime. They work only when the site is opened as a Claude artifact. On GitHub Pages everything else works, and progress is saved in the browser.

Single file: `index.html`. No build step.
