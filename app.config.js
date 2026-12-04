// Extends app.json: bundles the alarm sounds for notifications and enables lock-screen display.
const ids = ['chime', 'harp', 'marimba', 'waves', 'ocean', 'bell', 'sonar', 'pulse', 'birds', 'rise', 'digital'];
const sounds = ids.map((s) => `./assets/notification-sounds/aurora_${s}.wav`);
const name = (p) => (Array.isArray(p) ? p[0] : p);

module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins || []).filter((p) => name(p) !== 'expo-notifications' && name(p) !== './plugins/withAlarmActivity'),
    ['expo-notifications', { sounds }],
    './plugins/withAlarmActivity',
  ],
});
