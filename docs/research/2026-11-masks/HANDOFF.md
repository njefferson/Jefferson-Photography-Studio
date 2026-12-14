# Handoff, 12 November 2026: the mask made from samples

Read this first. It says where the work stands, what was learned, and what comes next. The notes, reports and scripts beside it are the evidence. Brought up to date on 13 November 2026 and again on 30 November 2026, after four pieces of measurement on 12 November. The sections from What the four pieces of 12 November showed to What the pieces of 12 November cost were written then. The entries under What was measured are as each piece wrote them.

## Where the app stands
- Staging is at 2.79.1, the commit whose subject opens "Fixed: on the test page a mask from your samples is made from the photograph itself". Main is at 2.71. The builds 2.72.1 to 2.79.1 wait on a device pass and the go for promotion.
- On the test page (`debug.html`, `src/debug.ts`) a person places named samples on a photograph and a mask is made for each name by the app's own recipe (`src/samplemask.ts`), a fit on ten cues.
- Since 2.79.1 those cues, and the lightness a mask's edge follows, are counted from the photograph's own decode through the function placeDecode in `src/placedecode.ts`, which calls the Sky mask's own guide (buildSkyGuide in `src/skyfine.ts`) and takes no edit. A mask or a Separation selection kept before 2.79.1 is listed as made from the drawn picture and is not applied.
- Staging is at 2.80 with the tablet's measure built (decision record 112). The press was run on the tablet on 13 November 2026 at 20:16 California time; its figures are in record 112 under Measured on the tablet, and in short under item 1 below.
- The rule this follows is in the app's CLAUDE.md under the heading A MASK AND EVERY SELECTION READ THE PHOTOGRAPH'S OWN DATA, and in decision record 032.
- The notes' section On staging, waiting on a device pass has no entry for 2.76 to 2.79 (queue key Q-JPS-339).
- On 12 and 13 November five documents commits were added to staging: the four pieces under What was measured, and this page. None changes the app's code, pages or tools.
- As of 30 November 2026 staging and main are both at 76515cb, version 2.80.2 (the live `sw.js` read `const CACHE = "ips-2.80.2";` on 16 November 2026). The bullets above are kept as history and their figures are not corrected.
- Since this page was last written these landed and were promoted: the lift solved at open no longer reads the last photograph's panel centres (5f98ff3, 14 November); the walks' install line and background run (923b54c); the control walk's undeclared control declared (bb026f8); the Keep card's Report button and its Finishing words (76515cb, promoted 16 November). The app was moved to the hub's new way on 13 November.

## The result the work serves
Samples placed on a photograph make a mask from what they hold. The mask copies to other photographs, showing what it would take before it is applied. Where it is wrong, it is put right by placing samples there.

## The bar a mask is held to
No connected region wrongly taken, and none wrongly left, larger than one hundredth of the frame; and the mask's edge within four pixels of the thing's own edge at each crop looked at. A mask is judged over the whole photograph, from an opened picture, by an agent that did not make it. A share of the pixels inside samples is never a measure of a mask.

