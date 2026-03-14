// Echo worker: receives a message and posts it back
self.onmessage = function(event) {
    self.postMessage(event.data);
};
