import ChatMessage from '../../models/legal/ChatMessage.model.js';
import ChatThread from '../../models/legal/ChatThread.js';
import SharedFile from '../../models/legal/SharedFile.model.js';

export const sendMessage = async (req, res) => {
  try {
    const { thread_id, message_text, message_type = 'text', file_url = null } = req.body;
    const sender_id = req.user._id;

    if (!thread_id || !message_text) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const message = await ChatMessage.create({
      thread_id,
      sender_id,
      message_text,
      message_type,
      file_url,
      sent_at: new Date(),
    });

    res.status(200).json({ message: "Message sent", data: message });
  } catch (err) {
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

export const shareFile = async (req, res) => {
  try {
    const { clientId } = req.body;
    const file = req.file;

    if (!file || !clientId) {
      return res.status(400).json({ message: 'File and clientId are required.' });
    }

    const fileDoc = await SharedFile.create({
      clientId,
      name: file.originalname,
      url: `/uploads/${file.filename}`,
      uploader: req.user._id,
    });

    res.status(201).json(fileDoc);
  } catch (err) {
    res.status(500).json({ message: "File upload failed", error: err.message });
  }
};

export const getSharedFiles = async (req, res) => {
  try {
    const { clientId } = req.params;
    const files = await SharedFile.find({ clientId });
    res.status(200).json(files);
  } catch (err) {
    res.status(500).json({ message: "Error fetching files", error: err.message });
  }
};

export const listThreads = async (req, res) => {
  try {
    // Admin: see all, Lawyer: only their threads
    const filter = req.user.role === 'admin'
      ? {}
      : { participants: req.user._id };
    const threads = await ChatThread.find(filter).lean();
    res.json(threads);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch threads' });
  }
};
