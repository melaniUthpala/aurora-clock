// Lets the app's main screen appear over the lock screen and turn the display on (needed for the alarm screen).
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withAlarmActivity(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application && cfg.modResults.manifest.application[0];
    const activities = (app && app.activity) || [];
    const main = activities.find((a) => a.$ && a.$['android:name'] === '.MainActivity') || activities[0];
    if (main) {
      main.$['android:showWhenLocked'] = 'true';
      main.$['android:turnScreenOn'] = 'true';
    }
    return cfg;
  });
};
