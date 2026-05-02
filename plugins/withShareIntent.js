const { withAndroidManifest } = require('expo/config-plugins');

// Adds an Android intent-filter so the app appears in the share sheet
// when another app shares a text/plain URL.
const withShareIntent = (config) =>
  withAndroidManifest(config, (mod) => {
    const app = mod.modResults.manifest.application?.[0];
    const mainActivity = app?.activity?.find(
      (a) => a.$?.['android:name'] === '.MainActivity'
    );

    if (!mainActivity) return mod;

    mainActivity['intent-filter'] = mainActivity['intent-filter'] ?? [];
    mainActivity['intent-filter'].push({
      action: [{ $: { 'android:name': 'android.intent.action.SEND' } }],
      category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
      data: [{ $: { 'android:mimeType': 'text/plain' } }],
    });

    return mod;
  });

module.exports = withShareIntent;
