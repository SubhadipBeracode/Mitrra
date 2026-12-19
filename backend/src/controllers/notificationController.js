import User from '../models/user.js';

export const getNotificationSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('pushToken notificationTime');
    res.status(200).json({
      pushToken: user?.pushToken ?? null,
      notificationTime: user?.notificationTime ?? null,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load notification settings', error: error.message });
  }
};

export const updateNotificationSettings = async (req, res) => {
  try {
    const { pushToken, notificationTime } = req.body;

    const updates = {};
    // Ignore null/empty values: older app versions send null for whichever
    // field they don't have locally, which used to wipe the saved values.
    if (typeof pushToken === 'string' && pushToken.length > 0) updates.pushToken = pushToken;
    if (typeof notificationTime === 'string' && notificationTime.length > 0) {
      updates.notificationTime = notificationTime;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');

    res.status(200).json({
      pushToken: user.pushToken,
      notificationTime: user.notificationTime,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update notification settings', error: error.message });
  }
};