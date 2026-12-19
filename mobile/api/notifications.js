import authenticatedFetch from './apiClient';

export async function updateNotificationSettings(pushToken, notificationTime) {
  // Only send fields we actually have. Sending null here used to wipe the
  // saved token/time on the server whenever one of them was missing locally.
  const body = {};
  if (pushToken) body.pushToken = pushToken;
  if (notificationTime) body.notificationTime = notificationTime;

  return authenticatedFetch('/notifications/settings', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function getNotificationSettings() {
  return authenticatedFetch('/notifications/settings');
}