## What was measured, and what it showed
- 11 November, by day (decision record 111 and the science file's section headed A MASK MADE FROM SAMPLES, JUDGED OVER WHOLE PHOTOGRAPHS). Four kinds of selection over eight whole photographs. Every one was fed the picture as it opens, after the balance, the exposure, the channel swap and the denoise, and none was fed the decode, so the figures describe each method on an edited picture.
  - The app's recipe: the largest wrong regions.
  - A scene-labelling model: failed; its cells are about 29 pixels and its classes are fixed.
  - Click-prompted models, MobileSAM and SlimSAM, given each subject's sample centres as inside points and the other names' as outside points in one prompt: MobileSAM came closest. It follows tree lines, tower tops and roof lines, leaves parts of a subject that hold no sample, fills the open air in pylon lattices, and its edges lie 5 to 45 pixels off.
  - A classifier fitted to the samples on a learned model's features (DINOv2 small): blob-shaped edges 30 to 200 pixels off; a fit carried to a photograph of another scene took a quarter or less of what that photograph's own fit takes.
  - Edge stages, measured alone: none brought a right coarse map to four pixels. The stage that fits the app's cues near the edge was the only one that followed real tree lines, to about 5 to 10 pixels.
- 11 November, evening. The app's recipe made two ways on the same photographs and samples, from the drawn picture and from the decode, on 22 frame-subjects: the decode way better on 5, the same on 12, worse on 5, broken on none. A recipe copied to a second photograph, 8 cases: better 4, same 2, worse 2. No mask by either way meets the bar. The faults both ways share are queue keys Q-JPS-344 to Q-JPS-349: overcast sky and cloud taken as built things, a beach and plant stems taken as built things, sky left out between towers, a road taken as sky, shore rocks taken as foliage, crowns cut, and edges landing inside gaps in branches.
- 12 November: the click-prompted models fed the photograph's own decode (queue key Q-JPS-352). What was fed: `placeDecode` called on a grid the size of the guide itself, 1,024 by 682 on every frame, whose pixels gave a colour picture and whose light gave a grey one, with no resize because the longer side was already 1,024. The prompts: one joint prompt for each subject, that subject's sample centres inside and every other name's centres outside, the first sample set only. The five entries: the app's recipe from the decode (the 22 masks of 11 November), MobileSAM on the colour picture, MobileSAM on the grey picture, SlimSAM on the colour picture and SlimSAM on the grey picture. Two judges that built none of it opened a whole picture and an edges picture of each of the 22 frame-subjects over the eight photographs (notes/points-decode-judgement-first.md for 10 of them and notes/points-decode-judgement-second.md for 12; how to run it again is in notes/points-decode-how-to-run.md).
  - How the two files count an Uncertain mark. The first file counts it under its plain mark and names those marks at its foot. The second counts an Uncertain clause apart, in neither the met count nor the not-met reading, and lists it at its foot. So a figure below is the first file's plus the second file's plain marks, and the second file's Uncertain clauses are not in it.
  - The recipe: region clause met on 6 plus 4, which is 10 of 22; edge clause met on 3 plus 0, which is 3; both met on 2 plus 0, which is 2.
  - MobileSAM on the colour picture: region clause met on 9 plus 9, which is 18; edge clause on 2 plus 0, which is 2; both on 2 plus 0, which is 2.
  - MobileSAM on the grey picture: region clause met on 9 plus 7, which is 16; edge clause on 1 plus 0, which is 1; both on 1 plus 0, which is 1.
  - SlimSAM on the colour picture: region clause met on 4 plus 4, which is 8; edge clause on 0 plus 0, which is 0; both on 0 plus 0, which is 0.
  - SlimSAM on the grey picture: region clause met on 4 plus 6, which is 10; edge clause on 0 plus 0, which is 0; both on 0 plus 0, which is 0.
  - Against the recipe, better, same, worse, broken, each as the first file's figures plus the second's. MobileSAM on the colour picture: 4 plus 6, 1 plus 4, 5 plus 2, 0 plus 0, which is 10, 5, 7, 0. MobileSAM on the grey picture: 4 plus 5, 1 plus 5, 5 plus 2, 0 plus 0, which is 9, 6, 7, 0. SlimSAM on the colour picture: 3 plus 3, 0 plus 1, 7 plus 8, 0 plus 0, which is 6, 1, 15, 0. SlimSAM on the grey picture: 3 plus 4, 0 plus 2, 7 plus 6, 0 plus 0, which is 7, 2, 13, 0.
  - What it showed. No entry meets both clauses on most of the 22 frame-subjects: the most is 2 (the recipe on NIR_1651 Foliage and Sky; MobileSAM on the colour picture on NIR_3466 Built things and Foliage, each with an edge mark near the four-pixel limit). MobileSAM is nearer than the recipe on regions and further on edges: its line on tree lines and crowns (NIR_1827, NIR_1651, the Sky of NIR_3742 and NIR_3705) lies about 10 to 40 pixels off, with one place at 60 or more on NIR_1827 Sky, where the recipe's lies about 3 to 12, bar one place of about 40 in open sky on NIR_3705 Sky. It cuts lattice pylons as solid shapes and leaves halos of sky round distant pylons. SlimSAM, from the three-mask file run with the best-scored mask taken, takes regions of another kind of about 25 to 40 hundredths of the frame on several frame-subjects and stipples open sky. The colour and the grey picture gave MobileSAM nearly the same marks. The findings are queue keys Q-JPS-353 onward.
- 12 November, evening: MobileSAM's masks on the colour picture with the recipe's cues at the edge. Every setting was fixed before any mask was made. The coarse map is MobileSAM's mask on the colour picture from the afternoon. In a band of 48 pixels each side of its edge the band is decided again by the recipe's cues counted on the decode, by the fit with the cue named height left out, in two ways: way one, the fit reads every sure pixel of the frame; way two, the fit reads only the sure pixels within 144 pixels of the edge. The last step is the plain guided filter of radius 8 and regularisation 0.001, guided by the decode's lightness. 44 masks were made for the 22 frame-subjects (none lacked a recipe). Four masks of each frame-subject were judged, the recipe, MobileSAM as it is, way one and way two, by two judges that built none of it, from a whole picture and an edges picture of each (notes/cue-edge-judgement-first.md for 10 frame-subjects and notes/cue-edge-judgement-second.md for 12; how to run it again is in notes/cue-edge-how-to-run.md).
  - How the two files count. Both count an Uncertain clause apart, in neither the met count nor the not-met reading. So each figure below is the first file's plain count plus the second file's, and the Uncertain counts are beside it, counted the same way.
  - The recipe: region clause met on 5 plus 3, which is 8 of 22, Uncertain on 2 plus 4, which is 6; edge clause met on 0 plus 0, which is 0, Uncertain on 3 plus 1, which is 4; both met on 0.
  - MobileSAM as it is: region clause met on 7 plus 7, which is 14, Uncertain on 1 plus 3, which is 4; edge clause met on 0 plus 0, which is 0, Uncertain on 2 plus 1, which is 3; both met on 0.
  - Way one: region clause met on 7 plus 9, which is 16, Uncertain on 2 plus 1, which is 3; edge clause met on 0 plus 0, which is 0, Uncertain on 2 plus 0, which is 2; both met on 0.
  - Way two: region clause met on 7 plus 7, which is 14, Uncertain on 2 plus 2, which is 4; edge clause met on 0 plus 0, which is 0, Uncertain on 2 plus 2, which is 4; both met on 0.
  - Words, better, same, worse, broken, each as the first file's figures plus the second's. Way one against MobileSAM as it is: 6 plus 4, 2 plus 4, 2 plus 4, 0 plus 0, which is 10, 6, 6, 0. Way one against the recipe: 3 plus 8, 4 plus 2, 3 plus 2, 0 plus 0, which is 11, 6, 5, 0. Way two against MobileSAM as it is: 6 plus 6, 1 plus 3, 3 plus 3, 0 plus 0, which is 12, 4, 6, 0. Way two against the recipe: 3 plus 7, 4 plus 5, 3 plus 0, 0 plus 0, which is 10, 9, 3, 0.
  - What it showed. First, neither way meets both clauses plainly on any of the 22, and no mask of the four meets the edge clause plainly on any; both judges wrote distances of about 4 to 8 pixels as Uncertain, so the zero is partly the limit of reading a distance by eye. Second, the stage brings MobileSAM's line nearer on tree lines and crowns (NIR_1827 Sky from about 25, 45 and 45 pixels to about 5, 6 and 10 by way one; NIR_3742 Sky from about 40, 40 and 15 to 20 to about 5, 4 and 6 by way two). Third, it does worse than MobileSAM as it is on hard-edged built things where MobileSAM's line was already near (NIR_3466 Built things), and where another kind of a like tone lies within the band (the tall conifer by the shore taken into NIR_3742 Built things; rock patches taken into NIR_3710 Foliage). It does not mend a wrong region. The findings are queue keys Q-JPS-364 onward. Neither way is chosen by it.
- 12 November, late evening: the evening's masks read again with the edges magnified. What was read: the evening's 88 masks (the recipe, MobileSAM as it is, way one and way two on 22 frame-subjects), and no new mask. Each mask's three places of the evening were drawn magnified three times, with a band of four pixels either side of the mask's line, in one picture of 1,484 by 1,599 pixels for each frame-subject (22 pictures). The instrument was fixed before any picture was made, and two judges that built none of it each judged all 22 frame-subjects, apart and at the same time, each from a whole picture of the evening and the magnified picture (notes/fine-judgement-one.md and notes/fine-judgement-two.md; how to run it again is in notes/fine-read-how-to-run.md; the counts are in reports/fine-read-step-3-report.txt). Both files count an Uncertain clause apart. The counts are the files' own marks, counted again from their MARK and PLACE lines.
  - Each mask's counts by each judge, judge one then judge two. The recipe: region clause met on 9 and 9, edge clause met on 5 and 7 (Uncertain on 4 and 0), both met on 4 and 6. MobileSAM as it is: region met on 17 and 15, edge met on 5 and 4 (Uncertain on 0 and 1), both met on 5 and 3. Way one: region met on 16 and 15, edge met on 5 and 5 (Uncertain on 3 and 1), both met on 5 and 5. Way two: region met on 16 and 14, edge met on 7 and 11 (Uncertain on 2 and 1), both met on 7 and 10.
  - Agreement. The two judges gave the same word on 147 of the 176 marks: region clause 78 of 88 and edge clause 69 of 88. By mask, region and edge: the recipe 19 and 17 of 22, MobileSAM as it is 19 and 20, way one 21 and 16, way two 19 and 16. On places they gave the same word on 201 of the 264: the recipe 51 of 66, MobileSAM as it is 51, way one 49, way two 50. They agree least on the edge clause of way one and of way two, 16 of 22 each. Of the 29 marks on which they differ, 18 have an Uncertain word on one side and 11 are a plain met against a plain not met.
  - The bar. On how many frame-subjects both judges mark both clauses met, and on how many at least one judge does: the recipe 4 and 6, MobileSAM as it is 3 and 5, way one 4 and 6, way two 7 and 10. No mask meets both clauses on most of the 22 by either judge.
  - Way two's tree lines. Of the ten frame-subjects whose subject meets a line of trees or bushes against the sky (NIR_1827, NIR_3742, NIR_1651, NIR_3705 and NIR_3710, Sky and Foliage of each; the grouping is made in the report and is not a reading of the pictures), judge one marks way two's edge clause met on 6, judge two on 7, and both on 6: the Sky of NIR_1827, NIR_3742, NIR_1651, NIR_3705 and NIR_3710, and the Foliage of NIR_3705. The Foliage of NIR_3742 and NIR_1651 is not met by either, and the Foliage of NIR_1827 and NIR_3710 is read differently.
  - The evening's uncertain edge marks. The evening's two files mark the edge clause Uncertain on 13 masks. Judge one marks 9 of them met, 2 not met and leaves 2 Uncertain; judge two marks 10 met and 3 not met and leaves none Uncertain. So the magnified pictures settled 11 of the 13 for judge one and all 13 for judge two.
  - Where the two judges differ in kind. Some differences are of what a thing is, which the bar does not settle: the road along the bottom of NIR_3466 as a built thing (judge two reads it as one, judge one leaves it Uncertain), the disguised towers of NIR_3705 and NIR_3710 and the dark forest crops of NIR_3742 Foliage and NIR_3710 Foliage (Uncertain on either side), the open lattice of the pylons of NIR_3461 Sky (judge one counts the sky seen through the big pylon as wrongly taken or left, judge two reads the bars as left out and the sky between them as rightly taken), and the water behind the near pines of NIR_1873 (met or not met on the region clause by whether it counts as water). A line that runs on the frame's bottom border in open field, water or foliage was called out by both judges, and judge one names that call as one that could be made the other way. The other differences are calls at the band's limit, which both files say can be read the other way: judge two names the corner and the shed roof of NIR_3466 Sky for way two as at the band's limit, and reads them in, where judge one reads the line across the arched roof as outside the band. Neither way is chosen by this.
- 12 November, night: the correction route the result above names, tested. What was done: nine samples were placed by a session on the five regions both fine-read judges named wrong for way two (two on the bright tree of the island on NIR_3742 as Foliage, two on the sky inside the big left pylon of NIR_3461 and one on the flap of cloud by its right pylon as Sky, two on the foreground pine of NIR_1873 as Foliage, two on the stony ground of NIR_3710 under a new name, Ground), each marked as placed by a session and kept apart from the originals (notes/samples-session-placed.json; the originals were not changed). MobileSAM on the colour picture and way two were made again on those four frames with the added samples, with no prompt, model, stage or setting changed. Two judges that built and placed nothing judged the 12 frame-subjects of the four frames, apart and at the same time, from a whole picture and a magnified picture of each (notes/correction-judgement-one.md and notes/correction-judgement-two.md; how to run it again is in notes/correction-how-to-run.md; the counts are in reports/correction-step-3-report.txt). The samples are prompts and never a truth.
  - Each region's fate, judge one then judge two. Region 1, the island tree on NIR_3742 Built things: shrank and shrank for MobileSAM, and no way two mask. Region 2, the lattice sky of the left pylon on NIR_3461: on Sky, MobileSAM shrank and gone, way two shrank and shrank; on Built things, shrank and shrank for both. Region 3, the flap of cloud on NIR_3461 Built things: MobileSAM gone and grew, way two grew and stayed. Region 4, the pine on NIR_1873 Foliage: MobileSAM shrank and gone, way two shrank and shrank. Region 5, the stony ground on NIR_3710 Foliage: MobileSAM grew and grew, way two stayed and stayed. So no region is gone by both judges for both masks; the stony ground was not taken out of Foliage by either judge for either mask.
  - The bar. On how many of the 12 frame-subjects both judges mark both clauses met, and on how many at least one does, before and after. MobileSAM: before 0 and 1, after 1 and 2. Way two: before 2 and 3, after 1 and 3. The before judges and the after judges are different agents, so a change in a count mixes the masks' change with the reading's. By each judge, after: MobileSAM 2 for judge one and 1 for judge two, way two 3 for judge one and 1 for judge two.
  - Each judge's after counts. MobileSAM after: region clause met on 9 and 8, edge clause met on 2 and 3, both met on 2 and 1. Way two after (11 masks): region met on 7 and 6, edge met on 4 and 3, both met on 3 and 1. Words against the before mask, better, same, worse: MobileSAM after 4, 7, 1 and 5, 6, 1; way two after 2, 6, 3 and 2, 8, 1.
  - Agreement. The two judges gave the same word on 38 of the 48 marks, on 60 of the 72 places, on 21 of the 24 words and on 8 of the 12 region lines. They agree least on the region and edge clauses of MobileSAM after, 8 of 12 each. A line along the frame's bottom edge in open water or field was marked in by judge two in two places (NIR_1873 Water and NIR_3461 Foliage, MobileSAM after), where the rule as written marks it out; read out, the agreement is 39 of 48 marks and 62 of 72 places and the bar counts do not move.
  - The new wrong regions both judges named. On NIR_3710 Foliage, MobileSAM after takes faint specks of the stony ground, together under one hundredth, where it was clean before, and way two after still takes the stony ground in patches, one of about one to one and a half hundredths at the lower left. On NIR_3461 Built things the left pylon is taken only in part by MobileSAM after and largely left out by way two after, and cloud by the right pylon is taken in streaks by MobileSAM after and in patches of about two hundredths by way two after.
  - NIR_3742 Built things has no way two mask after. The stage's fixed rule needs 50 or more counted pixels on each side of its fit, and the subject holds 2 counted pixels (21 sure pixels), so the stage made neither way one nor way two. Nothing was changed to give it one.
  - What this shows, without choosing. The route mended parts of what it was placed on, mostly by shrinking the wrong regions and not by removing them, and moved other things in the same frames, some better and some worse. No method is chosen by it.

## What the four pieces of 12 November showed, taken together

- Fed the decode, MobileSAM gets regions right far more often than the recipe, and its edges are loose. The recipe's cues, fitted near the edge, pull those edges in on tree lines and spoil them on hard-edged built things. No mask meets the bar on most of the 22 frame-subjects by either judge. The most is MobileSAM with the cue stage fitted near the edge, on 7 by both judges and 10 by at least one. A sample placed on a missing part mostly brings it in, and a sample on a wrongly taken part mostly does not take it out.
- The cause is in this folder's own reading, notes/notes-editors.md. The one shipped editor read uses a model of this kind for one visually distinct thing at a time. Its manual says a click on a separate area starts a new selection, and says to start over and not to repair. The model's own paper says it does not produce boundaries as crisply as heavier methods. All four pieces gave one prompt a whole kind, every pylon or all the foliage, with every other name's samples as outside points. Separate parts left out, and a whole mask shifting when a far sample is added, are what that predicts. Those notes were not read before the four pieces were scoped.
- Two figures of scale. The model's map is about 11 frame pixels to a cell: its picture is 1,024 pixels across a frame of 2,800, and its map has 256 cells across those 1,024. The guide the cues read is 2.7 frame pixels to a sample (Q-JPS-341). An edge within four pixels needs the band read from the decode at full size.
- The instrument. In the fine read two judges gave the same mark on 147 of 176 marks, and on 69 of 88 edge marks. The model's paper puts people's own agreement at 85 to 91 percent overlap. A count such as 7 against 10 is within what two readings differ by.

## What comes next, in order

1. Done: the tablet's measure. Built on staging on 13 November 2026 as 2.80 (decision record 112) and pressed on the tablet the same evening; the full figures are in record 112 under Measured on the tablet.
   - The figures: an iPad, Safari 27.2, installed app, 4 cores. The runtime loads and runs MobileSAM's encoder and decoder on one WebAssembly thread. The encoder, on the 1,024 by 682 practice picture, three runs 2,387, 2,400 and 2,445 ms, median 2,400 ms; the decoder 129, 119 and 123 ms, median 123 ms. The container gave 4,731 ms and 230 ms. The files, about 60 MB, took about 6.3 s to fetch the first time and are kept by the device.
   - What it shows: an encode once per photograph with a decode per click is within reach on this device, as the one editor read (darktable) does it. It chooses no method and no next step.
   - Left open: WebGPU is offered with an adapter and running the model on it is unmeasured (its runtime binary is 29.5 MB, over the host's limit, and a binary joined from parts is unread); threads are absent because the app sends no cross-origin isolation headers, and four cores are there. Memory is not reported by this browser, so that part of the question is unanswered.
   - What it is: one press on the test page that loads the runtime and runs an encoder and a decoder on a planted picture. It prints whether the runtime loaded, each time as three runs and a median, what the browser offers (threads, WebGPU), and the device facts.
   - It draws no mask and offers no selection. It is a measure of the device and not a method on the page, which record 111 holds back until a method meets the bar.
   - What the build meets is in notes/build-ground.md and notes/build-brief.md, which are read whole before the piece is scoped. A model file needs a route of its own outside the service worker's install list. The host's limit is 25 MiB for one file. SlimSAM's files fit. MobileSAM's encoder is 1,942,693 bytes over; whether a file served in two parts and joined in the page gets round that is to be tried.
   - From notes/notes-device.md: threads need cross-origin isolation headers, which the app does not send, and the sources disagree on WebGPU in the tablet's browser.
2. Done: the reading, before any more method work, on 13 November 2026. Each page was fetched to disk and read whole, and nothing is taken from memory. Three notes, each ending with what it bears on the items below and on record 111's bar, choosing no method.
   - How these models are prompted for several things, and how a correcting click is given: notes/notes-prompting.md. The sources give many things as many separate prompts over one stored image embedding (the training, the batched notebook, the automatic point grid and the second paper's multi-object mode all work that way), and no page describes or measures foreground points on separate things inside one prompt. The shipped one-mask decoder's inputs are read against the published predictor; four things no page states are listed in the note (where the minus-one label is defined, how the file takes a box, whether it returns the 256 by 256 logits, which weights it holds).
   - What is put on top of such a model for crisp edges: notes/notes-edges.md. Of the five read, four are models needing weights and a runtime and one is a filter needing neither. Each model takes the coarse mask and the picture, or the model's own features, and reports boundary quality by its own named measure, with no hardware or licence stated for the weights. The filter the app already runs is linear in pixels, and its paper names halos and the regularisation's effect as its limits.
   - How a click is carried to a second photograph by matched features: notes/notes-carry.md. The methods match patch features of a frozen model between the first and the second picture and turn the match into points, a box or a mask prompt for the segmentation model. Two papers print different figures for the same method on the same sets, and both are recorded. No page reports a stuff region (sky, water, foliage) carried between photographs, infrared, a worst-case region as a share of the frame, an edge error in pixels, or any tablet timing.
3. Done: regions, one thing for each click, joined by name, on 30 November 2026.
   - What was measured: on the eight infrared photographs and 22 frame-subjects, from the photograph's own decode (the colour picture, 1,024 by 682, one encode for each photograph), the first sample set only, no edge stage. Three masks for each frame-subject from that one embedding: A, the joint prompt of 12 November made again; B, one prompt for each sample with every other name's centres outside (the one-mask decoder), joined by name; C, one prompt for each sample alone (the multi-mask decoder, the best-scored of the three outputs that are not output 0), joined by name. How to run it again is notes/regions-how-to-run.md.
   - The ground and C: the export script's wrapper adds a weight to output 0 only (notes/regions-export-reading.md), so output 0 is the single-mask output. On NIR_3742 the one-mask file's mask equalled multi output 1 on one click (0 of 698,368 pixels differing) and multi output 0 on a click with the other names outside (0 differing), so C was made. A's shares at a half read as held on all seven figures of the record.
   - The counts, judge one then judge two, region clause met, not met, Uncertain, over the 22: A 17, 4, 1 and 17, 3, 2; B 10, 10, 2 and 9, 13, 0; C 17, 3, 2 and 19, 3, 0. Words against A, better, same, worse, broken: B 0, 11, 9, 2 and 0, 9, 10, 3; C 1, 20, 1, 0 and 3, 17, 2, 0. The two judges gave the same word on 57 of 66 marks and 38 of 44 words (notes/regions-judgement-one.md and notes/regions-judgement-two.md).
   - What it shows: B, a prompt for each sample with the other names outside, did not take regions more rightly than the joint prompt; it was worse or broken on 11 and 13 of 22 and was marked met where A is not on none. C matched A on most (same on 20 and 17 of 22) and moved a few: better on NIR_3742 Foliage by both judges, worse on NIR_1827 Foliage by both, and it takes the rock ledge of NIR_3710 Foliage and the rocky bank of NIR_1873 Foliage. C was marked met where A is not on NIR_3742 Foliage by judge one and NIR_3742 Built things by judge two, and on no frame-subject by both. No entry meets the region clause on more than 17 to 19 of 22. It chooses no method, and record 111 stays open.
   - What it does not show: the edge clause, any sample set but the first, planted pictures for C, the device. The findings are queue keys Q-JPS-400 onward.
   - The item's earlier state, kept as history: Regions: one thing for each click, joined by name. Untested on a frame. On 11 November each sample prompted apart, with every other name's centres as outside points, scored 0.8786 on the planted pictures against the joint prompt's 0.9746, and its frame masks were never opened. With the ground of 12 November made again, only the decoder runs for this.
   - State on 30 November 2026, before the run: the plan is written in notes/regions-plan.md beside this page. It was approved on 16 November 2026 as first written. Its step 1 ran that day and ended in an eject before any frame was rendered or any mask made, so no mask of this item exists.
   - What step 1 met: the multi-mask decoder (sam_mask_decoder_multi.onnx, 16,496,559 bytes, from the copy kept by Acly, the host answered 200) takes the same six inputs as the one-mask file (image_embeddings, point_coords, point_labels, mask_input, has_mask_input, orig_im_size) and returns masks 1x4x682x1024, iou_predictions 1x4 and low_res_masks 1x4x256x256: four masks, not three, where the one-mask file returns 1x1 of each. On a planted all-zero embedding with one point and a padding point the four scores read 0.310, 0.306, 0.603, 0.653. The copy's card says the multi decoder returns 4 masks and that the decoders were exported with export_models.py from the MobileSAM repository; its front matter says license: mit.
   - Two changes to entry C were written after the eject and neither is approved. The first compares each of the four outputs with the one-mask file's output on one prompt. The second replaces that: it reads the export script whole first and then checks the reading on a real frame with two prompts, and makes C only where the reading and both comparisons agree. The second is in notes/regions-plan.md; the first is not in any file kept here.
   - Entries A and B and the ground do not depend on entry C, so the stop of the whole run was wider than it needed to be.
   - The ground step 1 made (the runtime, three model files, the eight photographs fetched) went with that session's container; step 1 of the plan makes it again.
   - Under the hub's rules as they stand on 30 November 2026 (plans/native/running.md, An eject), nothing more is sent after an eject until a changed page is approved at the button, and that page opens with a part headed Why it stopped, whose lines open What was met, Why the page was drawn that way and How far it reaches. The next session draws that page from the saved plan.
4. Done: edges, the cue stage reading the decode at full size in the band, on 4 December 2026.
   - What was measured: on the eight infrared photographs and 22 frame-subjects, from the photograph's own decode, the first sample set only. Four masks for each frame-subject: A, MobileSAM's coarse map as it is; G, the cue stage of 12 November made again unchanged (guide of 2.7 frame pixels to a sample, band 48), its shares at a half held to the record on all eleven held figures; F48, the same stage with every cue and the lightness read from the decode at the frame's own size and every band pixel counted; F16, as F48 with a band of 16. All 88 masks were made, NIR_3742 Built things included. Two judges that built none of it read 22 whole and 22 magnified pictures (notes/edges-judgement-one.md and notes/edges-judgement-two.md; how to run it again is notes/edges-how-to-run.md).
   - The counts, judge one then judge two, region clause met, edge clause met, both met, over the 22: A 20 and 19, 2 and 4, 2 and 4; G 17 and 19, 10 and 13, 9 and 13; F48 17 and 17, 5 and 11, 5 and 10; F16 17 and 20, 7 and 14, 7 and 14. Both judges mark both clauses met, and at least one does: A 2 and 4, G 8 and 14, F48 5 and 10, F16 7 and 14. Over the five Built things frame-subjects, both met: A 1 and 3, G 1 and 1, F48 0 and 1, F16 2 and 4. Words, better, same, worse, broken: F48 against G 3, 8, 11, 0 and 5, 11, 6, 0; F16 against F48 10, 9, 3, 0 and 8, 11, 3, 0. The judges gave the same word on 136 of 176 marks, 195 of 264 places and 20 of 44 words.
   - What it shows: reading the decode at full size with the band left at 48 did not bring the line nearer (F48 worse than G on 11 and 6 of 22); narrowing the band to 16 was better than F48 for both judges (better on 10 and 8, worse on 3 and 3) and met both clauses most often on Built things, but against G the judges differ in direction on the edge clause, so that difference is within what two readings differ by; no entry meets both clauses on most of the 22; the region faults stay (the pine boughs of NIR_1873 Foliage, the beach tree in NIR_3742 Built things). It chooses no method, and record 111 stays open.
   - What it does not show: any sample set but the first, any photograph but these eight, the device, or a full-size reading built inside the app. The findings are queue keys Q-JPS-407 onward.
   - The item's earlier words, kept as history: Edges: the cue stage reading the decode at full size in the band, and a band narrower than 48 pixels for thin things. At 48, NIR_3742 Built things was left with 2 counted pixels and no mask.
5. Done: carrying a mask to another photograph by matched features, on 14 December 2026.
   - What was measured: on eight pairs of the eight infrared photographs and 22 pair-subjects, from each photograph's own decode (the colour picture, 1,024 by 682, one encode for each photograph), the first sample set only, no edge stage. Three masks for each pair-subject on the second photograph: T, the mask made on 30 November from samples placed on the second photograph itself; P, one point in and one point out taken from the mean likeness of MobileSAM's own features to the first photograph's mask; M, the first photograph's samples carried by a two-way match of those features and given as one joint prompt. Neither carried mask had a sample on the second photograph. How to run it again is notes/carry-how-to-run.md.
   - The counts, judge one then judge two, region clause met, not met, Uncertain, not made, over the 22: T 20, 1, 1, 0 and 20, 1, 1, 0; P 11, 10, 1, 0 and 12, 10, 0, 0; M 11, 10, 1, 0 and 10, 10, 2, 0. Words against T, better, same, worse, broken, not made: P 0, 12, 6, 4, 0 and 0, 12, 6, 4, 0; M 0, 12, 6, 4, 0 and 0, 11, 7, 4, 0. The two judges gave the same word on 60 of 66 marks and 41 of 44 words (notes/carry-judgement-one.md and notes/carry-judgement-two.md).
   - Over the eight pair-subjects of the three pairs of 11 November (NIR_3705 to NIR_3710, NIR_3461 to NIR_3466, NIR_3742 to NIR_1873), region clause met by judge one and by judge two: T 6 and 7; P 4 and 5; M 5 and 5. The app's own recipe copied on those eight read better 4, same 2, worse 2 against the second photograph's own recipe mask on 11 November.
   - What it shows, by the counts alone: both judges mark the region clause met for P on 11 of 22 and for M on 10, where they do for T on 19; at least one judge does for P on 12, for M on 11 and for T on 21. P was not made on 0 and M on 0. It chooses no method, and record 111 stays open.
   - What it does not show: the edge clause, any sample set but the first, any photograph outside these eight, the two published ways whole, a second model's features, the device. The findings are queue keys Q-JPS-431 onward.
6. Then the editor's own mask.

Set aside: a second round of placed samples on the same four frames. It would be a fifth measurement inside the same eight photographs.

## How the next session is started

- With the app alone. The hub is not picked beside it; the hub's plans/native/running.md says so.
- The app's move to the hub's new way is done (13 November 2026), so the session is started with the app alone and no move comes first.
- The line that starts it:

```
Read docs/research/2026-11-masks/HANDOFF.md on the staging branch and take up item 6 under What comes next.
```

## What the pieces of 12 November cost

Each ran on the cheapest tier the worker and checker roles name. Tokens are as the harness reported them for the agents.
- The models on the decode: six agents, about 36 minutes from approval to push, about 826 thousand tokens.
- The cue stage: five agents, about 17 minutes, about 629 thousand tokens.
- The fine read: five agents, about 28 minutes, about 870 thousand tokens.
- The correction route: five agents in seven sends, about 27 minutes, about 760 thousand tokens.
- Making the ground again in a new container took about ten minutes on 12 November.

## What the piece of 13 November cost

Each ran on the cheapest tier the worker and checker roles name. Tokens are as the harness reported them for the agents.
- The tablet's measure: five worker sends and one checker, plus one landing send, about one hour from approval to the push, about 860 thousand tokens. One surprise: the build emitted a duplicate copy of the runtime's WebAssembly binary into the asset folder and the install list; it was fixed before the commit by resolving the runtime under the package's own condition (queue key Q-JPS-387).
- The reading before more mask work: four worker sends and one checker on the cheapest tier, plus one landing send, about forty-five minutes, about 770 thousand tokens in the three note-writing sends (about 200 thousand for the prompting note, about 360 thousand over two sends for the edges note and about 210 thousand for the carrying note; the handoff, queue-key and checker sends are not in that sum).

## What the piece of 30 November cost

Each ran on the cheapest tier the worker and checker roles name, sent by the hub's run script with the top tier sending no step.
- The regions measurement: eight sends, seven workers and one checker, with the landing among them. The runner lines of the container printed their California times from 11:30 (the decode bundle's run, label bundle1) to 11:37 (the picture index, label index1) on 30 November 2026 for the ground, the masks and the pictures, and 11:44 for the count of the two judgement files; the judges' two sends and the commit's send are between and after those lines and carry no runner line.
- One red check in a worker's own script (the stated figures of a layout plant, 1132 and 2352, were the worker's arithmetic and the instrument's 1130 and 2344 were right), repaired once by correcting the stated figures in the script's text, with no assertion loosened.

## What the piece of 4 December cost

Each ran on the cheapest tier the worker and checker roles name, sent by the hub's run script with the top tier sending no step.
- The edges measurement and the facts check at the head of the instruction file, in two commits: twelve steps, of which the facts check and the head took steps 11 to 14 (the first send of step 12 was refused by a commit check whose name was not read from truncated output, and a later send made the commit) and the edges measurement steps 15 to 22, with two checkers (steps 13 and 21) and the landing sends. Wall times are not recorded in the reports. The seconds the reports give: the direct-link fetch of nine files 1 to 2 seconds each; G a frame 8.0 to 12.0 seconds; F48 and F16 together a frame 14.7 to 26.0 seconds, NIR_3742 the longest.
- One red check in a worker's own script (a plant list of the shares script held two bytes at 128 or more and not three), repaired once by correcting the plant list, with no assertion loosened.

## What the piece of 14 December cost

Each ran on the cheapest tier the worker and checker roles name, sent by the hub's run script with the top tier sending no step.
- The carrying measurement: eight sends, seven workers and one checker, with the landing among them. No ground was made again: the runtime, the model files, the decode pictures and the masks of 30 November stood in the session's scratch folder. Wall times are not recorded in the reports.

## What is not in this folder, and how to get it again
- The models. SlimSAM's ONNX files from Xenova/slimsam-77-uniform on Hugging Face, in its folder named onnx. MobileSAM's ONNX encoder and single-mask decoder from the copy kept by Acly. DINOv2 small from Xenova/dinov2-small, the file onnx/model_q4f16.onnx, 12,917,198 bytes, which runs at 224 by 224 only. They ran in node through onnxruntime-node 1.31.1, installed with no install script. The model files come from the host us.aws.cdn.hf.co, which the session's network must allow. reports/ holds the addresses and the handling.
- The eight photographs: NIR_3461, NIR_3466, NIR_1827, NIR_1651, NIR_3742, NIR_3705, NIR_3710 and NIR_1873, reached only through `tools/owner-images.mjs`. notes/inputs.md says how each frame was made and notes/samples.json holds the samples.
- The scratch folder of 12 November: the eight frames as they open, 22 recipe masks, 88 model masks, 44 masks of the cue stage, 35 masks of the correction run, 134 judged pictures, the runtime and the four model files. It went with that session's container. The four how-to-run notes remake it, in this order: points-decode, cue-edge, fine-read, correction.
- The scripts carry the old session's scratch paths. Point them at the new session's scratch folder before running them.

## What is in this folder
HANDOFF.md is this page.

### notes/
- `notes/build-brief.md`: The build brief for a learned selection on the test page (step 444); it chooses no method.
- `notes/build-ground.md`: What putting a model on the test page meets in the app: the build, the service worker, the host limits, the layout.
- `notes/carry-how-to-run.md`: How to run the carrying measurement again: the ground that must stand, the settings, the eight pairs, the order and what none of it shows.
- `notes/carry-judgement-one.md`: Judgement of the 22 pair-subjects' three masks (T, P, M) on the region clause, with a word for P and for M against T, by a judge that built none of it.
- `notes/carry-judgement-two.md`: Judgement of the 22 pair-subjects' three masks (T, P, M) on the region clause, with a word for P and for M against T, by a second judge in the same way.
- `notes/compare-entries.md`: The entries of the side-by-side comparison, fixed by figures.
- `notes/compare-how-to-run.md`: How to run the comparison scripts again.
- `notes/compare-planted-scores.md`: Scores of planted masks, which show the scorer reads known faults.
- `notes/correction-how-to-run.md`: How to run the correction route again: the added samples, the masks made again and the pictures.
- `notes/correction-judgement-one.md`: Judgement of the correction route's MobileSAM after and way two after masks on the 12 frame-subjects of NIR_3742, NIR_3461, NIR_1873 and NIR_3710, with the five regions, by a judge that built and placed nothing.
- `notes/correction-judgement-two.md`: Judgement of the same 12 frame-subjects by a second judge in the same way.
- `notes/cue-edge-how-to-run.md`: How to run the cue stage on MobileSAM's masks again.
- `notes/cue-edge-judgement-first.md`: Judgement of NIR_3461, NIR_3466, NIR_1827 and NIR_1651 (10 frame-subjects), the recipe, MobileSAM as it is and the two ways of the cue stage, from opened pictures by a judge that built none of it.
- `notes/cue-edge-judgement-second.md`: Judgement of NIR_3742, NIR_3705, NIR_3710 and NIR_1873 (12 frame-subjects), by a second judge in the same way.
- `notes/decode-how-to-run.md`: How to run the decode comparison again.
- `notes/decode-index.md`: Index of the decode comparison pictures and masks by step.
- `notes/decode-judgement-454.md`: Judgement of step 454: the recipe from the drawn picture against the decode, per frame-subject.
- `notes/decode-judgement-455.md`: Judgement of step 455 over NIR_3742, NIR_3705, NIR_3710 and NIR_1873 and the three copied recipes.
- `notes/edge-chosen.txt`: The edge stage and setting chosen by step 436's rule (plain, radius 16, regularisation 0.001), with the rule.
- `notes/edge-notes.md`: Notes on the edge stages measured alone.
- `notes/edge-scores.md`: Scores of the edge stages.
- `notes/edges-how-to-run.md`: How to run the edges measurement again: the fetch by each route with every size, what the running page's command printed, the settings, the order of every run with its plant lines, the seconds seen and what none of it shows.
- `notes/edges-judgement-one.md`: Judgement of the 22 frame-subjects' four masks (A, G, F48, F16) on the region clause and the edge clause at three places each, with a word for F48 against G and for F16 against F48, from opened pictures by a judge that built none of it.
- `notes/edges-judgement-two.md`: Judgement of the same 22 frame-subjects by a second judge in the same way.
- `notes/fine-judgement-one.md`: Judgement of the evening's 88 masks read again with the edges magnified three times, all 22 frame-subjects, by a judge that built none of it.
- `notes/fine-judgement-two.md`: Judgement of the same 88 masks and 22 frame-subjects by a second judge in the same way.
- `notes/fine-read-how-to-run.md`: How to make the magnified pictures of the fine read again.
- `notes/inputs.md`: How each of the eight frames was made, and the fetch handling.
- `notes/judgement-441.md`: Judgement of step 441 over NIR_3461, NIR_3466 and NIR_1827, from opened pictures by an agent that built no map.
- `notes/judgement-442.md`: Judgement of step 442 over NIR_1651, NIR_3742 and NIR_3705, by the same method.
- `notes/judgement-443.md`: Judgement of step 443 over NIR_3710 and NIR_1873, the planted scores and the carried masks.
- `notes/maps-classes-notes.md`: Notes on the scene-labelling model and its class maps.
- `notes/maps-classes-scores-natural.txt`: Scores of the scene-labelling model's class maps for the natural input (the picture as it opens), one line per subject and class, model size then guided.
- `notes/maps-classes-scores-open.txt`: Scores of the same class maps for the open input, one line per subject and class, model size then guided.
- `notes/maps-features-notes.md`: Notes on the classifier fitted on learned features (DINOv2 small).
- `notes/maps-features-scores.md`: Scores of that classifier.
- `notes/maps-points-notes.md`: Notes on the click-prompted models (MobileSAM, SlimSAM).
- `notes/maps-points-scores.md`: Scores of the click-prompted models.
- `notes/notes-carry.md`: Reading on how a click or a mask is carried to a second photograph by matched features (PerSAM, Matcher, SegGPT and the DINOv2 matching passages); it chooses no method.
- `notes/notes-device.md`: Reading on learned selections a device can run, with sources and speeds.
- `notes/notes-edges.md`: Reading on what is put on top of a point-prompted model for crisp edges (HQ-SAM, CascadePSP, SegFix, ViTMatte and the guided filter); it chooses no method.
- `notes/notes-editors.md`: Reading on how other editors make masks and selections.
- `notes/notes-features.md`: Reading on matched features for carrying a mask to another photograph.
- `notes/notes-prompting.md`: Reading on how a point-prompted model takes several things and a correcting click, and what the shipped decoder file is given; it chooses no method.
- `notes/regions-plan.md`: The plan for item 3 as approved on 16 November 2026, with the state it stopped in and the second change to entry C, not approved.
- `notes/regions-export-reading.md`: Reading of the MobileSAM export script and its model wrapper: which output of the multi-mask decoder is the single-mask output, how the one-mask export picks its mask by the number of points, and what the point labels are.
- `notes/regions-how-to-run.md`: How to run the regions measurement again: the ground, the three entries' masks, the pictures, the index, the judges and the count.
- `notes/regions-judgement-one.md`: Judgement of the 22 frame-subjects' three masks (A, B, C) on the region clause, with a word for B and for C against A, by a judge that built none of it.
- `notes/regions-judgement-two.md`: Judgement of the same 22 frame-subjects by a second judge in the same way.
- `notes/points-decode-how-to-run.md`: How to run the click-prompted models on the photograph's own decode again.
- `notes/points-decode-judgement-first.md`: Judgement of NIR_3461, NIR_3466, NIR_1827 and NIR_1651 (10 frame-subjects), the recipe and four model masks fed the decode, from opened pictures by a judge that built none of it.
- `notes/points-decode-judgement-second.md`: Judgement of NIR_3742, NIR_3705, NIR_3710 and NIR_1873 (12 frame-subjects), by a second judge in the same way.
- `notes/samples-session-placed.json`: The nine samples a session placed on the five regions of the correction route, by frame, each marked as placed by a session; prompts and never a truth.
- `notes/samples.json`: The samples placed on the eight frames, by name, place and size.

### reports/
- `reports/carry-step-51-report.txt`: Report of step 51 of the carrying measurement: the ground standing and the P and M masks of the 22 pair-subjects.
- `reports/carry-step-52-report.txt`: Report of step 52 of the carrying measurement: the 22 pictures and the index.
- `reports/carry-step-53-report.txt`: Report of step 53 of the carrying measurement: the first judge, with its counts.
- `reports/carry-step-54-report.txt`: Report of step 54 of the carrying measurement: the second judge, with its counts.
- `reports/carry-step-55-report.txt`: Report of step 55 of the carrying measurement: the count of the two judgement files, the planted lines and the how-to-run note.
- `reports/correction-step-1-report.txt`: Report of step 1 of the correction route: the nine samples, the masks made again and the pictures.
- `reports/correction-step-2-one-report.txt`: Report of the first judge of step 2 of the correction route.
- `reports/correction-step-2-two-report.txt`: Report of the second judge of step 2 of the correction route.
- `reports/correction-step-3-report.txt`: Report of step 3 of the correction route: the counts of each judge, of agreement, of the bar before and after and of the frame's bottom edge, and the commit.
- `reports/cue-edge-step-1-report.txt`: Report of step 1 of the cue stage on MobileSAM's masks: the stage, the 44 masks and the pictures.
- `reports/cue-edge-step-2-first-report.txt`: Report of the first judge of step 2.
- `reports/cue-edge-step-2-second-report.txt`: Report of the second judge of step 2.
- `reports/cue-edge-step-3-report.txt`: Report of step 3: the record and the commit.
- `reports/edges-step-15-report.txt`: Report of step 15 of the edges measurement: the fetch by each route, the comparison, and the stage of 12 November made again as entry G with its shares against the held figures.
- `reports/edges-step-16-report.txt`: Report of step 16: the stage reading the decode at full size, the 44 masks of F48 and F16, every plant line and each mask's share beside A's and G's.
- `reports/edges-step-17-report.txt`: Report of step 17: the 22 whole pictures, the 22 magnified pictures and the index.
- `reports/edges-step-18-report.txt`: Report of step 18: the first judge.
- `reports/edges-step-19-report.txt`: Report of step 19: the second judge, with its counts.
- `reports/fine-read-step-1-report.txt`: Report of step 1 of the fine read: the 22 magnified pictures and the plant lines.
- `reports/fine-read-step-2-one-report.txt`: Report of the first judge of step 2 of the fine read.
- `reports/fine-read-step-2-two-report.txt`: Report of the second judge of step 2 of the fine read.
- `reports/fine-read-step-3-report.txt`: Report of step 3 of the fine read: the counts of each judge, of agreement and of the bar, and the commit.
- `reports/points-decode-step-1-report.txt`: Report of step 1 of the click-prompted models on the decode: ground and the recipe's masks.
- `reports/points-decode-step-2-report.txt`: Report of step 2: the input pictures, the 88 model masks and the 44 pictures.
- `reports/points-decode-step-3-first-report.txt`: Report of the first judge of step 3.
- `reports/points-decode-step-3-second-report.txt`: Report of the second judge of step 3.
- `reports/points-decode-step-4-report.txt`: Report of step 4: the record and the commit.
- `reports/regions-step-1-report.txt`: Report of step 1 of the regions measurement: the ground made again and the export reading.
- `reports/regions-step-2-report.txt`: Report of step 2: the two comparisons that decided entry C, A's shares against the held figures, and the 66 masks' shares.
- `reports/regions-step-3-report.txt`: Report of step 3: the 22 pictures of four panels and the index.
- `reports/regions-step-4-report.txt`: Report of step 4: the first judge.
- `reports/regions-step-5-report.txt`: Report of step 5: the second judge.
- `reports/step-423-2-report.txt`: Report of step 423, send 2.
- `reports/step-423-report.txt`: Report of step 423.
- `reports/step-424-2-report.txt`: Report of step 424, send 2.
- `reports/step-424-report.txt`: Report of step 424.
- `reports/step-425-report.txt`: Report of step 425.
- `reports/step-426-report.txt`: Report of step 426.
- `reports/step-427-report.txt`: Report of step 427.
- `reports/step-428-2-report.txt`: Report of step 428, send 2.
- `reports/step-428-report.txt`: Report of step 428.
- `reports/step-434-report.txt`: Report of step 434.
- `reports/step-435-report.txt`: Report of step 435.
- `reports/step-436-report.txt`: Report of step 436.
- `reports/step-437-2-report.txt`: Report of step 437, send 2.
- `reports/step-437-report.txt`: Report of step 437.
- `reports/step-438-report.txt`: Report of step 438.
- `reports/step-439-report.txt`: Report of step 439.
- `reports/step-440-report.txt`: Report of step 440.
- `reports/step-441-report.txt`: Report of step 441.
- `reports/step-442-report.txt`: Report of step 442.
- `reports/step-443-2-report.txt`: Report of step 443, send 2.
- `reports/step-443-report.txt`: Report of step 443.
- `reports/step-444-report.txt`: Report of step 444.
- `reports/step-445-report.txt`: Report of step 445.
- `reports/step-446-report.txt`: Report of step 446.
- `reports/step-451-2-report.txt`: Report of step 451, send 2.
- `reports/step-451-design.txt`: Design note of step 451.
- `reports/step-451-report.txt`: Report of step 451.
- `reports/step-452-report.txt`: Report of step 452.
- `reports/step-453-report.txt`: Report of step 453.
- `reports/step-454-report.txt`: Report of step 454.
- `reports/step-455-report.txt`: Report of step 455.
- `reports/step-456-report.txt`: Report of step 456.
- `reports/step-457-2-report.txt`: Report of step 457, send 2.
- `reports/step-457-report.txt`: Report of step 457.

### scripts/
- `scripts/carry-compose.mjs`: Picture of one pair's subjects, the second photograph with T, P and M drawn for each.
- `scripts/carry-count.mjs`: Counts the two judgement files' MARK and WORD lines, the judges' agreement and the pair-subjects where P or M is marked met where T is not.
- `scripts/carry-index.mjs`: Merges the per-pair index parts of the carrying pictures and counts the pair-subjects.
- `scripts/carry-models.mjs`: Runs MobileSAM on each photograph once and makes P and M for each pair-subject, with its plant lines.
- `scripts/compare-classes.mjs`: Draws the scene-class masks from the kept class maps.
- `scripts/compare-compose-comparison.mjs`: Comparison picture of one frame and one subject.
- `scripts/compare-compose-crops.mjs`: Crops picture of one frame and one subject.
- `scripts/compare-count.mjs`: Independent count of a mask against a truth.
- `scripts/compare-entries.mjs`: Fixes the comparison entries from the map folders' index files.
- `scripts/compare-index-md.mjs`: Writes the comparison index.
- `scripts/compare-lib.mjs`: Helpers the comparison scripts share.
- `scripts/compare-planted-scores.mjs`: Scores planted masks with the scorer.
- `scripts/correction-compose.mjs`: Whole picture of one frame for MobileSAM and way two before and after, with the frame's samples and the added ones marked.
- `scripts/correction-crop.mjs`: Look aid that crops a window of a frame with a grid in frame coordinates, to choose where a sample goes.
- `scripts/correction-fine.mjs`: Magnified picture of one frame for the two after masks, three places each.
- `scripts/correction-index.mjs`: Joins the per-frame parts of those pictures and counts the frame-subjects, added samples and regions.
- `scripts/correction-models.mjs`: Runs MobileSAM on the colour picture of one frame with the added samples, one joint prompt for each name.
- `scripts/correction-samples.mjs`: Writes the added samples file beside the original, checks the originals stand unchanged and draws the sample pictures.
- `scripts/correction-shares.mjs`: Prints the share at a half of every mask made again beside the share before.
- `scripts/correction-stage.mjs`: Makes the two ways of the cue stage on MobileSAM's new masks for one frame.
- `scripts/cue-edge-compose.mjs`: Whole and edges pictures of one frame for the recipe, MobileSAM as it is and the two ways of the cue stage.
- `scripts/cue-edge-index.mjs`: Merges the per-frame index parts of those pictures and of the stage's masks and counts the frame-subjects.
- `scripts/cue-edge-stage.mjs`: Decodes one frame and makes the two ways of the cue stage on MobileSAM's mask for each subject.
- `scripts/decode-compose-comparison.mjs`: Comparison picture, drawn picture against decode.
- `scripts/decode-compose-copied.mjs`: Picture of a copied recipe for a pair of frames.
- `scripts/decode-index-md.mjs`: Merges the harness index files for the decode comparison.
- `scripts/decode-lib.mjs`: Helpers of the decode composing scripts.
- `scripts/draw.mjs`: Draws rectangles, circles and letters on RGB byte pictures.
- `scripts/edt.mjs`: Exact Euclidean distance transform.
- `scripts/edges-compose.mjs`: Whole pictures of one frame for A, G, F48 and F16 and each mask's three places along its own edge.
- `scripts/edges-count.mjs`: Counts the two judgement files' MARK, PLACE and WORD lines anywhere in a line, the judges' agreement and the frame-subjects where both and where at least one judge marks both clauses met.
- `scripts/edges-fetch.mjs`: Fetches the eight infrared raws and one camera JPEG through the app's one door by the direct link and prints each size against the index's.
- `scripts/edges-fine.mjs`: Magnified pictures of one frame, each mask's three places as a row of three crops.
- `scripts/edges-index.mjs`: Joins the per-frame parts of those pictures and counts the frame-subjects, mask lines, places and missing files.
- `scripts/edges-stage-full.mjs`: Reads one frame's decode at full size and makes F48 and F16, the cue stage with a band of 48 and of 16, with the arithmetic plant against the sky guide.
- `scripts/edges-stage-guide.mjs`: Makes the cue stage of 12 November again for one frame as entry G; the scripts of this piece read the scratch folder from the environment variable EDGES_SCRATCH.
- `scripts/fine-read-index.mjs`: Merges the per-frame index parts of the magnified pictures and counts the frame-subjects and places.
- `scripts/fine-read-pictures.mjs`: Magnified edges picture of one frame: for each mask's three places the context crop, the bare crop at three times and the banded crop.
- `scripts/png.mjs`: Small PNG reader and writer.
- `scripts/points-decode-compose.mjs`: Whole and edges pictures of one frame for the recipe and the four model masks fed the decode.
- `scripts/points-decode-index.mjs`: Merges the per-frame index parts of those pictures and counts the frame-subjects.
- `scripts/points-decode-inputs.mjs`: Writes the colour and the grey picture of one frame from `placeDecode` on the guide-sized grid.
- `scripts/points-decode-models.mjs`: Runs MobileSAM or SlimSAM on the colour and grey pictures of one frame, one joint prompt for each subject.
- `scripts/regions-io.mjs`: Prints the inputs and outputs of the multi-mask and the one-mask decoder and runs the multi-mask one once on a planted embedding; it carries the old session's scratch paths.
- `scripts/regions-compose.mjs`: Picture of one frame's subjects of four panels each: the frame with its samples, then entries A, B and C.
- `scripts/regions-count.mjs`: Counts the two judgement files' MARK and WORD lines, the judges' agreement and the frame-subjects where B or C is met where A is not.
- `scripts/regions-index.mjs`: Merges the per-frame index parts of the regions pictures and counts the frame-subjects.
- `scripts/regions-join.mjs`: Joins the two parts of MobileSAM's encoder and copies the one-mask decoder in, printing their sizes.
- `scripts/regions-models.mjs`: Runs MobileSAM on one frame's colour decode picture and makes entries A, B and C from one embedding, with the two comparisons that decide C.
- `scripts/refine-lib.mjs`: Helpers of refine.mjs.
- `scripts/refine.mjs`: Brings a coarse map to a picture's edges by one stage.
- `scripts/score.mjs`: Scores one mask against one planted truth over every pixel.
- `scripts/sheet.mjs`: Draws a mask over its frame with full-size edge crops.
- `scripts/step399-runner.mjs`: Runner that leaves out the lines of a transcript that hold messages, from an earlier step.
- `scripts/step400-runner.mjs`: Same filter runner, as used at step 400.
- `scripts/step420-runner.mjs`: Same filter runner, as used at step 420.
- `scripts/step423-2-build.mjs`: Bundles the render entry for node (step 423, second send).
- `scripts/step423-2-runner.mjs`: Runner of step 423, second send.
- `scripts/step423-entry.ts`: Entry that re-exports the app's read, decode and develop modules.
- `scripts/step423-hue.mjs`: Natural-hue re-mapping of one frame.
- `scripts/step423-marks.mjs`: Draws every sample over its frame.
- `scripts/step423-plant.mjs`: Makes the planted pictures from windows of real frames.
- `scripts/step423-render.mjs`: Renders one frame as the editor opens it, on the CPU route.
- `scripts/step423-runner.mjs`: Runner of step 423.
- `scripts/step423-samples.mjs`: Reads the samples placed on the test page from a session record.
- `scripts/step423-trial.mjs`: Tries the scorer and sheet on a mask built wrong by known amounts.
- `scripts/step425-fetch.mjs`: Fetcher for step 425; takes a label and asks each address once.
- `scripts/step428-build.mjs`: Bundles the four recipe modules for node.
- `scripts/step428-compose.mjs`: Composes pictures of the smoothly carried masks.
- `scripts/step428-digest.mjs`: Digests the scorer's raw output.
- `scripts/step428-entry.ts`: Entry that re-exports the four recipe modules.
- `scripts/step428-harness.mjs`: Makes the recipe's renderings for every picture.
- `scripts/step428-runner.mjs`: Runner of step 428.
- `scripts/step428-score.mjs`: Scores planted-picture masks.
- `scripts/step428-score2.mjs`: Scores the smoothly carried masks.
- `scripts/step428-sheets.mjs`: Draws every mask of a real frame.
- `scripts/step428-smooth.mjs`: Carries masks smoothly.
- `scripts/step435-contact.mjs`: Contact pictures per frame for the click-prompted models.
- `scripts/step435-fetch.mjs`: Fetcher for step 435; takes a label.
- `scripts/step435-maps.mjs`: Runs the click-prompted models from ONNX files in node.
- `scripts/step435-probe.mjs`: Opens each model file and prints its size and inputs.
- `scripts/step435-runner.mjs`: Runner of step 435.
- `scripts/step437-contact.mjs`: Contact pictures for step 437.
- `scripts/step437-features.mjs`: Makes and keeps DINOv2 small features.
- `scripts/step437-fetch.mjs`: Fetcher for step 437.
- `scripts/step437-fit.mjs`: Fits two classifiers to the samples on those features.
- `scripts/step437-ortcheck.mjs`: Checks the ONNX file of DINOv2 small loads in node.
- `scripts/step437-prep.mjs`: Resizing helper imported by step 437 scripts.
- `scripts/step437-runner.mjs`: Labelled runner of step 437.
- `scripts/step437-scores.mjs`: Joins step 437 part files into an index.
- `scripts/step452-build.mjs`: Bundles the step 452 entry for node.
- `scripts/step452-entry.ts`: Entry that re-exports the app's recipe modules.
- `scripts/step452-harness.mjs`: Counts the cues two ways on one frame, drawn picture and decode.
- `scripts/step452-job.json`: Job list for the step 452 runner.
- `scripts/step452-runner.mjs`: Runner of step 452.
- `scripts/step453-job.json`: Job list for the step 453 runner.
- `scripts/step453-runner.mjs`: Runner of step 453.
