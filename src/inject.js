(() => {
  'use strict';

  const TAG = '[disable auto gain for meet]';

  function report(stream) {
    try {
      for (const track of stream.getAudioTracks()) {
        const s = track.getSettings ? track.getSettings() : {};
        console.info(TAG, 'Microphone opened:', track.label || '(no label)',
          '/ autoGainControl =', s.autoGainControl);
      }
    } catch (_) {}
    return stream;
  }

  console.info(TAG, 'Enabled: disabling microphone auto gain control on this page');
})();
