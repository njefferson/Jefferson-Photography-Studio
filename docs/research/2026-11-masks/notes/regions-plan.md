# Regions: one thing for each click, joined by name, measured on the eight photographs

State of this plan, written on 30 November 2026 so a new session finds it. The plan below was approved on 16 November 2026 as first written. Its step 1 ran that day and ended in an eject before any frame was rendered or any mask made. What step 1 met: the multi-mask decoder (sam_mask_decoder_multi.onnx, 16,496,559 bytes, from the published copy; the host answered 200) takes the same six inputs as the one-mask file (image_embeddings, point_coords, point_labels, mask_input, has_mask_input, orig_im_size) and returns masks 1x4x682x1024, iou_predictions 1x4 and low_res_masks 1x4x256x256, which is four masks and not three; the one-mask file returns 1x1 of each. On a planted all-zero embedding with one point and a padding point the four scores read 0.310, 0.306, 0.603, 0.653. The copy's card says the multi decoder returns 4 masks, that the decoders were exported with export_models.py from the MobileSAM repository, and its front matter says license: mit.

Two changes to entry C were written after the eject, and neither is approved. The first is in the plan file of that session under CHANGE of 16 November 2026, and compared each of the four outputs with the one-mask file's output on one prompt. The second replaces that comparison and is the text below under CHANGE of 16 November 2026: it reads the export script whole first and then checks the reading on two prompts. The wall about the entries coming back for approval is changed to match. No mask was made. The scratch paths named below, and the ground step 1 made in them (the runtime, three model files and the eight photographs fetched), went with that session's container; step 1 of the plan makes them again.

A judgement recorded with it: stopping the whole run for entry C was not needed, because entries A and B and the ground do not depend on it. Under the hub's rules as they stand on 30 November 2026 (plans/native/running.md, An eject), nothing more is sent after an eject until a changed page is approved at the button, and that page opens with a part headed Why it stopped, whose lines open What was met, Why the page was drawn that way and How far it reaches. The next session draws that page from this plan.

The plan as written follows.

The third item under What comes next in docs/research/2026-11-masks/HANDOFF.md, scoped 16 November 2026 from reads made today of: the handoff whole, notes/notes-prompting.md whole, notes/maps-points-notes.md whole, notes/points-decode-how-to-run.md, notes/fine-read-how-to-run.md and notes/correction-how-to-run.md whole, decision record 111 whole, reports/correction-step-1-report.txt lines 35 to 42, `.branch-guard` whole, the scratchpad's listing, and the file list of the model's published copy kept in the scratchpad (hf-mobilesam-tree.json). Staging and main are both at 76515cb.

## What is

- Every mask measured on a frame so far gave one prompt a whole kind: all of a name's sample centres as inside points and every other name's centres as outside points, in one call (HANDOFF, What the four pieces showed; scripts/points-decode-models.mjs as notes-prompting.md entry 10 reads it).
- The sources' own unit is one prompt for one thing: many things are many prompts over one stored image embedding. No page describes or measures foreground points on separate things inside one prompt (notes-prompting.md, One prompt for one thing, and What none of the pages says).
- For a single click the sources say to take three masks and keep the best-scored; for several points, one mask (notes-prompting.md, How the three-mask output is produced and chosen). The decoder the earlier runs used is the one-mask file. The published copy also holds a three-mask file, `sam_mask_decoder_multi.onnx`, 16,496,559 bytes, which no run here has used.
- On 11 November each sample prompted apart, with every other name's centres as outside points and the masks joined by the larger weight at each pixel, scored 0.8786 on the planted pictures against the joint prompt's 0.9746. Its 264 frame masks were made and never opened (maps-points-notes.md; record 111, What was not judged).
- The faults item 3 is aimed at: parts of a subject that hold no sample are left out, and a whole mask shifts when a far sample is added (HANDOFF; record 111, Rejected, MobileSAM).
- The ground of 12 November is gone. The scratchpad holds no frames, no masks, no runtime and no bundle. It holds the encoder file (28,157,093 bytes). The repository holds the one-mask decoder at public/models/mobilesam/sam_mask_decoder_single.onnx.
- The instrument's limit: two judges gave the same region mark on 78 of 88 masks in the fine read, and counts such as 7 against 10 are within what two readings differ by (HANDOFF, The instrument).

## The goal, from the record as written

The result the work serves is the handoff's: samples placed on a photograph make a mask from what they hold. The bar is record 111's. This piece measures one question under them and chooses no method: does a prompt for each sample, joined by name, take the regions of a subject more rightly than one joint prompt, on the eight photographs and their 22 frame-subjects.

