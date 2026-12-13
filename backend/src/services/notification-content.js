export function createContactNotification(payload) {
  return {
    subject: `New SOLVEXTA contact message: ${payload.subject}`,
    replyTo: payload.email,
    text: [
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phoneNumber || 'Not provided'}`,
      `Subject: ${payload.subject}`,
      '',
      'Message:',
      payload.message,
    ].join('\n'),
  };
}

export function createEnquiryNotification(payload) {
  const isCallRequest = payload.additionalNotes?.includes('Preferred call time:');
  return {
    subject: `${isCallRequest ? 'New SOLVEXTA call request' : 'New SOLVEXTA project enquiry'}: ${payload.fullName}`,
    replyTo: payload.workEmail,
    text: [
      `Name: ${payload.fullName}`,
      `Business: ${payload.businessName}`,
      `Email: ${payload.workEmail}`,
      `Phone: ${payload.phoneCountryCode} ${payload.phoneNumber}`,
      `Country: ${payload.country}`,
      `Services: ${payload.selectedServiceIds.join(', ')}`,
      `Timeline: ${payload.timeline}`,
      `Budget: ${payload.budgetRange || 'Not provided'}`,
      '',
      'Project:',
      payload.projectDescription,
      '',
      'Additional notes:',
      payload.additionalNotes || 'None',
    ].join('\n'),
  };
}
