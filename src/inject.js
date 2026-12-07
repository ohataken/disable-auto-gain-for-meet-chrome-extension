(() => {
  'use strict';

  const TAG = '[disable auto gain for meet]';
  const AGC_KEYS = ['autoGainControl', 'googAutoGainControl', 'googAutoGainControl2'];

  if (window.__meetAgcOffInstalled) return;
  Object.defineProperty(window, '__meetAgcOffInstalled', { value: true });

  function forceOffIfPresent(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    const copy = { ...obj };
    for (const k of AGC_KEYS) {
      if (k in copy) copy[k] = false;
    }
    return copy;
  }

  function fixAudio(audio) {
    if (audio === undefined || audio === null || audio === false) return audio;
    if (audio === true) return { autoGainControl: false };
    if (typeof audio !== 'object') return audio;

    const a = forceOffIfPresent(audio);
    const legacy = 'mandatory' in a || 'optional' in a;

    if (!legacy) {
      a.autoGainControl = false;
    }

    if (Array.isArray(a.advanced)) {
      a.advanced = a.advanced.map(forceOffIfPresent);
    }
    if (legacy) {
      const m = a.mandatory && typeof a.mandatory === 'object' ? a.mandatory : {};
      a.mandatory = { ...forceOffIfPresent(m), googAutoGainControl: false };
    }
    if (Array.isArray(a.optional)) {
      a.optional = a.optional.map(forceOffIfPresent);
    }
    return a;
  }

  function fixConstraints(constraints) {
    if (!constraints || typeof constraints !== 'object') return constraints;
    if (!('audio' in constraints)) return constraints;
    return { ...constraints, audio: fixAudio(constraints.audio) };
  }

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

  if (window.MediaDevices && MediaDevices.prototype.getUserMedia) {
    const origGUM = MediaDevices.prototype.getUserMedia;
    MediaDevices.prototype.getUserMedia = function getUserMedia(constraints) {
      return origGUM.call(this, fixConstraints(constraints)).then(report);
    };
  }

  if (window.MediaStreamTrack && MediaStreamTrack.prototype.applyConstraints) {
    const origApply = MediaStreamTrack.prototype.applyConstraints;
    MediaStreamTrack.prototype.applyConstraints = function applyConstraints(constraints) {
      if (this.kind === 'audio') {
        constraints = fixAudio(constraints === undefined ? true : constraints);
      }
      return origApply.call(this, constraints);
    };
  }

  for (const name of ['getUserMedia', 'webkitGetUserMedia']) {
    const orig = navigator[name];
    if (typeof orig === 'function') {
      navigator[name] = function (constraints, onSuccess, onError) {
        return orig.call(this, fixConstraints(constraints),
          (stream) => onSuccess && onSuccess(report(stream)), onError);
      };
    }
  }

  console.info(TAG, 'Enabled: disabling microphone auto gain control on this page');
})();
