// Handles public article reads and submissions.
import {
  getPublishedArticle,
  insertArticleSubmission,
  listPublishedArticles,
} from '../repositories/article-repository.js';

export async function getPublishedArticles(request, response, next) {
  try {
    response.json({ articles: await listPublishedArticles() });
  } catch (error) {
    next(error);
  }
}

export async function getPublishedArticleBySlug(request, response, next) {
  try {
    const article = await getPublishedArticle(request.params.slug);
    if (!article) return response.status(404).json({ message: 'This article is not available.' });
    response.json({ article });
  } catch (error) {
    next(error);
  }
}

export async function submitArticle(request, response, next) {
  try {
    const result = await insertArticleSubmission(request.validatedBody);
    response.status(201).json({
      message: 'Your article was submitted for review.',
      submissionId: result.id,
    });
  } catch (error) {
    next(error);
  }
}
