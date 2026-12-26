# all-MiniLM-L6-v2 (quantized)

Sentence embedding model used by My Notes to search by meaning.

- Original model: [sentence-transformers/all-MiniLM-L6-v2](https://www.sbert.net/docs/sentence_transformer/pretrained_models.html), Apache License 2.0 (see `LICENSE`)
- ONNX export: published by Chroma (`onnx.tar.gz`, SHA-256 `913d7300ceae3b2dbc2c50d1de4baacab4be7b9380491c27fab7418616a16ec3`)
- Change made here: weights quantized to 8-bit with ONNX Runtime, which cuts the size from 90 MB to 23 MB
