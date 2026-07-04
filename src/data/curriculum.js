// Complete curriculum structure for PyAI Mentor Pro

export const curriculum = {
  phases: [
    {
      id: 'python-basics',
      number: 1,
      title: 'Python from Scratch',
      description: 'Master Python fundamentals from zero to proficiency',
      icon: '🐍',
      color: 'from-python-blue to-blue-600',
      estimatedHours: 40,
      topics: [
        {
          id: 'syntax-variables',
          title: 'Syntax & Variables',
          description: 'Python syntax, variables, and basic data types',
          subtopics: ['Python interpreter', 'Variables and naming', 'Integers, floats, strings', 'Type conversion', 'Comments'],
        },
        {
          id: 'data-types',
          title: 'Data Types Deep Dive',
          description: 'Lists, tuples, dictionaries, sets, and their operations',
          subtopics: ['Lists and indexing', 'Tuples', 'Dictionaries', 'Sets', 'Type checking'],
        },
        {
          id: 'control-flow',
          title: 'Control Flow',
          description: 'Conditionals, loops, and program flow control',
          subtopics: ['if/elif/else', 'for loops', 'while loops', 'break/continue', 'match statement'],
        },
        {
          id: 'functions',
          title: 'Functions',
          description: 'Defining and using functions, parameters, return values',
          subtopics: ['Function definition', 'Parameters and arguments', '*args and **kwargs', 'Return values', 'Lambda functions'],
        },
        {
          id: 'modules-packages',
          title: 'Modules & Packages',
          description: 'Organizing code with modules and packages',
          subtopics: ['import statements', 'Creating modules', 'Package structure', '__init__.py', 'Standard library'],
        },
        {
          id: 'file-handling',
          title: 'File Handling',
          description: 'Reading, writing, and managing files',
          subtopics: ['Opening files', 'Reading modes', 'Writing files', 'CSV and JSON', 'Path handling'],
        },
        {
          id: 'exceptions',
          title: 'Exception Handling',
          description: 'Error handling with try/except/finally',
          subtopics: ['try/except', 'Multiple exceptions', 'finally clause', 'raise statement', 'Custom exceptions'],
        },
        {
          id: 'comprehensions',
          title: 'Comprehensions',
          description: 'List, dict, and set comprehensions',
          subtopics: ['List comprehensions', 'Dict comprehensions', 'Set comprehensions', 'Nested comprehensions', 'Generator expressions'],
        },
        {
          id: 'generators',
          title: 'Generators & Iterators',
          description: 'Creating efficient iterators with generators',
          subtopics: ['Iterator protocol', 'Generator functions', 'yield statement', 'Generator expressions', 'itertools module'],
        },
        {
          id: 'decorators',
          title: 'Decorators',
          description: 'Function decorators and metaprogramming',
          subtopics: ['Function decorators', 'Decorator syntax', 'functools.wraps', 'Class decorators', 'Decorator factories'],
        },
        {
          id: 'context-managers',
          title: 'Context Managers',
          description: 'Resource management with with statements',
          subtopics: ['with statement', '__enter__/__exit__', 'contextlib module', 'Custom context managers', 'Async context managers'],
        },
        {
          id: 'virtual-environments',
          title: 'Virtual Environments & Pip',
          description: 'Managing Python environments and packages',
          subtopics: ['venv creation', 'Activating environments', 'pip install', 'requirements.txt', 'pyproject.toml'],
        },
      ],
    },
    {
      id: 'math-foundations',
      number: 2,
      title: 'Math & Statistics for AI',
      description: 'The mathematical foundation every AI/ML expert needs',
      icon: '➗',
      color: 'from-violet-500 to-fuchsia-600',
      estimatedHours: 50,
      topics: [
        {
          id: 'linear-algebra',
          title: 'Linear Algebra',
          description: 'Vectors, matrices, and operations powering ML',
          subtopics: ['Vectors and spaces', 'Matrix operations', 'Dot product', 'Matrix multiplication', 'Identity & inverse'],
        },
        {
          id: 'matrix-decomposition',
          title: 'Eigenvalues & Decomposition',
          description: 'Eigenvectors, SVD, and dimensionality math',
          subtopics: ['Eigenvalues/eigenvectors', 'Determinants', 'Singular Value Decomposition', 'Matrix rank', 'PCA math'],
        },
        {
          id: 'calculus-basics',
          title: 'Calculus Essentials',
          description: 'Derivatives and integrals for optimization',
          subtopics: ['Limits', 'Derivatives', 'Chain rule', 'Integrals', 'Partial derivatives'],
        },
        {
          id: 'gradients-optimization',
          title: 'Gradients & Optimization',
          description: 'The calculus behind training models',
          subtopics: ['Gradient vectors', 'The Jacobian', 'Gradient descent math', 'Convexity', 'Local vs global minima'],
        },
        {
          id: 'probability-theory',
          title: 'Probability Theory',
          description: 'Reasoning under uncertainty',
          subtopics: ['Probability rules', 'Conditional probability', 'Bayes theorem', 'Random variables', 'Expectation & variance'],
        },
        {
          id: 'probability-distributions',
          title: 'Probability Distributions',
          description: 'Key distributions used in ML',
          subtopics: ['Normal distribution', 'Bernoulli & Binomial', 'Poisson', 'Uniform & Exponential', 'Central Limit Theorem'],
        },
        {
          id: 'descriptive-statistics',
          title: 'Descriptive Statistics',
          description: 'Summarizing and understanding data',
          subtopics: ['Mean, median, mode', 'Variance & std dev', 'Percentiles & quartiles', 'Skewness & kurtosis', 'Correlation & covariance'],
        },
        {
          id: 'inferential-statistics',
          title: 'Inferential Statistics',
          description: 'Drawing conclusions from data',
          subtopics: ['Sampling', 'Confidence intervals', 'Hypothesis testing', 'p-values', 't-tests & chi-square'],
        },
        {
          id: 'information-theory',
          title: 'Information Theory',
          description: 'Entropy and information measures for ML',
          subtopics: ['Entropy', 'Cross-entropy', 'KL divergence', 'Mutual information', 'Information gain'],
        },
      ],
    },
    {
      id: 'dsa',
      number: 3,
      title: 'Data Structures & Algorithms',
      description: 'Master DSA concepts with Python implementations',
      icon: '🔢',
      color: 'from-green-500 to-emerald-600',
      estimatedHours: 60,
      topics: [
        {
          id: 'arrays-strings',
          title: 'Arrays & Strings',
          description: 'Array operations and string manipulation',
          subtopics: ['Array basics', 'Two pointers', 'Sliding window', 'String operations', 'Pattern matching'],
        },
        {
          id: 'linked-lists',
          title: 'Linked Lists',
          description: 'Singly and doubly linked list implementations',
          subtopics: ['Singly linked list', 'Doubly linked list', 'Circular linked list', 'Fast/slow pointers', 'List operations'],
        },
        {
          id: 'stacks-queues',
          title: 'Stacks & Queues',
          description: 'LIFO and FIFO data structures',
          subtopics: ['Stack implementation', 'Queue implementation', 'Deque', 'Priority queue', 'Monotonic stack'],
        },
        {
          id: 'hash-maps',
          title: 'Hash Maps & Sets',
          description: 'Hash table implementations and applications',
          subtopics: ['Hash functions', 'Collision handling', 'Python dict internals', 'Set operations', 'Counter class'],
        },
        {
          id: 'trees',
          title: 'Trees',
          description: 'Binary trees, BST, and tree traversals',
          subtopics: ['Binary tree basics', 'Tree traversals', 'Binary search tree', 'Balanced trees (AVL)', 'Tree problems'],
        },
        {
          id: 'heaps',
          title: 'Heaps & Priority Queues',
          description: 'Heap data structure and applications',
          subtopics: ['Min/max heap', 'heapq module', 'Heap operations', 'Top K problems', 'Heap sort'],
        },
        {
          id: 'graphs',
          title: 'Graphs',
          description: 'Graph representations and traversals',
          subtopics: ['Graph representations', 'BFS', 'DFS', 'Topological sort', 'Union-Find'],
        },
        {
          id: 'sorting',
          title: 'Sorting Algorithms',
          description: 'Various sorting algorithms and their complexities',
          subtopics: ['Bubble sort', 'Merge sort', 'Quick sort', 'Heap sort', 'Counting/radix sort'],
        },
        {
          id: 'searching',
          title: 'Searching Algorithms',
          description: 'Linear and binary search techniques',
          subtopics: ['Linear search', 'Binary search', 'Binary search variations', 'Search in rotated array', 'Search space'],
        },
        {
          id: 'recursion',
          title: 'Recursion',
          description: 'Recursive thinking and problem solving',
          subtopics: ['Recursion basics', 'Base cases', 'Recursive tree', 'Memoization', 'Tail recursion'],
        },
        {
          id: 'dynamic-programming',
          title: 'Dynamic Programming',
          description: 'DP patterns and optimization',
          subtopics: ['DP fundamentals', '1D DP', '2D DP', 'DP on strings', 'DP patterns'],
        },
        {
          id: 'greedy',
          title: 'Greedy Algorithms',
          description: 'Greedy approach and optimization problems',
          subtopics: ['Greedy strategy', 'Activity selection', 'Interval problems', 'Huffman coding', 'Greedy vs DP'],
        },
        {
          id: 'backtracking',
          title: 'Backtracking',
          description: 'Backtracking pattern for combinatorial problems',
          subtopics: ['Backtracking template', 'Permutations', 'Combinations', 'Subsets', 'N-Queens'],
        },
        {
          id: 'complexity',
          title: 'Complexity Analysis',
          description: 'Big-O notation and algorithm analysis',
          subtopics: ['Big-O notation', 'Time complexity', 'Space complexity', 'Amortized analysis', 'Best/worst/average'],
        },
      ],
    },
    {
      id: 'oop',
      number: 4,
      title: 'Object-Oriented Programming',
      description: 'Master OOP principles and design patterns in Python',
      icon: '🏗️',
      color: 'from-purple-500 to-violet-600',
      estimatedHours: 35,
      topics: [
        {
          id: 'classes-objects',
          title: 'Classes & Objects',
          description: 'Creating and using classes and objects',
          subtopics: ['Class definition', 'Instance attributes', 'Methods', 'self keyword', 'Object instantiation'],
        },
        {
          id: 'encapsulation',
          title: 'Encapsulation',
          description: 'Data hiding and access control',
          subtopics: ['Public/private', 'Name mangling', 'Getters/setters', 'Property decorator', 'Data protection'],
        },
        {
          id: 'inheritance',
          title: 'Inheritance',
          description: 'Class inheritance and method overriding',
          subtopics: ['Single inheritance', 'Multiple inheritance', 'super() function', 'Method overriding', 'MRO'],
        },
        {
          id: 'polymorphism',
          title: 'Polymorphism',
          description: 'Duck typing and method polymorphism',
          subtopics: ['Duck typing', 'Method overloading', 'Operator overloading', 'Abstract methods', 'Interfaces'],
        },
        {
          id: 'abstraction',
          title: 'Abstraction',
          description: 'Abstract classes and interfaces',
          subtopics: ['ABC module', 'Abstract methods', 'Abstract properties', 'Protocol classes', 'Interface design'],
        },
        {
          id: 'dunder-methods',
          title: 'Dunder Methods',
          description: 'Magic methods for operator overloading',
          subtopics: ['__init__, __str__, __repr__', '__eq__, __lt__, __hash__', '__add__, __mul__', '__len__, __getitem__', '__enter__, __exit__'],
        },
        {
          id: 'dataclasses',
          title: 'Dataclasses',
          description: 'Modern Python data classes',
          subtopics: ['@dataclass decorator', 'Field options', 'Frozen dataclasses', 'Post-init processing', 'Inheritance'],
        },
        {
          id: 'composition',
          title: 'Composition vs Inheritance',
          description: 'Choosing the right relationship',
          subtopics: ['Composition pattern', 'Has-a vs is-a', 'Delegation', 'Mixins', 'When to use each'],
        },
        {
          id: 'design-patterns',
          title: 'Design Patterns',
          description: 'Common OOP design patterns in Python',
          subtopics: ['Singleton', 'Factory', 'Observer', 'Strategy', 'Decorator pattern'],
        },
      ],
    },
    {
      id: 'data-science',
      number: 5,
      title: 'Data Science Foundations',
      description: 'Data manipulation, analysis, and visualization',
      icon: '📊',
      color: 'from-orange-500 to-amber-600',
      estimatedHours: 50,
      topics: [
        {
          id: 'numpy',
          title: 'NumPy',
          description: 'Numerical computing with arrays',
          subtopics: ['ndarray basics', 'Array operations', 'Broadcasting', 'Linear algebra', 'Random numbers'],
        },
        {
          id: 'pandas',
          title: 'Pandas',
          description: 'Data manipulation and analysis',
          subtopics: ['Series and DataFrame', 'Data selection', 'Data cleaning', 'Groupby operations', 'Merging data'],
        },
        {
          id: 'data-cleaning',
          title: 'Data Cleaning & Wrangling',
          description: 'Preparing data for analysis',
          subtopics: ['Missing values', 'Duplicates', 'Data types', 'Outliers', 'Data transformation'],
        },
        {
          id: 'eda',
          title: 'Exploratory Data Analysis',
          description: 'Understanding data through exploration',
          subtopics: ['Descriptive statistics', 'Data distribution', 'Correlation analysis', 'Feature relationships', 'EDA workflow'],
        },
        {
          id: 'matplotlib',
          title: 'Matplotlib',
          description: 'Basic plotting and visualization',
          subtopics: ['Figure and axes', 'Line plots', 'Bar charts', 'Scatter plots', 'Customization'],
        },
        {
          id: 'seaborn',
          title: 'Seaborn',
          description: 'Statistical data visualization',
          subtopics: ['Distribution plots', 'Categorical plots', 'Heatmaps', 'Pair plots', 'Styling'],
        },
        {
          id: 'plotly',
          title: 'Plotly',
          description: 'Interactive visualizations',
          subtopics: ['Plotly Express', 'Interactive charts', 'Dashboards', '3D plots', 'Maps'],
        },
        {
          id: 'statistics',
          title: 'Statistics for Data Science',
          description: 'Statistical concepts and methods',
          subtopics: ['Descriptive stats', 'Probability distributions', 'Hypothesis testing', 'Confidence intervals', 'A/B testing'],
        },
        {
          id: 'sql',
          title: 'SQL for Data Analysis',
          description: 'Querying databases with SQL',
          subtopics: ['SELECT queries', 'JOINs', 'Aggregations', 'Subqueries', 'Window functions'],
        },
      ],
    },
    {
      id: 'machine-learning',
      number: 6,
      title: 'Machine Learning',
      description: 'Supervised and unsupervised learning algorithms',
      icon: '🤖',
      color: 'from-cyan-500 to-teal-600',
      estimatedHours: 70,
      topics: [
        {
          id: 'ml-fundamentals',
          title: 'ML Fundamentals',
          description: 'Core concepts of machine learning',
          subtopics: ['What is ML?', 'Types of learning', 'Training workflow', 'Bias-variance tradeoff', 'Overfitting/underfitting'],
        },
        {
          id: 'linear-regression',
          title: 'Linear Regression',
          description: 'Predicting continuous values',
          subtopics: ['Simple linear regression', 'Multiple regression', 'Gradient descent', 'Cost function', 'Regularization'],
        },
        {
          id: 'logistic-regression',
          title: 'Logistic Regression',
          description: 'Binary classification',
          subtopics: ['Sigmoid function', 'Decision boundary', 'Cross-entropy loss', 'Multi-class classification', 'Regularization'],
        },
        {
          id: 'decision-trees',
          title: 'Decision Trees',
          description: 'Tree-based learning algorithms',
          subtopics: ['Tree structure', 'Splitting criteria', 'Pruning', 'Feature importance', 'Regression trees'],
        },
        {
          id: 'random-forests',
          title: 'Random Forests',
          description: 'Ensemble of decision trees',
          subtopics: ['Bagging', 'Random feature selection', 'Out-of-bag error', 'Feature importance', 'Hyperparameters'],
        },
        {
          id: 'gradient-boosting',
          title: 'Gradient Boosting',
          description: 'XGBoost, LightGBM, CatBoost',
          subtopics: ['Boosting concept', 'XGBoost', 'LightGBM', 'CatBoost', 'Hyperparameter tuning'],
        },
        {
          id: 'svm',
          title: 'Support Vector Machines',
          description: 'Maximum margin classifiers',
          subtopics: ['Linear SVM', 'Kernel trick', 'RBF kernel', 'Soft margin', 'SVM regression'],
        },
        {
          id: 'knn',
          title: 'K-Nearest Neighbors',
          description: 'Instance-based learning',
          subtopics: ['KNN algorithm', 'Distance metrics', 'Choosing K', 'Curse of dimensionality', 'KNN regression'],
        },
        {
          id: 'clustering',
          title: 'Clustering',
          description: 'Unsupervised grouping algorithms',
          subtopics: ['K-Means', 'Hierarchical clustering', 'DBSCAN', 'Silhouette score', 'Cluster evaluation'],
        },
        {
          id: 'dimensionality-reduction',
          title: 'Dimensionality Reduction',
          description: 'PCA and feature reduction',
          subtopics: ['PCA', 't-SNE', 'UMAP', 'Feature selection', 'Variance explained'],
        },
        {
          id: 'model-evaluation',
          title: 'Model Evaluation',
          description: 'Metrics and validation techniques',
          subtopics: ['Train/test split', 'Cross-validation', 'Classification metrics', 'Regression metrics', 'ROC/AUC'],
        },
        {
          id: 'feature-engineering',
          title: 'Feature Engineering',
          description: 'Creating and transforming features',
          subtopics: ['Feature scaling', 'Encoding categoricals', 'Feature creation', 'Feature selection', 'Pipelines'],
        },
        {
          id: 'sklearn-workflows',
          title: 'Scikit-Learn Workflows',
          description: 'Building ML pipelines with sklearn',
          subtopics: ['Estimator API', 'Pipelines', 'GridSearchCV', 'Model persistence', 'Custom transformers'],
        },
        {
          id: 'ml-system-design',
          title: 'ML System Design',
          description: 'Designing production ML systems',
          subtopics: ['Data pipelines', 'Feature stores', 'Model serving', 'Monitoring', 'A/B testing'],
        },
      ],
    },
    {
      id: 'deep-learning',
      number: 7,
      title: 'Deep Learning & AI',
      description: 'Neural networks and advanced AI techniques',
      icon: '🧠',
      color: 'from-pink-500 to-rose-600',
      estimatedHours: 80,
      topics: [
        {
          id: 'neural-network-basics',
          title: 'Neural Network Fundamentals',
          description: 'Understanding neural network architecture',
          subtopics: ['Neurons and layers', 'Forward propagation', 'Activation functions', 'Loss functions', 'Backpropagation'],
        },
        {
          id: 'gradient-descent-optim',
          title: 'Optimization',
          description: 'Gradient descent and optimizers',
          subtopics: ['SGD', 'Momentum', 'Adam', 'Learning rate scheduling', 'Gradient clipping'],
        },
        {
          id: 'regularization-dl',
          title: 'Regularization in DL',
          description: 'Preventing overfitting in deep networks',
          subtopics: ['Dropout', 'Batch normalization', 'L2 regularization', 'Early stopping', 'Data augmentation'],
        },
        {
          id: 'cnn',
          title: 'Convolutional Neural Networks',
          description: 'Deep learning for computer vision',
          subtopics: ['Convolution operation', 'Pooling layers', 'CNN architectures', 'Transfer learning', 'Object detection'],
        },
        {
          id: 'rnn-lstm',
          title: 'RNNs & LSTMs',
          description: 'Sequence modeling networks',
          subtopics: ['RNN architecture', 'Vanishing gradients', 'LSTM cells', 'GRU', 'Bidirectional RNNs'],
        },
        {
          id: 'attention-transformers',
          title: 'Attention & Transformers',
          description: 'The foundation of modern LLMs',
          subtopics: ['Attention mechanism', 'Self-attention', 'Multi-head attention', 'Transformer architecture', 'Positional encoding'],
        },
        {
          id: 'pytorch',
          title: 'PyTorch',
          description: 'Deep learning with PyTorch',
          subtopics: ['Tensors', 'Autograd', 'nn.Module', 'DataLoader', 'Training loop'],
        },
        {
          id: 'tensorflow-keras',
          title: 'TensorFlow & Keras',
          description: 'Deep learning with TensorFlow',
          subtopics: ['Keras Sequential', 'Functional API', 'Custom layers', 'Callbacks', 'Model saving'],
        },
      ],
    },
    {
      id: 'llm-genai',
      number: 8,
      title: 'LLMs & Generative AI',
      description: 'Large language models and RAG systems',
      icon: '✨',
      color: 'from-indigo-500 to-purple-600',
      estimatedHours: 60,
      topics: [
        {
          id: 'llm-architecture',
          title: 'LLM Architecture',
          description: 'How large language models work',
          subtopics: ['Transformer recap', 'Decoder-only models', 'Scaling laws', 'Pretraining', 'RLHF'],
        },
        {
          id: 'tokenization',
          title: 'Tokenization',
          description: 'Converting text to tokens',
          subtopics: ['BPE', 'WordPiece', 'SentencePiece', 'Tokenizer training', 'Token vocabulary'],
        },
        {
          id: 'embeddings',
          title: 'Embeddings',
          description: 'Vector representations of text',
          subtopics: ['Word embeddings', 'Sentence embeddings', 'Embedding models', 'Similarity search', 'Embedding dimensions'],
        },
        {
          id: 'prompt-engineering',
          title: 'Prompt Engineering',
          description: 'Crafting effective prompts',
          subtopics: ['Zero-shot prompting', 'Few-shot prompting', 'Chain-of-thought', 'System prompts', 'Prompt templates'],
        },
        {
          id: 'fine-tuning',
          title: 'Fine-Tuning LLMs',
          description: 'Customizing models for specific tasks',
          subtopics: ['Full fine-tuning', 'LoRA/QLoRA', 'Instruction tuning', 'PEFT methods', 'Training datasets'],
        },
        {
          id: 'rag-fundamentals',
          title: 'RAG Fundamentals',
          description: 'Retrieval-Augmented Generation basics',
          subtopics: ['RAG architecture', 'When to use RAG', 'RAG vs fine-tuning', 'RAG pipeline', 'RAG evaluation'],
        },
        {
          id: 'vector-databases',
          title: 'Vector Databases',
          description: 'Storing and retrieving embeddings',
          subtopics: ['Vector DB concepts', 'Pinecone', 'Chroma', 'FAISS', 'Weaviate'],
        },
        {
          id: 'chunking-strategies',
          title: 'Chunking Strategies',
          description: 'Splitting documents for RAG',
          subtopics: ['Fixed-size chunks', 'Semantic chunking', 'Recursive splitting', 'Chunk overlap', 'Metadata'],
        },
        {
          id: 'retrieval-pipelines',
          title: 'Retrieval Pipelines',
          description: 'Building effective retrieval systems',
          subtopics: ['Dense retrieval', 'Hybrid search', 'Reranking', 'Query expansion', 'Multi-hop retrieval'],
        },
        {
          id: 'rag-system-design',
          title: 'RAG System Design',
          description: 'End-to-end RAG architecture',
          subtopics: ['Document processing', 'Indexing pipeline', 'Query processing', 'Response generation', 'Evaluation metrics'],
        },
        {
          id: 'ai-agents',
          title: 'AI Agents',
          description: 'Autonomous AI systems',
          subtopics: ['Agent architecture', 'Tool use', 'Function calling', 'Planning', 'Memory systems'],
        },
        {
          id: 'multi-agent-systems',
          title: 'Multi-Agent Systems',
          description: 'Coordinating multiple AI agents',
          subtopics: ['Agent orchestration', 'Communication protocols', 'Task delegation', 'Consensus', 'Frameworks'],
        },
        {
          id: 'langchain-llamaindex',
          title: 'LangChain & LlamaIndex',
          description: 'LLM application frameworks',
          subtopics: ['LangChain basics', 'Chains and agents', 'LlamaIndex', 'Document loaders', 'Output parsers'],
        },
        {
          id: 'function-calling',
          title: 'Function Calling & Structured Output',
          description: 'Making LLMs return reliable structured data',
          subtopics: ['Tool/function calling', 'JSON mode', 'Structured outputs', 'Schema validation', 'Parallel tool calls'],
        },
        {
          id: 'advanced-rag',
          title: 'Advanced RAG',
          description: 'Production-grade retrieval techniques',
          subtopics: ['Hybrid search', 'Reranking models', 'Query rewriting', 'Self-querying', 'GraphRAG'],
        },
        {
          id: 'agentic-rag',
          title: 'Agentic RAG & Workflows',
          description: 'Reasoning-driven retrieval agents',
          subtopics: ['ReAct pattern', 'Agentic retrieval', 'Self-reflection', 'Tool-using agents', 'Workflow orchestration'],
        },
        {
          id: 'mcp-protocol',
          title: 'Model Context Protocol (MCP)',
          description: 'Connecting LLMs to tools and data sources',
          subtopics: ['MCP architecture', 'MCP servers', 'Tools & resources', 'Building integrations', 'MCP clients'],
        },
        {
          id: 'llm-evaluation',
          title: 'LLM Evaluation',
          description: 'Measuring quality of LLM and RAG systems',
          subtopics: ['Evaluation metrics', 'LLM-as-judge', 'RAG evaluation (RAGAS)', 'Hallucination detection', 'Benchmarks'],
        },
        {
          id: 'guardrails-safety',
          title: 'Guardrails & AI Safety',
          description: 'Building safe, reliable AI applications',
          subtopics: ['Input/output guardrails', 'Prompt injection defense', 'Content moderation', 'PII handling', 'Responsible AI'],
        },
        {
          id: 'llmops-deployment',
          title: 'LLMOps & Deployment',
          description: 'Running LLM apps in production',
          subtopics: ['Inference optimization', 'Caching & cost control', 'Observability & tracing', 'Model serving', 'Scaling strategies'],
        },
      ],
    },
    {
      id: 'projects-career',
      number: 9,
      title: 'Projects & Career',
      description: 'Real-world projects and interview preparation',
      icon: '🚀',
      color: 'from-red-500 to-orange-600',
      estimatedHours: 40,
      topics: [
        {
          id: 'recommendation-system',
          title: 'Recommendation System Project',
          description: 'Build a complete recommendation engine',
          subtopics: ['Collaborative filtering', 'Content-based', 'Hybrid systems', 'Evaluation metrics', 'Deployment'],
        },
        {
          id: 'fraud-detection',
          title: 'Fraud Detection Project',
          description: 'ML system for fraud detection',
          subtopics: ['Imbalanced data', 'Feature engineering', 'Model selection', 'Real-time scoring', 'Monitoring'],
        },
        {
          id: 'chatbot-rag',
          title: 'RAG Chatbot Project',
          description: 'Build a knowledge-grounded chatbot',
          subtopics: ['Document processing', 'Vector store setup', 'Retrieval tuning', 'Response generation', 'Evaluation'],
        },
        {
          id: 'image-classifier',
          title: 'Image Classification Project',
          description: 'CNN-based image classifier',
          subtopics: ['Data preparation', 'Model architecture', 'Transfer learning', 'Training', 'Deployment'],
        },
        {
          id: 'interview-coding',
          title: 'Coding Interview Prep',
          description: 'DSA problems for interviews',
          subtopics: ['Problem patterns', 'Time management', 'Communication', 'Edge cases', 'Practice strategy'],
        },
        {
          id: 'interview-ml-theory',
          title: 'ML Theory Interview',
          description: 'ML concepts for interviews',
          subtopics: ['Algorithm questions', 'Math foundations', 'System design', 'Case studies', 'Common questions'],
        },
        {
          id: 'interview-behavioral',
          title: 'Behavioral Interview',
          description: 'Non-technical interview prep',
          subtopics: ['STAR method', 'Common questions', 'Project discussions', 'Leadership examples', 'Questions to ask'],
        },
        {
          id: 'portfolio-resume',
          title: 'Portfolio & Resume',
          description: 'Building your data science brand',
          subtopics: ['GitHub portfolio', 'Project documentation', 'Resume writing', 'LinkedIn optimization', 'Networking'],
        },
      ],
    },
  ],
};

