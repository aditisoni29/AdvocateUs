// controllers/caseController.js

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import axios from 'axios';
import mongoose from 'mongoose';
import Case from '../../models/legal/case.js';
import { sendEmail } from '../../services/emailService.js';
import {
  caseCreatedEmail,
  caseUpdatedEmail,
} from '../../utils/emailTemplates.js';
import User from '../../models/user.js';

const IK_BASE = process.env.INDIAN_KANOON_API_URL;
const IK_KEY = process.env.INDIAN_KANOON_API_KEY;

console.log('🌍 IK_BASE:', IK_BASE);
console.log('🔑 IK_KEY:', IK_KEY);

export async function upsertCaseFromIndianKanoon(caseNumber) {
  // 1) build the form-body
  const form = new URLSearchParams();
  form.append('formInput', caseNumber);
  form.append('doctypes', 'judgments,highcourts,scorders'); // at least include high courts
  form.append('pagenum', '0');

  // 2) POST it
  const resp = await axios.post(`${IK_BASE}/search/`, form.toString(), {
    headers: {
      Authorization: `Token ${IK_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  // 3) pick off the hits array
  const docs = resp.data.docs || [];
  if (docs.length === 0) {
    const err = new Error('Not found in Indian Kanoon');
    err.response = { status: 404 };
    throw err;
  }

  // 4) normalize the first hit into your schema
  const doc = docs[0];
  const normalized = {
    caseNumber: caseNumber, // or doc.case_number if they return it
    title: doc.title,
    petitioner: doc.author || '',
    respondent: '',
    judge: Array.isArray(doc.bench) ? doc.bench.join(', ') : doc.bench || '',
    filingDate: doc.publishdate ? new Date(doc.publishdate) : undefined,
    nextHearingDate: undefined,
    description: doc.fragment || doc.summary || '',
    status: 'open',
    caseType: '',
    priority: 'medium',
    assignedAttorney: '',
    history: [],
  };

  // 5) upsert into Mongo
  return Case.findOneAndUpdate(
    { caseNumber },
    { $set: normalized, $currentDate: { lastFetchedAt: true } },
    { upsert: true, new: true }
  ).lean();
}

export async function getCaseByNumber(req, res) {
  const { caseNumber } = req.params;
  try {
    let local = await Case.findOne({ caseNumber }).lean();
    if (!local) {
      local = await upsertCaseFromIndianKanoon(caseNumber);
    }
    return res.json(local);
  } catch (err) {
    console.error('Error in getCaseByNumber:', err);
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Case not found in Indian Kanoon' });
    }
    return res
      .status(502)
      .json({ error: 'Failed to fetch from Indian Kanoon' });
  }
}

export async function createOrUpdateCase(req, res) {
  try {
    const { title, petitioner, caseNumber } = req.body;
    if (!title || !petitioner || !caseNumber) {
      return res
        .status(400)
        .json({ error: 'title, petitioner and caseNumber are required' });
    }
    
    // Check if case already exists
    const existingCase = await Case.findOne({ caseNumber });
    const isNewCase = !existingCase;
    
    // Always set created_by to current user if not already set
    const update = { ...req.body, created_by: req.user._id };
    const saved = await Case.findOneAndUpdate(
      { caseNumber },
      { $set: update, $currentDate: { lastFetchedAt: true } },
      { upsert: true, new: true }
    );

    // Send email notifications
    try {
      const creator = await User.findById(req.user._id).select('email firstName lastName name role');
      if (!creator) {
        console.warn('Could not find creator user for email notification');
      } else {
        // Determine who should receive the email
        // For new cases: notify the creator
        // For updates: notify the creator and any assigned attorneys
        const recipients = [creator];
        
        // If there's an assigned attorney, add them to recipients
        // Note: assignedAttorney is stored as a String, so we need to check if it's a valid ObjectId
        if (saved.assignedAttorney) {
          try {
            // Check if it's a valid ObjectId
            if (mongoose.Types.ObjectId.isValid(saved.assignedAttorney)) {
              const assignedUser = await User.findById(saved.assignedAttorney).select('email firstName lastName name role');
              if (assignedUser && assignedUser._id.toString() !== creator._id.toString()) {
                recipients.push(assignedUser);
              }
            }
          } catch (assignErr) {
            console.warn('Could not fetch assigned attorney for email:', assignErr);
          }
        }

        // Convert saved case to plain object for email template
        const caseData = saved.toObject ? saved.toObject() : saved;

        // Send emails to all recipients
        for (const recipient of recipients) {
          if (!recipient?.email) continue;

          let recipientName = 'User';
          const f = (recipient.firstName || '').trim();
          const l = (recipient.lastName || '').trim();
          if (f || l) recipientName = `${f} ${l}`.trim();
          else if (recipient.name?.trim()) recipientName = recipient.name.trim();
          else if (recipient.email) recipientName = recipient.email;

          if (isNewCase) {
            // New case email
            const emailHtml = caseCreatedEmail(
              caseData,
              recipientName,
              recipient.role
            );
            await sendEmail(
              recipient.email,
              `New Case Created: ${saved.caseNumber} - AdvocateUs`,
              emailHtml
            );
            console.log(`✅ Case creation email sent to ${recipient.role}:`, recipient.email);
          } else {
            // Case update email - detect what changed
            const changes = [];
            if (existingCase.title !== saved.title) {
              changes.push(`Title updated to: ${saved.title}`);
            }
            if (existingCase.status !== saved.status) {
              changes.push(`Status changed from ${existingCase.status} to ${saved.status}`);
            }
            if (existingCase.nextHearingDate?.toString() !== saved.nextHearingDate?.toString()) {
              changes.push(`Next hearing date updated`);
            }
            if (existingCase.courtName !== saved.courtName) {
              changes.push(`Court updated to: ${saved.courtName}`);
            }
            if (changes.length === 0) {
              changes.push('Case details have been updated');
            }

            const emailHtml = caseUpdatedEmail(
              caseData,
              recipientName,
              recipient.role,
              changes
            );
            await sendEmail(
              recipient.email,
              `Case Updated: ${saved.caseNumber} - AdvocateUs`,
              emailHtml
            );
            console.log(`✅ Case update email sent to ${recipient.role}:`, recipient.email);
          }
        }
      }
    } catch (emailErr) {
      console.error('❌ Error sending case email notifications:', emailErr);
      // Don't fail the request if email fails
    }

    return res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating case:', err);
    return res.status(500).json({ error: 'Could not create case' });
  }
}

export async function listCases(req, res) {
  try {
    let query = {};
    const userRole = req.user?.role;

    if (
      userRole === 'client' ||
      userRole === 'lawyer' ||
      userRole === 'employee'
    ) {
      // Clients, lawyers, and employees only see their own created cases
      query.created_by = req.user._id;
    }
    // Admins/firms see all cases — leave query empty for them

    const cases = await Case.find(query).sort({ updatedAt: -1 }).lean();
    return res.json(cases);
  } catch (err) {
    console.error('🔥 listCases error:', err);
    return res.status(500).json({ error: 'Failed to list cases' });
  }
}
