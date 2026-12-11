// Coordinates contact message persistence.
import { insertContactMessage } from '../repositories/contact-repository.js';

export async function saveContactMessage(payload) {
  return insertContactMessage(payload);
}