// Get all topics flattened with phase info
export const getAllTopics = () => {
  const topics = [];
  curriculum.phases.forEach(phase => {
    phase.topics.forEach(topic => {
      topics.push({
        ...topic,
        phaseId: phase.id,
        phaseNumber: phase.number,
        phaseTitle: phase.title,
        phaseColor: phase.color,
      });
    });
  });
  return topics;
};

// Get topic by ID
export const getTopicById = (topicId) => {
  for (const phase of curriculum.phases) {
    const topic = phase.topics.find(t => t.id === topicId);
    if (topic) {
      return {
        ...topic,
        phaseId: phase.id,
        phaseNumber: phase.number,
        phaseTitle: phase.title,
        phaseColor: phase.color,
      };
    }
  }
  return null;
};

// Get phase by ID
export const getPhaseById = (phaseId) => {
  return curriculum.phases.find(p => p.id === phaseId);
};

// Get total estimated hours
export const getTotalHours = () => {
  return curriculum.phases.reduce((sum, phase) => sum + phase.estimatedHours, 0);
};

// Get total topics count
export const getTotalTopics = () => {
  return curriculum.phases.reduce((sum, phase) => sum + phase.topics.length, 0);
};

// DSA problem categories
export const dsaCategories = [
  { id: 'arrays', name: 'Arrays', icon: '📊' },
  { id: 'strings', name: 'Strings', icon: '📝' },
  { id: 'hashing', name: 'Hashing & Maps', icon: '🗂️' },
  { id: 'two-pointers', name: 'Two Pointers', icon: '👉' },
  { id: 'sliding-window', name: 'Sliding Window', icon: '🪟' },
  { id: 'linked-lists', name: 'Linked Lists', icon: '🔗' },
  { id: 'stacks-queues', name: 'Stacks & Queues', icon: '📚' },
  { id: 'heaps', name: 'Heaps & Priority Queues', icon: '⛰️' },
  { id: 'trees', name: 'Trees', icon: '🌳' },
  { id: 'graphs', name: 'Graphs', icon: '🕸️' },
  { id: 'dynamic-programming', name: 'Dynamic Programming', icon: '🧩' },
  { id: 'backtracking', name: 'Backtracking', icon: '🔙' },
  { id: 'sorting-searching', name: 'Sorting & Searching', icon: '🔍' },
  { id: 'recursion', name: 'Recursion', icon: '🔄' },
  { id: 'greedy', name: 'Greedy', icon: '💰' },
  { id: 'bit-manipulation', name: 'Bit Manipulation', icon: '💡' },
];

// ML model categories
export const mlModelCategories = [
  { id: 'regression', name: 'Regression', icon: '📈' },
  { id: 'classification', name: 'Classification', icon: '🏷️' },
  { id: 'clustering', name: 'Clustering', icon: '🔮' },
  { id: 'dimensionality-reduction', name: 'Dimensionality Reduction', icon: '🎚️' },
  { id: 'ensemble', name: 'Ensemble Methods', icon: '🌲' },
  { id: 'deep-learning', name: 'Deep Learning', icon: '🧠' },
  { id: 'nlp', name: 'NLP Models', icon: '💬' },
  { id: 'computer-vision', name: 'Computer Vision', icon: '👁️' },
  { id: 'time-series', name: 'Time Series', icon: '⏳' },
  { id: 'generative', name: 'Generative Models', icon: '✨' },
];


// Difficulty levels
export const difficultyLevels = [
  { id: 'easy', name: 'Easy', color: 'bg-green-500' },
  { id: 'medium', name: 'Medium', color: 'bg-yellow-500' },
  { id: 'hard', name: 'Hard', color: 'bg-red-500' },
];

export default curriculum;
