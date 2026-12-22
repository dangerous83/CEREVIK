/* Local time beside each market. */
(() => {
  'use strict';
  const clocks=[...document.querySelectorAll('time[data-zone]')];
  if (!clocks.length) return;
  function show() {
    const now=new Date();
    for (const el of clocks) {
      el.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:el.dataset.zone,hour:'2-digit',minute:'2-digit'}).format(now);
      el.dateTime=now.toISOString();
    }
  }
  show();
  setInterval(show,15000);
})();
