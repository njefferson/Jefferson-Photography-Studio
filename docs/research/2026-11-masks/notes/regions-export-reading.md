# The export reading: which output of the multi-mask decoder is the single-mask output (30 November 2026)

Read whole on 30 November 2026 from two pages fetched to disk: `scripts/export_onnx_model.py` (200, 6,238 bytes; called "the export page" below) and `mobile_sam/utils/onnx.py` (200, 5,812 bytes; "the wrapper page"), both of the MobileSAM repository at its master branch. Line numbers are those of the fetched pages. The decoder's own source (`predict_masks`) is not on either page.

## Which output index is the single-mask output

- The wrapper page, `select_masks`, lines 92 to 105: the score of every output token is `iou_preds + (num_points - 2.5) * score_reweight` (line 100), where `score_reweight` is 1000 on output index 0 and 0 on every other index (lines 97 to 99, built from `num_mask_tokens`, one list of 1000 followed by `num_mask_tokens - 1` zeros). The comment on lines 95 and 96 says this decides "whether we should return the multiclick mask or not from the number of points".
- So index 0 is the multiclick, single-mask output, and indices 1 to 3 are the other outputs. The page does not use the word single for index 0; it names it the multiclick mask through the comment and the 1000 weight. The decoder's source, which would say that index 0 is the single-mask path in so many words, is not on either page.
- The export page's `--return-single-mask` help, lines 41 to 49: "the exported ONNX model will only return the best mask, instead of returning multiple masks". Without that flag (lines 132, 135) `select_masks` is not run and every output is returned: this is the shape of the multi file, four masks, four scores, four low-resolution masks. The page does not say how many outputs there are (`num_mask_tokens` is not given on either page); the file itself returns four.
- Reading, then: k = 0 is the single-mask output of the multi file.

## How the one-mask export picks its mask by the number of points given

- `num_points` is `point_coords.shape[1]` (export `forward`, wrapper page line 133), that is, every point given, the padding point included.
- With 1 or 2 points given: `(num_points - 2.5)` is negative (minus 1.5 or minus 0.5), so index 0 has 1000 times that taken from its score and loses; the picked mask is the best-scored of indices 1, 2 and 3.
- With 3 or more points given: `(num_points - 2.5)` is 0.5 or more, so index 0 has at least 500 added and wins; the picked mask is index 0.
- So one click with its padding point (2 points) gives the best of 1 to 3, and two clicks with the padding point (3 points) give index 0. Every prompt of entries A and B here has several points, so the one-mask file returns index 0 for them; entry C's prompt of one click and its padding point is the 2-point case, where the one-mask file would return the best of 1 to 3, and that is what step 2 measures.
- The best index is by `torch.argmax` on the reweighted scores (line 101), the first one in a tie; the picked mask and its score are returned with a leading dimension of 1 (lines 102 and 103).

## What the point labels mean

- Wrapper page, `_embed_points`, lines 51 to 67: a label of minus 1 gives the "not a point" embedding (lines 57 to 60) and the point's positional embedding is zeroed; this is the padding point. A label `i` for `i` in 0 to `num_point_embeddings - 1` adds the learned embedding `point_embeddings[i]` (lines 62 to 65). So labels 0, 1, 2 and 3 each select one learned embedding by index.
- The export page's dummy inputs, line 133, draw labels from 0 to 3 (`randint` with low 0 and high 4); line 132, point coordinates from 0 to 1023; line 136, the original image size 1500 by 2250.
- The pages do not say what each label means as a click. Neither names label 0 as a click on the background, label 1 as a click on the thing, or labels 2 and 3 as box corners. That a label of 1 is a click inside and 0 a click outside is the usual convention and is not read from these pages; step 2 reads it from `points-decode-models.mjs`. `num_point_embeddings` is not stated on either page either.
- Coordinates: a half is added to each point and the sum divided by `img_size` (lines 52 and 53), so a point is in the 1024-pixel frame of the longest side; the padding point's coordinates are not given on the pages.

## The card's own name for the export script

- The card of the repository's copy names the export script `export_models.py`, from the MobileSAM repository. That path answered 404 on 30 November 2026 at `raw.githubusercontent.com/ChaoningZhang/MobileSAM/master/scripts/export_models.py`. The export script of the repository is `scripts/export_onnx_model.py`.

## What the pages do not say

- Which of the four outputs of the multi file the decoder's source names as the single-mask path (the source of `predict_masks` and the decoder's forward is on neither page).
- How many output tokens there are, and what labels 2 and 3 mean.
- Whether the multi file on the third-party host was exported from the same repository without `--return-single-mask`; its four outputs fit that.
