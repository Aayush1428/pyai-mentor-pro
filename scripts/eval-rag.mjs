// Measures how often note search finds the right passage. Run with: npm run eval:rag
import { readFile } from 'node:fs/promises'
import * as ort from 'onnxruntime-web'
import { createEmbedder } from '../src/rag/embedder.js'
import { rankChunks } from '../src/rag/search.js'

const notes = {
  overfitting: 'Overfitting happens when a model memorises the training data, including its noise. Training accuracy is high but accuracy on new data is poor.',
  underfitting: 'Underfitting happens when a model is too simple to capture the pattern. It performs badly on both the training data and new data.',
  regularization: 'Regularization adds a penalty on large weights to the loss. L1 pushes some weights to exactly zero, while L2 shrinks all weights smoothly.',
  crossvalidation: 'In k-fold cross-validation the data is split into k parts. Each part is used once for testing while the model trains on the rest, and the scores are averaged.',
  gradient: 'Gradient descent updates the weights in the direction that lowers the loss. The learning rate sets the size of each step.',
  learningrate: 'If the learning rate is too high the loss jumps around or diverges. If it is too low, training takes a very long time.',
  precision: 'Precision is the share of predicted positives that are correct. Recall is the share of actual positives that the model found.',
  confusion: 'A confusion matrix is a table that counts true positives, false positives, true negatives and false negatives.',
  kmeans: 'K-means groups points into k clusters. It assigns each point to the nearest centroid, then moves every centroid to the mean of its points.',
  pca: 'PCA reduces the number of features by projecting data onto the directions with the most variance, called principal components.',
  tree: 'A decision tree splits the data using questions about features. Each split is chosen to make the groups purer, using Gini impurity or entropy.',
  forest: 'A random forest trains many decision trees on random samples of rows and features, then takes a majority vote.',
  dropout: 'Dropout randomly switches off neurons during training so the network cannot rely on any single one.',
  backprop: 'Backpropagation uses the chain rule to compute how much each weight contributed to the error, moving from the output layer back to the input.',
  cnn: 'A convolutional layer slides small filters over an image to detect edges, textures and shapes. Pooling then shrinks the feature map.',
  lstm: 'An LSTM uses forget, input and output gates to decide what to keep in its cell state, which helps it remember long sequences.',
  attention: 'Self-attention lets every token look at every other token. Query and key vectors give the scores, and the values are averaged using those scores.',
  tokenizer: 'A tokenizer breaks text into subword pieces and maps each piece to an integer id before the text enters a language model.',
  rag: 'Retrieval-augmented generation searches a document collection for relevant passages and gives them to the language model with the question.',
  finetune: 'Fine-tuning continues training a pretrained model on a smaller, task-specific dataset so that it adapts to a new job.',
  stack: 'A stack is last in, first out. The item added most recently is removed first, using push and pop.',
  queue: 'A queue is first in, first out. Items join at the back and leave from the front. In Python use collections.deque.',
  hash: 'A hash map stores key-value pairs. A hash function turns the key into a bucket index, so lookups take O(1) time on average.',
  bst: 'In a binary search tree every value in the left subtree is smaller than the node and every value in the right subtree is larger.',
  heap: 'heapq gives Python a min-heap. heappush adds an item and heappop removes the smallest one, both in O(log n).',
  binarysearch: 'Binary search works on a sorted array. It checks the middle element and discards half of the remaining range each time.',
  dp: 'Dynamic programming stores the answers to overlapping subproblems so they are not computed again. This is called memoization or tabulation.',
  bfs: 'Breadth-first search visits a graph level by level using a queue, so it finds the shortest path when edges have no weights.',
  decorator: 'A decorator is a function that wraps another function to add behaviour, written with the @ symbol above the definition.',
  generator: 'A generator uses yield to produce values one at a time, so it does not need to hold the whole sequence in memory.',
}

const questions = {
  tuning: [
    ['Why does my model do great in training but fail in production?', 'overfitting'],
    ['Which penalty makes weights become zero?', 'regularization'],
    ['How big should each update step be?', 'gradient'],
    ['What is the difference between precision and recall?', 'precision'],
    ['How does an ensemble of trees decide its answer?', 'forest'],
    ['How do networks learn from their mistakes?', 'backprop'],
    ['How can a model look things up in documents before answering?', 'rag'],
    ['How do I get the smallest item quickly in Python?', 'heap'],
    ['What does the @ symbol above a function do?', 'decorator'],
    ['Which data structure is LIFO?', 'stack'],
    ['What is the capital of France?', null],
    ['How do I bake sourdough bread?', null],
    ['Who won the cricket world cup in 2011?', null],
    ['How does photosynthesis work?', null],
  ],
  'held-out': [
    ['My model is too simple and is bad everywhere. What is this called?', 'underfitting'],
    ['How do I test a model fairly when I have little data?', 'crossvalidation'],
    ['Loss keeps bouncing around, what is wrong?', 'learningrate'],
    ['Table of true positives and false positives', 'confusion'],
    ['How can I group customers without labels?', 'kmeans'],
    ['How do I cut down the number of features?', 'pca'],
    ['What do the forget and input gates do?', 'lstm'],
    ['How does a transformer decide which words matter to each other?', 'attention'],
    ['How is text turned into numbers for an LLM?', 'tokenizer'],
    ['Adapting a pretrained model to my own task', 'finetune'],
    ['How do neural networks recognise pictures?', 'cnn'],
    ['Why turn off random neurons?', 'dropout'],
    ['How do I find the shortest path in an unweighted graph?', 'bfs'],
    ['Why are dictionary lookups fast?', 'hash'],
    ['How do I avoid solving the same subproblem twice?', 'dp'],
    ['Process a huge file without loading it all into memory', 'generator'],
    ['What does heappop return?', 'heap'],
    ['Search a sorted list quickly', 'binarysearch'],
    ['What is the best restaurant in Mumbai?', null],
    ['How tall is Mount Everest?', null],
    ['How do I renew my passport?', null],
    ['Explain the French Revolution', null],
    ['What vitamins are in an orange?', null],
    ['How do I change a car tyre?', null],
  ],
}

const modelDir = new URL('../public/models/all-MiniLM-L6-v2/', import.meta.url)
const embedTexts = await createEmbedder(
  ort,
  await readFile(new URL('model_quantized.onnx', modelDir)),
  await readFile(new URL('vocab.txt', modelDir), 'utf8')
)

const ids = Object.keys(notes)
const vectors = await embedTexts(Object.values(notes))
const chunks = ids.map((id, i) => ({ docName: id, location: '', text: notes[id], vector: vectors[i] }))

for (const [name, set] of Object.entries(questions)) {
  const queryVectors = await embedTexts(set.map(([question]) => question))
  const answerable = set.filter(([, id]) => id).length
  let first = 0
  let topFive = 0
  let rejected = 0
  set.forEach(([question, expected], i) => {
    const results = rankChunks(question, queryVectors[i], chunks)
    const position = results.findIndex((result) => result.docName === expected)
    if (!expected) rejected += results.length === 0
    else {
      first += position === 0
      topFive += position >= 0
    }
    if (process.argv.includes('--details')) {
      const best = results.map((r) => `${r.docName} ${r.similarity.toFixed(2)}`).join(', ') || 'nothing'
      console.log(`${expected ? (position < 0 ? 'MISS' : `#${position + 1}`) : results.length ? 'LEAK' : 'ok'}\t${question} -> ${best}`)
    }
  })
  console.log(
    `${name}: right passage first ${first}/${answerable}, in top 5 ${topFive}/${answerable}, unrelated questions rejected ${rejected}/${set.length - answerable}`
  )
}
