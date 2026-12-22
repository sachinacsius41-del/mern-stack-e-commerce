
import Contact from '../models/Contact.js';
import User from '../models/User.js';

import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import sendEmail from '../utils/sendEmail.js';

export const createContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  const contact = await Contact.create({
    name,
    email,
    phone,
    subject,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Your message has been submitted successfully.',
    contactId: contact._id,
  });
});

export const getContacts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const [contacts, total] = await Promise.all([
    Contact.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Contact.countDocuments(),
  ]);

  // Collect unique customer emails.
  const emails = [
    ...new Set(
      contacts
        .map((contact) => contact.email?.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];

  // Find registered customers matching enquiry emails.
 const users = emails.length
  ? await User.find({
      email: { $in: emails },
    }).select('email avatar name')
  : [];

  // Create an email-to-avatar lookup.
  const avatarMap = new Map(
    users.map((user) => [
      user.email.toLowerCase(),
      user.avatar || '',
    ])
  );

  // Attach customer profile pictures to enquiries.
  const contactsWithAvatars = contacts.map((contact) => {
    const contactData = contact.toObject();

    const email = contactData.email?.trim().toLowerCase();

    return {
      ...contactData,
      avatar: avatarMap.get(email) || '',
    };
  });

  res.status(200).json({
    success: true,
    contacts: contactsWithAvatars,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const allowedStatuses = ['new', 'read', 'replied', 'closed'];
  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid contact status.');
  }

  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status },
    { returnDocument: 'after', runValidators: true }
  );

  if (!contact) {
    throw new ApiError(404, 'Contact message not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Contact status updated.',
    contact,
  });
});

export const replyToContact = asyncHandler(async (req, res) => {
  const { reply } = req.body;

  if (!reply || !reply.trim()) {
    throw new ApiError(400, 'Reply message is required.');
  }

  const contact = await Contact.findById(req.params.id);

  if (!contact) {
    throw new ApiError(404, 'Contact message not found.');
  }

  await sendEmail({
    to: contact.email,
    subject: `Re: ${contact.subject || 'Your message to our store'}`,
    text: reply,
    html: `<p>${reply.replace(/\n/g, '<br>')}</p>`,
  });

  contact.adminReply = reply;
  contact.status = 'replied';

  await contact.save();

  res.status(200).json({
    success: true,
    message: 'Reply sent successfully.',
    contact,
  });
});