## Why, before the route

The joint prompt asks the model for something its sources never describe. The two faults named above are what a prompt spanning separate things would be expected to give. The untested way is the sources' own unit, and its cost on the tablet is known: about 0.12 s a click after one encode of about 2.4 s (record 112).

## The five answers the app's CLAUDE.md asks of a plan

- A picture to be judged: these are masks made by node arithmetic and judged by agents in the container, as on 12 November. No look and no device rendering is judged. Nothing is drawn through the software renderer but the backdrop, the frame as it opens, once a frame.
- Nothing twice: each frame is decoded once and encoded once; all three entries' masks come from that one embedding. The recipe's masks and the cue stage are not remade, because neither is an entry.
- Research read whole: the reading for this item is notes-prompting.md, made on 13 November from pages fetched to disk. No new page is asked.
- The gates: the commit holds markdown, scripts and text reports under docs/research, record 111, the handoff and NOTES.md. The checks of `.branch-guard` that judge those are tools/hub-surface-gates.mjs (no table, no set-apart quotation, no placeholder), tools/decisions-check.mjs (record 111 keeps every section with a body, and every frame it names stands in its Looked at, which already names all eight), tools/notes-check.mjs and tools/roadmap-copy-check.mjs (the roadmap section of NOTES.md is not touched), and the commit-msg check (a subject opening `Docs:` is internal).
- Every file and name here comes from a read made today. What was not read: the three-mask decoder's input and output names. Step 1 opens the file and prints them before any mask is made.

## 1. The result, as something that can be seen

Three masks for each of the 22 frame-subjects, every setting fixed here before any is made:

- Entry A, the joint prompt, as 12 November: one prompt for each name, that name's sample centres inside and every other name's centres outside, the one-mask decoder. It is the mask to beat, made again from the same script.
- Entry B, each with the others outside: one prompt for each sample, that centre inside and every other name's centres outside, the one-mask decoder; a name's masks joined by the larger weight at each pixel and cut at a half. This is the way of 11 November whose frame masks were never opened.
- Entry C, each alone: one prompt for each sample, that centre inside and no outside point, the multi-mask decoder; joined the same way. This is the sources' own unit for a single click. CHANGE of 16 November 2026, after step 1's eject: the multi-mask file returns four masks and four scores, not three. The first paper says the fourth output is the single-mask path, "never returned for a single prompt" (notes-prompting.md, How the three-mask output is produced and chosen). So the mask taken is the best-scored of the three that are not the single-mask output. Which of the four that is, no page read says, so it is read and then measured, never assumed. The first change's comparison had a hole: the one-mask file may itself pick among the four by how many points it is given, which is not read from any page, so one comparison on one prompt could name the wrong output. The copy's own card says the decoders were exported with the export script of the MobileSAM repository. Step 1 fetches that script to disk and reads it whole (and the file it imports for the export model, if the rule is there), and writes down, with the lines: which output is the single-mask one, how the one-mask file picks its mask, and what the labels minus one, 2 and 3 mean. It then checks the reading on a real frame with two prompts, one click alone and one click with three outside points: for each, every one of the multi file's four masks is compared with the one-mask file's mask, pixels equal at a half, and the figures are printed. C is made only where the reading and both comparisons agree on which output is the single-mask one; C takes the best-scored of the other three. If the script cannot be fetched, the host is named and C is not made; if the reading and the comparisons disagree, step 1 says so with the figures and C is not made. A and B do not depend on any of this and are made either way.

All on the colour picture from the photograph's own decode (`placeDecode` on the guide-sized grid, 1,024 by 682), the first sample set only, no edge stage. For each frame the run prints the share of pixels two names both take and the share no name takes, for B and for C.

One picture for each frame-subject, no longer than 1,600 pixels on its longer side: four panels, the frame with its samples, then A, B and C, each mask a tint with its line at a half and the square of one hundredth of the frame.

Two judgement files, by two judges that built none of it, apart and at the same time, each over all 22: for each mask the region clause (met, not met, or Uncertain, with every region wrongly taken or wrongly left over a hundredth named by place and rough size), and B against A and C against A in one word (better, same, worse, broken). The edge clause is not read: no edge stage is run, and edges are item 4. So no count of the bar is claimed.

