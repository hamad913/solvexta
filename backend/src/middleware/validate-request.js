// Validates requests with the shared Zod schemas.
export function validateRequest(schema) {
  return (request, response, next) => {
    if (request.body?.website) {
      return response.status(400).json({ message: 'Request rejected.' });
    }
    const result = schema.safeParse(request.body);
    if (!result.success) {
      return response.status(422).json({ message: 'Please check the submitted fields.', issues: result.error.issues });
    }
    request.validatedBody = result.data;
    return next();
  };
}
