// Handles authenticated admin API requests.
import { listEnquiries } from '../repositories/enquiry-repository.js';
import { listContactMessages } from '../repositories/contact-repository.js';
import {
  listPendingArticleSubmissions,
  reviewArticleSubmission,
} from '../repositories/article-repository.js';

export async function getEnquiries(request, response, next) {
  try {
    response.json({ enquiries: await listEnquiries() });
  } catch (error) {
    next(error);
  }
}

export async function getContactMessages(request, response, next) {
  try {
    response.json({ messages: await listContactMessages() });
  } catch (error) {
    next(error);
  }
}

export async function getArticleSubmissions(request, response, next) {
  try {
    response.json({ submissions: await listPendingArticleSubmissions() });
  } catch (error) {
    next(error);
  }
}

export async function reviewArticle(request, response, next) {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(request.params.id)) {
    return response.status(400).json({ message: 'A valid submission ID is required.' });
  }
  try {
    const submission = await reviewArticleSubmission(
      request.params.id,
      request.validatedBody.decision,
      request.adminUser.id,
    );
    if (!submission) return response.status(404).json({ message: 'This submission is no longer awaiting review.' });
    response.json({ submission });
  } catch (error) {
    next(error);
  }
}
