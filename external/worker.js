// Canopy Web Worker FFI — Worker lifecycle and message passing
//
// Imported in Worker module via:
//   foreign import javascript "external/worker.js" as WorkerFFI


// ============================================================================
// WORKER MANAGEMENT
// ============================================================================


/**
 * Spawn a new Web Worker from a script URL.
 * Returns a Task that succeeds with a worker handle (opaque JS object),
 * or null if spawning failed.
 *
 * The sendToSelf callback is used to notify the effect manager of
 * worker events (messages, errors).
 *
 * @canopy-type String -> (Json.Decode.Value -> a) -> Task Never Json.Decode.Value
 * @name spawnWorker
 */
var spawnWorker = F2(function(url, sendToSelf) {
	return _Scheduler_binding(function(callback) {
		try {
			var worker = new Worker(url);

			var handle = {
				worker: worker,
				url: url,
				terminated: false
			};

			worker.onmessage = function(event) {
				if (!handle.terminated) {
					_Scheduler_rawSpawn(sendToSelf(
						_Json_wrap({ $: 'Message', a: event.data })
					));
				}
			};

			worker.onerror = function(event) {
				if (!handle.terminated) {
					var message = event.message || 'Unknown worker error';
					var filename = event.filename || 'unknown';
					var lineno = event.lineno || 0;
					var location = filename + ':' + lineno;
					event.preventDefault();
					_Scheduler_rawSpawn(sendToSelf(
						_Json_wrap({ $: 'Error', a: message, b: location })
					));
				}
			};

			callback(_Scheduler_succeed(_Json_wrap(handle)));
		} catch (e) {
			callback(_Scheduler_succeed(_Json_wrap(null)));
		}
	});
});


/**
 * Send a message to a worker via postMessage.
 * The data is structured-cloned (deep copy).
 *
 * @canopy-type Json.Decode.Value -> Json.Encode.Value -> Task Never ()
 * @name sendMessage
 */
var sendMessage = F2(function(handle, data) {
	return _Scheduler_binding(function(callback) {
		try {
			var h = _Json_unwrap(handle);
			if (h && h.worker && !h.terminated) {
				h.worker.postMessage(data);
			}
		} catch (e) {
			// Silently ignore send errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


/**
 * Send a message with transferable objects for zero-copy transfer.
 * The Bytes values in the transfer list are transferred (not copied).
 *
 * @canopy-type Json.Decode.Value -> Json.Encode.Value -> List Bytes -> Task Never ()
 * @name sendWithTransfer
 */
var sendWithTransfer = F3(function(handle, data, transferList) {
	return _Scheduler_binding(function(callback) {
		try {
			var h = _Json_unwrap(handle);
			if (h && h.worker && !h.terminated) {
				var transfers = _List_toArray(transferList);
				h.worker.postMessage(data, transfers);
			}
		} catch (e) {
			// Silently ignore transfer errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


/**
 * Terminate a worker immediately.
 * The worker thread is killed and all pending messages are discarded.
 *
 * @canopy-type Json.Decode.Value -> Task Never ()
 * @name terminateWorker
 */
var terminateWorker = function(handle) {
	return _Scheduler_binding(function(callback) {
		try {
			var h = _Json_unwrap(handle);
			if (h && h.worker && !h.terminated) {
				h.terminated = true;
				h.worker.onmessage = null;
				h.worker.onerror = null;
				h.worker.terminate();
			}
		} catch (e) {
			// Ignore termination errors
		}
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
};


/**
 * Check if a value is null (used to detect spawn failure).
 *
 * @canopy-type Json.Decode.Value -> Bool
 * @name isNull
 */
var isNull = function(value) {
	var v = _Json_unwrap(value);
	return v === null || v === undefined;
};


/**
 * Decode a self-message event value.
 *
 * @canopy-type Json.Decode.Decoder msg -> Json.Decode.Value -> Maybe msg
 * @name decodeSelfMsg
 */
var decodeSelfMsg = F2(function(decoder, value) {
	var result = _Json_runHelp(decoder, value);
	return _Result_isOk(result) ? _Maybe_Just(result.a) : _Maybe_Nothing;
});


// ============================================================================
// FEATURE DETECTION
// ============================================================================


/**
 * Check if Web Workers are available.
 *
 * @canopy-type () -> Task Never Capability.Available
 * @name isAvailable
 */
var isAvailable = function(_unit) {
	return _Scheduler_binding(function(callback) {
		try {
			if (typeof Worker !== 'undefined') {
				callback(_Scheduler_succeed({ $: 'Supported' }));
			} else {
				callback(_Scheduler_succeed({ $: 'Unsupported' }));
			}
		} catch (e) {
			callback(_Scheduler_succeed({ $: 'Unsupported' }));
		}
	});
};
