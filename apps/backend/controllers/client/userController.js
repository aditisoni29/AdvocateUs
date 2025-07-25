export const getMe = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: 'Unauthorized' });

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      phone: user.phone,
      company: user.company,
      status: user.status,
      type: user.type,
      notes: user.notes,
    });
  } catch (err) {
    console.error('Error in getMe:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
