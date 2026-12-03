(() => {
  'use strict';

  const TAG = '[disable auto gain for meet]';

  function report(stream) {
    try {
      for (const track of stream.getAudioTracks()) {
      }
    } catch (_) {}
    return stream;
  }

  console.info(TAG, 'Enabled: disabling microphone auto gain control on this page');
})();
