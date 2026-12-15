/* Lạc / Ánh nắng. Join the two static parts of one unmodified H.264 file.
   The source is fetched only after a viewer requests playback. */
(() => {
  'use strict';
  const files = [
    ['assets/videos/lac-sunlight-86bf7333-1.bin', 9674466],
    ['assets/videos/lac-sunlight-86bf7333-2.bin', 9674467]
  ];
  let pending = null;
  async function assemble() {
    const parts = await Promise.all(files.map(async ([url, size]) => {
      const response = await fetch(url, { credentials: 'omit' });
      if (!response.ok) throw new Error('Could not load the film');
      const part = await response.blob();
      if (part.size !== size) throw new Error('Incomplete film segment');
      return part;
    }));
    return URL.createObjectURL(new Blob(parts, {type:'video/mp4'}));
  }
  window.kilnSunlight = function () {
    if (!pending) pending = assemble().catch(error => { pending = null; throw error; });
    return pending;
  };
})();