In the repository, one commit on staging: notes/regions-how-to-run.md, notes/regions-judgement-one.md, notes/regions-judgement-two.md, the step reports under reports/, the new scripts under scripts/, a dated paragraph in record 111, item 3 marked done in the handoff with its figures, its folder listing and its cost, and queue keys in NOTES.md from Q-JPS-396 for each finding.

## 2. How it is checked

A checker that did none of the work opens: six of the 22 pictures (a lattice, a tree line and NIR_3742 among them) against the two judgement files' words for them; the counts in the handoff and record 111 against the judgement files' own mark lines, counted again; the run's printed plant lines against the how-to-run note; the entries as made against the three entries fixed above; the handoff's folder listing against the folder; `node tools/hub-surface-gates.mjs` and `node tools/decisions-check.mjs`; that no file names or quotes a person; and the commit's message. CHECK PASS or CHECK FAIL for the exact commit, then the push.

## 3. The steps

1. Ground and masks (one worker). In the scratchpad: `npm ci`; the eight photographs through `node tools/owner-images.mjs --fetch` and nothing else; each frame rendered once as it opens (the step 423 render, plant 137 137 137); the decode bundle of step 452; the runtime onnxruntime-node 1.31.1 with no install script; the encoder from the scratchpad, the one-mask decoder from the repository, the three-mask decoder fetched once from the published copy, its size checked against 16,496,559 and its inputs and outputs printed. Then `points-decode-inputs.mjs` for the eight frames (colour pictures only are used), and a new script, regions-models.mjs, written from points-decode-models.mjs: one encode a frame, then A, B and C. Its plants, printed first and made to fail: a planted pair of masks whose join must equal the larger weight; the padding and label handling against a planted prompt; and entry A held to the record: its shares at a half must read, within 0.05 of a percent, the shares reports/correction-step-1-report.txt gives in brackets for the masks of 12 November, NIR_3461 Sky 57.53, Foliage 22.32 and Built things 13.57, and NIR_3742 Sky 10.64, Water 22.93, Built things 7.55 and Foliage 39.90. At most two model runs side by side.
2. Pictures (one worker, after step 1). A new script, regions-compose.mjs, written from points-decode-compose.mjs, with its layout, square and titling plants; the 22 pictures and an index. The worker opens three pictures, one a lattice, to see every panel drawn and titled.
3. Two judges (two workers, together, after step 2). Each reads the short page, its role, the bar as the handoff states it and the reading rule above, then opens all 22 pictures before any builder's note, and writes its file with a MARK line for each mask and a WORD line for B and for C.
4. The record (one worker, after step 3). Counts each judge's marks and words and their agreement from the files' own lines; writes the how-to-run note, the reports, record 111's paragraph, the handoff and the queue keys; commits on staging with the subject `Docs: regions measured on the eight photographs, a prompt for each sample joined by name against one joint prompt`. No push.
5. The checker, then the landing by a worker (push staging, receipt, the Gates and deploy runs for the commit).

## 4. The cost

Five worker sends, one checker and one landing send, all on the cheapest tier the roles name. About fifty minutes from approval to the push. About 900 thousand tokens, by the four pieces of 12 November (629 to 870 thousand each). One commit, one push to staging. Nothing changes in the app, so nothing needs the tablet. Main is not moved: a documents-only commit rides to main with the next promotion.

## 5. The way back

The commit is reverted on staging. The scratch ground goes with the container, and the how-to-run note remakes it.

## Walls

- The photographs cannot be fetched: step 1 stops with the tool's words. Nothing is taken from anywhere else.
- The host of the model files refuses the three-mask decoder: A and B are still made and judged; C is not made, the host is named as a question, and the record says C was not measured. No other file stands in for it.
- The multi-mask file's outputs cannot be told apart by the export script's text and the two comparisons: C is not made, the record says why with the figures, and A and B go on.
- Entry A does not match the record's shares for NIR_3461 and NIR_3742: step 1 stops, because the ground is then not the ground of 12 November.
- The judges differ: both counts are given with their agreement, as the handoff does. A difference within what two readings differ by is said to be that.
- What the piece does not show, said in the record: the edge clause; the planted pictures for entry C; any sample set but the first; any photograph but these eight, which now carry a sixth measurement; any time or picture on the device.

## Left open by this plan, and where it lives

- Edges on top of whichever regions come out nearer: item 4 of the handoff.
- The four things no page states about the decoder file (notes-prompting.md, last lines of What none of the pages says): not asked here.
- The three waits with no card: Q-JPS-395. The top bar's fit: record 060. The picture walks: records 106 and 107.
