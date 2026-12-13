// Chrome extensions can notify: notifications + alarms APIs, and a side
// panel keeps the trash can one click away while browsing.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'schedule-reminder' && msg.when > Date.now()) {
    chrome.alarms.create(`fmd-${msg.when}`, { when: msg.when });
    chrome.storage.local.set({ [`fmd-${msg.when}`]: msg.title });
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const data = await chrome.storage.local.get(alarm.name);
  chrome.notifications.create(alarm.name, {
    type: 'basic',
    iconUrl: 'icon.svg',
    title: 'FixMyDay',
    message: data[alarm.name] ? `Coming up: ${data[alarm.name]}` : 'Your next block is coming up.'
  });
});
