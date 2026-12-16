// Keep the actual canvases alive. A private channel also works between two
// file: documents, where direct access to the other DOM can be forbidden.
(() => {
  const pass = document.getElementById('pass');
  const meadow = document.querySelector('main');
  const header = document.querySelector('header');
  const title = document.title;
  let portal, channel, y, inBells = false;
  // A reload ends the visit. A copied deep link can still play the study.
  if (location.hash === '#bells') {
    location.replace(pass.href);
    return;
  }

  function show(bells) {
    if (!channel || bells === inBells) return;
    inBells = bells;
    if (bells) y = scrollY;
    windMotion.show(!bells);
    header.hidden = meadow.hidden = bells;
    portal.hidden = !bells;
    document.title = bells ? 'A sea of bells · Membrane 07' : title;
    channel.postMessage({ visible: bells, motion: windMotion.requested });
    if (bells) portal.focus();
    else {
      scrollTo(0, y);
      pass.focus({ preventScroll: true });
      pass.scrollIntoView({ block: 'nearest' });
    }
  }

  function enter() {
    history.pushState({ bells: true }, '', '#bells');
    show(true);
  }
  window.addEventListener('popstate', () => {
    // Forward from a reloaded meadow has a history entry but no live score.
    if (!channel && location.hash === '#bells') location.replace(pass.href);
    else show(!!history.state?.bells);
  });

  pass.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (channel) return enter();
    if (portal) return;
    portal = document.createElement('iframe');
    portal.id = 'bells';
    portal.title = 'A sea of bells';
    portal.hidden = true;
    portal.src = pass.href + '?visit';
    portal.onload = () => {
      const { port1, port2 } = new MessageChannel();
      channel?.close();
      channel = port1;
      channel.onmessage = ({ data }) => {
        if (data === 'back' && inBells) history.back();
        if (typeof data.motion === 'boolean') windMotion.show(!inBells, data.motion);
      };
      portal.contentWindow.postMessage('visit', location.protocol === 'file:' ? '*' : location.origin, [port2]);
      if (inBells) channel.postMessage({ visible: true, motion: windMotion.requested });
      else enter();
    };
    history.scrollRestoration = 'manual';
    document.body.append(portal);
  });
})();
