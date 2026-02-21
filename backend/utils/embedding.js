import { pipeline } from '@xenova/transformers';

let embedder;

async function loadModel() {
    if (!embedder) {
        embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
    return embedder;
}

export async function getEmbedding(text) {
    const model = await loadModel();
    const embedding = await model(text);

    const tokenEmbeddings = embedding[0];

    const vector = tokenEmbeddings[0].map((_, i) =>
        tokenEmbeddings.reduce((sum, token) => sum + token[i], 0) / tokenEmbeddings.length
    );

    return vector;
}