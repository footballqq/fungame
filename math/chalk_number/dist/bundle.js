(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio2) {
            var self = this || Howler3;
            if (audio2._unlocked) {
              self._html5AudioPool.push(audio2);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop2, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop2 = args[0];
                self._loop = loop2;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop2 = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop2;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop2;
                  if (loop2) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop2 = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop2) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop2) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop2) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop2) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      this.sfx.tap = new import_howler.Howl({ src: ["assets/audio/chalk_tap.wav"], volume: 0.45 });
      this.sfx.erase = new import_howler.Howl({ src: ["assets/audio/chalk_erase.wav"], volume: 0.4 });
      this.sfx.chime = new import_howler.Howl({ src: ["assets/audio/chime_prop.wav"], volume: 0.45 });
      this.sfx.shieldBreak = new import_howler.Howl({ src: ["assets/audio/shield_break.wav"], volume: 0.55 });
      this.sfx.hit = new import_howler.Howl({ src: ["assets/audio/hit_normal.wav"], volume: 0.5 });
      this.sfx.coin = new import_howler.Howl({ src: ["assets/audio/coin.wav"], volume: 0.45 });
      this.sfx.victory = new import_howler.Howl({ src: ["assets/audio/victory.wav"], volume: 0.5 });
      this.sfx.error = new import_howler.Howl({ src: ["assets/audio/error.wav"], volume: 0.35 });
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm.mp3"],
        loop: true,
        volume: 0.22
      });
      if (!this.muted) {
        this.bgm.play();
      }
    }
    play(key, rate = 1) {
      if (this.muted || !this.unlocked) return;
      const h = this.sfx[key];
      if (!h) return;
      const id = h.play();
      if (rate !== 1) {
        h.rate(rate, id);
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };
  var audio = new SoundManager();

  // src/chalkCanvas.ts
  var BG_FORMULAS = [
    { text: "1\xB3 + 5\xB3 + 3\xB3 = 153", rx: 0.09, ry: 0.22, rot: -0.06, alpha: 0.055 },
    { text: "a \u2261 b (mod m)", rx: 0.84, ry: 0.19, rot: 0.05, alpha: 0.055 },
    { text: "F\u2099 = F\u2099\u208B\u2081 + F\u2099\u208B\u2082", rx: 0.12, ry: 0.72, rot: 0.04, alpha: 0.045 },
    { text: "T\u2099 = n(n+1)/2", rx: 0.86, ry: 0.68, rot: -0.05, alpha: 0.045 },
    { text: "p \u2208 \u2119 : p > 1", rx: 0.5, ry: 0.14, rot: 0.02, alpha: 0.04 }
  ];
  var ChalkCanvas = class {
    canvas;
    ctx;
    fxCanvas;
    fxCtx;
    bgImg;
    bgReady = false;
    width = 1280;
    height = 720;
    dpr = 1;
    particles = [];
    rings = [];
    callouts = [];
    motes = [];
    shakeTime = 0;
    shakeIntensity = 0;
    constructor(bgCanvas, fxCanvas) {
      this.canvas = bgCanvas;
      this.fxCanvas = fxCanvas;
      const ctx = bgCanvas.getContext("2d");
      const fxCtx = fxCanvas.getContext("2d");
      if (!ctx || !fxCtx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.fxCtx = fxCtx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/textures/chalkboard_bg.png";
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.012,
          vy: -4e-3 - Math.random() * 0.01,
          r: 0.8 + Math.random() * 1.8,
          alpha: 0.08 + Math.random() * 0.16
        });
      }
      this.resize();
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      for (const c of [this.canvas, this.fxCanvas]) {
        c.width = Math.max(1, Math.floor(this.width * this.dpr));
        c.height = Math.max(1, Math.floor(this.height * this.dpr));
        c.style.width = `${this.width}px`;
        c.style.height = `${this.height}px`;
      }
    }
    spawnChalkBurst(x, y, color = "#f3f1e6", count = 20, speed = 170) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.25 + Math.random() * 0.95) * speed;
        const maxLife = 0.42 + Math.random() * 0.48;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 1.8 + Math.random() * 3.8,
          alpha: 0.8 + Math.random() * 0.2,
          life: maxLife,
          maxLife,
          color
        });
      }
    }
    spawnShockRing(x, y, color = "#fde068", maxRadius = 150) {
      this.rings.push({
        x,
        y,
        radius: 12,
        maxRadius,
        alpha: 0.95,
        color
      });
    }
    spawnCallout(x, y, text, color = "#fde068", size = 28) {
      this.callouts.push({
        x,
        y,
        vy: -58,
        text,
        color,
        life: 1.05,
        maxLife: 1.05,
        size
      });
    }
    triggerShake(intensity = 8, duration = 0.28) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }
    step(dt) {
      const clamped = Math.min(0.1, Math.max(0, dt));
      for (const m of this.motes) {
        m.x = (m.x + m.vx * clamped + 1) % 1;
        m.y = (m.y + m.vy * clamped + 1) % 1;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= clamped;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(0.18, clamped);
        p.vy = p.vy * Math.pow(0.25, clamped) + 60 * clamped;
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, clamped * 8.5) + 40 * clamped;
        r.alpha -= clamped * 1.9;
        if (r.alpha <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= clamped;
        if (c.life <= 0) {
          this.callouts.splice(i, 1);
          continue;
        }
        c.y += c.vy * clamped;
        c.vy *= Math.pow(0.45, clamped);
      }
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - clamped);
        if (this.shakeTime === 0) this.shakeIntensity = 0;
      }
    }
    render() {
      const ctx = this.ctx;
      const fx = this.fxCtx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = "#16201c";
      ctx.fillRect(0, 0, w, h);
      if (this.bgReady) {
        const imgRatio = this.bgImg.width / this.bgImg.height;
        const viewRatio = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dw = w;
          dh = w / imgRatio;
          dy = (h - dh) / 2;
        } else {
          dh = h;
          dw = h * imgRatio;
          dx = (w - dw) / 2;
        }
        ctx.globalAlpha = 0.92;
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
      ctx.save();
      ctx.font = '600 16px "SpaceMono", monospace';
      ctx.textAlign = "center";
      for (const f of BG_FORMULAS) {
        ctx.save();
        ctx.translate(f.rx * w, f.ry * h);
        ctx.rotate(f.rot);
        ctx.fillStyle = `rgba(243, 241, 230, ${f.alpha})`;
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
      }
      ctx.restore();
      for (const m of this.motes) {
        ctx.fillStyle = `rgba(243, 241, 230, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      fx.save();
      fx.setTransform(1, 0, 0, 1, 0, 0);
      fx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);
      fx.scale(this.dpr, this.dpr);
      if (this.shakeTime > 0) {
        const ox = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        const oy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        fx.translate(ox, oy);
      }
      for (const r of this.rings) {
        fx.save();
        fx.globalAlpha = Math.max(0, r.alpha);
        fx.strokeStyle = r.color;
        fx.lineWidth = 3;
        fx.setLineDash([10, 6]);
        fx.beginPath();
        fx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        fx.stroke();
        fx.restore();
      }
      for (const p of this.particles) {
        const t = Math.max(0, p.life / p.maxLife);
        fx.save();
        fx.globalAlpha = p.alpha * t;
        fx.fillStyle = p.color;
        fx.beginPath();
        fx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
        fx.fill();
        fx.restore();
      }
      for (const c of this.callouts) {
        const t = Math.max(0, c.life / c.maxLife);
        fx.save();
        fx.globalAlpha = Math.min(1, t * 1.4);
        fx.font = `700 ${c.size}px "SpaceMono", "PingFang SC", "Microsoft YaHei", sans-serif`;
        fx.textAlign = "center";
        fx.lineWidth = 4;
        fx.strokeStyle = "rgba(12, 20, 17, 0.92)";
        fx.strokeText(c.text, c.x, c.y);
        fx.fillStyle = c.color;
        fx.fillText(c.text, c.x, c.y);
        fx.restore();
      }
      fx.restore();
    }
  };

  // src/numberTheory.ts
  var PROPERTIES = [
    // === 勾股与几何类 (geometry) ===
    {
      id: "hypotenuse",
      name: "\u52FE\u80A1\u5F26\u6570",
      category: "geometry",
      rarity: "\u666E\u901A",
      baseBonus: 10,
      multBonus: 0.8,
      color: "#93c5fd",
      rule: "\u53EF\u4F5C\u6574\u6570\u76F4\u89D2\u4E09\u89D2\u5F62\u659C\u8FB9 c\uFF08\u81F3\u5C11\u542B\u4E00\u4E2A 4k+1 \u578B\u7D20\u56E0\u5B50\uFF09",
      examples: "5, 10, 13, 15, 17, 20, 25, 26, 29, 34, 37, 41"
    },
    {
      id: "triangular",
      name: "\u4E09\u89D2\u5F62\u6570",
      category: "geometry",
      rarity: "\u666E\u901A",
      baseBonus: 12,
      multBonus: 1,
      color: "#60a5fa",
      rule: "\u2265 3 \u4E14\u53EF\u6392\u6210\u6B63\u4E09\u89D2\u5F62\u70B9\u9635\u7684\u6570 k(k+1)/2",
      examples: "3, 6, 10, 15, 21, 28, 36, 45, 55, 120, 153"
    },
    {
      id: "square",
      name: "\u5B8C\u5168\u5E73\u65B9\u6570",
      category: "geometry",
      rarity: "\u666E\u901A",
      baseBonus: 14,
      multBonus: 1.2,
      color: "#6ee7b7",
      rule: "\u2265 4 \u4E14\u7B49\u4E8E\u67D0\u4E2A\u6574\u6570\u5E73\u65B9\u7684\u6570 (k<sup>2</sup>)",
      examples: "4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144"
    },
    {
      id: "pythagoreanPrime",
      name: "\u52FE\u80A1\u7D20\u6570",
      category: "geometry",
      rarity: "\u8FDB\u9636",
      baseBonus: 18,
      multBonus: 1.8,
      color: "#38bdf8",
      rule: "\u5F62\u5982 4k+1 \u7684\u7D20\u6570\uFF0C\u53EF\u552F\u4E00\u8868\u793A\u4E3A\u4E24\u6574\u6570\u5E73\u65B9\u548C",
      examples: "5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97"
    },
    {
      id: "pentagonal",
      name: "\u4E94\u8FB9\u5F62\u6570",
      category: "geometry",
      rarity: "\u8FDB\u9636",
      baseBonus: 16,
      multBonus: 1.6,
      color: "#34d399",
      rule: "\u2265 5 \u4E14\u53EF\u6392\u6210\u4E94\u8FB9\u5F62\u70B9\u9635\u7684\u6570 k(3k\u22121)/2",
      examples: "5, 12, 22, 35, 51, 70, 92, 117, 145"
    },
    {
      id: "hexagonal",
      name: "\u516D\u8FB9\u5F62\u6570",
      category: "geometry",
      rarity: "\u8FDB\u9636",
      baseBonus: 16,
      multBonus: 1.6,
      color: "#2dd4bf",
      rule: "\u2265 6 \u4E14\u53EF\u6392\u6210\u516D\u8FB9\u5F62\u70B9\u9635\u7684\u6570 k(2k\u22121)",
      examples: "6, 15, 28, 45, 66, 91, 120, 153"
    },
    {
      id: "centeredSquare",
      name: "\u4E2D\u5FC3\u6B63\u65B9\u5F62\u6570",
      category: "geometry",
      rarity: "\u8FDB\u9636",
      baseBonus: 18,
      multBonus: 1.8,
      color: "#a7f3d0",
      rule: "\u2265 5 \u4E14\u7531\u4E2D\u5FC3\u70B9\u5916\u6269\u6B63\u65B9\u5F62\u70B9\u9635\u6784\u6210 2k(k\u22121)+1",
      examples: "5, 13, 25, 41, 61, 85, 113, 145"
    },
    {
      id: "centeredHex",
      name: "\u4E2D\u5FC3\u516D\u8FB9\u5F62\u6570",
      category: "geometry",
      rarity: "\u8FDB\u9636",
      baseBonus: 20,
      multBonus: 2,
      color: "#fbbf24",
      rule: "\u2265 7 \u4E14\u53EF\u6392\u6210\u8702\u7A9D\u72B6\u6B63\u516D\u8FB9\u5F62\u70B9\u9635 3k(k\u22121)+1",
      examples: "7, 19, 37, 61, 91, 127, 169"
    },
    {
      id: "cube",
      name: "\u5B8C\u5168\u7ACB\u65B9\u6570",
      category: "geometry",
      rarity: "\u7A00\u6709",
      baseBonus: 28,
      multBonus: 2.5,
      color: "#a78bfa",
      rule: "\u2265 8 \u4E14\u7B49\u4E8E\u67D0\u4E2A\u6574\u6570\u7ACB\u65B9\u7684\u6570 (k<sup>3</sup>)",
      examples: "8, 27, 64, 125, 216, 343, 512, 729"
    },
    {
      id: "squareTriangular",
      name: "\u4E09\u89D2\u5E73\u65B9\u6570",
      category: "geometry",
      rarity: "\u7A00\u6709",
      baseBonus: 46,
      multBonus: 4,
      color: "#c084fc",
      rule: "\u2265 36 \u4E14\u540C\u65F6\u662F\u4E09\u89D2\u5F62\u6570\u4E0E\u5B8C\u5168\u5E73\u65B9\u6570",
      examples: "36, 1225, 41616"
    },
    // === 因子与整除类 (divisor) ===
    {
      id: "semiprime",
      name: "\u534A\u7D20\u6570",
      category: "divisor",
      rarity: "\u666E\u901A",
      baseBonus: 10,
      multBonus: 0.8,
      color: "#cbd5e1",
      rule: "\u6070\u597D\u662F\u4E24\u4E2A\u7D20\u6570\u7684\u4E58\u79EF\uFF08\u4E24\u4E2A\u7D20\u6570\u53EF\u76F8\u540C\uFF09",
      examples: "4, 6, 9, 10, 14, 15, 21, 22, 25, 26, 33, 35"
    },
    {
      id: "highlyComposite",
      name: "\u9AD8\u5408\u6210\u6570",
      category: "divisor",
      rarity: "\u8FDB\u9636",
      baseBonus: 22,
      multBonus: 2,
      color: "#fcd34d",
      rule: "\u2265 4 \u4E14\u6B63\u56E0\u6570\u4E2A\u6570\u4E25\u683C\u591A\u4E8E\u4EFB\u4F55\u6BD4\u5B83\u5C0F\u7684\u6B63\u6574\u6570",
      examples: "4, 6, 12, 24, 36, 48, 60, 120, 180, 240, 360"
    },
    {
      id: "amicable",
      name: "\u4EB2\u548C\u6570",
      category: "divisor",
      rarity: "\u4F20\u8BF4",
      baseBonus: 72,
      multBonus: 5.5,
      color: "#f9a8d4",
      rule: "\u4E0E\u53E6\u4E00\u4E0D\u540C\u6574\u6570\u4E92\u4E3A\u771F\u56E0\u6570\u4E4B\u548C (\u5982 220 \u4E0E 284)",
      examples: "220, 284, 1184, 1210, 2620, 2924"
    },
    {
      id: "perfect",
      name: "\u5B8C\u5168\u6570",
      category: "divisor",
      rarity: "\u4F20\u8BF4",
      baseBonus: 82,
      multBonus: 6.5,
      color: "#fde068",
      rule: "\u7B49\u4E8E\u5176\u6240\u6709\u771F\u56E0\u6570\u4E4B\u548C\u7684\u6781\u7A00\u6709\u5B8C\u7F8E\u6574\u6570",
      examples: "6, 28, 496, 8128"
    },
    // === 十进制位运算与趣味数字 (digit) ===
    {
      id: "harshad",
      name: "\u54C8\u6C99\u5FB7\u6570",
      category: "digit",
      rarity: "\u666E\u901A",
      baseBonus: 12,
      multBonus: 0.9,
      color: "#fdba74",
      rule: "\u2265 10 \u4E14\u80FD\u88AB\u81EA\u8EAB\u5404\u4F4D\u6570\u5B57\u4E4B\u548C\u6574\u9664\u7684\u6570",
      examples: "10, 12, 18, 20, 21, 24, 27, 36, 100, 153"
    },
    {
      id: "happy",
      name: "\u5FEB\u4E50\u6570",
      category: "digit",
      rarity: "\u666E\u901A",
      baseBonus: 14,
      multBonus: 1.2,
      color: "#fda4af",
      rule: "\u2265 7 \u4E14\u53CD\u590D\u6C42\u5404\u4F4D\u6570\u5B57\u5E73\u65B9\u548C\u6700\u7EC8\u6536\u655B\u4E8E 1",
      examples: "7, 10, 13, 19, 23, 28, 31, 32, 44, 68, 100"
    },
    {
      id: "palindrome",
      name: "\u56DE\u6587\u6570",
      category: "digit",
      rarity: "\u8FDB\u9636",
      baseBonus: 18,
      multBonus: 1.6,
      color: "#fde068",
      rule: "\u2265 10 \u4E14\u6B63\u5E8F\u4E0E\u5012\u5E8F\u4E66\u5199\u5B8C\u5168\u4E00\u81F4\u7684\u6574\u6570",
      examples: "11, 22, 55, 101, 121, 131, 171, 252, 1331"
    },
    {
      id: "smith",
      name: "\u53F2\u5BC6\u65AF\u6570",
      category: "digit",
      rarity: "\u8FDB\u9636",
      baseBonus: 20,
      multBonus: 1.8,
      color: "#fb923c",
      rule: "\u5408\u6570\u4E14\u5404\u4F4D\u6570\u5B57\u4E4B\u548C\u7B49\u4E8E\u6240\u6709\u8D28\u56E0\u6570\u7684\u6570\u5B57\u548C\u603B\u548C",
      examples: "4, 22, 27, 58, 85, 94, 121, 166, 202"
    },
    {
      id: "emirp",
      name: "\u7EDD\u5999\u7D20\u6570",
      category: "digit",
      rarity: "\u8FDB\u9636",
      baseBonus: 22,
      multBonus: 2,
      color: "#67e8f9",
      rule: "\u672C\u8EAB\u662F\u7D20\u6570\uFF0C\u5012\u5E8F\u4E66\u5199\u540E\u662F\u53E6\u4E00\u4E2A\u4E0D\u540C\u7684\u7D20\u6570\uFF08\u4E0D\u542B\u56DE\u6587\uFF09",
      examples: "13, 17, 31, 37, 71, 73, 79, 97, 107, 113"
    },
    {
      id: "palindromicPrime",
      name: "\u56DE\u6587\u7D20\u6570",
      category: "digit",
      rarity: "\u7A00\u6709",
      baseBonus: 28,
      multBonus: 2.6,
      color: "#f472b6",
      rule: "\u2265 11 \u4E14\u540C\u65F6\u6EE1\u8DB3\u7D20\u6570\u4E0E\u56DE\u6587\u6570\u6761\u4EF6",
      examples: "11, 101, 131, 151, 181, 191, 313, 727"
    },
    {
      id: "automorphic",
      name: "\u81EA\u5B88\u6570",
      category: "digit",
      rarity: "\u7A00\u6709",
      baseBonus: 30,
      multBonus: 2.8,
      color: "#34d399",
      rule: "\u2265 5 \u4E14\u5E73\u65B9\u540E\u672B\u5C3E\u51E0\u4F4D\u6570\u6070\u597D\u7B49\u4E8E\u8BE5\u6570\u672C\u8EAB",
      examples: "5 (25), 6 (36), 25 (625), 76 (5776), 376, 625"
    },
    {
      id: "kaprekar",
      name: "\u5361\u666E\u96F7\u5361\u5C14\u6570",
      category: "digit",
      rarity: "\u7A00\u6709",
      baseBonus: 36,
      multBonus: 3.2,
      color: "#facc15",
      rule: "\u2265 9 \u4E14\u5E73\u65B9\u62C6\u6210\u5DE6\u53F3\u4E24\u6BB5\uFF08\u53F3\u6BB5 > 0\uFF09\u76F8\u52A0\u7B49\u4E8E\u539F\u6570",
      examples: "9 (8+1), 45 (20+25), 55, 99, 297, 703"
    },
    {
      id: "keith",
      name: "\u51EF\u65AF\u6570",
      category: "digit",
      rarity: "\u7A00\u6709",
      baseBonus: 42,
      multBonus: 3.6,
      color: "#a3e635",
      rule: "\u2265 10 \u4E14\u4EE5\u5404\u4F4D\u4F5C\u521D\u9879\u6309\u7C7B\u6590\u6CE2\u90A3\u5951\u9012\u63A8\u80FD\u91CD\u65B0\u751F\u6210\u81EA\u8EAB",
      examples: "14, 19, 28, 47, 61, 75, 197, 742"
    },
    {
      id: "narcissistic",
      name: "\u6C34\u4ED9\u82B1\u6570",
      category: "digit",
      rarity: "\u4F20\u8BF4",
      baseBonus: 72,
      multBonus: 5.5,
      color: "#f472b6",
      rule: "\u2265 100 \u4E14\u5404\u4F4D\u6570\u5B57\u7684\u300C\u4F4D\u6570\u6B21\u5E42\u300D\u4E4B\u548C\u7B49\u4E8E\u672C\u8EAB",
      examples: "153 (1<sup>3</sup>+5<sup>3</sup>+3<sup>3</sup>), 370, 371, 407, 1634"
    },
    {
      id: "vampire",
      name: "\u5438\u8840\u9B3C\u6570",
      category: "digit",
      rarity: "\u4F20\u8BF4",
      baseBonus: 82,
      multBonus: 6.5,
      color: "#fb7185",
      rule: "\u5076\u6570\u4F4D\u4E14\u53EF\u62C6\u6210\u4E24\u7B49\u957F\u56E0\u6570\u4E4B\u79EF\uFF08\u542B\u539F\u6570\u5168\u90E8\u6570\u5B57\u4E14\u4E0D\u5168\u4EE5 0 \u7ED3\u5C3E\uFF09",
      examples: "1260 (21\xD760), 1395 (15\xD793), 1435, 1530, 1827"
    },
    {
      id: "factorion",
      name: "\u9636\u4E58\u548C\u6570",
      category: "digit",
      rarity: "\u4F20\u8BF4",
      baseBonus: 92,
      multBonus: 7.5,
      color: "#fbbf24",
      rule: "\u2265 10 \u4E14\u5404\u4F4D\u6570\u5B57\u9636\u4E58\u4E4B\u548C\u7B49\u4E8E\u672C\u8EAB\uFF08\u5168\u5B87\u5B99\u4EC5 145\u300140585 \u7B49\u6781\u5C11\u6570\uFF09",
      examples: "145 (1!+4!+5!), 40585"
    },
    {
      id: "kaprekarConst",
      name: "\u5361\u666E\u96F7\u5361\u5C14\u5E38\u6570",
      category: "digit",
      rarity: "\u4F20\u8BF4",
      baseBonus: 110,
      multBonus: 8.5,
      color: "#fde068",
      rule: "\u56DB\u4F4D\u6570\u91CD\u6392\u6700\u5927\u51CF\u6700\u5C0F\u6700\u7EC8\u6052\u6536\u655B\u4E8E\u795E\u79D8\u5E38\u6570 6174",
      examples: "6174 (7641\u22121467=6174)"
    },
    {
      id: "cyclic",
      name: "\u5FAA\u73AF\u6570",
      category: "digit",
      rarity: "\u4F20\u8BF4",
      baseBonus: 120,
      multBonus: 9.5,
      color: "#22d3ee",
      rule: "\u4E58\u4EE5 1 \u81F3 6 \u540E\u6570\u5B57\u987A\u5E8F\u53D1\u751F\u5B8C\u7F8E\u5FAA\u73AF\u79FB\u4F4D\u7684\u516D\u4F4D\u5947\u8FF9\u6570",
      examples: "142857 (\xD72=285714, \xD73=428571)"
    },
    // === 经典数列与稀有结构 (sequence) ===
    {
      id: "prime",
      name: "\u7D20\u6570",
      category: "sequence",
      rarity: "\u666E\u901A",
      baseBonus: 14,
      multBonus: 1.2,
      color: "#67e8f9",
      rule: "\u5927\u4E8E 1 \u4E14\u4EC5\u80FD\u88AB 1 \u548C\u81EA\u8EAB\u6574\u9664\u7684\u81EA\u7136\u6570",
      examples: "2, 3, 5, 7, 11, 13, 17, 19, 23, 37, 131"
    },
    {
      id: "twinPrime",
      name: "\u5B6A\u751F\u7D20\u6570",
      category: "sequence",
      rarity: "\u8FDB\u9636",
      baseBonus: 16,
      multBonus: 1.5,
      color: "#7dd3fc",
      rule: "\u7D20\u6570 p \u4E14 p\u22122 \u6216 p+2 \u540C\u4E3A\u7D20\u6570",
      examples: "3, 5, 7, 11, 13, 17, 19, 29, 31, 41, 43"
    },
    {
      id: "fibonacci",
      name: "\u6590\u6CE2\u90A3\u5951\u6570",
      category: "sequence",
      rarity: "\u8FDB\u9636",
      baseBonus: 18,
      multBonus: 1.8,
      color: "#fbbf24",
      rule: "\u2265 2 \u4E14\u5C5E\u4E8E\u6590\u6CE2\u90A3\u5951\u6570\u5217 (F<sub>n</sub> = F<sub>n-1</sub> + F<sub>n-2</sub>)",
      examples: "2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233"
    },
    {
      id: "powerOf2",
      name: "2\u7684\u5E42",
      category: "sequence",
      rarity: "\u8FDB\u9636",
      baseBonus: 20,
      multBonus: 1.8,
      color: "#38bdf8",
      rule: "\u2265 2 \u4E14\u5F62\u5982 2<sup>k</sup> \u7684\u4E8C\u8FDB\u5236\u57FA\u51C6\u6570",
      examples: "2, 4, 8, 16, 32, 64, 128, 256, 512, 1024"
    },
    {
      id: "catalan",
      name: "\u5361\u7279\u5170\u6570",
      category: "sequence",
      rarity: "\u7A00\u6709",
      baseBonus: 30,
      multBonus: 2.8,
      color: "#818cf8",
      rule: "\u2265 2 \u4E14\u5C5E\u4E8E\u7EC4\u5408\u6570\u5B66\u7ECF\u5178\u5361\u7279\u5170\u6570\u5217 C<sub>k</sub>",
      examples: "2, 5, 14, 42, 132, 429, 1430"
    },
    {
      id: "factorial",
      name: "\u9636\u4E58\u6570",
      category: "sequence",
      rarity: "\u7A00\u6709",
      baseBonus: 32,
      multBonus: 3,
      color: "#f59e0b",
      rule: "\u2265 6 \u4E14\u5F62\u5982 n! \u7684\u9636\u4E58\u4E58\u79EF",
      examples: "6, 24, 120, 720, 5040, 40320"
    },
    {
      id: "mersennePrime",
      name: "\u6885\u68EE\u7D20\u6570",
      category: "sequence",
      rarity: "\u7A00\u6709",
      baseBonus: 40,
      multBonus: 3.5,
      color: "#22d3ee",
      rule: "\u5F62\u5982 2<sup>p</sup> \u2212 1 \u7684\u7A00\u6709\u7D20\u6570",
      examples: "3, 7, 31, 127, 8191, 131071"
    },
    {
      id: "fermatPrime",
      name: "\u8D39\u9A6C\u7D20\u6570",
      category: "sequence",
      rarity: "\u7A00\u6709",
      baseBonus: 44,
      multBonus: 4,
      color: "#e879f9",
      rule: "\u5F62\u5982 2<sup>2^n</sup> + 1 \u7684\u7D20\u6570\uFF08\u5DF2\u77E5\u4EC5 5 \u4E2A\uFF09",
      examples: "3, 5, 17, 257, 65537"
    },
    {
      id: "taxicab",
      name: "\u51FA\u79DF\u8F66\u6570",
      category: "sequence",
      rarity: "\u4F20\u8BF4",
      baseBonus: 130,
      multBonus: 11,
      color: "#fde068",
      rule: "\u80FD\u7528\u4E24\u79CD\u4E0D\u540C\u65B9\u5F0F\u8868\u793A\u4E3A\u4E24\u6B63\u6574\u6570\u7ACB\u65B9\u548C\uFF08\u7EC8\u6781\u6570\u8BBA\u5F69\u86CB\uFF09",
      examples: "1729 (1<sup>3</sup>+12<sup>3</sup> = 9<sup>3</sup>+10<sup>3</sup>), 4104"
    }
  ];
  var PROPERTY_MAP = Object.fromEntries(
    PROPERTIES.map((p) => [p.id, p])
  );
  function isExactSquare(x) {
    if (!Number.isInteger(x) || x < 0) return false;
    const r = Math.round(Math.sqrt(x));
    return r * r === x;
  }
  function digitSum(n) {
    let sum = 0;
    let temp = n;
    while (temp > 0) {
      sum += temp % 10;
      temp = Math.floor(temp / 10);
    }
    return sum;
  }
  function sumProperDivisors(n) {
    if (n < 2) return 0;
    let sum = 1;
    const limit = Math.floor(Math.sqrt(n));
    for (let d = 2; d <= limit; d++) {
      if (n % d === 0) {
        sum += d;
        const other = n / d;
        if (other !== d) sum += other;
      }
    }
    return sum;
  }
  function isPrime(n) {
    if (!Number.isInteger(n) || n < 2) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    const limit = Math.floor(Math.sqrt(n));
    for (let d = 3; d <= limit; d += 2) {
      if (n % d === 0) return false;
    }
    return true;
  }
  function isTwinPrime(n) {
    return isPrime(n) && (isPrime(n - 2) || isPrime(n + 2));
  }
  function isHypotenuseNumber(n) {
    if (!Number.isInteger(n) || n < 5) return false;
    let temp = n;
    while (temp % 2 === 0) temp /= 2;
    for (let d = 3; d * d <= temp; d += 2) {
      if (temp % d === 0) {
        if (d % 4 === 1) return true;
        while (temp % d === 0) temp /= d;
      }
    }
    return temp > 1 && temp % 4 === 1;
  }
  function isPythagoreanPrime(n) {
    return isPrime(n) && n % 4 === 1;
  }
  function isCenteredHexagonal(n) {
    if (!Number.isInteger(n) || n < 7) return false;
    const disc = 12 * n - 3;
    if (!isExactSquare(disc)) return false;
    const s = Math.round(Math.sqrt(disc));
    return (3 + s) % 6 === 0;
  }
  function isPentagonal(n) {
    if (!Number.isInteger(n) || n < 5) return false;
    const disc = 24 * n + 1;
    if (!isExactSquare(disc)) return false;
    const s = Math.round(Math.sqrt(disc));
    return (1 + s) % 6 === 0;
  }
  function isHexagonal(n) {
    if (!Number.isInteger(n) || n < 6) return false;
    const disc = 8 * n + 1;
    if (!isExactSquare(disc)) return false;
    const s = Math.round(Math.sqrt(disc));
    return (1 + s) % 4 === 0;
  }
  function isCenteredSquare(n) {
    if (!Number.isInteger(n) || n < 5) return false;
    return isExactSquare(2 * n - 1);
  }
  function isPalindrome(n) {
    if (!Number.isInteger(n) || n < 10) return false;
    const s = String(n);
    return s === s.split("").reverse().join("");
  }
  function isPalindromicPrime(n) {
    return n >= 11 && isPrime(n) && isPalindrome(n);
  }
  function isEmirp(n) {
    if (!Number.isInteger(n) || n < 13 || !isPrime(n)) return false;
    const rev = Number(String(n).split("").reverse().join(""));
    return rev !== n && isPrime(rev);
  }
  function isNarcissistic(n) {
    if (!Number.isInteger(n) || n < 100) return false;
    const digits = String(n).split("").map(Number);
    const p = digits.length;
    let sum = 0;
    for (const d of digits) sum += Math.pow(d, p);
    return sum === n;
  }
  function isPerfectSquare(n) {
    if (!Number.isInteger(n) || n < 4) return false;
    return isExactSquare(n);
  }
  function isPerfectCube(n) {
    if (!Number.isInteger(n) || n < 8) return false;
    const r = Math.round(Math.cbrt(n));
    return r * r * r === n;
  }
  function isTriangular(n) {
    if (!Number.isInteger(n) || n < 3) return false;
    return isExactSquare(8 * n + 1);
  }
  function isSquareTriangular(n) {
    return n >= 36 && isPerfectSquare(n) && isTriangular(n);
  }
  function isFibonacci(n) {
    if (!Number.isInteger(n) || n < 2) return false;
    const base = 5 * n * n;
    return isExactSquare(base + 4) || isExactSquare(base - 4);
  }
  function isHarshad(n) {
    if (!Number.isInteger(n) || n < 10) return false;
    const sum = digitSum(n);
    return sum > 0 && n % sum === 0;
  }
  function isHappy(n) {
    if (!Number.isInteger(n) || n < 7) return false;
    const seen = /* @__PURE__ */ new Set();
    let cur = n;
    while (cur !== 1 && !seen.has(cur)) {
      seen.add(cur);
      let next = 0;
      let temp = cur;
      while (temp > 0) {
        const d = temp % 10;
        next += d * d;
        temp = Math.floor(temp / 10);
      }
      cur = next;
    }
    return cur === 1;
  }
  function isPowerOf2(n) {
    if (!Number.isInteger(n) || n < 2) return false;
    return (n & n - 1) === 0;
  }
  function isPerfectNumber(n) {
    return Number.isInteger(n) && n >= 6 && sumProperDivisors(n) === n;
  }
  function isAmicableNumber(n) {
    if (!Number.isInteger(n) || n < 220) return false;
    const partner = sumProperDivisors(n);
    return partner !== n && partner > 1 && sumProperDivisors(partner) === n;
  }
  var HIGHLY_COMPOSITE_SET = /* @__PURE__ */ new Set([
    4,
    6,
    12,
    24,
    36,
    48,
    60,
    120,
    180,
    240,
    360,
    720,
    840,
    1260,
    1680,
    2520,
    5040,
    7560,
    10080,
    15120,
    20160,
    25200,
    27720,
    45360,
    50400,
    55440,
    83160,
    110880,
    166320,
    221760,
    277200,
    332640,
    498960,
    554400,
    665280,
    720720
  ]);
  function isHighlyComposite(n) {
    return HIGHLY_COMPOSITE_SET.has(n);
  }
  function isSemiprime(n) {
    if (!Number.isInteger(n) || n < 4) return false;
    let temp = n;
    let count = 0;
    for (let d = 2; d * d <= temp; d++) {
      while (temp % d === 0) {
        count++;
        if (count > 2) return false;
        temp /= d;
      }
    }
    if (temp > 1) count++;
    return count === 2;
  }
  function isAutomorphic(n) {
    if (!Number.isInteger(n) || n < 5) return false;
    const mod = Math.pow(10, String(n).length);
    return n * n % mod === n;
  }
  function isKaprekar(n) {
    if (!Number.isInteger(n) || n < 9) return false;
    const sq = String(n * n);
    for (let i = 1; i < sq.length; i++) {
      const left = Number(sq.slice(0, i));
      const right = Number(sq.slice(i));
      if (right > 0 && left + right === n) return true;
    }
    return false;
  }
  function isSmithNumber(n) {
    if (!Number.isInteger(n) || n < 4 || isPrime(n)) return false;
    const targetSum = digitSum(n);
    let factorDigitSum = 0;
    let temp = n;
    for (let d = 2; d * d <= temp; d++) {
      while (temp % d === 0) {
        factorDigitSum += digitSum(d);
        temp /= d;
      }
    }
    if (temp > 1) factorDigitSum += digitSum(temp);
    return factorDigitSum === targetSum;
  }
  function isKeithNumber(n) {
    if (!Number.isInteger(n) || n < 10) return false;
    const seq = String(n).split("").map(Number);
    const d = seq.length;
    while (true) {
      let next = 0;
      for (let i = seq.length - d; i < seq.length; i++) next += seq[i];
      if (next === n) return true;
      if (next > n) return false;
      seq.push(next);
    }
  }
  function isVampireNumber(n) {
    if (!Number.isInteger(n) || n < 1e3) return false;
    const s = String(n);
    if (s.length % 2 !== 0) return false;
    const half = s.length / 2;
    const lo = Math.pow(10, half - 1);
    const hi = Math.min(Math.floor(Math.sqrt(n)), Math.pow(10, half) - 1);
    const sortedTarget = s.split("").sort().join("");
    for (let x = lo; x <= hi; x++) {
      if (n % x !== 0) continue;
      const y = n / x;
      if (y < lo || y >= Math.pow(10, half)) continue;
      if (x % 10 === 0 && y % 10 === 0) continue;
      const combined = (String(x) + String(y)).split("").sort().join("");
      if (combined === sortedTarget) return true;
    }
    return false;
  }
  var FACTORIAL_SET = /* @__PURE__ */ new Set([6, 24, 120, 720, 5040, 40320, 362880]);
  var CATALAN_SET = /* @__PURE__ */ new Set([2, 5, 14, 42, 132, 429, 1430, 4862, 16796, 58786, 208012, 742900]);
  var FERMAT_PRIME_SET = /* @__PURE__ */ new Set([3, 5, 17, 257, 65537]);
  function isTaxicabNumber(n) {
    if (!Number.isInteger(n) || n < 1729) return false;
    let ways = 0;
    for (let a = 1; 2 * a * a * a < n; a++) {
      const rem = n - a * a * a;
      const b = Math.round(Math.cbrt(rem));
      if (b >= a && b * b * b === rem) {
        ways++;
        if (ways >= 2) return true;
      }
    }
    return false;
  }
  function analyzeProperties(n) {
    if (!Number.isInteger(n) || n < 1) return [];
    const matched = [];
    if (isPrime(n)) matched.push(PROPERTY_MAP.prime);
    if (isSemiprime(n)) matched.push(PROPERTY_MAP.semiprime);
    if (isHypotenuseNumber(n)) matched.push(PROPERTY_MAP.hypotenuse);
    if (isPythagoreanPrime(n)) matched.push(PROPERTY_MAP.pythagoreanPrime);
    if (isTwinPrime(n)) matched.push(PROPERTY_MAP.twinPrime);
    if (isTriangular(n)) matched.push(PROPERTY_MAP.triangular);
    if (isPerfectSquare(n)) matched.push(PROPERTY_MAP.square);
    if (isPerfectCube(n)) matched.push(PROPERTY_MAP.cube);
    if (isPentagonal(n)) matched.push(PROPERTY_MAP.pentagonal);
    if (isHexagonal(n)) matched.push(PROPERTY_MAP.hexagonal);
    if (isCenteredSquare(n)) matched.push(PROPERTY_MAP.centeredSquare);
    if (isCenteredHexagonal(n)) matched.push(PROPERTY_MAP.centeredHex);
    if (isSquareTriangular(n)) matched.push(PROPERTY_MAP.squareTriangular);
    if (isHighlyComposite(n)) matched.push(PROPERTY_MAP.highlyComposite);
    if (isPerfectNumber(n)) matched.push(PROPERTY_MAP.perfect);
    if (isAmicableNumber(n)) matched.push(PROPERTY_MAP.amicable);
    if (isHarshad(n)) matched.push(PROPERTY_MAP.harshad);
    if (isHappy(n)) matched.push(PROPERTY_MAP.happy);
    if (isPalindrome(n)) matched.push(PROPERTY_MAP.palindrome);
    if (isPalindromicPrime(n)) matched.push(PROPERTY_MAP.palindromicPrime);
    if (isEmirp(n)) matched.push(PROPERTY_MAP.emirp);
    if (isAutomorphic(n)) matched.push(PROPERTY_MAP.automorphic);
    if (isKaprekar(n)) matched.push(PROPERTY_MAP.kaprekar);
    if (n === 6174) matched.push(PROPERTY_MAP.kaprekarConst);
    if (isSmithNumber(n)) matched.push(PROPERTY_MAP.smith);
    if (isKeithNumber(n)) matched.push(PROPERTY_MAP.keith);
    if (isNarcissistic(n)) matched.push(PROPERTY_MAP.narcissistic);
    if (isVampireNumber(n)) matched.push(PROPERTY_MAP.vampire);
    if (n === 145 || n === 40585) matched.push(PROPERTY_MAP.factorion);
    if (n === 142857) matched.push(PROPERTY_MAP.cyclic);
    if (isFibonacci(n)) matched.push(PROPERTY_MAP.fibonacci);
    if (isPowerOf2(n)) matched.push(PROPERTY_MAP.powerOf2);
    if (CATALAN_SET.has(n)) matched.push(PROPERTY_MAP.catalan);
    if (FACTORIAL_SET.has(n)) matched.push(PROPERTY_MAP.factorial);
    if (n >= 3 && isPrime(n) && isPowerOf2(n + 1)) matched.push(PROPERTY_MAP.mersennePrime);
    if (FERMAT_PRIME_SET.has(n)) matched.push(PROPERTY_MAP.fermatPrime);
    if (isTaxicabNumber(n)) matched.push(PROPERTY_MAP.taxicab);
    return matched;
  }
  function evaluateSelection(cards) {
    if (cards.length === 0) {
      return {
        valid: false,
        value: null,
        expression: "",
        usedConcat: false,
        concatCount: 0,
        errorHint: "\u8BF7\u70B9\u9009 1 \u81F3 5 \u5F20\u624B\u724C\u7EC4\u6210\u7B97\u5F0F"
      };
    }
    const exprParts = cards.map(
      (c) => c.kind === "number" ? String(c.value) : c.operator === "concat" ? "\u2016" : c.operator ?? "+"
    );
    const rawExpr = exprParts.join(" ");
    if (cards[0].kind === "operator") {
      return {
        valid: false,
        value: null,
        expression: rawExpr,
        usedConcat: false,
        concatCount: 0,
        errorHint: "\u7B97\u5F0F\u4E0D\u80FD\u4EE5\u8FD0\u7B97\u7B26\u5F00\u5934"
      };
    }
    if (cards[cards.length - 1].kind === "operator") {
      return {
        valid: false,
        value: null,
        expression: rawExpr,
        usedConcat: false,
        concatCount: 0,
        errorHint: "\u8BF7\u5728\u8FD0\u7B97\u7B26\u540E\u518D\u9009\u62E9\u4E00\u5F20\u6570\u5B57\u724C"
      };
    }
    for (let i = 1; i < cards.length; i++) {
      if (cards[i].kind === "operator" && cards[i - 1].kind === "operator") {
        return {
          valid: false,
          value: null,
          expression: rawExpr,
          usedConcat: false,
          concatCount: 0,
          errorHint: "\u4E24\u4E2A\u8FD0\u7B97\u7B26\u4E0D\u80FD\u8FDE\u7EED\u76F8\u90BB"
        };
      }
      if (cards[i].kind === "number" && cards[i - 1].kind === "number") {
        return {
          valid: false,
          value: null,
          expression: rawExpr,
          usedConcat: false,
          concatCount: 0,
          errorHint: "\u6570\u5B57\u724C\u4E4B\u95F4\u5FC5\u987B\u653E\u5165\u8FD0\u7B97\u7B26\uFF08+\u3001\u2212\u3001\xD7 \u6216 \u62FC\u63A5\u2016\uFF09"
        };
      }
    }
    const tokens = [];
    let currentDigitStr = "";
    let usedConcat = false;
    let concatCount = 0;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (c.kind === "number") {
        currentDigitStr += String(c.value);
      } else if (c.operator === "concat") {
        if (currentDigitStr === "0") {
          return {
            valid: false,
            value: null,
            expression: rawExpr,
            usedConcat: true,
            concatCount,
            errorHint: "0 \u4E0D\u80FD\u4F5C\u4E3A\u62FC\u63A5\u8FD0\u7B97\u7684\u9996\u4F4D\u6570\u5B57"
          };
        }
        usedConcat = true;
        concatCount++;
      } else if (c.operator) {
        tokens.push({ type: "num", val: Number(currentDigitStr) });
        currentDigitStr = "";
        tokens.push({ type: "op", op: c.operator });
      }
    }
    if (currentDigitStr.length > 0) {
      tokens.push({ type: "num", val: Number(currentDigitStr) });
    }
    const addTokens = [];
    let idx = 0;
    while (idx < tokens.length) {
      const tok = tokens[idx];
      if (tok.type === "op" && tok.op === "\xD7") {
        const prev = addTokens.pop();
        const next = tokens[idx + 1];
        if (!prev || prev.type !== "num" || !next || next.type !== "num") {
          return {
            valid: false,
            value: null,
            expression: rawExpr,
            usedConcat,
            concatCount,
            errorHint: "\u4E58\u6CD5\u7B97\u5F0F\u683C\u5F0F\u65E0\u6548"
          };
        }
        addTokens.push({ type: "num", val: prev.val * next.val });
        idx += 2;
      } else {
        addTokens.push(tok);
        idx++;
      }
    }
    let result = addTokens[0].val;
    for (let i = 1; i < addTokens.length; i += 2) {
      const opTok = addTokens[i];
      const numTok = addTokens[i + 1];
      if (opTok.op === "+") result += numTok.val;
      else result -= numTok.val;
    }
    if (!Number.isFinite(result) || !Number.isInteger(result)) {
      return {
        valid: false,
        value: null,
        expression: rawExpr,
        usedConcat,
        concatCount,
        errorHint: "\u7ED3\u679C\u5FC5\u987B\u662F\u6574\u6570"
      };
    }
    if (result < 1) {
      return {
        valid: false,
        value: result,
        expression: rawExpr,
        usedConcat,
        concatCount,
        errorHint: "\u76EE\u6807\u6570\u503C\u9700 \u2265 1 \u624D\u80FD\u53D1\u52A8\u653B\u51FB"
      };
    }
    if (result > 999999) {
      return {
        valid: false,
        value: result,
        expression: rawExpr,
        usedConcat,
        concatCount,
        errorHint: "\u6570\u503C\u8D85\u51FA\u9ED1\u677F\u4E0A\u9650 (\u2264 999,999)"
      };
    }
    return {
      valid: true,
      value: result,
      expression: rawExpr,
      usedConcat,
      concatCount,
      errorHint: ""
    };
  }

  // src/combat.ts
  function getOverclockBonus(level) {
    let base = 0;
    let mult = 0;
    for (let lv = 1; lv <= level; lv++) {
      if (lv <= 4) {
        base += 8;
        mult += 0.3;
      } else if (lv <= 8) {
        base += 5;
        mult += 0.15;
      } else if (lv <= 12) {
        base += 3;
        mult += 0.08;
      } else {
        base += 2;
        mult += 0.05;
      }
    }
    return {
      base,
      mult: Math.round(mult * 100) / 100
    };
  }
  function getEffectiveCombo(combo) {
    if (combo <= 0) return 0;
    const tier1 = Math.min(combo, 8);
    const tier2 = Math.max(0, Math.min(combo, 16) - 8) * 0.5;
    const tier3 = Math.max(0, combo - 16) * 0.25;
    return tier1 + tier2 + tier3;
  }
  function computeAttackBreakdown(selectedCards, enemy, modules, currentCombo = 0, overclockLevel = 0) {
    const evalRes = evaluateSelection(selectedCards);
    if (!evalRes.valid || evalRes.value === null) return null;
    const n = evalRes.value;
    const hasMod = (id) => modules.some((m) => m.id === id);
    const allMatched = analyzeProperties(n);
    let activeProperties = allMatched;
    let droppedProperties = [];
    let resonateLimited = false;
    if (n < 10 && allMatched.length > 2) {
      resonateLimited = true;
      const sorted = [...allMatched].sort((a, b) => b.multBonus - a.multBonus);
      activeProperties = sorted.slice(0, 2);
      droppedProperties = sorted.slice(2);
    }
    let resonanceRate = 0.25;
    if (activeProperties.length === 1) resonanceRate = 0.55;
    else if (activeProperties.length === 2) resonanceRate = 0.85;
    else if (activeProperties.length === 3) resonanceRate = 1;
    else if (activeProperties.length === 4) resonanceRate = 1.25;
    else if (activeProperties.length >= 5) resonanceRate = 1.4;
    if (n < 10) {
      resonanceRate *= 0.35;
    }
    const digitCount = String(n).length;
    const baseFromValue = 4 + digitCount * 3 + Math.min(20, Math.floor(Math.sqrt(n)));
    let base = baseFromValue;
    let mult = 1;
    let bonusCoins = 0;
    const steps = [];
    steps.push({
      label: `\u70BC\u6210\u6570\u503C ${n}`,
      detail: `\u5E95\u5206 +${baseFromValue}`,
      color: "#f3f1e6",
      baseDelta: baseFromValue,
      multDelta: 0
    });
    if (selectedCards.length >= 3) {
      const craftBonus = (selectedCards.length - 2) * 8;
      base += craftBonus;
      steps.push({
        label: `\u591A\u724C\u7EC4\u5408 (${selectedCards.length}\u5F20)`,
        detail: `\u57FA\u7840 +${craftBonus}`,
        color: "#cbd5e1",
        baseDelta: craftBonus,
        multDelta: 0
      });
    }
    const explicitConcatCount = selectedCards.filter((c) => c.operator === "concat").length;
    if (explicitConcatCount > 0) {
      const bonus = explicitConcatCount * 12;
      base += bonus;
      steps.push({
        label: `\u70BC\u91D1\u62FC\u63A5 \xD7${explicitConcatCount}`,
        detail: `\u57FA\u7840 +${bonus}`,
        color: "#67e8f9",
        baseDelta: bonus,
        multDelta: 0
      });
    }
    if (overclockLevel > 0) {
      const rawOc = getOverclockBonus(overclockLevel);
      const ocBase = Math.round(rawOc.base * resonanceRate);
      const ocMult = Math.round(rawOc.mult * resonanceRate * 10) / 10;
      base += ocBase;
      mult += ocMult;
      const pct = Math.round(resonanceRate * 100);
      steps.push({
        label: `\u7B97\u529B\u8D85\u9891 Lv.${overclockLevel}`,
        detail: `\u5171\u9E23 ${pct}% \xB7 \u57FA\u7840 +${ocBase} \xB7 +${ocMult.toFixed(1)}\xD7`,
        color: "#fde068",
        baseDelta: ocBase,
        multDelta: ocMult
      });
    }
    if (currentCombo > 0) {
      const effCombo = getEffectiveCombo(currentCombo);
      const comboBase = Math.round(effCombo * 5 * resonanceRate);
      const perComboMult = hasMod("combo_dynamo") ? 1 : 0.5;
      const comboMult = Math.round(effCombo * perComboMult * resonanceRate * 10) / 10;
      base += comboBase;
      mult += comboMult;
      steps.push({
        label: `${currentCombo} \u8FDE\u51FB`,
        detail: `\u57FA\u7840 +${comboBase} \xB7 +${comboMult.toFixed(1)}\xD7`,
        color: "#fb923c",
        baseDelta: comboBase,
        multDelta: comboMult
      });
    }
    if (evalRes.usedConcat && hasMod("concat_overclock")) {
      mult += 2.2;
      steps.push({
        label: "\u6A21\u5757\xB7\u62FC\u63A5\u8D85\u9891\u5668",
        detail: "+2.2\xD7",
        color: "#38bdf8",
        baseDelta: 0,
        multDelta: 2.2
      });
    }
    if (selectedCards.length >= 3 && hasMod("chain_catalyst")) {
      base += 24;
      mult += 1.5;
      steps.push({
        label: "\u6A21\u5757\xB7\u8FDE\u7B97\u50AC\u5316\u5242",
        detail: "\u57FA\u7840 +24 \xB7 +1.5\xD7",
        color: "#fbbf24",
        baseDelta: 24,
        multDelta: 1.5
      });
    }
    if (n >= 100 && n <= 999 && hasMod("narcissus_core")) {
      base += 28;
      steps.push({
        label: "\u6A21\u5757\xB7\u4E09\u4F4D\u6570\u6838\u5FC3",
        detail: "\u57FA\u7840 +28",
        color: "#a78bfa",
        baseDelta: 28,
        multDelta: 0
      });
    }
    if (n >= 100 && hasMod("high_digit_boost")) {
      base += 20;
      mult += 0.8;
      steps.push({
        label: "\u6A21\u5757\xB7\u9AD8\u4F4D\u6570\u52A0\u6210",
        detail: "\u57FA\u7840 +20 \xB7 +0.8\xD7",
        color: "#6ee7b7",
        baseDelta: 20,
        multDelta: 0.8
      });
    }
    for (const prop of activeProperties) {
      base += prop.baseBonus;
      mult += prop.multBonus;
      steps.push({
        label: prop.name,
        detail: `+${prop.baseBonus} \xB7 +${prop.multBonus}\xD7`,
        color: prop.color,
        baseDelta: prop.baseBonus,
        multDelta: prop.multBonus
      });
      if (prop.id === "prime" && hasMod("prime_amp")) {
        mult += 8;
        steps.push({
          label: "\u6A21\u5757\xB7\u7D20\u6570\u589E\u5E45\u5668",
          detail: "+8.0\xD7",
          color: "#67e8f9",
          baseDelta: 0,
          multDelta: 8
        });
      }
      if ((prop.id === "palindrome" || prop.id === "palindromicPrime") && hasMod("palindrome_mirror")) {
        base += prop.baseBonus;
        mult += prop.multBonus;
        steps.push({
          label: "\u6A21\u5757\xB7\u56DE\u6587\u955C\u9762",
          detail: `\u518D\u89E6\u53D1 +${prop.baseBonus} \xB7 +${prop.multBonus}\xD7`,
          color: "#f472b6",
          baseDelta: prop.baseBonus,
          multDelta: prop.multBonus
        });
      }
      if (prop.category === "geometry" && hasMod("geometry_resonator")) {
        mult += 1.2;
        steps.push({
          label: "\u6A21\u5757\xB7\u51E0\u4F55\u5171\u9E23\u5668",
          detail: "+1.2\xD7",
          color: "#93c5fd",
          baseDelta: 0,
          multDelta: 1.2
        });
      }
      if ((prop.id === "hypotenuse" || prop.id === "pythagoreanPrime") && hasMod("pythagorean_amp")) {
        base += 18;
        mult += 2;
        steps.push({
          label: "\u6A21\u5757\xB7\u52FE\u80A1\u8C03\u8C10\u5668",
          detail: "\u57FA\u7840 +18 \xB7 +2.0\xD7",
          color: "#38bdf8",
          baseDelta: 18,
          multDelta: 2
        });
      }
      if (prop.category === "divisor" && hasMod("divisor_prism")) {
        mult += 2.2;
        steps.push({
          label: "\u6A21\u5757\xB7\u56E0\u5B50\u68F1\u955C",
          detail: "+2.2\xD7",
          color: "#fcd34d",
          baseDelta: 0,
          multDelta: 2.2
        });
      }
      if (prop.rarity === "\u4F20\u8BF4" && hasMod("easter_decoder")) {
        base += 45;
        mult += 4.5;
        steps.push({
          label: "\u6A21\u5757\xB7\u5947\u8FF9\u89E3\u7801\u5668",
          detail: "\u57FA\u7840 +45 \xB7 +4.5\xD7",
          color: "#f472b6",
          baseDelta: 45,
          multDelta: 4.5
        });
      }
      if ((prop.id === "fibonacci" || prop.id === "powerOf2") && hasMod("golden_ratio")) {
        base += 30;
        mult += 2.5;
        steps.push({
          label: "\u6A21\u5757\xB7\u9EC4\u91D1\u6BD4\u4F8B\u4EEA",
          detail: "\u57FA\u7840 +30 \xB7 +2.5\xD7",
          color: "#fbbf24",
          baseDelta: 30,
          multDelta: 2.5
        });
      }
      if ((prop.id === "happy" || prop.id === "harshad") && hasMod("happy_harshad_amp")) {
        mult += 1.8;
        bonusCoins += 1;
        steps.push({
          label: "\u6A21\u5757\xB7\u5FEB\u4E50\u653E\u5927\u5668",
          detail: "+1.8\xD7 \xB7 +1 \u5E01",
          color: "#fda4af",
          baseDelta: 0,
          multDelta: 1.8
        });
      }
    }
    const preShieldMult = Math.round(mult * 10) / 10;
    const rem = n % enemy.modBase;
    const congruenceExact = rem === enemy.modTarget;
    const diff = Math.abs(rem - enemy.modTarget);
    const circularDiff = Math.min(diff, enemy.modBase - diff);
    const congruenceNear = !congruenceExact && hasMod("mod_calibrator") && circularDiff === 1;
    let secondCondMet = true;
    if (enemy.secondCond) {
      const sc = enemy.secondCond;
      if (sc.type === "minValue") {
        secondCondMet = n >= (sc.threshold ?? 0);
      } else if (sc.type === "minProps") {
        secondCondMet = activeProperties.length >= (sc.threshold ?? 1);
      } else if (sc.type === "mod2" && sc.modBase && sc.modTarget !== void 0) {
        secondCondMet = n % sc.modBase === sc.modTarget;
      }
    }
    let shieldFactor = 1;
    let dualShieldBroken = false;
    const hasResonance = hasMod("mod_resonance");
    if (!enemy.secondCond) {
      if (congruenceExact) {
        shieldFactor = hasResonance ? 3 : 2;
        mult *= shieldFactor;
        bonusCoins += 1;
        steps.push({
          label: hasResonance ? "\u540C\u4F59\u5171\u632F\u7834\u76FE!" : "\u540C\u4F59\u62A4\u76FE\u51FB\u7834!",
          detail: `\u603B\u500D\u7387 \xD7${shieldFactor} \xB7 +1 \u5E01`,
          color: "#fde068",
          baseDelta: 0,
          multDelta: 0,
          multFactor: shieldFactor,
          isShieldBreak: true
        });
      } else if (congruenceNear) {
        shieldFactor = 1.5;
        mult *= shieldFactor;
        steps.push({
          label: "\u6821\u51C6\u5668\xB7\u64E6\u8FB9\u7834\u76FE!",
          detail: "\u603B\u500D\u7387 \xD71.5",
          color: "#6ee7b7",
          baseDelta: 0,
          multDelta: 0,
          multFactor: shieldFactor,
          isShieldBreak: true
        });
      }
    } else {
      if (congruenceExact && secondCondMet) {
        dualShieldBroken = true;
        shieldFactor = hasResonance ? 4 : 2.8;
        mult *= shieldFactor;
        bonusCoins += 2;
        steps.push({
          label: hasResonance ? "\u53CC\u91CD\u5171\u632F\u5168\u7834!" : "\u53CC\u91CD\u62A4\u76FE\u5168\u7834!",
          detail: `\u603B\u500D\u7387 \xD7${shieldFactor} \xB7 +2 \u5E01`,
          color: "#fde068",
          baseDelta: 0,
          multDelta: 0,
          multFactor: shieldFactor,
          isShieldBreak: true
        });
      } else if (congruenceExact) {
        shieldFactor = hasResonance ? 2 : 1.5;
        mult *= shieldFactor;
        bonusCoins += 1;
        steps.push({
          label: "\u4E3B\u62A4\u76FE\u534A\u7834!",
          detail: `\u603B\u500D\u7387 \xD7${shieldFactor} \xB7 +1 \u5E01`,
          color: "#67e8f9",
          baseDelta: 0,
          multDelta: 0,
          multFactor: shieldFactor,
          isShieldBreak: true
        });
      } else if (congruenceNear) {
        shieldFactor = secondCondMet ? 1.6 : 1.3;
        mult *= shieldFactor;
        steps.push({
          label: "\u6821\u51C6\u5668\xB7\u64E6\u8FB9\u7834\u76FE!",
          detail: `\u603B\u500D\u7387 \xD7${shieldFactor}`,
          color: "#6ee7b7",
          baseDelta: 0,
          multDelta: 0,
          multFactor: shieldFactor,
          isShieldBreak: true
        });
      }
    }
    const finalMult = Math.round(mult * 10) / 10;
    const defenseResults = [];
    let defenseFactor = 1;
    let defenseBrokenCount = 0;
    let defenseBlockedCount = 0;
    let regenTriggered = false;
    let regenAmount = 0;
    const primeFlag = isPrime(n);
    const compositeFlag = Number.isInteger(n) && n > 1 && !primeFlag;
    const shieldBrokenAny = congruenceExact || congruenceNear;
    for (const def of enemy.defenses ?? []) {
      const bf = def.blockFactor ?? 0.5;
      const redPct = Math.round((1 - bf) * 100);
      if (def.type === "composite_barrier") {
        if (primeFlag) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: "\u7D20\u6570\u51FB\u7A7F\u58C1\u5792!",
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u7834\u9664\u5408\u6570\u58C1\u5792!",
            detail: "\u7D20\u6570\u8D2F\u901A \xB7 \u514D\u9664\u51CF\u4F24",
            color: "#6ee7b7",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          defenseBlockedCount++;
          defenseFactor *= bf;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: bf,
            statusText: `\u58C1\u5792\u51CF\u4F24 -${redPct}%`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: `\u5408\u6570\u58C1\u5792\xB7\u51CF\u4F24 -${redPct}%`,
            detail: `\u975E\u7D20\u6570 \xB7 \u4F24\u5BB3 \xD7${bf}`,
            color: "#fb7185",
            baseDelta: 0,
            multDelta: 0,
            multFactor: bf,
            isDefenseBlock: true
          });
        }
      } else if (def.type === "prime_barrier") {
        if (compositeFlag) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: "\u5408\u6570\u51FB\u7A7F\u58C1\u5792!",
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u7834\u9664\u7D20\u6570\u58C1\u5792!",
            detail: "\u5408\u6570\u8D2F\u901A \xB7 \u514D\u9664\u51CF\u4F24",
            color: "#6ee7b7",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          defenseBlockedCount++;
          defenseFactor *= bf;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: bf,
            statusText: `\u58C1\u5792\u51CF\u4F24 -${redPct}%`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: `\u7D20\u6570\u58C1\u5792\xB7\u51CF\u4F24 -${redPct}%`,
            detail: `\u7D20\u6570/1 \u53D7\u963B \xB7 \u4F24\u5BB3 \xD7${bf}`,
            color: "#fb7185",
            baseDelta: 0,
            multDelta: 0,
            multFactor: bf,
            isDefenseBlock: true
          });
        }
      } else if (def.type === "parity_odd") {
        if (n % 2 === 1) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: "\u5947\u6570\u7834\u9664\u7ED3\u754C!",
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u7834\u9664\u5947\u6570\u7ED3\u754C!",
            detail: "\u5947\u6570\u8D2F\u901A \xB7 \u514D\u9664\u51CF\u4F24",
            color: "#6ee7b7",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          defenseBlockedCount++;
          defenseFactor *= bf;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: bf,
            statusText: `\u7ED3\u754C\u51CF\u4F24 -${redPct}%`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: `\u5947\u6570\u7ED3\u754C\xB7\u51CF\u4F24 -${redPct}%`,
            detail: `\u5076\u6570\u53D7\u963B \xB7 \u4F24\u5BB3 \xD7${bf}`,
            color: "#fb7185",
            baseDelta: 0,
            multDelta: 0,
            multFactor: bf,
            isDefenseBlock: true
          });
        }
      } else if (def.type === "parity_even") {
        if (n % 2 === 0) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: "\u5076\u6570\u7834\u9664\u7ED3\u754C!",
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u7834\u9664\u5076\u6570\u7ED3\u754C!",
            detail: "\u5076\u6570\u8D2F\u901A \xB7 \u514D\u9664\u51CF\u4F24",
            color: "#6ee7b7",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          defenseBlockedCount++;
          defenseFactor *= bf;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: bf,
            statusText: `\u7ED3\u754C\u51CF\u4F24 -${redPct}%`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: `\u5076\u6570\u7ED3\u754C\xB7\u51CF\u4F24 -${redPct}%`,
            detail: `\u5947\u6570\u53D7\u963B \xB7 \u4F24\u5BB3 \xD7${bf}`,
            color: "#fb7185",
            baseDelta: 0,
            multDelta: 0,
            multFactor: bf,
            isDefenseBlock: true
          });
        }
      } else if (def.type === "trait_trial") {
        const req = def.threshold ?? 2;
        if (activeProperties.length >= req) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: `\u901A\u8FC7\u8BD5\u70BC (${activeProperties.length}/${req})`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u901A\u8FC7\u7279\u5F81\u8BD5\u70BC!",
            detail: `\u6FC0\u6D3B ${activeProperties.length} \u9879 \xB7 \u514D\u9664\u51CF\u4F24`,
            color: "#6ee7b7",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          defenseBlockedCount++;
          defenseFactor *= bf;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: bf,
            statusText: `\u8BD5\u70BC\u672A\u8FC7 -${redPct}% (${activeProperties.length}/${req})`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: `\u7279\u5F81\u8BD5\u70BC\xB7\u51CF\u4F24 -${redPct}%`,
            detail: `\u4EC5 ${activeProperties.length}/${req} \u9879 \xB7 \u4F24\u5BB3 \xD7${bf}`,
            color: "#fb7185",
            baseDelta: 0,
            multDelta: 0,
            multFactor: bf,
            isDefenseBlock: true
          });
        }
      } else if (def.type === "value_barrier") {
        const req = def.threshold ?? 20;
        if (n >= req) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: `\u6570\u503C\u7A81\u7834 (${n} \u2265 ${req})`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u7834\u9664\u4F4E\u6570\u58C1\u5792!",
            detail: `${n} \u2265 ${req} \xB7 \u514D\u9664\u51CF\u4F24`,
            color: "#6ee7b7",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          defenseBlockedCount++;
          defenseFactor *= bf;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: bf,
            statusText: `\u6570\u503C\u8FC7\u5C0F -${redPct}% (${n}/${req})`,
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: `\u4F4E\u6570\u58C1\u5792\xB7\u51CF\u4F24 -${redPct}%`,
            detail: `${n} < ${req} \xB7 \u4F24\u5BB3 \xD7${bf}`,
            color: "#fb7185",
            baseDelta: 0,
            multDelta: 0,
            multFactor: bf,
            isDefenseBlock: true
          });
        }
      } else if (def.type === "congruence_regen") {
        const pct = def.regenPct ?? 0.08;
        const heal = Math.max(10, Math.round(enemy.maxHp * pct));
        if (shieldBrokenAny) {
          defenseBrokenCount++;
          defenseResults.push({
            state: def,
            countered: true,
            damageFactor: 1,
            statusText: "\u7834\u76FE\u963B\u65AD\u518D\u751F!",
            triggersRegen: false,
            regenAmount: 0
          });
          steps.push({
            label: "\u6253\u65AD\u540C\u4F59\u518D\u751F!",
            detail: "\u7834\u76FE\u963B\u65AD\u654C\u65B9\u56DE\u8840",
            color: "#fde068",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBreak: true
          });
        } else {
          regenTriggered = true;
          regenAmount += heal;
          defenseResults.push({
            state: def,
            countered: false,
            damageFactor: 1,
            statusText: `\u672A\u7834\u76FE \xB7 \u5C06\u56DE\u8840 +${heal}`,
            triggersRegen: true,
            regenAmount: heal
          });
          steps.push({
            label: "\u540C\u4F59\u518D\u751F\xB7\u9884\u8B66",
            detail: `\u672A\u7834\u76FE \xB7 \u654C\u65B9\u53D7\u51FB\u5C06\u56DE\u8840 +${heal}`,
            color: "#fb923c",
            baseDelta: 0,
            multDelta: 0,
            isDefenseBlock: true
          });
        }
      }
    }
    defenseFactor = Math.round(defenseFactor * 100) / 100;
    const totalDamage = Math.max(1, Math.round(base * finalMult * defenseFactor));
    return {
      craftedValue: n,
      expression: evalRes.expression,
      properties: activeProperties,
      droppedProperties,
      resonateLimited,
      congruenceExact,
      congruenceNear,
      secondCondMet,
      dualShieldBroken,
      steps,
      finalBase: base,
      preShieldMult,
      shieldFactor,
      finalMult,
      defenseResults,
      defenseFactor,
      defenseBrokenCount,
      defenseBlockedCount,
      regenTriggered,
      regenAmount,
      totalDamage,
      bonusCoins
    };
  }

  // src/data.ts
  var MODULES_CATALOG = [
    {
      id: "prime_amp",
      name: "\u7D20\u6570\u589E\u5E45\u5668",
      rarity: "\u7A00\u6709",
      cost: 6,
      description: "\u89E6\u53D1\u300C\u7D20\u6570\u300D\u7279\u5F81\u65F6\uFF0C\u653B\u51FB\u500D\u7387\u989D\u5916 +8.0\xD7\u3002",
      shortTag: "\u7D20\u6570 +8\xD7",
      accent: "#67e8f9"
    },
    {
      id: "mod_resonance",
      name: "\u540C\u4F59\u5171\u632F\u4EEA",
      rarity: "\u7A00\u6709",
      cost: 6,
      description: "\u51FB\u7834\u300C\u540C\u4F59\u62A4\u76FE\u300D\u65F6\u7834\u76FE\u500D\u7387\u5927\u5E45\u63D0\u5347\uFF08\u5355\u76FE 3\xD7 / \u53CC\u76FE\u5B8C\u5168\u7834\u76FE 4\xD7\uFF09\u3002",
      shortTag: "\u7834\u76FE\u589E\u5E45",
      accent: "#fde068"
    },
    {
      id: "palindrome_mirror",
      name: "\u56DE\u6587\u955C\u9762",
      rarity: "\u7A00\u6709",
      cost: 5,
      description: "\u89E6\u53D1\u300C\u56DE\u6587\u6570\u300D\u6216\u300C\u56DE\u6587\u7D20\u6570\u300D\u65F6\uFF0C\u5956\u52B1\u518D\u989D\u5916\u7ED3\u7B97\u4E00\u6B21\u3002",
      shortTag: "\u56DE\u6587\u53CC\u500D",
      accent: "#f472b6"
    },
    {
      id: "pythagorean_amp",
      name: "\u52FE\u80A1\u8C03\u8C10\u5668",
      rarity: "\u7A00\u6709",
      cost: 5,
      description: "\u89E6\u53D1\u300C\u52FE\u80A1\u5F26\u6570\u300D\u6216\u300C\u52FE\u80A1\u7D20\u6570\u300D\u65F6\uFF0C\u57FA\u7840 +18 \u4E14\u500D\u7387 +2.0\xD7\u3002",
      shortTag: "\u52FE\u80A1 +2\xD7",
      accent: "#38bdf8"
    },
    {
      id: "divisor_prism",
      name: "\u56E0\u5B50\u68F1\u955C",
      rarity: "\u7A00\u6709",
      cost: 6,
      description: "\u89E6\u53D1\u300C\u534A\u7D20\u6570 / \u9AD8\u5408\u6210\u6570 / \u5B8C\u5168\u6570 / \u4EB2\u548C\u6570\u300D\u65F6\uFF0C\u6BCF\u6B21\u989D\u5916 +2.2\xD7\u3002",
      shortTag: "\u56E0\u5B50 +2.2\xD7",
      accent: "#fcd34d"
    },
    {
      id: "easter_decoder",
      name: "\u5947\u8FF9\u89E3\u7801\u5668",
      rarity: "\u7A00\u6709",
      cost: 7,
      description: "\u89E6\u53D1\u4EFB\u610F\u300C\u4F20\u8BF4\u7EA7\u300D\u7279\u5F81\u65F6\uFF0C\u57FA\u7840 +45 \u4E14\u500D\u7387\u989D\u5916 +4.5\xD7\u3002",
      shortTag: "\u4F20\u8BF4 +4.5\xD7",
      accent: "#f472b6"
    },
    {
      id: "combo_dynamo",
      name: "\u8FDE\u51FB\u53D1\u7535\u673A",
      rarity: "\u7A00\u6709",
      cost: 5,
      description: "\u6BCF\u5C42\u8FDE\u51FB\u63D0\u4F9B\u7684\u500D\u7387\u52A0\u6210\u7FFB\u500D\uFF08\u7531 +0.5\xD7 \u63D0\u5347\u81F3 +1.0\xD7\uFF09\u3002",
      shortTag: "\u8FDE\u51FB\u53CC\u500D",
      accent: "#fb923c"
    },
    {
      id: "golden_ratio",
      name: "\u9EC4\u91D1\u6BD4\u4F8B\u4EEA",
      rarity: "\u7A00\u6709",
      cost: 5,
      description: "\u89E6\u53D1\u300C\u6590\u6CE2\u90A3\u5951\u6570\u300D\u6216\u300C2\u7684\u5E42\u300D\u65F6\uFF0C\u57FA\u7840\u4F24\u5BB3 +30 \u4E14\u500D\u7387 +2.5\xD7\u3002",
      shortTag: "\u9EC4\u91D1/\u5E42 +2.5\xD7",
      accent: "#fbbf24"
    },
    {
      id: "mod_calibrator",
      name: "\u4F59\u6570\u6821\u51C6\u5668",
      rarity: "\u7A00\u6709",
      cost: 5,
      description: "\u4E3B\u540C\u4F59\u4F59\u6570\u76F8\u5DEE \xB11 \u65F6\u4E5F\u53EF\u89E6\u53D1\u64E6\u8FB9\u7834\u76FE\uFF08\u7CBE\u51C6\u4ECD\u4E3A\u5168\u989D\u7834\u76FE\uFF09\u3002",
      shortTag: "\u4F59\u6570 \xB11 \u64E6\u8FB9",
      accent: "#6ee7b7"
    },
    {
      id: "narcissus_core",
      name: "\u4E09\u4F4D\u6570\u6838\u5FC3",
      rarity: "\u666E\u901A",
      cost: 4,
      description: "\u51D1\u51FA\u7684\u6700\u7EC8\u6570\u503C\u4E3A 3 \u4F4D\u6570 (100\u2013999) \u65F6\uFF0C\u57FA\u7840\u4F24\u5BB3 +28\u3002",
      shortTag: "\u4E09\u4F4D\u6570 +28",
      accent: "#a78bfa"
    },
    {
      id: "high_digit_boost",
      name: "\u9AD8\u4F4D\u6570\u52A0\u6210",
      rarity: "\u666E\u901A",
      cost: 3,
      description: "\u51D1\u51FA\u7684\u6700\u7EC8\u6570\u503C \u2265 100 \u65F6\uFF0C\u57FA\u7840\u4F24\u5BB3 +20 \u4E14\u500D\u7387 +0.8\xD7\u3002",
      shortTag: "\u2265100 \u589E\u5E45",
      accent: "#6ee7b7"
    },
    {
      id: "geometry_resonator",
      name: "\u51E0\u4F55\u5171\u9E23\u5668",
      rarity: "\u666E\u901A",
      cost: 4,
      description: "\u4EFB\u610F\u300C\u52FE\u80A1\u4E0E\u51E0\u4F55\u7C7B\u300D\u7279\u5F81\u6BCF\u6B21\u89E6\u53D1\u989D\u5916 +1.2\xD7\u3002",
      shortTag: "\u51E0\u4F55 +1.2\xD7",
      accent: "#93c5fd"
    },
    {
      id: "chain_catalyst",
      name: "\u8FDE\u7B97\u50AC\u5316\u5242",
      rarity: "\u666E\u901A",
      cost: 4,
      description: "\u5355\u6B21\u51FA\u724C\u4F7F\u7528 \u2265 3 \u5F20\u624B\u724C\u65F6\uFF0C\u57FA\u7840\u4F24\u5BB3 +24 \u4E14\u500D\u7387 +1.5\xD7\u3002",
      shortTag: "\u22653\u724C\u589E\u5E45",
      accent: "#fbbf24"
    },
    {
      id: "concat_overclock",
      name: "\u62FC\u63A5\u8D85\u9891\u5668",
      rarity: "\u666E\u901A",
      cost: 4,
      description: "\u4F7F\u7528\u300C\u62FC\u63A5 (\u2016)\u300D\u724C\u5408\u6210\u6570\u503C\u65F6\uFF0C\u500D\u7387\u989D\u5916 +2.2\xD7\u3002",
      shortTag: "\u62FC\u63A5 +2.2\xD7",
      accent: "#38bdf8"
    },
    {
      id: "happy_harshad_amp",
      name: "\u5FEB\u4E50\u653E\u5927\u5668",
      rarity: "\u666E\u901A",
      cost: 3,
      description: "\u89E6\u53D1\u300C\u5FEB\u4E50\u6570\u300D\u6216\u300C\u54C8\u6C99\u5FB7\u6570\u300D\u65F6\uFF0C\u500D\u7387 +1.8\xD7 \u5E76\u989D\u5916\u83B7\u5F97 1 \u7C89\u7B14\u5E01\u3002",
      shortTag: "\u5FEB\u4E50/\u54C8\u6C99\u5FB7+\u5E01",
      accent: "#fda4af"
    },
    {
      id: "buffer_register",
      name: "\u5BB9\u9519\u7F13\u51B2\u533A",
      rarity: "\u666E\u901A",
      cost: 4,
      description: "\u6BCF\u56DE\u5408\u5F00\u59CB\u65F6\u989D\u5916\u83B7\u5F97 +1 \u6B21\u51FA\u724C\u6B21\u6570\u4E0E +1 \u6B21\u5F03\u724C\u6B21\u6570\u3002",
      shortTag: "+1\u51FA\u724C +1\u5F03\u724C",
      accent: "#f3f1e6"
    }
  ];
  function makeDefenseState(type, threshold = 2, blockFactor = 0.5, regenPct = 0.08) {
    const redPct = Math.round((1 - blockFactor) * 100);
    const healPct = Math.round(regenPct * 100);
    switch (type) {
      case "composite_barrier":
        return {
          type,
          name: "\u5408\u6570\u58C1\u5792",
          shortDesc: `\u9700\u300C\u7D20\u6570\u300D\u51FB\u7A7F\uFF0C\u975E\u7D20\u6570\u4F24\u5BB3 -${redPct}%`,
          blockFactor,
          accent: "#67e8f9"
        };
      case "prime_barrier":
        return {
          type,
          name: "\u7D20\u6570\u58C1\u5792",
          shortDesc: `\u9700\u300C\u5408\u6570\u300D\u51FB\u7A7F\uFF0C\u7D20\u6570/1 \u4F24\u5BB3 -${redPct}%`,
          blockFactor,
          accent: "#a78bfa"
        };
      case "parity_odd":
        return {
          type,
          name: "\u5947\u6570\u7ED3\u754C",
          shortDesc: `\u9700\u300C\u5947\u6570\u300D\u7834\u9664\uFF0C\u5076\u6570\u4F24\u5BB3 -${redPct}%`,
          blockFactor,
          accent: "#fbbf24"
        };
      case "parity_even":
        return {
          type,
          name: "\u5076\u6570\u7ED3\u754C",
          shortDesc: `\u9700\u300C\u5076\u6570\u300D\u7834\u9664\uFF0C\u5947\u6570\u4F24\u5BB3 -${redPct}%`,
          blockFactor,
          accent: "#34d399"
        };
      case "trait_trial":
        return {
          type,
          name: `\u7279\u5F81\u8BD5\u70BC \u2265${threshold}`,
          shortDesc: `\u9700\u89E6\u53D1 \u2265${threshold} \u9879\u7279\u5F81\uFF0C\u4E0D\u8DB3\u4F24\u5BB3 -${redPct}%`,
          threshold,
          blockFactor,
          accent: "#f472b6"
        };
      case "value_barrier":
        return {
          type,
          name: `\u4F4E\u6570\u58C1\u5792 \u2265${threshold}`,
          shortDesc: `\u9700\u70BC\u6210 \u2265${threshold} \u7684\u6574\u6570\uFF0C\u8FC7\u5C0F\u4F24\u5BB3 -${redPct}%`,
          threshold,
          blockFactor,
          accent: "#fb7185"
        };
      case "congruence_regen":
        return {
          type,
          name: "\u540C\u4F59\u518D\u751F",
          shortDesc: `\u672A\u7834\u76FE\u53D7\u51FB\u56DE\u590D ${healPct}% \u751F\u547D\uFF0C\u7834\u76FE\u53EF\u963B\u65AD`,
          regenPct,
          accent: "#fb923c"
        };
    }
  }
  function syncEnemyDefenses(enemy) {
    const staticList = enemy.staticDefenses ?? [];
    if (enemy.defenseCycle && enemy.defenseCycle.length > 0) {
      const idx = (enemy.defenseCycleIndex ?? 0) % enemy.defenseCycle.length;
      enemy.defenseCycleIndex = idx;
      enemy.defenses = [...staticList, enemy.defenseCycle[idx]];
    } else {
      enemy.defenses = [...staticList];
    }
    return enemy;
  }
  function rotateEnemyDefense(enemy) {
    if (!enemy.defenseCycle || enemy.defenseCycle.length <= 1) return null;
    enemy.defenseCycleIndex = ((enemy.defenseCycleIndex ?? 0) + 1) % enemy.defenseCycle.length;
    syncEnemyDefenses(enemy);
    return enemy.defenseCycle[enemy.defenseCycleIndex];
  }
  function getNextRotatingDefense(enemy) {
    if (!enemy.defenseCycle || enemy.defenseCycle.length <= 1) return null;
    const nextIdx = ((enemy.defenseCycleIndex ?? 0) + 1) % enemy.defenseCycle.length;
    return enemy.defenseCycle[nextIdx];
  }
  var ENEMY_ROUNDS = [
    {
      round: 1,
      name: "\u96F6\u53F7\u54E8\u5175",
      tag: "\u7B2C 1 \u5173 \xB7 \u7B97\u672F\u95E8\u536B",
      maxHp: 150,
      modBase: 3,
      modTarget: 1,
      defenses: [],
      rewardCoins: 4,
      sigilType: "triangle"
    },
    {
      round: 2,
      name: "\u4E94\u91CD\u9501\u536B",
      tag: "\u7B2C 2 \u5173 \xB7 \u5947\u6570\u7ED3\u754C",
      maxHp: 360,
      modBase: 5,
      modTarget: 3,
      staticDefenses: [makeDefenseState("parity_odd", 2, 0.5)],
      defenses: [makeDefenseState("parity_odd", 2, 0.5)],
      rewardCoins: 5,
      sigilType: "pentagon"
    },
    {
      round: 3,
      name: "\u56DB\u65B9\u77E9\u9635",
      tag: "\u7B2C 3 \u5173 \xB7 \u7D20\u6570\u58C1\u5792",
      maxHp: 720,
      modBase: 4,
      modTarget: 1,
      staticDefenses: [makeDefenseState("prime_barrier", 2, 0.5)],
      defenses: [makeDefenseState("prime_barrier", 2, 0.5)],
      rewardCoins: 6,
      sigilType: "square"
    },
    {
      round: 4,
      name: "\u4E03\u9636\u87BA\u65CB",
      tag: "\u7B2C 4 \u5173 \xB7 \u5408\u6570\u58C1\u5792",
      maxHp: 1400,
      modBase: 7,
      modTarget: 2,
      staticDefenses: [makeDefenseState("composite_barrier", 2, 0.5)],
      defenses: [makeDefenseState("composite_barrier", 2, 0.5)],
      rewardCoins: 7,
      sigilType: "spiral"
    },
    {
      round: 5,
      name: "\u4E5D\u8FDE\u5E7D\u5F71",
      tag: "\u7B2C 5 \u5173 \u7CBE\u82F1 \xB7 \u8BD5\u70BC\u58C1\u5792",
      maxHp: 2800,
      modBase: 6,
      modTarget: 1,
      secondCond: {
        type: "minValue",
        threshold: 25,
        label: "\u4E14 \u6570\u503C \u2265 25"
      },
      staticDefenses: [makeDefenseState("trait_trial", 2, 0.45), makeDefenseState("value_barrier", 15, 0.45)],
      defenses: [makeDefenseState("trait_trial", 2, 0.45), makeDefenseState("value_barrier", 15, 0.45)],
      rewardCoins: 9,
      sigilType: "nonagon",
      isBoss: true
    },
    {
      round: 6,
      name: "\u54E5\u5FB7\u5DF4\u8D6B\u77E9\u9635",
      tag: "\u7B2C 6 \u5173 \u9996\u9886 \xB7 \u59FF\u6001\u8F6E\u6362",
      maxHp: 4400,
      modBase: 11,
      modTarget: 5,
      secondCond: {
        type: "minProps",
        threshold: 2,
        label: "\u4E14 \u89E6\u53D1 \u2265 2 \u9879\u7279\u5F81"
      },
      staticDefenses: [makeDefenseState("congruence_regen", 2, 0.4, 0.1)],
      defenseCycle: [
        makeDefenseState("composite_barrier", 2, 0.4),
        makeDefenseState("parity_even", 2, 0.4),
        makeDefenseState("trait_trial", 2, 0.4)
      ],
      defenseCycleIndex: 0,
      defenses: [makeDefenseState("congruence_regen", 2, 0.4, 0.1), makeDefenseState("composite_barrier", 2, 0.4)],
      rewardCoins: 11,
      sigilType: "matrix",
      isBoss: true
    },
    {
      round: 7,
      name: "\u8D39\u9A6C\u54E8\u5854",
      tag: "\u7B2C 7 \u5173 \xB7 \u518D\u751F\u538B\u5236",
      maxHp: 7200,
      modBase: 7,
      modTarget: 3,
      secondCond: {
        type: "mod2",
        modBase: 2,
        modTarget: 1,
        label: "\u4E14 \u2261 1 (mod 2, \u5947\u6570)"
      },
      staticDefenses: [
        makeDefenseState("congruence_regen", 2, 0.4, 0.12),
        makeDefenseState("value_barrier", 25, 0.4)
      ],
      defenses: [
        makeDefenseState("congruence_regen", 2, 0.4, 0.12),
        makeDefenseState("value_barrier", 25, 0.4)
      ],
      rewardCoins: 11,
      sigilType: "pentagon"
    },
    {
      round: 8,
      name: "\u6B27\u62C9\u6F29\u6DA1",
      tag: "\u7B2C 8 \u5173 \xB7 \u53CC\u91CD\u9632\u7EBF",
      maxHp: 11500,
      modBase: 9,
      modTarget: 4,
      secondCond: {
        type: "minValue",
        threshold: 50,
        label: "\u4E14 \u6570\u503C \u2265 50"
      },
      staticDefenses: [
        makeDefenseState("prime_barrier", 2, 0.35),
        makeDefenseState("parity_even", 2, 0.35)
      ],
      defenseCycle: [
        makeDefenseState("trait_trial", 3, 0.35),
        makeDefenseState("value_barrier", 30, 0.35)
      ],
      defenseCycleIndex: 0,
      defenses: [
        makeDefenseState("prime_barrier", 2, 0.35),
        makeDefenseState("parity_even", 2, 0.35),
        makeDefenseState("trait_trial", 3, 0.35)
      ],
      rewardCoins: 12,
      sigilType: "spiral"
    },
    {
      round: 9,
      name: "\u5361\u666E\u96F7\u5361\u5C14\u9B54\u65B9",
      tag: "\u7B2C 9 \u5173 \xB7 \u4E09\u91CD\u8BD5\u70BC",
      maxHp: 18e3,
      modBase: 12,
      modTarget: 7,
      secondCond: {
        type: "minProps",
        threshold: 3,
        label: "\u4E14 \u89E6\u53D1 \u2265 3 \u9879\u7279\u5F81"
      },
      staticDefenses: [
        makeDefenseState("trait_trial", 3, 0.35),
        makeDefenseState("congruence_regen", 2, 0.35, 0.12),
        makeDefenseState("value_barrier", 35, 0.35)
      ],
      defenses: [
        makeDefenseState("trait_trial", 3, 0.35),
        makeDefenseState("congruence_regen", 2, 0.35, 0.12),
        makeDefenseState("value_barrier", 35, 0.35)
      ],
      rewardCoins: 13,
      sigilType: "square"
    },
    {
      round: 10,
      name: "\u62C9\u9A6C\u52AA\u91D1\u6838\u5FC3",
      tag: "\u7B2C 10 \u5173 \u9996\u9886 \xB7 \u7EC8\u7109\u77E9\u9635",
      maxHp: 28e3,
      modBase: 13,
      modTarget: 5,
      secondCond: {
        type: "minProps",
        threshold: 3,
        label: "\u4E14 \u89E6\u53D1 \u2265 3 \u9879\u7279\u5F81"
      },
      staticDefenses: [
        makeDefenseState("congruence_regen", 2, 0.3, 0.14),
        makeDefenseState("value_barrier", 35, 0.3)
      ],
      defenseCycle: [
        makeDefenseState("composite_barrier", 2, 0.3),
        makeDefenseState("trait_trial", 3, 0.3),
        makeDefenseState("parity_odd", 2, 0.3)
      ],
      defenseCycleIndex: 0,
      defenses: [
        makeDefenseState("congruence_regen", 2, 0.3, 0.14),
        makeDefenseState("value_barrier", 35, 0.3),
        makeDefenseState("composite_barrier", 2, 0.3)
      ],
      rewardCoins: 16,
      sigilType: "matrix",
      isBoss: true
    }
  ];
  function createEnemyForRound(round) {
    if (round <= ENEMY_ROUNDS.length) {
      const base = ENEMY_ROUNDS[round - 1];
      const copy = {
        ...base,
        secondCond: base.secondCond ? { ...base.secondCond } : void 0,
        staticDefenses: base.staticDefenses ? base.staticDefenses.map((d) => ({ ...d })) : void 0,
        defenseCycle: base.defenseCycle ? base.defenseCycle.map((d) => ({ ...d })) : void 0,
        defenses: base.defenses.map((d) => ({ ...d }))
      };
      return syncEnemyDefenses(copy);
    }
    const endlessIndex = round - ENEMY_ROUNDS.length;
    const bases = [7, 9, 11, 13, 15, 17, 19, 23];
    const modBase = bases[(round - 1) % bases.length];
    const modTarget = (round * 5 + 3) % modBase;
    const isBoss = round % 5 === 0;
    const sigils = ["triangle", "pentagon", "square", "spiral", "nonagon", "matrix"];
    let secondCond;
    const pattern = round % 3;
    if (pattern === 0) {
      const minProps = round >= 15 ? 4 : 3;
      secondCond = {
        type: "minProps",
        threshold: minProps,
        label: `\u4E14 \u89E6\u53D1 \u2265 ${minProps} \u9879\u7279\u5F81`
      };
    } else if (pattern === 1) {
      const threshold = Math.min(250, 70 + endlessIndex * 20);
      secondCond = {
        type: "minValue",
        threshold,
        label: `\u4E14 \u6570\u503C \u2265 ${threshold}`
      };
    } else {
      const mod2Base = modBase % 2 === 0 ? 3 : 2;
      const mod2Target = round % mod2Base;
      const hint = mod2Base === 2 ? mod2Target === 1 ? ", \u5947\u6570" : ", \u5076\u6570" : "";
      secondCond = {
        type: "mod2",
        modBase: mod2Base,
        modTarget: mod2Target,
        label: `\u4E14 \u2261 ${mod2Target} (mod ${mod2Base}${hint})`
      };
    }
    const forcesEven = secondCond.type === "mod2" && secondCond.modBase === 2 && secondCond.modTarget === 0;
    const forcesOdd = secondCond.type === "mod2" && secondCond.modBase === 2 && secondCond.modTarget === 1;
    const trialReq = round >= 15 ? 4 : 3;
    const valReq = Math.min(100, 35 + endlessIndex * 8);
    const blockFactor = round >= 15 ? 0.25 : 0.3;
    const regenPct = round >= 15 ? 0.18 : 0.15;
    let staticDefenses = [];
    let defenseCycle;
    if (isBoss) {
      staticDefenses = [
        makeDefenseState("congruence_regen", 2, blockFactor, regenPct),
        makeDefenseState("value_barrier", valReq, blockFactor)
      ];
      if (forcesEven) {
        defenseCycle = [
          makeDefenseState("prime_barrier", 2, blockFactor),
          makeDefenseState("parity_even", 2, blockFactor),
          makeDefenseState("trait_trial", trialReq, blockFactor)
        ];
      } else if (forcesOdd) {
        defenseCycle = [
          makeDefenseState("composite_barrier", 2, blockFactor),
          makeDefenseState("parity_odd", 2, blockFactor),
          makeDefenseState("trait_trial", trialReq, blockFactor)
        ];
      } else {
        defenseCycle = [
          makeDefenseState("composite_barrier", 2, blockFactor),
          makeDefenseState("prime_barrier", 2, blockFactor),
          makeDefenseState("trait_trial", trialReq, blockFactor)
        ];
      }
    } else {
      const defVariant = round % 4;
      if (defVariant === 0) {
        staticDefenses = forcesEven ? [
          makeDefenseState("prime_barrier", 2, blockFactor),
          makeDefenseState("parity_even", 2, blockFactor),
          makeDefenseState("value_barrier", valReq, blockFactor)
        ] : [
          makeDefenseState("composite_barrier", 2, blockFactor),
          makeDefenseState("parity_odd", 2, blockFactor),
          makeDefenseState("value_barrier", valReq, blockFactor)
        ];
      } else if (defVariant === 1) {
        staticDefenses = [
          makeDefenseState("trait_trial", trialReq, blockFactor),
          makeDefenseState("congruence_regen", 2, blockFactor, regenPct),
          makeDefenseState("value_barrier", valReq, blockFactor)
        ];
      } else if (defVariant === 2) {
        staticDefenses = [makeDefenseState("congruence_regen", 2, blockFactor, regenPct)];
        defenseCycle = forcesEven ? [
          makeDefenseState("prime_barrier", 2, blockFactor),
          makeDefenseState("trait_trial", trialReq, blockFactor)
        ] : [
          makeDefenseState("composite_barrier", 2, blockFactor),
          makeDefenseState("parity_even", 2, blockFactor)
        ];
      } else {
        staticDefenses = [
          makeDefenseState(forcesEven ? "parity_even" : "parity_odd", 2, blockFactor),
          makeDefenseState("congruence_regen", 2, blockFactor, regenPct)
        ];
        defenseCycle = [
          makeDefenseState("trait_trial", trialReq, blockFactor),
          makeDefenseState("value_barrier", valReq, blockFactor)
        ];
      }
    }
    const hpScale = Math.pow(1.42, endlessIndex) * (1 + endlessIndex * 0.04) * (isBoss ? 1.25 : 1);
    const enemy = {
      round,
      name: isBoss ? `\u6DF7\u6C8C\u7B97\u6838 MK-${endlessIndex}` : `\u9AD8\u9636\u540C\u4F59\u4F53 #${round}`,
      tag: isBoss ? `\u7B2C ${round} \u5173 \u9996\u9886 \xB7 \u65E0\u9650\u6F14\u8FDB` : `\u7B2C ${round} \u5173 \xB7 \u65E0\u9650\u6F14\u8FDB`,
      maxHp: Math.round(28e3 * hpScale),
      modBase,
      modTarget,
      secondCond,
      staticDefenses,
      defenseCycle,
      defenseCycleIndex: 0,
      defenses: [],
      rewardCoins: 12 + Math.min(10, Math.floor(endlessIndex / 2)) + (isBoss ? 3 : 0),
      sigilType: sigils[(round - 1) % sigils.length],
      isBoss
    };
    return syncEnemyDefenses(enemy);
  }
  var cardUidCounter = 1;
  function nextId() {
    return `c_${cardUidCounter++}`;
  }
  function createNumberCard(value) {
    const isSpecial = value >= 10;
    return {
      id: nextId(),
      kind: "number",
      value,
      label: String(value),
      subLabel: isSpecial ? "\u590D\u5408\u6570" : "\u6570\u5B57"
    };
  }
  function createOperatorCard(op) {
    const labels = {
      "+": "+",
      "-": "\u2212",
      "\xD7": "\xD7",
      concat: "\u62FC\u63A5"
    };
    const subs = {
      "+": "\u52A0\u6CD5",
      "-": "\u51CF\u6CD5",
      "\xD7": "\u4E58\u6CD5",
      concat: "\u70BC\u91D1\u62FC\u63A5"
    };
    return {
      id: nextId(),
      kind: "operator",
      value: 0,
      operator: op,
      label: labels[op],
      subLabel: subs[op]
    };
  }
  function buildStartingDeck() {
    const deck = [];
    const digitCounts = {
      0: 2,
      1: 4,
      2: 3,
      3: 4,
      4: 2,
      5: 3,
      6: 2,
      7: 3,
      8: 2,
      9: 2
    };
    for (const [dStr, count] of Object.entries(digitCounts)) {
      const d = Number(dStr);
      for (let i = 0; i < count; i++) deck.push(createNumberCard(d));
    }
    const specials = [10, 11, 12, 13, 14, 15, 17, 19, 25, 28, 36, 37, 45, 50, 100];
    for (const v of specials) {
      deck.push(createNumberCard(v));
    }
    const ops = [
      ["+", 5],
      ["-", 4],
      ["\xD7", 4],
      ["concat", 6]
    ];
    for (const [op, count] of ops) {
      for (let i = 0; i < count; i++) deck.push(createOperatorCard(op));
    }
    return shuffleArray(deck);
  }
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // src/platform.ts
  var memFallback = /* @__PURE__ */ new Map();
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestRound: 1,
    discoveredProps: []
  };
  async function storageGet(key, fallback) {
    try {
      const pf = window.pillowfort?.storage;
      if (pf) {
        const val = await Promise.race([
          pf.get(key, fallback),
          new Promise((resolve) => setTimeout(() => resolve(fallback), 350))
        ]);
        return val ?? fallback;
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(`cc_${key}`);
      if (raw !== null) return JSON.parse(raw);
    } catch {
    }
    return memFallback.has(key) ? memFallback.get(key) : fallback;
  }
  async function storageSet(key, value) {
    memFallback.set(key, value);
    try {
      const pf = window.pillowfort?.storage;
      if (pf) {
        await pf.set(key, value);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(`cc_${key}`, JSON.stringify(value));
    } catch {
    }
  }
  async function loadRecords() {
    const highScore = await storageGet("high_score", 0);
    const bestRound = await storageGet("best_round", 1);
    const discoveredProps = await storageGet("discovered_props", []);
    return {
      highScore: Number.isFinite(highScore) ? highScore : DEFAULT_RECORDS.highScore,
      bestRound: Number.isFinite(bestRound) ? bestRound : DEFAULT_RECORDS.bestRound,
      discoveredProps: Array.isArray(discoveredProps) ? discoveredProps : []
    };
  }
  async function saveRecords(records) {
    await Promise.all([
      storageSet("high_score", records.highScore),
      storageSet("best_round", records.bestRound),
      storageSet("discovered_props", records.discoveredProps)
    ]);
  }

  // src/main.ts
  var HAND_SIZE = 8;
  var MAX_SELECT = 5;
  var MAX_MODULES = 5;
  var BASE_PLAYS = 4;
  var BASE_DISCARDS = 3;
  var RARITY_COLOR = {
    \u666E\u901A: "#b3c0b8",
    \u8FDB\u9636: "#67e8f9",
    \u7A00\u6709: "#a78bfa",
    \u4F20\u8BF4: "#fde068"
  };
  var ChalkboardCipherGame = class {
    fx;
    phase = "title";
    paused = false;
    round = 1;
    score = 0;
    coins = 3;
    combo = 0;
    overclockLevel = 0;
    bestSingleHit = 0;
    enemy = createEnemyForRound(1);
    enemyHp = this.enemy.maxHp;
    deck = [];
    discardPile = [];
    hand = [];
    selectedIds = [];
    playsLeft = BASE_PLAYS;
    discardsLeft = BASE_DISCARDS;
    modules = [];
    shopOffers = [];
    activeGuideCat = "all";
    records = {
      highScore: 0,
      bestRound: 1,
      discoveredProps: []
    };
    runDiscoveredProps = /* @__PURE__ */ new Set();
    // Resolving cascade state (driven by game time for deterministic sim())
    resolveTimer = 0;
    resolveIndex = 0;
    attackApplied = false;
    activeBreakdown = null;
    pendingRoundClear = false;
    pendingDefeat = false;
    // DOM references
    el = {
      roundPill: document.getElementById("round-pill"),
      coinPill: document.getElementById("coin-pill"),
      scorePill: document.getElementById("score-pill"),
      comboPill: document.getElementById("combo-pill"),
      modulesStrip: document.getElementById("modules-strip"),
      enemyTag: document.getElementById("enemy-tag"),
      enemyHpText: document.getElementById("enemy-hp-text"),
      enemyName: document.getElementById("enemy-name"),
      enemyHpBar: document.getElementById("enemy-hp-bar"),
      enemySigilWrap: document.getElementById("enemy-sigil-wrap"),
      enemySigil: document.getElementById("enemy-sigil"),
      shieldBox: document.getElementById("shield-box"),
      shieldTitle: document.getElementById("shield-title"),
      shieldCond: document.getElementById("shield-cond"),
      shieldSecond: document.getElementById("shield-second"),
      shieldHint: document.getElementById("shield-hint"),
      defenseStates: document.getElementById("defense-states"),
      selectionCount: document.getElementById("selection-count"),
      formulaSlots: document.getElementById("formula-slots"),
      formulaEquals: document.getElementById("formula-equals"),
      previewMod: document.getElementById("preview-mod"),
      previewTraits: document.getElementById("preview-traits"),
      previewDefense: document.getElementById("preview-defense"),
      previewCalc: document.getElementById("preview-calc"),
      scannerIdle: document.getElementById("scanner-idle"),
      scannerPills: document.getElementById("scanner-pills"),
      scannerTotal: document.getElementById("scanner-total"),
      playsChip: document.getElementById("plays-chip"),
      discardsChip: document.getElementById("discards-chip"),
      deckChip: document.getElementById("deck-chip"),
      handCards: document.getElementById("hand-cards"),
      btnClear: document.getElementById("btn-clear"),
      btnDiscard: document.getElementById("btn-discard"),
      btnPlay: document.getElementById("btn-play"),
      btnRules: document.getElementById("btn-rules"),
      btnGuide: document.getElementById("btn-guide"),
      btnMute: document.getElementById("btn-mute"),
      btnRestart: document.getElementById("btn-restart"),
      overlayTitle: document.getElementById("overlay-title"),
      btnStart: document.getElementById("btn-start"),
      btnTitleRules: document.getElementById("btn-title-rules"),
      btnTitleGuide: document.getElementById("btn-title-guide"),
      titleBest: document.getElementById("title-best"),
      overlayShop: document.getElementById("overlay-shop"),
      shopSubtitle: document.getElementById("shop-subtitle"),
      shopWallet: document.getElementById("shop-wallet"),
      shopOwnedList: document.getElementById("shop-owned-list"),
      shopOffers: document.getElementById("shop-offers"),
      shopOverclockTitle: document.getElementById("shop-overclock-title"),
      btnShopOverclock: document.getElementById("btn-shop-overclock"),
      btnShopReroll: document.getElementById("btn-shop-reroll"),
      btnShopNext: document.getElementById("btn-shop-next"),
      overlayRules: document.getElementById("overlay-rules"),
      btnCloseRules: document.getElementById("btn-close-rules"),
      overlayGuide: document.getElementById("overlay-guide"),
      btnCloseGuide: document.getElementById("btn-close-guide"),
      guideProgress: document.getElementById("guide-progress"),
      guideTabs: document.getElementById("guide-tabs"),
      guideGrid: document.getElementById("guide-grid"),
      overlayEnd: document.getElementById("overlay-end"),
      endBadge: document.getElementById("end-badge"),
      endTitle: document.getElementById("end-title"),
      endSubtitle: document.getElementById("end-subtitle"),
      endStats: document.getElementById("end-stats"),
      btnPlayAgain: document.getElementById("btn-play-again"),
      tooltip: document.getElementById("tooltip")
    };
    constructor() {
      const bgCanvas = document.getElementById("fx-canvas");
      const fxCanvas = document.getElementById("particles-canvas");
      this.fx = new ChalkCanvas(bgCanvas, fxCanvas);
      this.bindEvents();
      this.setupInitialPreviewBoard();
      this.registerGlobalHandle();
      void this.initAsync();
    }
    async initAsync() {
      try {
        await document.fonts.ready;
      } catch {
      }
      this.records = await loadRecords();
      for (const p of this.records.discoveredProps) {
        this.runDiscoveredProps.add(p);
      }
      this.el.titleBest.textContent = `\u5386\u53F2\u6700\u9AD8\u5206: ${this.records.highScore} \xB7 \u6700\u9AD8\u5173\u5361: \u7B2C ${this.records.bestRound} \u5173`;
      this.renderGuide();
    }
    setupInitialPreviewBoard() {
      this.round = 1;
      this.enemy = createEnemyForRound(1);
      this.enemyHp = this.enemy.maxHp;
      this.deck = buildStartingDeck();
      this.hand = [];
      this.drawUpToHandSize();
      this.renderAll();
    }
    bindEvents() {
      window.addEventListener("resize", () => this.fx.resize());
      const unlockAudio = () => audio.unlock();
      window.addEventListener("pointerdown", unlockAudio, { once: true });
      window.addEventListener("keydown", unlockAudio, { once: true });
      this.el.btnStart.addEventListener("click", () => {
        audio.unlock();
        audio.play("tap");
        this.startNewRun();
      });
      this.el.btnTitleRules.addEventListener("click", () => {
        audio.unlock();
        audio.play("tap");
        this.openRules();
      });
      this.el.btnRules.addEventListener("click", () => {
        audio.play("tap");
        this.openRules();
      });
      this.el.btnCloseRules.addEventListener("click", () => {
        audio.play("tap");
        this.el.overlayRules.classList.remove("active");
      });
      this.el.btnTitleGuide.addEventListener("click", () => {
        audio.unlock();
        audio.play("tap");
        this.openGuide();
      });
      this.el.btnGuide.addEventListener("click", () => {
        audio.play("tap");
        this.openGuide();
      });
      this.el.btnCloseGuide.addEventListener("click", () => {
        audio.play("tap");
        this.el.overlayGuide.classList.remove("active");
      });
      this.el.guideTabs.addEventListener("click", (e) => {
        const btn = e.target.closest(".guide-tab");
        if (!btn) return;
        const cat = btn.dataset.cat ?? "all";
        this.activeGuideCat = cat;
        this.el.guideTabs.querySelectorAll(".guide-tab").forEach((t) => {
          t.classList.toggle("active", t === btn);
        });
        audio.play("tap");
        this.renderGuide();
      });
      this.el.btnMute.addEventListener("click", () => {
        audio.unlock();
        const muted = audio.toggleMute();
        this.el.btnMute.textContent = muted ? "\u97F3\u6548: \u5173" : "\u97F3\u6548: \u5F00";
      });
      this.el.btnRestart.addEventListener("click", () => {
        audio.play("erase");
        this.startNewRun();
      });
      this.el.btnClear.addEventListener("click", () => this.clearSelection());
      this.el.btnDiscard.addEventListener("click", () => this.discardSelected());
      this.el.btnPlay.addEventListener("click", () => this.playSelected());
      this.el.btnShopOverclock.addEventListener("click", () => this.buyOverclock());
      this.el.btnShopReroll.addEventListener("click", () => this.rerollShop());
      this.el.btnShopNext.addEventListener("click", () => this.advanceToNextRound());
      this.el.btnPlayAgain.addEventListener("click", () => {
        audio.play("tap");
        this.el.overlayEnd.classList.remove("active");
        this.startNewRun();
      });
      this.el.overlayGuide.addEventListener("click", (e) => {
        if (e.target === this.el.overlayGuide) {
          this.el.overlayGuide.classList.remove("active");
        }
      });
      this.el.overlayRules.addEventListener("click", (e) => {
        if (e.target === this.el.overlayRules) {
          this.el.overlayRules.classList.remove("active");
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.el.overlayRules.classList.contains("active")) {
          if (e.key === "Escape" || e.key.toLowerCase() === "r") {
            this.el.overlayRules.classList.remove("active");
          }
          return;
        }
        if (this.el.overlayGuide.classList.contains("active")) {
          if (e.key === "Escape" || e.key.toLowerCase() === "g") {
            this.el.overlayGuide.classList.remove("active");
          }
          return;
        }
        if (this.phase === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            audio.unlock();
            this.startNewRun();
          }
          return;
        }
        if (this.phase !== "playing") return;
        if (e.key >= "1" && e.key <= "8") {
          const idx = Number(e.key) - 1;
          this.selectCardIndex(idx);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.playSelected();
        } else if (e.key === "Backspace" || e.key.toLowerCase() === "d") {
          e.preventDefault();
          this.discardSelected();
        } else if (e.key === "Escape" || e.key.toLowerCase() === "c") {
          this.clearSelection();
        } else if (e.key.toLowerCase() === "g") {
          this.openGuide();
        } else if (e.key.toLowerCase() === "r") {
          this.openRules();
        }
      });
    }
    startNewRun() {
      this.el.overlayTitle.classList.remove("active");
      this.el.overlayShop.classList.remove("active");
      this.el.overlayEnd.classList.remove("active");
      this.el.overlayGuide.classList.remove("active");
      this.el.overlayRules.classList.remove("active");
      this.phase = "playing";
      this.round = 1;
      this.score = 0;
      this.coins = 3;
      this.combo = 0;
      this.overclockLevel = 0;
      this.bestSingleHit = 0;
      this.modules = [];
      this.selectedIds = [];
      this.activeBreakdown = null;
      this.pendingRoundClear = false;
      this.pendingDefeat = false;
      this.startRound(1);
      const rect = this.el.enemySigilWrap.getBoundingClientRect();
      this.fx.spawnChalkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, "#fde068", 24, 150);
    }
    startRound(roundNum) {
      this.round = roundNum;
      const baseEnemy = createEnemyForRound(roundNum);
      this.enemy = baseEnemy;
      this.enemyHp = baseEnemy.maxHp;
      const extraBuffer = this.modules.filter((m) => m.id === "buffer_register").length;
      this.playsLeft = BASE_PLAYS + extraBuffer;
      this.discardsLeft = BASE_DISCARDS + extraBuffer;
      this.deck = buildStartingDeck();
      this.discardPile = [];
      this.hand = [];
      this.selectedIds = [];
      this.activeBreakdown = null;
      this.phase = "playing";
      this.drawUpToHandSize();
      this.resetScannerIdle();
      this.renderAll();
    }
    drawFromDeck() {
      if (this.deck.length === 0) {
        if (this.discardPile.length > 0) {
          this.deck = shuffleArray(this.discardPile);
          this.discardPile = [];
        } else {
          this.deck = buildStartingDeck();
        }
      }
      return this.deck.pop();
    }
    drawUpToHandSize() {
      while (this.hand.length < HAND_SIZE) {
        this.hand.push(this.drawFromDeck());
      }
      let opCount = this.hand.filter((c) => c.kind === "operator").length;
      while (opCount < 3) {
        const idx = this.hand.findIndex((c) => c.kind === "number");
        if (idx < 0) break;
        const ops = ["+", "-", "\xD7", "concat"];
        const hasConcat = this.hand.some((c) => c.operator === "concat");
        const op = hasConcat ? ops[Math.floor(Math.random() * ops.length)] : "concat";
        this.hand[idx] = createOperatorCard(op);
        opCount++;
      }
      let numCount = this.hand.filter((c) => c.kind === "number").length;
      while (numCount < 4) {
        const idx = this.hand.findIndex((c) => c.kind === "operator");
        if (idx < 0) break;
        const pool = [1, 2, 3, 5, 7, 8, 9, 13, 14, 15, 25, 37];
        this.hand[idx] = createNumberCard(pool[Math.floor(Math.random() * pool.length)]);
        numCount++;
      }
    }
    selectCardIndex(idx) {
      if (this.phase !== "playing") return;
      if (idx < 0 || idx >= this.hand.length) return;
      const card = this.hand[idx];
      this.toggleCard(card.id);
    }
    toggleCard(cardId) {
      if (this.phase !== "playing") return;
      const existingIdx = this.selectedIds.indexOf(cardId);
      if (existingIdx >= 0) {
        this.selectedIds.splice(existingIdx, 1);
        audio.play("tap", 0.9);
      } else {
        if (this.selectedIds.length >= MAX_SELECT) {
          audio.play("error");
          return;
        }
        this.selectedIds.push(cardId);
        audio.play("tap", 1.05 + this.selectedIds.length * 0.05);
      }
      this.renderSelectionAndHand();
    }
    clearSelection() {
      if (this.phase !== "playing" || this.selectedIds.length === 0) return;
      this.selectedIds = [];
      audio.play("erase");
      this.renderSelectionAndHand();
    }
    discardSelected() {
      if (this.phase !== "playing") return;
      if (this.discardsLeft <= 0 || this.selectedIds.length === 0) {
        audio.play("error");
        return;
      }
      this.discardsLeft--;
      const selectedSet = new Set(this.selectedIds);
      const kept = [];
      for (const c of this.hand) {
        if (selectedSet.has(c.id)) {
          this.discardPile.push(c);
        } else {
          kept.push(c);
        }
      }
      this.hand = kept;
      this.selectedIds = [];
      this.drawUpToHandSize();
      audio.play("erase");
      const rect = this.el.handCards.getBoundingClientRect();
      this.fx.spawnChalkBurst(rect.left + rect.width / 2, rect.top + 30, "#fb7185", 16, 130);
      this.renderAll();
    }
    playSelected() {
      if (this.phase !== "playing") return;
      if (this.playsLeft <= 0) {
        audio.play("error");
        return;
      }
      const selectedCards = this.getSelectedCards();
      const breakdown = computeAttackBreakdown(
        selectedCards,
        this.enemy,
        this.modules,
        this.combo,
        this.overclockLevel
      );
      if (!breakdown) {
        audio.play("error");
        return;
      }
      this.playsLeft--;
      this.activeBreakdown = breakdown;
      this.phase = "resolving";
      this.resolveTimer = 0;
      this.resolveIndex = 0;
      this.attackApplied = false;
      for (const p of breakdown.properties) {
        this.runDiscoveredProps.add(p.id);
      }
      if (breakdown.properties.length > 0 || breakdown.congruenceExact) {
        this.combo++;
      } else {
        this.combo = 0;
      }
      const selectedSet = new Set(this.selectedIds);
      const remaining = [];
      for (const c of this.hand) {
        if (selectedSet.has(c.id)) this.discardPile.push(c);
        else remaining.push(c);
      }
      this.hand = remaining;
      this.selectedIds = [];
      this.el.scannerIdle.style.display = "none";
      this.el.scannerPills.innerHTML = "";
      this.el.scannerTotal.textContent = "";
      this.renderButtons();
      this.renderCounters();
      this.renderHand();
    }
    stepResolving(dt) {
      if (this.phase !== "resolving" || !this.activeBreakdown) return;
      this.resolveTimer += dt;
      const stepInterval = 0.14;
      while (this.resolveIndex < this.activeBreakdown.steps.length && this.resolveTimer >= this.resolveIndex * stepInterval) {
        const step = this.activeBreakdown.steps[this.resolveIndex];
        this.showScannerStep(step, this.resolveIndex);
        this.resolveIndex++;
      }
      const impactTime = this.activeBreakdown.steps.length * stepInterval + 0.14;
      if (!this.attackApplied && this.resolveTimer >= impactTime) {
        this.attackApplied = true;
        this.applyAttackImpact();
      }
      const endWait = this.pendingRoundClear || this.pendingDefeat ? 0.6 : 0.14;
      if (this.attackApplied && this.resolveTimer >= impactTime + endWait) {
        this.completeAttackTransition();
      }
    }
    showScannerStep(step, idx) {
      const pill = document.createElement("div");
      pill.className = "scan-pill";
      if (step.isDefenseBreak) pill.classList.add("defense-break");
      if (step.isDefenseBlock) pill.classList.add("defense-block");
      pill.style.color = step.color;
      pill.textContent = `${step.label} (${step.detail})`;
      this.el.scannerPills.appendChild(pill);
      const rect = this.el.scannerPills.getBoundingClientRect();
      const px = rect.left + Math.min(rect.width - 40, 60 + idx * 65);
      const py = rect.top + 20;
      this.fx.spawnChalkBurst(px, py, step.color, step.isShieldBreak ? 28 : 11, 140);
      if (step.isShieldBreak) {
        audio.play("shieldBreak");
      } else if (step.isDefenseBlock) {
        audio.play("error", 0.85);
      } else if (step.isDefenseBreak) {
        audio.play("chime", 1.35);
      } else {
        audio.play("chime", 0.92 + Math.min(0.65, idx * 0.07));
      }
    }
    applyAttackImpact() {
      if (!this.activeBreakdown) return;
      const bd = this.activeBreakdown;
      const shieldPart = bd.shieldFactor > 1 ? ` \xD7 \u7834\u76FE ${bd.shieldFactor}\xD7` : "";
      const defensePart = bd.defenseFactor < 1 ? ` \xD7 \u9632\u5FA1\u51CF\u4F24 ${bd.defenseFactor}\xD7` : "";
      this.el.scannerTotal.textContent = `\u8BA1\u7B97\u5F0F: \u57FA\u7840 ${bd.finalBase} \xD7 \u7279\u5F81\u500D\u7387 ${bd.preShieldMult}\xD7${shieldPart}${defensePart} = ${bd.totalDamage} \u4F24\u5BB3!`;
      this.enemyHp = Math.max(0, this.enemyHp - bd.totalDamage);
      this.score += bd.totalDamage;
      this.coins += bd.bonusCoins;
      this.bestSingleHit = Math.max(this.bestSingleHit, bd.totalDamage);
      const sigilRect = this.el.enemySigilWrap.getBoundingClientRect();
      const ex = sigilRect.left + sigilRect.width / 2;
      const ey = sigilRect.top + sigilRect.height / 2;
      const calloutX = Math.max(88, ex);
      let calloutY = ey + 10;
      this.el.enemySigilWrap.classList.remove("hit", "shield-broken");
      void this.el.enemySigilWrap.offsetWidth;
      this.el.enemySigilWrap.classList.add("hit");
      if (bd.congruenceExact || bd.congruenceNear) {
        this.el.enemySigilWrap.classList.add("shield-broken");
        this.fx.spawnShockRing(ex, ey, "#fde068", 150);
        this.fx.spawnChalkBurst(ex, ey, "#fde068", 34, 240);
        this.fx.triggerShake(10, 0.28);
        const label = bd.dualShieldBroken ? `\u53CC\u76FE\u5168\u7834 -${bd.totalDamage}!` : `\u7834\u76FE -${bd.totalDamage}!`;
        this.fx.spawnCallout(calloutX, ey - 22, label, "#fde068", 30);
      } else {
        audio.play("hit");
        this.fx.spawnChalkBurst(ex, ey, "#fb7185", 22, 175);
        this.fx.triggerShake(5, 0.16);
        this.fx.spawnCallout(calloutX, ey - 18, `-${bd.totalDamage}`, "#fb7185", 26);
      }
      if (bd.defenseBlockedCount > 0) {
        const pct = Math.round((1 - bd.defenseFactor) * 100);
        const firstBlocked = bd.defenseResults.find((r) => !r.countered && !r.triggersRegen);
        let blockLabel = `\u9632\u5FA1\u51CF\u4F24 -${pct}%`;
        if (bd.defenseBlockedCount === 1 && firstBlocked) {
          if (firstBlocked.state.type === "parity_odd" || firstBlocked.state.type === "parity_even") {
            blockLabel = `\u7ED3\u754C\u51CF\u4F24 -${pct}%`;
          } else if (firstBlocked.state.type === "trait_trial") {
            blockLabel = `\u8BD5\u70BC\u51CF\u4F24 -${pct}%`;
          } else if (firstBlocked.state.type === "value_barrier") {
            blockLabel = `\u4F4E\u6570\u58C1\u5792 -${pct}%`;
          } else {
            blockLabel = `\u58C1\u5792\u51CF\u4F24 -${pct}%`;
          }
        }
        this.fx.spawnCallout(calloutX, calloutY, blockLabel, "#fb7185", 16);
        calloutY += 26;
      } else if (bd.defenseBrokenCount > 0) {
        this.fx.spawnCallout(calloutX, calloutY, "\u7834\u9664\u9632\u5FA1\u59FF\u6001!", "#6ee7b7", 16);
        this.fx.spawnChalkBurst(ex, ey, "#6ee7b7", 14, 150);
        calloutY += 26;
      }
      if (bd.bonusCoins > 0) {
        audio.play("coin");
      }
      this.syncRecords();
      this.renderTopHud();
      this.renderEnemy();
      if (this.enemyHp <= 0) {
        this.pendingRoundClear = true;
      } else {
        let enemyChanged = false;
        if (bd.congruenceExact) {
          const shift = Math.max(1, Math.floor(this.enemy.modBase / 2));
          this.enemy.modTarget = (this.enemy.modTarget + shift) % this.enemy.modBase;
          this.fx.spawnCallout(calloutX, calloutY, "\u62A4\u76FE\u4F59\u6570\u5DF2\u91CD\u94F8!", "#67e8f9", 15);
          calloutY += 24;
          enemyChanged = true;
        }
        if (bd.regenTriggered && bd.regenAmount > 0) {
          this.enemyHp = Math.min(this.enemy.maxHp, this.enemyHp + bd.regenAmount);
          this.fx.spawnCallout(calloutX, calloutY, `\u540C\u4F59\u518D\u751F +${bd.regenAmount}`, "#fb923c", 16);
          this.fx.spawnChalkBurst(ex, ey, "#fb923c", 14, 130);
          calloutY += 24;
          enemyChanged = true;
        }
        const rotated = rotateEnemyDefense(this.enemy);
        if (rotated) {
          this.fx.spawnCallout(calloutX, calloutY, `\u59FF\u6001\u8F6E\u6362 \u2192 ${rotated.name}`, "#67e8f9", 15);
          enemyChanged = true;
        }
        if (enemyChanged) {
          this.renderEnemy();
        }
        if (this.playsLeft <= 0) {
          this.pendingDefeat = true;
        }
      }
    }
    completeAttackTransition() {
      this.activeBreakdown = null;
      if (this.pendingRoundClear) {
        this.onEnemyDefeated();
        return;
      }
      if (this.pendingDefeat) {
        this.onDefeat();
        return;
      }
      this.drawUpToHandSize();
      this.phase = "playing";
      this.renderAll();
    }
    onEnemyDefeated() {
      this.pendingRoundClear = false;
      audio.play("victory");
      const unusedPlayBonus = this.playsLeft * 1;
      const totalCoinsEarned = this.enemy.rewardCoins + unusedPlayBonus;
      this.coins += totalCoinsEarned;
      this.score += unusedPlayBonus * 25;
      this.syncRecords();
      this.renderAll();
      this.openShop(totalCoinsEarned);
    }
    onDefeat() {
      this.pendingDefeat = false;
      this.phase = "gameover";
      this.syncRecords();
      this.renderAll();
      this.showEndModal();
    }
    syncRecords() {
      const mergedProps = Array.from(/* @__PURE__ */ new Set([...this.records.discoveredProps, ...this.runDiscoveredProps]));
      this.records = {
        highScore: Math.max(this.records.highScore, this.score),
        bestRound: Math.max(this.records.bestRound, this.round),
        discoveredProps: mergedProps
      };
      void saveRecords(this.records);
      this.el.titleBest.textContent = `\u5386\u53F2\u6700\u9AD8\u5206: ${this.records.highScore} \xB7 \u6700\u9AD8\u5173\u5361: \u7B2C ${this.records.bestRound} \u5173`;
    }
    getOverclockCost() {
      return 5 + this.overclockLevel * 4 + Math.floor(Math.max(0, this.overclockLevel - 3) * 2);
    }
    openShop(earnedCoins = 0) {
      this.phase = "shop";
      this.rollShopOffers();
      this.el.shopSubtitle.textContent = earnedCoins > 0 ? `\u7B2C ${this.round} \u5173\u7A81\u7834\uFF01\u83B7\u5F97 ${earnedCoins} \u7C89\u7B14\u5E01\uFF08\u542B\u5269\u4F59\u51FA\u724C\u5956\u52B1\uFF09` : "\u6311\u9009\u8FD0\u7B97\u6A21\u5757\u5F3A\u5316\u4F60\u7684\u6570\u8BBA\u7EC8\u7AEF";
      this.renderShop();
      this.el.overlayShop.classList.add("active");
    }
    rollShopOffers() {
      const ownedIds = new Set(this.modules.map((m) => m.id));
      const pool = MODULES_CATALOG.filter((m) => !ownedIds.has(m.id));
      const picked = shuffleArray(pool.length >= 3 ? pool : MODULES_CATALOG).slice(0, 3);
      this.shopOffers = picked.map((m) => ({ ...m, sold: false }));
    }
    rerollShop() {
      if (this.coins < 2) {
        audio.play("error");
        return;
      }
      this.coins -= 2;
      audio.play("erase");
      this.rollShopOffers();
      this.renderShop();
      this.renderTopHud();
    }
    buyOverclock() {
      const cost = this.getOverclockCost();
      if (this.coins < cost) {
        audio.play("error");
        return;
      }
      this.coins -= cost;
      this.overclockLevel++;
      audio.play("coin");
      this.renderShop();
      this.renderTopHud();
    }
    buyModule(idx) {
      const offer = this.shopOffers[idx];
      if (!offer || offer.sold) return;
      if (this.coins < offer.cost) {
        audio.play("error");
        return;
      }
      if (this.modules.length >= MAX_MODULES) {
        audio.play("error");
        this.el.shopSubtitle.textContent = "\u6A21\u5757\u69FD\u4F4D\u5DF2\u6EE1\uFF08\u8BF7\u5148\u70B9\u51FB\u4E0B\u65B9\u5DF2\u88C5\u914D\u6A21\u5757\u5378\u4E0B\u540E\u518D\u8D2D\u4E70\uFF09";
        return;
      }
      this.coins -= offer.cost;
      this.modules.push({ ...offer });
      offer.sold = true;
      audio.play("coin");
      this.renderShop();
      this.renderTopHud();
    }
    sellModule(idx) {
      const mod = this.modules[idx];
      if (!mod) return;
      const refund = Math.max(1, Math.floor(mod.cost / 2));
      this.modules.splice(idx, 1);
      this.coins += refund;
      audio.play("coin");
      this.renderShop();
      this.renderTopHud();
    }
    advanceToNextRound() {
      audio.play("tap");
      this.el.overlayShop.classList.remove("active");
      this.startRound(this.round + 1);
    }
    openRules() {
      this.el.overlayRules.classList.add("active");
    }
    openGuide() {
      this.renderGuide();
      this.el.overlayGuide.classList.add("active");
    }
    showEndModal() {
      this.el.overlayEnd.classList.add("active");
      this.el.endBadge.textContent = "\u65E0\u9650\u6F14\u7B97\u7EC8\u6B62";
      this.el.endTitle.textContent = `\u6B62\u6B65\u4E8E\u7B2C ${this.round} \u5173`;
      this.el.endSubtitle.textContent = `${this.enemy.name} \u7684\u540C\u4F59\u62A4\u76FE\u4ECD\u672A\u5B8C\u5168\u51FB\u788E\uFF0C\u603B\u7ED3\u516C\u5F0F\u518D\u6765\u6311\u6218\u6781\u9650\uFF01`;
      this.el.endStats.innerHTML = `
      <div class="end-stat-box">
        <div class="end-stat-label">\u672C\u5C40\u603B\u5206</div>
        <div class="end-stat-val">${this.score}</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">\u6700\u9AD8\u5355\u6B21\u4F24\u5BB3</div>
        <div class="end-stat-val">${this.bestSingleHit}</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">\u7A81\u7834\u5173\u5361</div>
        <div class="end-stat-val">\u7B2C ${this.round} \u5173</div>
      </div>
      <div class="end-stat-box">
        <div class="end-stat-label">\u672C\u5C40\u89E6\u53D1\u7279\u5F81</div>
        <div class="end-stat-val">${this.runDiscoveredProps.size} / ${PROPERTIES.length}</div>
      </div>
    `;
    }
    getSelectedCards() {
      const map = new Map(this.hand.map((c) => [c.id, c]));
      return this.selectedIds.map((id) => map.get(id)).filter((c) => Boolean(c));
    }
    resetScannerIdle() {
      this.el.scannerIdle.style.display = "block";
      this.el.scannerPills.innerHTML = "";
      this.el.scannerTotal.textContent = "";
    }
    renderAll() {
      this.renderTopHud();
      this.renderEnemy();
      this.renderCounters();
      this.renderSelectionAndHand();
    }
    renderTopHud() {
      this.el.roundPill.textContent = `\u7B2C ${this.round} / \u221E \u5173`;
      this.el.coinPill.textContent = `\u7C89\u7B14\u5E01: ${this.coins}`;
      this.el.scorePill.textContent = `\u603B\u5206: ${this.score}`;
      this.el.comboPill.textContent = `\u8FDE\u51FB: ${this.combo}`;
      this.el.comboPill.classList.toggle("hot", this.combo > 0);
      this.el.modulesStrip.innerHTML = "";
      for (let i = 0; i < MAX_MODULES; i++) {
        const mod = this.modules[i];
        const slot = document.createElement("div");
        slot.className = mod ? "module-slot filled" : "module-slot";
        if (mod) {
          slot.style.borderColor = mod.accent;
          slot.style.color = mod.accent;
          slot.textContent = mod.shortTag;
          slot.addEventListener("mouseenter", (e) => this.showTooltip(e, `${mod.name}\uFF1A${mod.description}`));
          slot.addEventListener("mouseleave", () => this.hideTooltip());
          slot.addEventListener("click", (e) => {
            this.showTooltip(e, `${mod.name}\uFF1A${mod.description}`);
          });
        } else {
          slot.textContent = "\u7A7A\u69FD\u4F4D";
        }
        this.el.modulesStrip.appendChild(slot);
      }
    }
    renderEnemy(previewBreakdown) {
      this.el.enemyTag.textContent = this.enemy.tag;
      this.el.enemyName.textContent = this.enemy.name;
      this.el.enemyHpText.textContent = `${this.enemyHp} / ${this.enemy.maxHp}`;
      const pct = Math.max(0, Math.min(100, this.enemyHp / this.enemy.maxHp * 100));
      this.el.enemyHpBar.style.width = `${pct}%`;
      const modExtra = this.enemy.modBase === 2 && this.enemy.modTarget === 0 ? " (\u5076\u6570)" : this.enemy.modBase === 2 && this.enemy.modTarget === 1 ? " (\u5947\u6570)" : "";
      this.el.shieldCond.textContent = `\u2261 ${this.enemy.modTarget} (mod ${this.enemy.modBase})${modExtra}`;
      const hasRes = this.modules.some((m) => m.id === "mod_resonance");
      if (this.enemy.secondCond) {
        this.el.shieldTitle.textContent = "\u53CC\u91CD\u540C\u4F59\u62A4\u76FE";
        this.el.shieldSecond.hidden = false;
        this.el.shieldSecond.textContent = `\u9644\u52A0\u6761\u4EF6: ${this.enemy.secondCond.label}`;
        this.el.shieldHint.textContent = hasRes ? "\u5171\u632F\u4EEA\uFF1A\u5355\u4E2D\u4E3B\u76FE 2\xD7 \xB7 \u53CC\u6761\u4EF6\u5168\u7834 4\xD7 (+2 \u5E01)" : "\u5355\u4E2D\u4E3B\u76FE 1.5\xD7 \xB7 \u53CC\u6761\u4EF6\u5168\u7834 2.8\xD7 (+2 \u5E01)";
      } else {
        this.el.shieldTitle.textContent = "\u540C\u4F59\u62A4\u76FE";
        this.el.shieldSecond.hidden = true;
        this.el.shieldHint.textContent = hasRes ? "\u5171\u632F\u4EEA\u6FC0\u6D3B\uFF1A\u547D\u4E2D\u7834\u76FE 3\xD7 \u4F24\u5BB3 + 1 \u7C89\u7B14\u5E01" : "\u547D\u4E2D\u4F59\u6570\u7834\u76FE 2\xD7 \u4F24\u5BB3 + 1 \u7C89\u7B14\u5E01";
      }
      this.renderEnemyDefenses(previewBreakdown);
      this.renderEnemySigilSvg();
    }
    renderEnemyDefenses(previewBreakdown) {
      const defenses = this.enemy.defenses ?? [];
      const nextRotate = getNextRotatingDefense(this.enemy);
      if (defenses.length === 0 && !nextRotate) {
        this.el.defenseStates.hidden = true;
        this.el.defenseStates.innerHTML = "";
        return;
      }
      this.el.defenseStates.hidden = false;
      this.el.defenseStates.innerHTML = "";
      const header = document.createElement("div");
      header.className = "defense-states-header";
      const title = document.createElement("span");
      title.className = "defense-states-title";
      title.textContent = defenses.length > 1 ? `\u654C\u65B9\u9632\u5FA1\u59FF\u6001 (${defenses.length})` : "\u654C\u65B9\u9632\u5FA1\u59FF\u6001";
      header.appendChild(title);
      if (nextRotate) {
        const rot = document.createElement("span");
        rot.className = "defense-rotate-hint";
        rot.textContent = `\u21BB \u53D7\u51FB\u540E\u5207\u6362 \u2192 ${nextRotate.name}`;
        header.appendChild(rot);
      }
      this.el.defenseStates.appendChild(header);
      const list = document.createElement("div");
      list.className = "defense-badges";
      defenses.forEach((def, idx) => {
        const evalRes = previewBreakdown?.defenseResults?.[idx];
        const badge = document.createElement("div");
        badge.className = "defense-badge";
        badge.style.borderColor = def.accent;
        if (evalRes) {
          badge.classList.add(evalRes.countered ? "countered" : "blocked");
        }
        const top = document.createElement("div");
        top.className = "defense-badge-top";
        const nameEl = document.createElement("span");
        nameEl.className = "defense-badge-name";
        nameEl.style.color = def.accent;
        nameEl.textContent = `\u25C6 ${def.name}`;
        top.appendChild(nameEl);
        if (evalRes) {
          const statusEl = document.createElement("span");
          statusEl.className = `defense-badge-status ${evalRes.countered ? "ok" : evalRes.triggersRegen ? "regen" : "warn"}`;
          statusEl.textContent = evalRes.countered ? `\u2713 ${evalRes.statusText}` : evalRes.triggersRegen ? `\u26A0 ${evalRes.statusText}` : `\u2715 ${evalRes.statusText}`;
          top.appendChild(statusEl);
        }
        const descEl = document.createElement("div");
        descEl.className = "defense-badge-desc";
        descEl.textContent = def.shortDesc;
        badge.append(top, descEl);
        list.appendChild(badge);
      });
      this.el.defenseStates.appendChild(list);
    }
    renderEnemySigilSvg() {
      const color = this.enemy.isBoss ? "#fde068" : "#67e8f9";
      const type = this.enemy.sigilType;
      let inner = "";
      if (type === "triangle") {
        inner = `
        <polygon points="60,16 102,92 18,92" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="6 3"/>
        <circle cx="60" cy="66" r="14" fill="none" stroke="#f3f1e6" stroke-width="2.5"/>
      `;
      } else if (type === "pentagon") {
        inner = `
        <polygon points="60,14 104,46 87,98 33,98 16,46" fill="none" stroke="${color}" stroke-width="3"/>
        <polygon points="60,30 86,84 34,84" fill="none" stroke="#fde068" stroke-width="2" stroke-dasharray="4 3"/>
      `;
      } else if (type === "square") {
        inner = `
        <rect x="24" y="24" width="72" height="72" fill="none" stroke="${color}" stroke-width="3"/>
        <rect x="38" y="38" width="44" height="44" transform="rotate(45 60 60)" fill="none" stroke="#6ee7b7" stroke-width="2.5"/>
      `;
      } else if (type === "spiral") {
        inner = `
        <circle cx="60" cy="60" r="42" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="8 4"/>
        <path d="M60,60 m0,-4 a4,4 0 1,1 -4,4 a10,10 0 1,1 10,10 a18,18 0 1,1 -18,-18 a26,26 0 1,1 26,26" fill="none" stroke="#fde068" stroke-width="2.8"/>
      `;
      } else if (type === "nonagon") {
        inner = `
        <circle cx="60" cy="60" r="42" fill="none" stroke="${color}" stroke-width="2.5"/>
        <polygon points="60,18 96,42 96,78 60,102 24,78 24,42" fill="none" stroke="#f472b6" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="12" fill="none" stroke="#f3f1e6" stroke-width="2"/>
      `;
      } else {
        inner = `
        <circle cx="60" cy="60" r="45" fill="none" stroke="#fde068" stroke-width="3" stroke-dasharray="7 4"/>
        <polygon points="60,14 100,84 20,84" fill="none" stroke="#67e8f9" stroke-width="2.5"/>
        <polygon points="60,106 20,36 100,36" fill="none" stroke="#fb7185" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="10" fill="#fde068" opacity="0.8"/>
      `;
      }
      this.el.enemySigil.innerHTML = inner;
    }
    renderCounters() {
      this.el.playsChip.textContent = `\u51FA\u724C: ${this.playsLeft}`;
      this.el.discardsChip.textContent = `\u5F03\u724C: ${this.discardsLeft}`;
      this.el.deckChip.textContent = `\u724C\u5E93: ${this.deck.length}`;
    }
    renderSelectionAndHand() {
      const selected = this.getSelectedCards();
      const evalRes = evaluateSelection(selected);
      this.el.selectionCount.textContent = `\u5DF2\u9009 ${selected.length}/${MAX_SELECT} \u5F20`;
      this.el.selectionCount.classList.toggle("full", selected.length >= MAX_SELECT);
      this.el.formulaSlots.innerHTML = "";
      if (selected.length === 0) {
        const ph = document.createElement("div");
        ph.className = "formula-placeholder";
        ph.textContent = "\u70B9\u51FB\u4E0B\u65B9\u624B\u724C\u7EC4\u6210\u7B97\u5F0F\u2026";
        this.el.formulaSlots.appendChild(ph);
      } else {
        selected.forEach((card) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = card.kind === "operator" ? "formula-chip op" : "formula-chip";
          chip.textContent = card.label;
          chip.title = "\u70B9\u51FB\u79FB\u51FA\u7B97\u5F0F";
          chip.addEventListener("click", () => this.toggleCard(card.id));
          this.el.formulaSlots.appendChild(chip);
        });
      }
      this.el.formulaEquals.textContent = evalRes.valid && evalRes.value !== null ? `= ${evalRes.value}` : "= ?";
      this.el.previewTraits.innerHTML = "";
      this.el.previewDefense.hidden = true;
      this.el.previewDefense.innerHTML = "";
      this.el.previewMod.className = "preview-mod mono";
      this.el.shieldBox.classList.remove("matched");
      this.el.shieldSecond.classList.remove("met");
      this.el.previewCalc.className = "preview-calc mono";
      let previewBd = null;
      if (evalRes.valid && evalRes.value !== null) {
        const bd = computeAttackBreakdown(
          selected,
          this.enemy,
          this.modules,
          this.combo,
          this.overclockLevel
        );
        previewBd = bd;
        const n = evalRes.value;
        const rem = n % this.enemy.modBase;
        if (bd) {
          if (this.enemy.secondCond && bd.secondCondMet) {
            this.el.shieldSecond.classList.add("met");
          }
          if (bd.dualShieldBroken) {
            this.el.previewMod.classList.add("hit");
            this.el.previewMod.textContent = `${n} \u2261 ${rem} (mod ${this.enemy.modBase}) \xB7 \u53CC\u91CD\u6761\u4EF6\u5168\u7834!`;
            this.el.shieldBox.classList.add("matched");
          } else if (bd.congruenceExact) {
            this.el.previewMod.classList.add("hit");
            this.el.previewMod.textContent = this.enemy.secondCond ? `${n} \u2261 ${rem} (mod ${this.enemy.modBase}) \xB7 \u547D\u4E2D\u4E3B\u62A4\u76FE (\u534A\u7834)` : `${n} \u2261 ${rem} (mod ${this.enemy.modBase}) \xB7 \u540C\u4F59\u547D\u4E2D\u7834\u76FE!`;
            this.el.shieldBox.classList.add("matched");
          } else if (bd.congruenceNear) {
            this.el.previewMod.classList.add("near");
            this.el.previewMod.textContent = `${n} \u2261 ${rem} (mod ${this.enemy.modBase}) \xB7 \u6821\u51C6\u5668\u64E6\u8FB9\u7834\u76FE!`;
            this.el.shieldBox.classList.add("matched");
          } else {
            this.el.previewMod.textContent = `${n} mod ${this.enemy.modBase} = ${rem} (\u9700 ${this.enemy.modTarget}\uFF0C\u672A\u7834\u76FE\u4ECD\u53EF\u9020\u6210\u666E\u901A\u4F24\u5BB3)`;
          }
          if (bd.properties.length === 0) {
            const tag = document.createElement("span");
            tag.className = "trait-preview-tag";
            tag.style.color = "#b3c0b8";
            tag.textContent = "\u666E\u901A\u6574\u6570";
            this.el.previewTraits.appendChild(tag);
          } else {
            for (const p of bd.properties) {
              const tag = document.createElement("span");
              tag.className = "trait-preview-tag";
              tag.style.color = p.color;
              tag.textContent = `${p.name} +${p.multBonus}\xD7`;
              this.el.previewTraits.appendChild(tag);
            }
            if (bd.resonateLimited) {
              const lim = document.createElement("span");
              lim.className = "trait-preview-tag";
              lim.style.color = "#fde068";
              lim.textContent = `\u4E2A\u4F4D\u6570\u9650\u524D2\u9879 (+${bd.droppedProperties.length}\u672A\u6FC0\u6D3B)`;
              this.el.previewTraits.appendChild(lim);
            }
          }
          if (bd.defenseResults.length > 0) {
            this.el.previewDefense.hidden = false;
            for (const dr of bd.defenseResults) {
              const dTag = document.createElement("span");
              dTag.className = `defense-preview-tag ${dr.countered ? "ok" : dr.triggersRegen ? "regen" : "warn"}`;
              dTag.textContent = `${dr.state.name}\uFF1A${dr.countered ? "\u2713 " : dr.triggersRegen ? "\u26A0 " : "\u2715 "}${dr.statusText}`;
              this.el.previewDefense.appendChild(dTag);
            }
          }
          const shieldText = bd.shieldFactor > 1 ? ` \xD7 \u7834\u76FE ${bd.shieldFactor}\xD7` : "";
          const defenseText = bd.defenseFactor < 1 ? ` \xD7 \u9632\u5FA1\u51CF\u4F24 ${bd.defenseFactor}\xD7` : "";
          this.el.previewCalc.classList.add("ready");
          if (bd.defenseFactor < 1) {
            this.el.previewCalc.classList.add("reduced");
          }
          this.el.previewCalc.textContent = `\u516C\u5F0F\u7EC4\u6210: \u57FA\u7840 ${bd.finalBase} \xD7 \u7279\u5F81\u500D\u7387 ${bd.preShieldMult}\xD7${shieldText}${defenseText} = ? \u4F24\u5BB3`;
        }
      } else {
        this.el.previewMod.textContent = evalRes.errorHint;
        this.el.previewCalc.textContent = selected.length === 0 ? "\u70B9\u9009\u6570\u5B57\u4E0E\u8FD0\u7B97\u7B26\uFF08\u6700\u591A 5 \u5F20\uFF09\uFF0C\u53EF\u70B9\u51FB\u300C\u8BA1\u7B97\u89C4\u5219\u300D\u67E5\u770B\u5B8C\u6574\u8BF4\u660E\u4E66" : "\u5B8C\u6210\u6709\u6548\u7B97\u5F0F\u540E\uFF0C\u6B64\u5904\u5C06\u5C55\u5F00\u57FA\u7840\u5206\u4E0E\u500D\u7387\u516C\u5F0F\uFF08\u603B\u4F24\u5BB3\u51FA\u724C\u540E\u7ED3\u7B97\uFF09";
      }
      this.renderEnemyDefenses(previewBd);
      this.renderButtons(evalRes.valid);
      this.renderHand();
    }
    renderButtons(isEvalValid) {
      const valid = isEvalValid !== void 0 ? isEvalValid : evaluateSelection(this.getSelectedCards()).valid;
      const isPlaying = this.phase === "playing";
      this.el.btnClear.disabled = !isPlaying || this.selectedIds.length === 0;
      this.el.btnDiscard.disabled = !isPlaying || this.selectedIds.length === 0 || this.discardsLeft <= 0;
      this.el.btnPlay.disabled = !isPlaying || !valid || this.playsLeft <= 0;
    }
    renderHand() {
      this.el.handCards.innerHTML = "";
      this.hand.forEach((card, index) => {
        const selOrder = this.selectedIds.indexOf(card.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "play-card";
        if (card.kind === "operator") btn.classList.add("operator-card");
        if (selOrder >= 0) btn.classList.add("selected");
        const keyHint = document.createElement("span");
        keyHint.className = "card-key-hint";
        keyHint.textContent = String(index + 1);
        btn.appendChild(keyHint);
        if (selOrder >= 0) {
          const badge = document.createElement("span");
          badge.className = "card-order-badge";
          badge.textContent = String(selOrder + 1);
          btn.appendChild(badge);
        }
        const main = document.createElement("span");
        main.className = "card-main";
        main.textContent = card.label;
        btn.appendChild(main);
        const sub = document.createElement("span");
        sub.className = "card-sub";
        sub.textContent = card.subLabel;
        btn.appendChild(sub);
        btn.addEventListener("click", () => this.toggleCard(card.id));
        this.el.handCards.appendChild(btn);
      });
    }
    renderShop() {
      this.el.shopWallet.textContent = `\u7C89\u7B14\u5E01: ${this.coins}`;
      this.el.btnShopReroll.disabled = this.coins < 2;
      this.el.btnShopNext.textContent = `\u8FDB\u5165\u7B2C ${this.round + 1} \u5173`;
      const ocCost = this.getOverclockCost();
      const curOc = getOverclockBonus(this.overclockLevel);
      const nextOc = getOverclockBonus(this.overclockLevel + 1);
      const dBase = nextOc.base - curOc.base;
      const dMult = Math.round((nextOc.mult - curOc.mult) * 100) / 100;
      this.el.shopOverclockTitle.textContent = `\u7EC8\u7AEF\u7B97\u529B\u8D85\u9891 Lv.${this.overclockLevel}\uFF08+${curOc.base} \u57FA\u7840 / +${curOc.mult.toFixed(2)}\xD7 \xB7 \u4E0B\u7EA7 +${dBase} / +${dMult.toFixed(2)}\xD7\uFF09`;
      this.el.btnShopOverclock.textContent = `\u8D85\u9891\u5F3A\u5316 (${ocCost}\u5E01)`;
      this.el.btnShopOverclock.disabled = this.coins < ocCost;
      this.el.shopOwnedList.innerHTML = "";
      if (this.modules.length === 0) {
        const empty = document.createElement("span");
        empty.className = "shop-section-label";
        empty.textContent = "\u6682\u65E0\u5DF2\u88C5\u914D\u6A21\u5757";
        this.el.shopOwnedList.appendChild(empty);
      } else {
        this.modules.forEach((mod, idx) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "module-slot filled";
          chip.style.borderColor = mod.accent;
          chip.style.color = mod.accent;
          const refund = Math.max(1, Math.floor(mod.cost / 2));
          chip.textContent = `${mod.name} (\u5378\u4E0B+${refund}\u5E01)`;
          chip.addEventListener("click", () => this.sellModule(idx));
          this.el.shopOwnedList.appendChild(chip);
        });
      }
      this.el.shopOffers.innerHTML = "";
      this.shopOffers.forEach((offer, idx) => {
        const card = document.createElement("div");
        card.className = "offer-card";
        card.style.borderColor = offer.sold ? "rgba(243,241,230,0.15)" : offer.accent;
        const top = document.createElement("div");
        top.className = "offer-top";
        const name = document.createElement("span");
        name.className = "offer-name";
        name.style.color = offer.accent;
        name.textContent = offer.name;
        const rarity = document.createElement("span");
        rarity.className = "offer-rarity";
        rarity.style.color = offer.rarity === "\u7A00\u6709" ? "#fde068" : "#b3c0b8";
        rarity.textContent = offer.rarity;
        top.append(name, rarity);
        const desc = document.createElement("p");
        desc.className = "offer-desc";
        desc.textContent = offer.description;
        const buyBtn = document.createElement("button");
        buyBtn.type = "button";
        buyBtn.className = "chalk-btn btn-primary";
        if (offer.sold) {
          buyBtn.textContent = "\u5DF2\u88C5\u914D";
          buyBtn.disabled = true;
        } else {
          buyBtn.textContent = `\u8D2D\u4E70 (${offer.cost} \u5E01)`;
          buyBtn.disabled = this.coins < offer.cost || this.modules.length >= MAX_MODULES;
          buyBtn.addEventListener("click", () => this.buyModule(idx));
        }
        card.append(top, desc, buyBtn);
        this.el.shopOffers.appendChild(card);
      });
    }
    renderGuide() {
      this.el.guideProgress.textContent = `${this.runDiscoveredProps.size} / ${PROPERTIES.length}`;
      this.el.guideGrid.innerHTML = "";
      const list = this.activeGuideCat === "all" ? PROPERTIES : PROPERTIES.filter((p) => p.category === this.activeGuideCat);
      for (const p of list) {
        const discovered = this.runDiscoveredProps.has(p.id);
        const item = document.createElement("div");
        item.className = "guide-item";
        item.style.borderColor = discovered ? p.color : "rgba(243, 241, 230, 0.2)";
        const rarityColor = RARITY_COLOR[p.rarity] ?? "#b3c0b8";
        item.innerHTML = `
        <div class="guide-item-head">
          <div class="guide-item-title-wrap">
            <span class="guide-item-name" style="color:${p.color}">${p.name} ${discovered ? "\u2713" : ""}</span>
            <span class="guide-rarity-badge" style="color:${rarityColor}">${p.rarity}</span>
          </div>
          <span class="guide-item-bonus">+${p.baseBonus} / +${p.multBonus}\xD7</span>
        </div>
        <div class="guide-item-rule">${p.rule}</div>
        <div class="guide-item-ex">\u793A\u4F8B: ${p.examples}</div>
      `;
        this.el.guideGrid.appendChild(item);
      }
    }
    showTooltip(e, text) {
      this.el.tooltip.textContent = text;
      this.el.tooltip.hidden = false;
      const x = Math.min(window.innerWidth - 260, Math.max(12, e.clientX - 80));
      const y = Math.min(window.innerHeight - 90, e.clientY + 18);
      this.el.tooltip.style.left = `${x}px`;
      this.el.tooltip.style.top = `${y}px`;
    }
    hideTooltip() {
      this.el.tooltip.hidden = true;
    }
    step(dt) {
      if (this.paused) return;
      this.fx.step(dt);
      this.stepResolving(dt);
      this.fx.render();
    }
    registerGlobalHandle() {
      const self = this;
      window.game = {
        get state() {
          const evalRes = evaluateSelection(self.getSelectedCards());
          const mappedScreen = self.phase === "title" ? "title" : self.phase === "victory" || self.phase === "gameover" ? "gameover" : "playing";
          return {
            screen: mappedScreen,
            phase: self.phase,
            score: self.score,
            lives: self.playsLeft,
            round: self.round,
            totalRounds: 0,
            // 0 indicates infinite progression
            hp: self.enemyHp,
            maxHp: self.enemy.maxHp,
            coins: self.coins,
            combo: self.combo,
            enemyDefenses: (self.enemy.defenses ?? []).map((d) => d.type),
            player: {
              handCount: self.hand.length,
              selectedCount: self.selectedIds.length,
              craftedValue: evalRes.valid ? evalRes.value : null,
              moduleCount: self.modules.length,
              discardsLeft: self.discardsLeft,
              deckCount: self.deck.length
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectCardIndex(index) {
          self.selectCardIndex(index);
        },
        playSelected() {
          self.playSelected();
        },
        discardSelected() {
          self.discardSelected();
        }
      };
    }
  };
  var game = new ChalkboardCipherGame();
  var lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1e3));
    lastTime = now;
    game.step(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jaGFsa0NhbnZhcy50cyIsICIuLi9zcmMvbnVtYmVyVGhlb3J5LnRzIiwgIi4uL3NyYy9jb21iYXQudHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxudHlwZSBTZnhLZXkgPVxuICB8ICd0YXAnXG4gIHwgJ2VyYXNlJ1xuICB8ICdjaGltZSdcbiAgfCAnc2hpZWxkQnJlYWsnXG4gIHwgJ2hpdCdcbiAgfCAnY29pbidcbiAgfCAndmljdG9yeSdcbiAgfCAnZXJyb3InO1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4S2V5LCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0aGlzLnNmeC50YXAgPSBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vY2hhbGtfdGFwLndhdiddLCB2b2x1bWU6IDAuNDUgfSk7XG4gICAgdGhpcy5zZnguZXJhc2UgPSBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vY2hhbGtfZXJhc2Uud2F2J10sIHZvbHVtZTogMC40IH0pO1xuICAgIHRoaXMuc2Z4LmNoaW1lID0gbmV3IEhvd2woeyBzcmM6IFsnYXNzZXRzL2F1ZGlvL2NoaW1lX3Byb3Aud2F2J10sIHZvbHVtZTogMC40NSB9KTtcbiAgICB0aGlzLnNmeC5zaGllbGRCcmVhayA9IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby9zaGllbGRfYnJlYWsud2F2J10sIHZvbHVtZTogMC41NSB9KTtcbiAgICB0aGlzLnNmeC5oaXQgPSBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vaGl0X25vcm1hbC53YXYnXSwgdm9sdW1lOiAwLjUgfSk7XG4gICAgdGhpcy5zZnguY29pbiA9IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby9jb2luLndhdiddLCB2b2x1bWU6IDAuNDUgfSk7XG4gICAgdGhpcy5zZngudmljdG9yeSA9IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby92aWN0b3J5LndhdiddLCB2b2x1bWU6IDAuNSB9KTtcbiAgICB0aGlzLnNmeC5lcnJvciA9IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby9lcnJvci53YXYnXSwgdm9sdW1lOiAwLjM1IH0pO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMjIsXG4gICAgfSk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgaCA9IHRoaXMuc2Z4W2tleV07XG4gICAgaWYgKCFoKSByZXR1cm47XG4gICAgY29uc3QgaWQgPSBoLnBsYXkoKTtcbiAgICBpZiAocmF0ZSAhPT0gMS4wKSB7XG4gICAgICBoLnJhdGUocmF0ZSwgaWQpO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW50ZXJmYWNlIER1c3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgU2hvY2tSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQ2FsbG91dCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBBbWJpZW50TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCZ0Zvcm11bGEge1xuICB0ZXh0OiBzdHJpbmc7XG4gIHJ4OiBudW1iZXI7XG4gIHJ5OiBudW1iZXI7XG4gIHJvdDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5jb25zdCBCR19GT1JNVUxBUzogQmdGb3JtdWxhW10gPSBbXG4gIHsgdGV4dDogJzFcdTAwQjMgKyA1XHUwMEIzICsgM1x1MDBCMyA9IDE1MycsIHJ4OiAwLjA5LCByeTogMC4yMiwgcm90OiAtMC4wNiwgYWxwaGE6IDAuMDU1IH0sXG4gIHsgdGV4dDogJ2EgXHUyMjYxIGIgKG1vZCBtKScsIHJ4OiAwLjg0LCByeTogMC4xOSwgcm90OiAwLjA1LCBhbHBoYTogMC4wNTUgfSxcbiAgeyB0ZXh0OiAnRlx1MjA5OSA9IEZcdTIwOTlcdTIwOEJcdTIwODEgKyBGXHUyMDk5XHUyMDhCXHUyMDgyJywgcng6IDAuMTIsIHJ5OiAwLjcyLCByb3Q6IDAuMDQsIGFscGhhOiAwLjA0NSB9LFxuICB7IHRleHQ6ICdUXHUyMDk5ID0gbihuKzEpLzInLCByeDogMC44Niwgcnk6IDAuNjgsIHJvdDogLTAuMDUsIGFscGhhOiAwLjA0NSB9LFxuICB7IHRleHQ6ICdwIFx1MjIwOCBcdTIxMTkgOiBwID4gMScsIHJ4OiAwLjUsIHJ5OiAwLjE0LCByb3Q6IDAuMDIsIGFscGhhOiAwLjA0IH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgQ2hhbGtDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGZ4Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgYmdJbWc6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgYmdSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIHBhcnRpY2xlczogRHVzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSByaW5nczogU2hvY2tSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBjYWxsb3V0czogRmxvYXRpbmdDYWxsb3V0W10gPSBbXTtcbiAgcHJpdmF0ZSBtb3RlczogQW1iaWVudE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNoYWtlVGltZSA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBiZ0NhbnZhcztcbiAgICB0aGlzLmZ4Q2FudmFzID0gZnhDYW52YXM7XG4gICAgY29uc3QgY3R4ID0gYmdDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBjb25zdCBmeEN0eCA9IGZ4Q2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHggfHwgIWZ4Q3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmZ4Q3R4ID0gZnhDdHg7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0ltZy5zcmMgPSAnYXNzZXRzL3RleHR1cmVzL2NoYWxrYm9hcmRfYmcucG5nJztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDEyLFxuICAgICAgICB2eTogLTAuMDA0IC0gTWF0aC5yYW5kb20oKSAqIDAuMDEsXG4gICAgICAgIHI6IDAuOCArIE1hdGgucmFuZG9tKCkgKiAxLjgsXG4gICAgICAgIGFscGhhOiAwLjA4ICsgTWF0aC5yYW5kb20oKSAqIDAuMTYsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIGZvciAoY29uc3QgYyBvZiBbdGhpcy5jYW52YXMsIHRoaXMuZnhDYW52YXNdKSB7XG4gICAgICBjLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpKTtcbiAgICAgIGMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKSk7XG4gICAgICBjLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgICBjLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB9XG4gIH1cblxuICBzcGF3bkNoYWxrQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yID0gJyNmM2YxZTYnLCBjb3VudCA9IDIwLCBzcGVlZCA9IDE3MCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gKDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC45NSkgKiBzcGVlZDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjQyICsgTWF0aC5yYW5kb20oKSAqIDAuNDg7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB5OiB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDM1LFxuICAgICAgICBzaXplOiAxLjggKyBNYXRoLnJhbmRvbSgpICogMy44LFxuICAgICAgICBhbHBoYTogMC44ICsgTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzcGF3blNob2NrUmluZyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3IgPSAnI2ZkZTA2OCcsIG1heFJhZGl1cyA9IDE1MCk6IHZvaWQge1xuICAgIHRoaXMucmluZ3MucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTIsXG4gICAgICBtYXhSYWRpdXMsXG4gICAgICBhbHBoYTogMC45NSxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuICB9XG5cbiAgc3Bhd25DYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yID0gJyNmZGUwNjgnLCBzaXplID0gMjgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICB2eTogLTU4LFxuICAgICAgdGV4dCxcbiAgICAgIGNvbG9yLFxuICAgICAgbGlmZTogMS4wNSxcbiAgICAgIG1heExpZmU6IDEuMDUsXG4gICAgICBzaXplLFxuICAgIH0pO1xuICB9XG5cbiAgdHJpZ2dlclNoYWtlKGludGVuc2l0eSA9IDgsIGR1cmF0aW9uID0gMC4yOCk6IHZvaWQge1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBNYXRoLm1heCh0aGlzLnNoYWtlSW50ZW5zaXR5LCBpbnRlbnNpdHkpO1xuICAgIHRoaXMuc2hha2VUaW1lID0gTWF0aC5tYXgodGhpcy5zaGFrZVRpbWUsIGR1cmF0aW9uKTtcbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAsIGR0KSk7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ID0gKG0ueCArIG0udnggKiBjbGFtcGVkICsgMSkgJSAxO1xuICAgICAgbS55ID0gKG0ueSArIG0udnkgKiBjbGFtcGVkICsgMSkgJSAxO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGNsYW1wZWQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnggKj0gTWF0aC5wb3coMC4xOCwgY2xhbXBlZCk7XG4gICAgICBwLnZ5ID0gcC52eSAqIE1hdGgucG93KDAuMjUsIGNsYW1wZWQpICsgNjAgKiBjbGFtcGVkO1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkO1xuICAgICAgcC55ICs9IHAudnkgKiBjbGFtcGVkO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaW5nc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IChyLm1heFJhZGl1cyAtIHIucmFkaXVzKSAqIE1hdGgubWluKDEsIGNsYW1wZWQgKiA4LjUpICsgNDAgKiBjbGFtcGVkO1xuICAgICAgci5hbHBoYSAtPSBjbGFtcGVkICogMS45O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCkgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy5saWZlIC09IGNsYW1wZWQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYy55ICs9IGMudnkgKiBjbGFtcGVkO1xuICAgICAgYy52eSAqPSBNYXRoLnBvdygwLjQ1LCBjbGFtcGVkKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWUgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc2hha2VUaW1lIC0gY2xhbXBlZCk7XG4gICAgICBpZiAodGhpcy5zaGFrZVRpbWUgPT09IDApIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAwO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIEJhY2tncm91bmQgc2xhdGVcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxNjIwMWMnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGlmICh0aGlzLmJnUmVhZHkpIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5iZ0ltZy53aWR0aCAvIHRoaXMuYmdJbWcuaGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdyAvIGg7XG4gICAgICBsZXQgZHcgPSB3O1xuICAgICAgbGV0IGRoID0gaDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGR3ID0gdztcbiAgICAgICAgZGggPSB3IC8gaW1nUmF0aW87XG4gICAgICAgIGR5ID0gKGggLSBkaCkgLyAyO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGggPSBoO1xuICAgICAgICBkdyA9IGggKiBpbWdSYXRpbztcbiAgICAgICAgZHggPSAodyAtIGR3KSAvIDI7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjkyO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmJnSW1nLCBkeCwgZHksIGR3LCBkaCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBjaGFsayBkZWNvcmF0aXZlIGZvcm11bGFzXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc2MDAgMTZweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGNvbnN0IGYgb2YgQkdfRk9STVVMQVMpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGYucnggKiB3LCBmLnJ5ICogaCk7XG4gICAgICBjdHgucm90YXRlKGYucm90KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNDMsIDI0MSwgMjMwLCAke2YuYWxwaGF9KWA7XG4gICAgICBjdHguZmlsbFRleHQoZi50ZXh0LCAwLCAwKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBGbG9hdGluZyBjaGFsayBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjQzLCAyNDEsIDIzMCwgJHttLmFscGhhfSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLnggKiB3LCBtLnkgKiBoLCBtLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBGb3JlZ3JvdW5kIEZYIG92ZXJsYXlcbiAgICBmeC5zYXZlKCk7XG4gICAgZnguc2V0VHJhbnNmb3JtKDEsIDAsIDAsIDEsIDAsIDApO1xuICAgIGZ4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLmZ4Q2FudmFzLndpZHRoLCB0aGlzLmZ4Q2FudmFzLmhlaWdodCk7XG4gICAgZnguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIGlmICh0aGlzLnNoYWtlVGltZSA+IDApIHtcbiAgICAgIGNvbnN0IG94ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMiAqIHRoaXMuc2hha2VJbnRlbnNpdHk7XG4gICAgICBjb25zdCBveSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgZngudHJhbnNsYXRlKG94LCBveSk7XG4gICAgfVxuXG4gICAgLy8gU2hvY2t3YXZlIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmluZ3MpIHtcbiAgICAgIGZ4LnNhdmUoKTtcbiAgICAgIGZ4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgci5hbHBoYSk7XG4gICAgICBmeC5zdHJva2VTdHlsZSA9IHIuY29sb3I7XG4gICAgICBmeC5saW5lV2lkdGggPSAzO1xuICAgICAgZnguc2V0TGluZURhc2goWzEwLCA2XSk7XG4gICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgIGZ4LmFyYyhyLngsIHIueSwgci5yYWRpdXMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGZ4LnN0cm9rZSgpO1xuICAgICAgZngucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIENoYWxrIGR1c3QgcGFydGljbGVzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGZ4LnNhdmUoKTtcbiAgICAgIGZ4Lmdsb2JhbEFscGhhID0gcC5hbHBoYSAqIHQ7XG4gICAgICBmeC5maWxsU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgZnguYmVnaW5QYXRoKCk7XG4gICAgICBmeC5hcmMocC54LCBwLnksIHAuc2l6ZSAqICgwLjQgKyAwLjYgKiB0KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgZnguZmlsbCgpO1xuICAgICAgZngucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIGNoYWxrIGNhbGxvdXRzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FsbG91dHMpIHtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBjLmxpZmUgLyBjLm1heExpZmUpO1xuICAgICAgZnguc2F2ZSgpO1xuICAgICAgZnguZ2xvYmFsQWxwaGEgPSBNYXRoLm1pbigxLCB0ICogMS40KTtcbiAgICAgIGZ4LmZvbnQgPSBgNzAwICR7Yy5zaXplfXB4IFwiU3BhY2VNb25vXCIsIFwiUGluZ0ZhbmcgU0NcIiwgXCJNaWNyb3NvZnQgWWFIZWlcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBmeC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGZ4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBmeC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyLCAyMCwgMTcsIDAuOTIpJztcbiAgICAgIGZ4LnN0cm9rZVRleHQoYy50ZXh0LCBjLngsIGMueSk7XG4gICAgICBmeC5maWxsU3R5bGUgPSBjLmNvbG9yO1xuICAgICAgZnguZmlsbFRleHQoYy50ZXh0LCBjLngsIGMueSk7XG4gICAgICBmeC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgZngucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2FyZCwgRXZhbFJlc3VsdCwgUHJvcGVydHlEZWYsIFByb3BlcnR5SWQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBST1BFUlRJRVM6IFByb3BlcnR5RGVmW10gPSBbXG4gIC8vID09PSBcdTUyRkVcdTgwQTFcdTRFMEVcdTUxRTBcdTRGNTVcdTdDN0IgKGdlb21ldHJ5KSA9PT1cbiAge1xuICAgIGlkOiAnaHlwb3RlbnVzZScsXG4gICAgbmFtZTogJ1x1NTJGRVx1ODBBMVx1NUYyNlx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdnZW9tZXRyeScsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICBiYXNlQm9udXM6IDEwLFxuICAgIG11bHRCb251czogMC44LFxuICAgIGNvbG9yOiAnIzkzYzVmZCcsXG4gICAgcnVsZTogJ1x1NTNFRlx1NEY1Q1x1NjU3NFx1NjU3MFx1NzZGNFx1ODlEMlx1NEUwOVx1ODlEMlx1NUY2Mlx1NjU5Q1x1OEZCOSBjXHVGRjA4XHU4MUYzXHU1QzExXHU1NDJCXHU0RTAwXHU0RTJBIDRrKzEgXHU1NzhCXHU3RDIwXHU1NkUwXHU1QjUwXHVGRjA5JyxcbiAgICBleGFtcGxlczogJzUsIDEwLCAxMywgMTUsIDE3LCAyMCwgMjUsIDI2LCAyOSwgMzQsIDM3LCA0MScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyaWFuZ3VsYXInLFxuICAgIG5hbWU6ICdcdTRFMDlcdTg5RDJcdTVGNjJcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZ2VvbWV0cnknLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgYmFzZUJvbnVzOiAxMixcbiAgICBtdWx0Qm9udXM6IDEuMCxcbiAgICBjb2xvcjogJyM2MGE1ZmEnLFxuICAgIHJ1bGU6ICdcdTIyNjUgMyBcdTRFMTRcdTUzRUZcdTYzOTJcdTYyMTBcdTZCNjNcdTRFMDlcdTg5RDJcdTVGNjJcdTcwQjlcdTk2MzVcdTc2ODRcdTY1NzAgayhrKzEpLzInLFxuICAgIGV4YW1wbGVzOiAnMywgNiwgMTAsIDE1LCAyMSwgMjgsIDM2LCA0NSwgNTUsIDEyMCwgMTUzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3F1YXJlJyxcbiAgICBuYW1lOiAnXHU1QjhDXHU1MTY4XHU1RTczXHU2NUI5XHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2dlb21ldHJ5JyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIGJhc2VCb251czogMTQsXG4gICAgbXVsdEJvbnVzOiAxLjIsXG4gICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICBydWxlOiAnXHUyMjY1IDQgXHU0RTE0XHU3QjQ5XHU0RThFXHU2N0QwXHU0RTJBXHU2NTc0XHU2NTcwXHU1RTczXHU2NUI5XHU3Njg0XHU2NTcwIChrPHN1cD4yPC9zdXA+KScsXG4gICAgZXhhbXBsZXM6ICc0LCA5LCAxNiwgMjUsIDM2LCA0OSwgNjQsIDgxLCAxMDAsIDEyMSwgMTQ0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHl0aGFnb3JlYW5QcmltZScsXG4gICAgbmFtZTogJ1x1NTJGRVx1ODBBMVx1N0QyMFx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdnZW9tZXRyeScsXG4gICAgcmFyaXR5OiAnXHU4RkRCXHU5NjM2JyxcbiAgICBiYXNlQm9udXM6IDE4LFxuICAgIG11bHRCb251czogMS44LFxuICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgcnVsZTogJ1x1NUY2Mlx1NTk4MiA0aysxIFx1NzY4NFx1N0QyMFx1NjU3MFx1RkYwQ1x1NTNFRlx1NTUyRlx1NEUwMFx1ODg2OFx1NzkzQVx1NEUzQVx1NEUyNFx1NjU3NFx1NjU3MFx1NUU3M1x1NjVCOVx1NTQ4QycsXG4gICAgZXhhbXBsZXM6ICc1LCAxMywgMTcsIDI5LCAzNywgNDEsIDUzLCA2MSwgNzMsIDg5LCA5NycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BlbnRhZ29uYWwnLFxuICAgIG5hbWU6ICdcdTRFOTRcdThGQjlcdTVGNjJcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZ2VvbWV0cnknLFxuICAgIHJhcml0eTogJ1x1OEZEQlx1OTYzNicsXG4gICAgYmFzZUJvbnVzOiAxNixcbiAgICBtdWx0Qm9udXM6IDEuNixcbiAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIHJ1bGU6ICdcdTIyNjUgNSBcdTRFMTRcdTUzRUZcdTYzOTJcdTYyMTBcdTRFOTRcdThGQjlcdTVGNjJcdTcwQjlcdTk2MzVcdTc2ODRcdTY1NzAgaygza1x1MjIxMjEpLzInLFxuICAgIGV4YW1wbGVzOiAnNSwgMTIsIDIyLCAzNSwgNTEsIDcwLCA5MiwgMTE3LCAxNDUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoZXhhZ29uYWwnLFxuICAgIG5hbWU6ICdcdTUxNkRcdThGQjlcdTVGNjJcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZ2VvbWV0cnknLFxuICAgIHJhcml0eTogJ1x1OEZEQlx1OTYzNicsXG4gICAgYmFzZUJvbnVzOiAxNixcbiAgICBtdWx0Qm9udXM6IDEuNixcbiAgICBjb2xvcjogJyMyZGQ0YmYnLFxuICAgIHJ1bGU6ICdcdTIyNjUgNiBcdTRFMTRcdTUzRUZcdTYzOTJcdTYyMTBcdTUxNkRcdThGQjlcdTVGNjJcdTcwQjlcdTk2MzVcdTc2ODRcdTY1NzAgaygya1x1MjIxMjEpJyxcbiAgICBleGFtcGxlczogJzYsIDE1LCAyOCwgNDUsIDY2LCA5MSwgMTIwLCAxNTMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjZW50ZXJlZFNxdWFyZScsXG4gICAgbmFtZTogJ1x1NEUyRFx1NUZDM1x1NkI2M1x1NjVCOVx1NUY2Mlx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdnZW9tZXRyeScsXG4gICAgcmFyaXR5OiAnXHU4RkRCXHU5NjM2JyxcbiAgICBiYXNlQm9udXM6IDE4LFxuICAgIG11bHRCb251czogMS44LFxuICAgIGNvbG9yOiAnI2E3ZjNkMCcsXG4gICAgcnVsZTogJ1x1MjI2NSA1IFx1NEUxNFx1NzUzMVx1NEUyRFx1NUZDM1x1NzBCOVx1NTkxNlx1NjI2OVx1NkI2M1x1NjVCOVx1NUY2Mlx1NzBCOVx1OTYzNVx1Njc4NFx1NjIxMCAyayhrXHUyMjEyMSkrMScsXG4gICAgZXhhbXBsZXM6ICc1LCAxMywgMjUsIDQxLCA2MSwgODUsIDExMywgMTQ1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VudGVyZWRIZXgnLFxuICAgIG5hbWU6ICdcdTRFMkRcdTVGQzNcdTUxNkRcdThGQjlcdTVGNjJcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZ2VvbWV0cnknLFxuICAgIHJhcml0eTogJ1x1OEZEQlx1OTYzNicsXG4gICAgYmFzZUJvbnVzOiAyMCxcbiAgICBtdWx0Qm9udXM6IDIuMCxcbiAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgIHJ1bGU6ICdcdTIyNjUgNyBcdTRFMTRcdTUzRUZcdTYzOTJcdTYyMTBcdTg3MDJcdTdBOURcdTcyQjZcdTZCNjNcdTUxNkRcdThGQjlcdTVGNjJcdTcwQjlcdTk2MzUgM2soa1x1MjIxMjEpKzEnLFxuICAgIGV4YW1wbGVzOiAnNywgMTksIDM3LCA2MSwgOTEsIDEyNywgMTY5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3ViZScsXG4gICAgbmFtZTogJ1x1NUI4Q1x1NTE2OFx1N0FDQlx1NjVCOVx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdnZW9tZXRyeScsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICBiYXNlQm9udXM6IDI4LFxuICAgIG11bHRCb251czogMi41LFxuICAgIGNvbG9yOiAnI2E3OGJmYScsXG4gICAgcnVsZTogJ1x1MjI2NSA4IFx1NEUxNFx1N0I0OVx1NEU4RVx1NjdEMFx1NEUyQVx1NjU3NFx1NjU3MFx1N0FDQlx1NjVCOVx1NzY4NFx1NjU3MCAoazxzdXA+Mzwvc3VwPiknLFxuICAgIGV4YW1wbGVzOiAnOCwgMjcsIDY0LCAxMjUsIDIxNiwgMzQzLCA1MTIsIDcyOScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NxdWFyZVRyaWFuZ3VsYXInLFxuICAgIG5hbWU6ICdcdTRFMDlcdTg5RDJcdTVFNzNcdTY1QjlcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZ2VvbWV0cnknLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgYmFzZUJvbnVzOiA0NixcbiAgICBtdWx0Qm9udXM6IDQuMCxcbiAgICBjb2xvcjogJyNjMDg0ZmMnLFxuICAgIHJ1bGU6ICdcdTIyNjUgMzYgXHU0RTE0XHU1NDBDXHU2NUY2XHU2NjJGXHU0RTA5XHU4OUQyXHU1RjYyXHU2NTcwXHU0RTBFXHU1QjhDXHU1MTY4XHU1RTczXHU2NUI5XHU2NTcwJyxcbiAgICBleGFtcGxlczogJzM2LCAxMjI1LCA0MTYxNicsXG4gIH0sXG5cbiAgLy8gPT09IFx1NTZFMFx1NUI1MFx1NEUwRVx1NjU3NFx1OTY2NFx1N0M3QiAoZGl2aXNvcikgPT09XG4gIHtcbiAgICBpZDogJ3NlbWlwcmltZScsXG4gICAgbmFtZTogJ1x1NTM0QVx1N0QyMFx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdkaXZpc29yJyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIGJhc2VCb251czogMTAsXG4gICAgbXVsdEJvbnVzOiAwLjgsXG4gICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICBydWxlOiAnXHU2MDcwXHU1OTdEXHU2NjJGXHU0RTI0XHU0RTJBXHU3RDIwXHU2NTcwXHU3Njg0XHU0RTU4XHU3OUVGXHVGRjA4XHU0RTI0XHU0RTJBXHU3RDIwXHU2NTcwXHU1M0VGXHU3NkY4XHU1NDBDXHVGRjA5JyxcbiAgICBleGFtcGxlczogJzQsIDYsIDksIDEwLCAxNCwgMTUsIDIxLCAyMiwgMjUsIDI2LCAzMywgMzUnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoaWdobHlDb21wb3NpdGUnLFxuICAgIG5hbWU6ICdcdTlBRDhcdTU0MDhcdTYyMTBcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZGl2aXNvcicsXG4gICAgcmFyaXR5OiAnXHU4RkRCXHU5NjM2JyxcbiAgICBiYXNlQm9udXM6IDIyLFxuICAgIG11bHRCb251czogMi4wLFxuICAgIGNvbG9yOiAnI2ZjZDM0ZCcsXG4gICAgcnVsZTogJ1x1MjI2NSA0IFx1NEUxNFx1NkI2M1x1NTZFMFx1NjU3MFx1NEUyQVx1NjU3MFx1NEUyNVx1NjgzQ1x1NTkxQVx1NEU4RVx1NEVGQlx1NEY1NVx1NkJENFx1NUI4M1x1NUMwRlx1NzY4NFx1NkI2M1x1NjU3NFx1NjU3MCcsXG4gICAgZXhhbXBsZXM6ICc0LCA2LCAxMiwgMjQsIDM2LCA0OCwgNjAsIDEyMCwgMTgwLCAyNDAsIDM2MCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FtaWNhYmxlJyxcbiAgICBuYW1lOiAnXHU0RUIyXHU1NDhDXHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2Rpdmlzb3InLFxuICAgIHJhcml0eTogJ1x1NEYyMFx1OEJGNCcsXG4gICAgYmFzZUJvbnVzOiA3MixcbiAgICBtdWx0Qm9udXM6IDUuNSxcbiAgICBjb2xvcjogJyNmOWE4ZDQnLFxuICAgIHJ1bGU6ICdcdTRFMEVcdTUzRTZcdTRFMDBcdTRFMERcdTU0MENcdTY1NzRcdTY1NzBcdTRFOTJcdTRFM0FcdTc3MUZcdTU2RTBcdTY1NzBcdTRFNEJcdTU0OEMgKFx1NTk4MiAyMjAgXHU0RTBFIDI4NCknLFxuICAgIGV4YW1wbGVzOiAnMjIwLCAyODQsIDExODQsIDEyMTAsIDI2MjAsIDI5MjQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXJmZWN0JyxcbiAgICBuYW1lOiAnXHU1QjhDXHU1MTY4XHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2Rpdmlzb3InLFxuICAgIHJhcml0eTogJ1x1NEYyMFx1OEJGNCcsXG4gICAgYmFzZUJvbnVzOiA4MixcbiAgICBtdWx0Qm9udXM6IDYuNSxcbiAgICBjb2xvcjogJyNmZGUwNjgnLFxuICAgIHJ1bGU6ICdcdTdCNDlcdTRFOEVcdTUxNzZcdTYyNDBcdTY3MDlcdTc3MUZcdTU2RTBcdTY1NzBcdTRFNEJcdTU0OENcdTc2ODRcdTY3ODFcdTdBMDBcdTY3MDlcdTVCOENcdTdGOEVcdTY1NzRcdTY1NzAnLFxuICAgIGV4YW1wbGVzOiAnNiwgMjgsIDQ5NiwgODEyOCcsXG4gIH0sXG5cbiAgLy8gPT09IFx1NTM0MVx1OEZEQlx1NTIzNlx1NEY0RFx1OEZEMFx1N0I5N1x1NEUwRVx1OERBM1x1NTQ3M1x1NjU3MFx1NUI1NyAoZGlnaXQpID09PVxuICB7XG4gICAgaWQ6ICdoYXJzaGFkJyxcbiAgICBuYW1lOiAnXHU1NEM4XHU2Qzk5XHU1RkI3XHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2RpZ2l0JyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIGJhc2VCb251czogMTIsXG4gICAgbXVsdEJvbnVzOiAwLjksXG4gICAgY29sb3I6ICcjZmRiYTc0JyxcbiAgICBydWxlOiAnXHUyMjY1IDEwIFx1NEUxNFx1ODBGRFx1ODhBQlx1ODFFQVx1OEVBQlx1NTQwNFx1NEY0RFx1NjU3MFx1NUI1N1x1NEU0Qlx1NTQ4Q1x1NjU3NFx1OTY2NFx1NzY4NFx1NjU3MCcsXG4gICAgZXhhbXBsZXM6ICcxMCwgMTIsIDE4LCAyMCwgMjEsIDI0LCAyNywgMzYsIDEwMCwgMTUzJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFwcHknLFxuICAgIG5hbWU6ICdcdTVGRUJcdTRFNTBcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZGlnaXQnLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgYmFzZUJvbnVzOiAxNCxcbiAgICBtdWx0Qm9udXM6IDEuMixcbiAgICBjb2xvcjogJyNmZGE0YWYnLFxuICAgIHJ1bGU6ICdcdTIyNjUgNyBcdTRFMTRcdTUzQ0RcdTU5MERcdTZDNDJcdTU0MDRcdTRGNERcdTY1NzBcdTVCNTdcdTVFNzNcdTY1QjlcdTU0OENcdTY3MDBcdTdFQzhcdTY1MzZcdTY1NUJcdTRFOEUgMScsXG4gICAgZXhhbXBsZXM6ICc3LCAxMCwgMTMsIDE5LCAyMywgMjgsIDMxLCAzMiwgNDQsIDY4LCAxMDAnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYWxpbmRyb21lJyxcbiAgICBuYW1lOiAnXHU1NkRFXHU2NTg3XHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2RpZ2l0JyxcbiAgICByYXJpdHk6ICdcdThGREJcdTk2MzYnLFxuICAgIGJhc2VCb251czogMTgsXG4gICAgbXVsdEJvbnVzOiAxLjYsXG4gICAgY29sb3I6ICcjZmRlMDY4JyxcbiAgICBydWxlOiAnXHUyMjY1IDEwIFx1NEUxNFx1NkI2M1x1NUU4Rlx1NEUwRVx1NTAxMlx1NUU4Rlx1NEU2Nlx1NTE5OVx1NUI4Q1x1NTE2OFx1NEUwMFx1ODFGNFx1NzY4NFx1NjU3NFx1NjU3MCcsXG4gICAgZXhhbXBsZXM6ICcxMSwgMjIsIDU1LCAxMDEsIDEyMSwgMTMxLCAxNzEsIDI1MiwgMTMzMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NtaXRoJyxcbiAgICBuYW1lOiAnXHU1M0YyXHU1QkM2XHU2NUFGXHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2RpZ2l0JyxcbiAgICByYXJpdHk6ICdcdThGREJcdTk2MzYnLFxuICAgIGJhc2VCb251czogMjAsXG4gICAgbXVsdEJvbnVzOiAxLjgsXG4gICAgY29sb3I6ICcjZmI5MjNjJyxcbiAgICBydWxlOiAnXHU1NDA4XHU2NTcwXHU0RTE0XHU1NDA0XHU0RjREXHU2NTcwXHU1QjU3XHU0RTRCXHU1NDhDXHU3QjQ5XHU0RThFXHU2MjQwXHU2NzA5XHU4RDI4XHU1NkUwXHU2NTcwXHU3Njg0XHU2NTcwXHU1QjU3XHU1NDhDXHU2MDNCXHU1NDhDJyxcbiAgICBleGFtcGxlczogJzQsIDIyLCAyNywgNTgsIDg1LCA5NCwgMTIxLCAxNjYsIDIwMicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VtaXJwJyxcbiAgICBuYW1lOiAnXHU3RUREXHU1OTk5XHU3RDIwXHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2RpZ2l0JyxcbiAgICByYXJpdHk6ICdcdThGREJcdTk2MzYnLFxuICAgIGJhc2VCb251czogMjIsXG4gICAgbXVsdEJvbnVzOiAyLjAsXG4gICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICBydWxlOiAnXHU2NzJDXHU4RUFCXHU2NjJGXHU3RDIwXHU2NTcwXHVGRjBDXHU1MDEyXHU1RThGXHU0RTY2XHU1MTk5XHU1NDBFXHU2NjJGXHU1M0U2XHU0RTAwXHU0RTJBXHU0RTBEXHU1NDBDXHU3Njg0XHU3RDIwXHU2NTcwXHVGRjA4XHU0RTBEXHU1NDJCXHU1NkRFXHU2NTg3XHVGRjA5JyxcbiAgICBleGFtcGxlczogJzEzLCAxNywgMzEsIDM3LCA3MSwgNzMsIDc5LCA5NywgMTA3LCAxMTMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYWxpbmRyb21pY1ByaW1lJyxcbiAgICBuYW1lOiAnXHU1NkRFXHU2NTg3XHU3RDIwXHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2RpZ2l0JyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIGJhc2VCb251czogMjgsXG4gICAgbXVsdEJvbnVzOiAyLjYsXG4gICAgY29sb3I6ICcjZjQ3MmI2JyxcbiAgICBydWxlOiAnXHUyMjY1IDExIFx1NEUxNFx1NTQwQ1x1NjVGNlx1NkVFMVx1OERCM1x1N0QyMFx1NjU3MFx1NEUwRVx1NTZERVx1NjU4N1x1NjU3MFx1Njc2MVx1NEVGNicsXG4gICAgZXhhbXBsZXM6ICcxMSwgMTAxLCAxMzEsIDE1MSwgMTgxLCAxOTEsIDMxMywgNzI3JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXV0b21vcnBoaWMnLFxuICAgIG5hbWU6ICdcdTgxRUFcdTVCODhcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZGlnaXQnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgYmFzZUJvbnVzOiAzMCxcbiAgICBtdWx0Qm9udXM6IDIuOCxcbiAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIHJ1bGU6ICdcdTIyNjUgNSBcdTRFMTRcdTVFNzNcdTY1QjlcdTU0MEVcdTY3MkJcdTVDM0VcdTUxRTBcdTRGNERcdTY1NzBcdTYwNzBcdTU5N0RcdTdCNDlcdTRFOEVcdThCRTVcdTY1NzBcdTY3MkNcdThFQUInLFxuICAgIGV4YW1wbGVzOiAnNSAoMjUpLCA2ICgzNiksIDI1ICg2MjUpLCA3NiAoNTc3NiksIDM3NiwgNjI1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAna2FwcmVrYXInLFxuICAgIG5hbWU6ICdcdTUzNjFcdTY2NkVcdTk2RjdcdTUzNjFcdTVDMTRcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZGlnaXQnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgYmFzZUJvbnVzOiAzNixcbiAgICBtdWx0Qm9udXM6IDMuMixcbiAgICBjb2xvcjogJyNmYWNjMTUnLFxuICAgIHJ1bGU6ICdcdTIyNjUgOSBcdTRFMTRcdTVFNzNcdTY1QjlcdTYyQzZcdTYyMTBcdTVERTZcdTUzRjNcdTRFMjRcdTZCQjVcdUZGMDhcdTUzRjNcdTZCQjUgPiAwXHVGRjA5XHU3NkY4XHU1MkEwXHU3QjQ5XHU0RThFXHU1MzlGXHU2NTcwJyxcbiAgICBleGFtcGxlczogJzkgKDgrMSksIDQ1ICgyMCsyNSksIDU1LCA5OSwgMjk3LCA3MDMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdrZWl0aCcsXG4gICAgbmFtZTogJ1x1NTFFRlx1NjVBRlx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdkaWdpdCcsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICBiYXNlQm9udXM6IDQyLFxuICAgIG11bHRCb251czogMy42LFxuICAgIGNvbG9yOiAnI2EzZTYzNScsXG4gICAgcnVsZTogJ1x1MjI2NSAxMCBcdTRFMTRcdTRFRTVcdTU0MDRcdTRGNERcdTRGNUNcdTUyMURcdTk4NzlcdTYzMDlcdTdDN0JcdTY1OTBcdTZDRTJcdTkwQTNcdTU5NTFcdTkwMTJcdTYzQThcdTgwRkRcdTkxQ0RcdTY1QjBcdTc1MUZcdTYyMTBcdTgxRUFcdThFQUInLFxuICAgIGV4YW1wbGVzOiAnMTQsIDE5LCAyOCwgNDcsIDYxLCA3NSwgMTk3LCA3NDInLFxuICB9LFxuICB7XG4gICAgaWQ6ICduYXJjaXNzaXN0aWMnLFxuICAgIG5hbWU6ICdcdTZDMzRcdTRFRDlcdTgyQjFcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZGlnaXQnLFxuICAgIHJhcml0eTogJ1x1NEYyMFx1OEJGNCcsXG4gICAgYmFzZUJvbnVzOiA3MixcbiAgICBtdWx0Qm9udXM6IDUuNSxcbiAgICBjb2xvcjogJyNmNDcyYjYnLFxuICAgIHJ1bGU6ICdcdTIyNjUgMTAwIFx1NEUxNFx1NTQwNFx1NEY0RFx1NjU3MFx1NUI1N1x1NzY4NFx1MzAwQ1x1NEY0RFx1NjU3MFx1NkIyMVx1NUU0Mlx1MzAwRFx1NEU0Qlx1NTQ4Q1x1N0I0OVx1NEU4RVx1NjcyQ1x1OEVBQicsXG4gICAgZXhhbXBsZXM6ICcxNTMgKDE8c3VwPjM8L3N1cD4rNTxzdXA+Mzwvc3VwPiszPHN1cD4zPC9zdXA+KSwgMzcwLCAzNzEsIDQwNywgMTYzNCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ZhbXBpcmUnLFxuICAgIG5hbWU6ICdcdTU0MzhcdTg4NDBcdTlCM0NcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnZGlnaXQnLFxuICAgIHJhcml0eTogJ1x1NEYyMFx1OEJGNCcsXG4gICAgYmFzZUJvbnVzOiA4MixcbiAgICBtdWx0Qm9udXM6IDYuNSxcbiAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgIHJ1bGU6ICdcdTUwNzZcdTY1NzBcdTRGNERcdTRFMTRcdTUzRUZcdTYyQzZcdTYyMTBcdTRFMjRcdTdCNDlcdTk1N0ZcdTU2RTBcdTY1NzBcdTRFNEJcdTc5RUZcdUZGMDhcdTU0MkJcdTUzOUZcdTY1NzBcdTUxNjhcdTkwRThcdTY1NzBcdTVCNTdcdTRFMTRcdTRFMERcdTUxNjhcdTRFRTUgMCBcdTdFRDNcdTVDM0VcdUZGMDknLFxuICAgIGV4YW1wbGVzOiAnMTI2MCAoMjFcdTAwRDc2MCksIDEzOTUgKDE1XHUwMEQ3OTMpLCAxNDM1LCAxNTMwLCAxODI3JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmFjdG9yaW9uJyxcbiAgICBuYW1lOiAnXHU5NjM2XHU0RTU4XHU1NDhDXHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ2RpZ2l0JyxcbiAgICByYXJpdHk6ICdcdTRGMjBcdThCRjQnLFxuICAgIGJhc2VCb251czogOTIsXG4gICAgbXVsdEJvbnVzOiA3LjUsXG4gICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICBydWxlOiAnXHUyMjY1IDEwIFx1NEUxNFx1NTQwNFx1NEY0RFx1NjU3MFx1NUI1N1x1OTYzNlx1NEU1OFx1NEU0Qlx1NTQ4Q1x1N0I0OVx1NEU4RVx1NjcyQ1x1OEVBQlx1RkYwOFx1NTE2OFx1NUI4N1x1NUI5OVx1NEVDNSAxNDVcdTMwMDE0MDU4NSBcdTdCNDlcdTY3ODFcdTVDMTFcdTY1NzBcdUZGMDknLFxuICAgIGV4YW1wbGVzOiAnMTQ1ICgxISs0ISs1ISksIDQwNTg1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAna2FwcmVrYXJDb25zdCcsXG4gICAgbmFtZTogJ1x1NTM2MVx1NjY2RVx1OTZGN1x1NTM2MVx1NUMxNFx1NUUzOFx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdkaWdpdCcsXG4gICAgcmFyaXR5OiAnXHU0RjIwXHU4QkY0JyxcbiAgICBiYXNlQm9udXM6IDExMCxcbiAgICBtdWx0Qm9udXM6IDguNSxcbiAgICBjb2xvcjogJyNmZGUwNjgnLFxuICAgIHJ1bGU6ICdcdTU2REJcdTRGNERcdTY1NzBcdTkxQ0RcdTYzOTJcdTY3MDBcdTU5MjdcdTUxQ0ZcdTY3MDBcdTVDMEZcdTY3MDBcdTdFQzhcdTYwNTJcdTY1MzZcdTY1NUJcdTRFOEVcdTc5NUVcdTc5RDhcdTVFMzhcdTY1NzAgNjE3NCcsXG4gICAgZXhhbXBsZXM6ICc2MTc0ICg3NjQxXHUyMjEyMTQ2Nz02MTc0KScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N5Y2xpYycsXG4gICAgbmFtZTogJ1x1NUZBQVx1NzNBRlx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdkaWdpdCcsXG4gICAgcmFyaXR5OiAnXHU0RjIwXHU4QkY0JyxcbiAgICBiYXNlQm9udXM6IDEyMCxcbiAgICBtdWx0Qm9udXM6IDkuNSxcbiAgICBjb2xvcjogJyMyMmQzZWUnLFxuICAgIHJ1bGU6ICdcdTRFNThcdTRFRTUgMSBcdTgxRjMgNiBcdTU0MEVcdTY1NzBcdTVCNTdcdTk4N0FcdTVFOEZcdTUzRDFcdTc1MUZcdTVCOENcdTdGOEVcdTVGQUFcdTczQUZcdTc5RkJcdTRGNERcdTc2ODRcdTUxNkRcdTRGNERcdTU5NDdcdThGRjlcdTY1NzAnLFxuICAgIGV4YW1wbGVzOiAnMTQyODU3IChcdTAwRDcyPTI4NTcxNCwgXHUwMEQ3Mz00Mjg1NzEpJyxcbiAgfSxcblxuICAvLyA9PT0gXHU3RUNGXHU1MTc4XHU2NTcwXHU1MjE3XHU0RTBFXHU3QTAwXHU2NzA5XHU3RUQzXHU2Nzg0IChzZXF1ZW5jZSkgPT09XG4gIHtcbiAgICBpZDogJ3ByaW1lJyxcbiAgICBuYW1lOiAnXHU3RDIwXHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ3NlcXVlbmNlJyxcbiAgICByYXJpdHk6ICdcdTY2NkVcdTkwMUEnLFxuICAgIGJhc2VCb251czogMTQsXG4gICAgbXVsdEJvbnVzOiAxLjIsXG4gICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICBydWxlOiAnXHU1OTI3XHU0RThFIDEgXHU0RTE0XHU0RUM1XHU4MEZEXHU4OEFCIDEgXHU1NDhDXHU4MUVBXHU4RUFCXHU2NTc0XHU5NjY0XHU3Njg0XHU4MUVBXHU3MTM2XHU2NTcwJyxcbiAgICBleGFtcGxlczogJzIsIDMsIDUsIDcsIDExLCAxMywgMTcsIDE5LCAyMywgMzcsIDEzMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R3aW5QcmltZScsXG4gICAgbmFtZTogJ1x1NUI2QVx1NzUxRlx1N0QyMFx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdzZXF1ZW5jZScsXG4gICAgcmFyaXR5OiAnXHU4RkRCXHU5NjM2JyxcbiAgICBiYXNlQm9udXM6IDE2LFxuICAgIG11bHRCb251czogMS41LFxuICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgcnVsZTogJ1x1N0QyMFx1NjU3MCBwIFx1NEUxNCBwXHUyMjEyMiBcdTYyMTYgcCsyIFx1NTQwQ1x1NEUzQVx1N0QyMFx1NjU3MCcsXG4gICAgZXhhbXBsZXM6ICczLCA1LCA3LCAxMSwgMTMsIDE3LCAxOSwgMjksIDMxLCA0MSwgNDMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmaWJvbmFjY2knLFxuICAgIG5hbWU6ICdcdTY1OTBcdTZDRTJcdTkwQTNcdTU5NTFcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnc2VxdWVuY2UnLFxuICAgIHJhcml0eTogJ1x1OEZEQlx1OTYzNicsXG4gICAgYmFzZUJvbnVzOiAxOCxcbiAgICBtdWx0Qm9udXM6IDEuOCxcbiAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgIHJ1bGU6ICdcdTIyNjUgMiBcdTRFMTRcdTVDNUVcdTRFOEVcdTY1OTBcdTZDRTJcdTkwQTNcdTU5NTFcdTY1NzBcdTUyMTcgKEY8c3ViPm48L3N1Yj4gPSBGPHN1Yj5uLTE8L3N1Yj4gKyBGPHN1Yj5uLTI8L3N1Yj4pJyxcbiAgICBleGFtcGxlczogJzIsIDMsIDUsIDgsIDEzLCAyMSwgMzQsIDU1LCA4OSwgMTQ0LCAyMzMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb3dlck9mMicsXG4gICAgbmFtZTogJzJcdTc2ODRcdTVFNDInLFxuICAgIGNhdGVnb3J5OiAnc2VxdWVuY2UnLFxuICAgIHJhcml0eTogJ1x1OEZEQlx1OTYzNicsXG4gICAgYmFzZUJvbnVzOiAyMCxcbiAgICBtdWx0Qm9udXM6IDEuOCxcbiAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgIHJ1bGU6ICdcdTIyNjUgMiBcdTRFMTRcdTVGNjJcdTU5ODIgMjxzdXA+azwvc3VwPiBcdTc2ODRcdTRFOENcdThGREJcdTUyMzZcdTU3RkFcdTUxQzZcdTY1NzAnLFxuICAgIGV4YW1wbGVzOiAnMiwgNCwgOCwgMTYsIDMyLCA2NCwgMTI4LCAyNTYsIDUxMiwgMTAyNCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhdGFsYW4nLFxuICAgIG5hbWU6ICdcdTUzNjFcdTcyNzlcdTUxNzBcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnc2VxdWVuY2UnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgYmFzZUJvbnVzOiAzMCxcbiAgICBtdWx0Qm9udXM6IDIuOCxcbiAgICBjb2xvcjogJyM4MThjZjgnLFxuICAgIHJ1bGU6ICdcdTIyNjUgMiBcdTRFMTRcdTVDNUVcdTRFOEVcdTdFQzRcdTU0MDhcdTY1NzBcdTVCNjZcdTdFQ0ZcdTUxNzhcdTUzNjFcdTcyNzlcdTUxNzBcdTY1NzBcdTUyMTcgQzxzdWI+azwvc3ViPicsXG4gICAgZXhhbXBsZXM6ICcyLCA1LCAxNCwgNDIsIDEzMiwgNDI5LCAxNDMwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmFjdG9yaWFsJyxcbiAgICBuYW1lOiAnXHU5NjM2XHU0RTU4XHU2NTcwJyxcbiAgICBjYXRlZ29yeTogJ3NlcXVlbmNlJyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIGJhc2VCb251czogMzIsXG4gICAgbXVsdEJvbnVzOiAzLjAsXG4gICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICBydWxlOiAnXHUyMjY1IDYgXHU0RTE0XHU1RjYyXHU1OTgyIG4hIFx1NzY4NFx1OTYzNlx1NEU1OFx1NEU1OFx1NzlFRicsXG4gICAgZXhhbXBsZXM6ICc2LCAyNCwgMTIwLCA3MjAsIDUwNDAsIDQwMzIwJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWVyc2VubmVQcmltZScsXG4gICAgbmFtZTogJ1x1Njg4NVx1NjhFRVx1N0QyMFx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdzZXF1ZW5jZScsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICBiYXNlQm9udXM6IDQwLFxuICAgIG11bHRCb251czogMy41LFxuICAgIGNvbG9yOiAnIzIyZDNlZScsXG4gICAgcnVsZTogJ1x1NUY2Mlx1NTk4MiAyPHN1cD5wPC9zdXA+IFx1MjIxMiAxIFx1NzY4NFx1N0EwMFx1NjcwOVx1N0QyMFx1NjU3MCcsXG4gICAgZXhhbXBsZXM6ICczLCA3LCAzMSwgMTI3LCA4MTkxLCAxMzEwNzEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmZXJtYXRQcmltZScsXG4gICAgbmFtZTogJ1x1OEQzOVx1OUE2Q1x1N0QyMFx1NjU3MCcsXG4gICAgY2F0ZWdvcnk6ICdzZXF1ZW5jZScsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICBiYXNlQm9udXM6IDQ0LFxuICAgIG11bHRCb251czogNC4wLFxuICAgIGNvbG9yOiAnI2U4NzlmOScsXG4gICAgcnVsZTogJ1x1NUY2Mlx1NTk4MiAyPHN1cD4yXm48L3N1cD4gKyAxIFx1NzY4NFx1N0QyMFx1NjU3MFx1RkYwOFx1NURGMlx1NzdFNVx1NEVDNSA1IFx1NEUyQVx1RkYwOScsXG4gICAgZXhhbXBsZXM6ICczLCA1LCAxNywgMjU3LCA2NTUzNycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RheGljYWInLFxuICAgIG5hbWU6ICdcdTUxRkFcdTc5REZcdThGNjZcdTY1NzAnLFxuICAgIGNhdGVnb3J5OiAnc2VxdWVuY2UnLFxuICAgIHJhcml0eTogJ1x1NEYyMFx1OEJGNCcsXG4gICAgYmFzZUJvbnVzOiAxMzAsXG4gICAgbXVsdEJvbnVzOiAxMS4wLFxuICAgIGNvbG9yOiAnI2ZkZTA2OCcsXG4gICAgcnVsZTogJ1x1ODBGRFx1NzUyOFx1NEUyNFx1NzlDRFx1NEUwRFx1NTQwQ1x1NjVCOVx1NUYwRlx1ODg2OFx1NzkzQVx1NEUzQVx1NEUyNFx1NkI2M1x1NjU3NFx1NjU3MFx1N0FDQlx1NjVCOVx1NTQ4Q1x1RkYwOFx1N0VDOFx1Njc4MVx1NjU3MFx1OEJCQVx1NUY2OVx1ODZDQlx1RkYwOScsXG4gICAgZXhhbXBsZXM6ICcxNzI5ICgxPHN1cD4zPC9zdXA+KzEyPHN1cD4zPC9zdXA+ID0gOTxzdXA+Mzwvc3VwPisxMDxzdXA+Mzwvc3VwPiksIDQxMDQnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFBST1BFUlRZX01BUDogUmVjb3JkPFByb3BlcnR5SWQsIFByb3BlcnR5RGVmPiA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgUFJPUEVSVElFUy5tYXAoKHApID0+IFtwLmlkLCBwXSlcbikgYXMgUmVjb3JkPFByb3BlcnR5SWQsIFByb3BlcnR5RGVmPjtcblxuZnVuY3Rpb24gaXNFeGFjdFNxdWFyZSh4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKHgpIHx8IHggPCAwKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHIgPSBNYXRoLnJvdW5kKE1hdGguc3FydCh4KSk7XG4gIHJldHVybiByICogciA9PT0geDtcbn1cblxuZnVuY3Rpb24gZGlnaXRTdW0objogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHN1bSA9IDA7XG4gIGxldCB0ZW1wID0gbjtcbiAgd2hpbGUgKHRlbXAgPiAwKSB7XG4gICAgc3VtICs9IHRlbXAgJSAxMDtcbiAgICB0ZW1wID0gTWF0aC5mbG9vcih0ZW1wIC8gMTApO1xuICB9XG4gIHJldHVybiBzdW07XG59XG5cbmZ1bmN0aW9uIHN1bVByb3BlckRpdmlzb3JzKG46IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChuIDwgMikgcmV0dXJuIDA7XG4gIGxldCBzdW0gPSAxO1xuICBjb25zdCBsaW1pdCA9IE1hdGguZmxvb3IoTWF0aC5zcXJ0KG4pKTtcbiAgZm9yIChsZXQgZCA9IDI7IGQgPD0gbGltaXQ7IGQrKykge1xuICAgIGlmIChuICUgZCA9PT0gMCkge1xuICAgICAgc3VtICs9IGQ7XG4gICAgICBjb25zdCBvdGhlciA9IG4gLyBkO1xuICAgICAgaWYgKG90aGVyICE9PSBkKSBzdW0gKz0gb3RoZXI7XG4gICAgfVxuICB9XG4gIHJldHVybiBzdW07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1ByaW1lKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDIpIHJldHVybiBmYWxzZTtcbiAgaWYgKG4gPT09IDIpIHJldHVybiB0cnVlO1xuICBpZiAobiAlIDIgPT09IDApIHJldHVybiBmYWxzZTtcbiAgY29uc3QgbGltaXQgPSBNYXRoLmZsb29yKE1hdGguc3FydChuKSk7XG4gIGZvciAobGV0IGQgPSAzOyBkIDw9IGxpbWl0OyBkICs9IDIpIHtcbiAgICBpZiAobiAlIGQgPT09IDApIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzVHdpblByaW1lKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gaXNQcmltZShuKSAmJiAoaXNQcmltZShuIC0gMikgfHwgaXNQcmltZShuICsgMikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNIeXBvdGVudXNlTnVtYmVyKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDUpIHJldHVybiBmYWxzZTtcbiAgbGV0IHRlbXAgPSBuO1xuICB3aGlsZSAodGVtcCAlIDIgPT09IDApIHRlbXAgLz0gMjtcbiAgZm9yIChsZXQgZCA9IDM7IGQgKiBkIDw9IHRlbXA7IGQgKz0gMikge1xuICAgIGlmICh0ZW1wICUgZCA9PT0gMCkge1xuICAgICAgaWYgKGQgJSA0ID09PSAxKSByZXR1cm4gdHJ1ZTtcbiAgICAgIHdoaWxlICh0ZW1wICUgZCA9PT0gMCkgdGVtcCAvPSBkO1xuICAgIH1cbiAgfVxuICByZXR1cm4gdGVtcCA+IDEgJiYgdGVtcCAlIDQgPT09IDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1B5dGhhZ29yZWFuUHJpbWUobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc1ByaW1lKG4pICYmIG4gJSA0ID09PSAxO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDZW50ZXJlZEhleGFnb25hbChuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCA3KSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGRpc2MgPSAxMiAqIG4gLSAzO1xuICBpZiAoIWlzRXhhY3RTcXVhcmUoZGlzYykpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgcyA9IE1hdGgucm91bmQoTWF0aC5zcXJ0KGRpc2MpKTtcbiAgcmV0dXJuICgzICsgcykgJSA2ID09PSAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQZW50YWdvbmFsKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDUpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgZGlzYyA9IDI0ICogbiArIDE7XG4gIGlmICghaXNFeGFjdFNxdWFyZShkaXNjKSkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBzID0gTWF0aC5yb3VuZChNYXRoLnNxcnQoZGlzYykpO1xuICByZXR1cm4gKDEgKyBzKSAlIDYgPT09IDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0hleGFnb25hbChuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCA2KSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGRpc2MgPSA4ICogbiArIDE7XG4gIGlmICghaXNFeGFjdFNxdWFyZShkaXNjKSkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBzID0gTWF0aC5yb3VuZChNYXRoLnNxcnQoZGlzYykpO1xuICByZXR1cm4gKDEgKyBzKSAlIDQgPT09IDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NlbnRlcmVkU3F1YXJlKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDUpIHJldHVybiBmYWxzZTtcbiAgcmV0dXJuIGlzRXhhY3RTcXVhcmUoMiAqIG4gLSAxKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGFsaW5kcm9tZShuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCAxMCkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBzID0gU3RyaW5nKG4pO1xuICByZXR1cm4gcyA9PT0gcy5zcGxpdCgnJykucmV2ZXJzZSgpLmpvaW4oJycpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQYWxpbmRyb21pY1ByaW1lKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gbiA+PSAxMSAmJiBpc1ByaW1lKG4pICYmIGlzUGFsaW5kcm9tZShuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzRW1pcnAobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgMTMgfHwgIWlzUHJpbWUobikpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgcmV2ID0gTnVtYmVyKFN0cmluZyhuKS5zcGxpdCgnJykucmV2ZXJzZSgpLmpvaW4oJycpKTtcbiAgcmV0dXJuIHJldiAhPT0gbiAmJiBpc1ByaW1lKHJldik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc05hcmNpc3Npc3RpYyhuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCAxMDApIHJldHVybiBmYWxzZTtcbiAgY29uc3QgZGlnaXRzID0gU3RyaW5nKG4pLnNwbGl0KCcnKS5tYXAoTnVtYmVyKTtcbiAgY29uc3QgcCA9IGRpZ2l0cy5sZW5ndGg7XG4gIGxldCBzdW0gPSAwO1xuICBmb3IgKGNvbnN0IGQgb2YgZGlnaXRzKSBzdW0gKz0gTWF0aC5wb3coZCwgcCk7XG4gIHJldHVybiBzdW0gPT09IG47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1BlcmZlY3RTcXVhcmUobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgNCkgcmV0dXJuIGZhbHNlO1xuICByZXR1cm4gaXNFeGFjdFNxdWFyZShuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVyZmVjdEN1YmUobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgOCkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCByID0gTWF0aC5yb3VuZChNYXRoLmNicnQobikpO1xuICByZXR1cm4gciAqIHIgKiByID09PSBuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNUcmlhbmd1bGFyKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDMpIHJldHVybiBmYWxzZTtcbiAgcmV0dXJuIGlzRXhhY3RTcXVhcmUoOCAqIG4gKyAxKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzU3F1YXJlVHJpYW5ndWxhcihuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIG4gPj0gMzYgJiYgaXNQZXJmZWN0U3F1YXJlKG4pICYmIGlzVHJpYW5ndWxhcihuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzRmlib25hY2NpKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDIpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgYmFzZSA9IDUgKiBuICogbjtcbiAgcmV0dXJuIGlzRXhhY3RTcXVhcmUoYmFzZSArIDQpIHx8IGlzRXhhY3RTcXVhcmUoYmFzZSAtIDQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNIYXJzaGFkKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDEwKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHN1bSA9IGRpZ2l0U3VtKG4pO1xuICByZXR1cm4gc3VtID4gMCAmJiBuICUgc3VtID09PSAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNIYXBweShuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCA3KSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHNlZW4gPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgbGV0IGN1ciA9IG47XG4gIHdoaWxlIChjdXIgIT09IDEgJiYgIXNlZW4uaGFzKGN1cikpIHtcbiAgICBzZWVuLmFkZChjdXIpO1xuICAgIGxldCBuZXh0ID0gMDtcbiAgICBsZXQgdGVtcCA9IGN1cjtcbiAgICB3aGlsZSAodGVtcCA+IDApIHtcbiAgICAgIGNvbnN0IGQgPSB0ZW1wICUgMTA7XG4gICAgICBuZXh0ICs9IGQgKiBkO1xuICAgICAgdGVtcCA9IE1hdGguZmxvb3IodGVtcCAvIDEwKTtcbiAgICB9XG4gICAgY3VyID0gbmV4dDtcbiAgfVxuICByZXR1cm4gY3VyID09PSAxO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQb3dlck9mMihuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCAyKSByZXR1cm4gZmFsc2U7XG4gIHJldHVybiAobiAmIChuIC0gMSkpID09PSAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQZXJmZWN0TnVtYmVyKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gTnVtYmVyLmlzSW50ZWdlcihuKSAmJiBuID49IDYgJiYgc3VtUHJvcGVyRGl2aXNvcnMobikgPT09IG47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FtaWNhYmxlTnVtYmVyKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDIyMCkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBwYXJ0bmVyID0gc3VtUHJvcGVyRGl2aXNvcnMobik7XG4gIHJldHVybiBwYXJ0bmVyICE9PSBuICYmIHBhcnRuZXIgPiAxICYmIHN1bVByb3BlckRpdmlzb3JzKHBhcnRuZXIpID09PSBuO1xufVxuXG5jb25zdCBISUdITFlfQ09NUE9TSVRFX1NFVCA9IG5ldyBTZXQ8bnVtYmVyPihbXG4gIDQsIDYsIDEyLCAyNCwgMzYsIDQ4LCA2MCwgMTIwLCAxODAsIDI0MCwgMzYwLCA3MjAsIDg0MCwgMTI2MCwgMTY4MCwgMjUyMCxcbiAgNTA0MCwgNzU2MCwgMTAwODAsIDE1MTIwLCAyMDE2MCwgMjUyMDAsIDI3NzIwLCA0NTM2MCwgNTA0MDAsIDU1NDQwLCA4MzE2MCxcbiAgMTEwODgwLCAxNjYzMjAsIDIyMTc2MCwgMjc3MjAwLCAzMzI2NDAsIDQ5ODk2MCwgNTU0NDAwLCA2NjUyODAsIDcyMDcyMCxcbl0pO1xuXG5leHBvcnQgZnVuY3Rpb24gaXNIaWdobHlDb21wb3NpdGUobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBISUdITFlfQ09NUE9TSVRFX1NFVC5oYXMobik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1NlbWlwcmltZShuOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCA0KSByZXR1cm4gZmFsc2U7XG4gIGxldCB0ZW1wID0gbjtcbiAgbGV0IGNvdW50ID0gMDtcbiAgZm9yIChsZXQgZCA9IDI7IGQgKiBkIDw9IHRlbXA7IGQrKykge1xuICAgIHdoaWxlICh0ZW1wICUgZCA9PT0gMCkge1xuICAgICAgY291bnQrKztcbiAgICAgIGlmIChjb3VudCA+IDIpIHJldHVybiBmYWxzZTtcbiAgICAgIHRlbXAgLz0gZDtcbiAgICB9XG4gIH1cbiAgaWYgKHRlbXAgPiAxKSBjb3VudCsrO1xuICByZXR1cm4gY291bnQgPT09IDI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0F1dG9tb3JwaGljKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDUpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgbW9kID0gTWF0aC5wb3coMTAsIFN0cmluZyhuKS5sZW5ndGgpO1xuICByZXR1cm4gKG4gKiBuKSAlIG1vZCA9PT0gbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzS2FwcmVrYXIobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgOSkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBzcSA9IFN0cmluZyhuICogbik7XG4gIGZvciAobGV0IGkgPSAxOyBpIDwgc3EubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBsZWZ0ID0gTnVtYmVyKHNxLnNsaWNlKDAsIGkpKTtcbiAgICBjb25zdCByaWdodCA9IE51bWJlcihzcS5zbGljZShpKSk7XG4gICAgaWYgKHJpZ2h0ID4gMCAmJiBsZWZ0ICsgcmlnaHQgPT09IG4pIHJldHVybiB0cnVlO1xuICB9XG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzU21pdGhOdW1iZXIobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgNCB8fCBpc1ByaW1lKG4pKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHRhcmdldFN1bSA9IGRpZ2l0U3VtKG4pO1xuICBsZXQgZmFjdG9yRGlnaXRTdW0gPSAwO1xuICBsZXQgdGVtcCA9IG47XG4gIGZvciAobGV0IGQgPSAyOyBkICogZCA8PSB0ZW1wOyBkKyspIHtcbiAgICB3aGlsZSAodGVtcCAlIGQgPT09IDApIHtcbiAgICAgIGZhY3RvckRpZ2l0U3VtICs9IGRpZ2l0U3VtKGQpO1xuICAgICAgdGVtcCAvPSBkO1xuICAgIH1cbiAgfVxuICBpZiAodGVtcCA+IDEpIGZhY3RvckRpZ2l0U3VtICs9IGRpZ2l0U3VtKHRlbXApO1xuICByZXR1cm4gZmFjdG9yRGlnaXRTdW0gPT09IHRhcmdldFN1bTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzS2VpdGhOdW1iZXIobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgMTApIHJldHVybiBmYWxzZTtcbiAgY29uc3Qgc2VxID0gU3RyaW5nKG4pLnNwbGl0KCcnKS5tYXAoTnVtYmVyKTtcbiAgY29uc3QgZCA9IHNlcS5sZW5ndGg7XG4gIHdoaWxlICh0cnVlKSB7XG4gICAgbGV0IG5leHQgPSAwO1xuICAgIGZvciAobGV0IGkgPSBzZXEubGVuZ3RoIC0gZDsgaSA8IHNlcS5sZW5ndGg7IGkrKykgbmV4dCArPSBzZXFbaV07XG4gICAgaWYgKG5leHQgPT09IG4pIHJldHVybiB0cnVlO1xuICAgIGlmIChuZXh0ID4gbikgcmV0dXJuIGZhbHNlO1xuICAgIHNlcS5wdXNoKG5leHQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1ZhbXBpcmVOdW1iZXIobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmICghTnVtYmVyLmlzSW50ZWdlcihuKSB8fCBuIDwgMTAwMCkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBzID0gU3RyaW5nKG4pO1xuICBpZiAocy5sZW5ndGggJSAyICE9PSAwKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGhhbGYgPSBzLmxlbmd0aCAvIDI7XG4gIGNvbnN0IGxvID0gTWF0aC5wb3coMTAsIGhhbGYgLSAxKTtcbiAgY29uc3QgaGkgPSBNYXRoLm1pbihNYXRoLmZsb29yKE1hdGguc3FydChuKSksIE1hdGgucG93KDEwLCBoYWxmKSAtIDEpO1xuICBjb25zdCBzb3J0ZWRUYXJnZXQgPSBzLnNwbGl0KCcnKS5zb3J0KCkuam9pbignJyk7XG4gIGZvciAobGV0IHggPSBsbzsgeCA8PSBoaTsgeCsrKSB7XG4gICAgaWYgKG4gJSB4ICE9PSAwKSBjb250aW51ZTtcbiAgICBjb25zdCB5ID0gbiAvIHg7XG4gICAgaWYgKHkgPCBsbyB8fCB5ID49IE1hdGgucG93KDEwLCBoYWxmKSkgY29udGludWU7XG4gICAgaWYgKHggJSAxMCA9PT0gMCAmJiB5ICUgMTAgPT09IDApIGNvbnRpbnVlO1xuICAgIGNvbnN0IGNvbWJpbmVkID0gKFN0cmluZyh4KSArIFN0cmluZyh5KSkuc3BsaXQoJycpLnNvcnQoKS5qb2luKCcnKTtcbiAgICBpZiAoY29tYmluZWQgPT09IHNvcnRlZFRhcmdldCkgcmV0dXJuIHRydWU7XG4gIH1cbiAgcmV0dXJuIGZhbHNlO1xufVxuXG5jb25zdCBGQUNUT1JJQUxfU0VUID0gbmV3IFNldDxudW1iZXI+KFs2LCAyNCwgMTIwLCA3MjAsIDUwNDAsIDQwMzIwLCAzNjI4ODBdKTtcbmNvbnN0IENBVEFMQU5fU0VUID0gbmV3IFNldDxudW1iZXI+KFsyLCA1LCAxNCwgNDIsIDEzMiwgNDI5LCAxNDMwLCA0ODYyLCAxNjc5NiwgNTg3ODYsIDIwODAxMiwgNzQyOTAwXSk7XG5jb25zdCBGRVJNQVRfUFJJTUVfU0VUID0gbmV3IFNldDxudW1iZXI+KFszLCA1LCAxNywgMjU3LCA2NTUzN10pO1xuXG5leHBvcnQgZnVuY3Rpb24gaXNUYXhpY2FiTnVtYmVyKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoIU51bWJlci5pc0ludGVnZXIobikgfHwgbiA8IDE3MjkpIHJldHVybiBmYWxzZTtcbiAgbGV0IHdheXMgPSAwO1xuICBmb3IgKGxldCBhID0gMTsgMiAqIGEgKiBhICogYSA8IG47IGErKykge1xuICAgIGNvbnN0IHJlbSA9IG4gLSBhICogYSAqIGE7XG4gICAgY29uc3QgYiA9IE1hdGgucm91bmQoTWF0aC5jYnJ0KHJlbSkpO1xuICAgIGlmIChiID49IGEgJiYgYiAqIGIgKiBiID09PSByZW0pIHtcbiAgICAgIHdheXMrKztcbiAgICAgIGlmICh3YXlzID49IDIpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgfVxuICByZXR1cm4gZmFsc2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhbmFseXplUHJvcGVydGllcyhuOiBudW1iZXIpOiBQcm9wZXJ0eURlZltdIHtcbiAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKG4pIHx8IG4gPCAxKSByZXR1cm4gW107XG4gIGNvbnN0IG1hdGNoZWQ6IFByb3BlcnR5RGVmW10gPSBbXTtcblxuICBpZiAoaXNQcmltZShuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5wcmltZSk7XG4gIGlmIChpc1NlbWlwcmltZShuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5zZW1pcHJpbWUpO1xuICBpZiAoaXNIeXBvdGVudXNlTnVtYmVyKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmh5cG90ZW51c2UpO1xuICBpZiAoaXNQeXRoYWdvcmVhblByaW1lKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLnB5dGhhZ29yZWFuUHJpbWUpO1xuICBpZiAoaXNUd2luUHJpbWUobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAudHdpblByaW1lKTtcbiAgaWYgKGlzVHJpYW5ndWxhcihuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC50cmlhbmd1bGFyKTtcbiAgaWYgKGlzUGVyZmVjdFNxdWFyZShuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5zcXVhcmUpO1xuICBpZiAoaXNQZXJmZWN0Q3ViZShuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5jdWJlKTtcbiAgaWYgKGlzUGVudGFnb25hbChuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5wZW50YWdvbmFsKTtcbiAgaWYgKGlzSGV4YWdvbmFsKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmhleGFnb25hbCk7XG4gIGlmIChpc0NlbnRlcmVkU3F1YXJlKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmNlbnRlcmVkU3F1YXJlKTtcbiAgaWYgKGlzQ2VudGVyZWRIZXhhZ29uYWwobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuY2VudGVyZWRIZXgpO1xuICBpZiAoaXNTcXVhcmVUcmlhbmd1bGFyKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLnNxdWFyZVRyaWFuZ3VsYXIpO1xuICBpZiAoaXNIaWdobHlDb21wb3NpdGUobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuaGlnaGx5Q29tcG9zaXRlKTtcbiAgaWYgKGlzUGVyZmVjdE51bWJlcihuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5wZXJmZWN0KTtcbiAgaWYgKGlzQW1pY2FibGVOdW1iZXIobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuYW1pY2FibGUpO1xuICBpZiAoaXNIYXJzaGFkKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmhhcnNoYWQpO1xuICBpZiAoaXNIYXBweShuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5oYXBweSk7XG4gIGlmIChpc1BhbGluZHJvbWUobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAucGFsaW5kcm9tZSk7XG4gIGlmIChpc1BhbGluZHJvbWljUHJpbWUobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAucGFsaW5kcm9taWNQcmltZSk7XG4gIGlmIChpc0VtaXJwKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmVtaXJwKTtcbiAgaWYgKGlzQXV0b21vcnBoaWMobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuYXV0b21vcnBoaWMpO1xuICBpZiAoaXNLYXByZWthcihuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5rYXByZWthcik7XG4gIGlmIChuID09PSA2MTc0KSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmthcHJla2FyQ29uc3QpO1xuICBpZiAoaXNTbWl0aE51bWJlcihuKSkgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5zbWl0aCk7XG4gIGlmIChpc0tlaXRoTnVtYmVyKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmtlaXRoKTtcbiAgaWYgKGlzTmFyY2lzc2lzdGljKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLm5hcmNpc3Npc3RpYyk7XG4gIGlmIChpc1ZhbXBpcmVOdW1iZXIobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAudmFtcGlyZSk7XG4gIGlmIChuID09PSAxNDUgfHwgbiA9PT0gNDA1ODUpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuZmFjdG9yaW9uKTtcbiAgaWYgKG4gPT09IDE0Mjg1NykgbWF0Y2hlZC5wdXNoKFBST1BFUlRZX01BUC5jeWNsaWMpO1xuICBpZiAoaXNGaWJvbmFjY2kobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuZmlib25hY2NpKTtcbiAgaWYgKGlzUG93ZXJPZjIobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAucG93ZXJPZjIpO1xuICBpZiAoQ0FUQUxBTl9TRVQuaGFzKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLmNhdGFsYW4pO1xuICBpZiAoRkFDVE9SSUFMX1NFVC5oYXMobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuZmFjdG9yaWFsKTtcbiAgaWYgKG4gPj0gMyAmJiBpc1ByaW1lKG4pICYmIGlzUG93ZXJPZjIobiArIDEpKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLm1lcnNlbm5lUHJpbWUpO1xuICBpZiAoRkVSTUFUX1BSSU1FX1NFVC5oYXMobikpIG1hdGNoZWQucHVzaChQUk9QRVJUWV9NQVAuZmVybWF0UHJpbWUpO1xuICBpZiAoaXNUYXhpY2FiTnVtYmVyKG4pKSBtYXRjaGVkLnB1c2goUFJPUEVSVFlfTUFQLnRheGljYWIpO1xuXG4gIHJldHVybiBtYXRjaGVkO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBhIHBsYXllcidzIG9yZGVyZWQgc2VsZWN0aW9uIG9mIDEtNSBjYXJkcy5cbiAqIFJ1bGVzOlxuICogLSBDYXJkcyBNVVNUIGFsdGVybmF0ZTogbnVtYmVyLCBvcGVyYXRvciwgbnVtYmVyLCAuLi4gKG5vIGltcGxpY2l0IGNvbmNhdGVuYXRpb24hKVxuICogLSBEaWdpdCBqb2luaW5nIGhhcHBlbnMgT05MWSB3aGVuIHRoZSBleHBsaWNpdCAnY29uY2F0JyAoXHU2MkZDXHU2M0E1IFx1MjAxNikgb3BlcmF0b3IgY2FyZCBpcyB1c2VkLlxuICogLSBQcmVjZWRlbmNlOlxuICogICAxLiAnY29uY2F0JyAoXHUyMDE2KSBiaW5kcyB0aWdodGVzdC5cbiAqICAgMi4gJ1x1MDBENycgbXVsdGlwbGljYXRpb24uXG4gKiAgIDMuICcrJyBhbmQgJy0nIGFkZGl0aW9uL3N1YnRyYWN0aW9uLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVTZWxlY3Rpb24oY2FyZHM6IENhcmRbXSk6IEV2YWxSZXN1bHQge1xuICBpZiAoY2FyZHMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHZhbHVlOiBudWxsLFxuICAgICAgZXhwcmVzc2lvbjogJycsXG4gICAgICB1c2VkQ29uY2F0OiBmYWxzZSxcbiAgICAgIGNvbmNhdENvdW50OiAwLFxuICAgICAgZXJyb3JIaW50OiAnXHU4QkY3XHU3MEI5XHU5MDA5IDEgXHU4MUYzIDUgXHU1RjIwXHU2MjRCXHU3MjRDXHU3RUM0XHU2MjEwXHU3Qjk3XHU1RjBGJyxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgZXhwclBhcnRzID0gY2FyZHMubWFwKChjKSA9PlxuICAgIGMua2luZCA9PT0gJ251bWJlcicgPyBTdHJpbmcoYy52YWx1ZSkgOiBjLm9wZXJhdG9yID09PSAnY29uY2F0JyA/ICdcdTIwMTYnIDogKGMub3BlcmF0b3IgPz8gJysnKVxuICApO1xuICBjb25zdCByYXdFeHByID0gZXhwclBhcnRzLmpvaW4oJyAnKTtcblxuICBpZiAoY2FyZHNbMF0ua2luZCA9PT0gJ29wZXJhdG9yJykge1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZDogZmFsc2UsXG4gICAgICB2YWx1ZTogbnVsbCxcbiAgICAgIGV4cHJlc3Npb246IHJhd0V4cHIsXG4gICAgICB1c2VkQ29uY2F0OiBmYWxzZSxcbiAgICAgIGNvbmNhdENvdW50OiAwLFxuICAgICAgZXJyb3JIaW50OiAnXHU3Qjk3XHU1RjBGXHU0RTBEXHU4MEZEXHU0RUU1XHU4RkQwXHU3Qjk3XHU3QjI2XHU1RjAwXHU1OTM0JyxcbiAgICB9O1xuICB9XG4gIGlmIChjYXJkc1tjYXJkcy5sZW5ndGggLSAxXS5raW5kID09PSAnb3BlcmF0b3InKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIHZhbHVlOiBudWxsLFxuICAgICAgZXhwcmVzc2lvbjogcmF3RXhwcixcbiAgICAgIHVzZWRDb25jYXQ6IGZhbHNlLFxuICAgICAgY29uY2F0Q291bnQ6IDAsXG4gICAgICBlcnJvckhpbnQ6ICdcdThCRjdcdTU3MjhcdThGRDBcdTdCOTdcdTdCMjZcdTU0MEVcdTUxOERcdTkwMDlcdTYyRTlcdTRFMDBcdTVGMjBcdTY1NzBcdTVCNTdcdTcyNEMnLFxuICAgIH07XG4gIH1cblxuICAvLyBTdHJpY3QgYWx0ZXJuYXRpbmcgdmFsaWRhdGlvbjogbm8gYWRqYWNlbnQgbnVtYmVycyBBTkQgbm8gYWRqYWNlbnQgb3BlcmF0b3JzXG4gIGZvciAobGV0IGkgPSAxOyBpIDwgY2FyZHMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoY2FyZHNbaV0ua2luZCA9PT0gJ29wZXJhdG9yJyAmJiBjYXJkc1tpIC0gMV0ua2luZCA9PT0gJ29wZXJhdG9yJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICB2YWx1ZTogbnVsbCxcbiAgICAgICAgZXhwcmVzc2lvbjogcmF3RXhwcixcbiAgICAgICAgdXNlZENvbmNhdDogZmFsc2UsXG4gICAgICAgIGNvbmNhdENvdW50OiAwLFxuICAgICAgICBlcnJvckhpbnQ6ICdcdTRFMjRcdTRFMkFcdThGRDBcdTdCOTdcdTdCMjZcdTRFMERcdTgwRkRcdThGREVcdTdFRURcdTc2RjhcdTkwQkInLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKGNhcmRzW2ldLmtpbmQgPT09ICdudW1iZXInICYmIGNhcmRzW2kgLSAxXS5raW5kID09PSAnbnVtYmVyJykge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICB2YWx1ZTogbnVsbCxcbiAgICAgICAgZXhwcmVzc2lvbjogcmF3RXhwcixcbiAgICAgICAgdXNlZENvbmNhdDogZmFsc2UsXG4gICAgICAgIGNvbmNhdENvdW50OiAwLFxuICAgICAgICBlcnJvckhpbnQ6ICdcdTY1NzBcdTVCNTdcdTcyNENcdTRFNEJcdTk1RjRcdTVGQzVcdTk4N0JcdTY1M0VcdTUxNjVcdThGRDBcdTdCOTdcdTdCMjZcdUZGMDgrXHUzMDAxXHUyMjEyXHUzMDAxXHUwMEQ3IFx1NjIxNiBcdTYyRkNcdTYzQTVcdTIwMTZcdUZGMDknLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICAvLyBTdGVwIDE6IENvbGxhcHNlIE9OTFkgZXhwbGljaXQgJ2NvbmNhdCcgb3BlcmF0b3JzIGludG8gbXVsdGktZGlnaXQgbnVtYmVyc1xuICB0eXBlIFRva2VuID0geyB0eXBlOiAnbnVtJzsgdmFsOiBudW1iZXIgfSB8IHsgdHlwZTogJ29wJzsgb3A6ICcrJyB8ICctJyB8ICdcdTAwRDcnIH07XG4gIGNvbnN0IHRva2VuczogVG9rZW5bXSA9IFtdO1xuICBsZXQgY3VycmVudERpZ2l0U3RyID0gJyc7XG4gIGxldCB1c2VkQ29uY2F0ID0gZmFsc2U7XG4gIGxldCBjb25jYXRDb3VudCA9IDA7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjYXJkcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGMgPSBjYXJkc1tpXTtcbiAgICBpZiAoYy5raW5kID09PSAnbnVtYmVyJykge1xuICAgICAgY3VycmVudERpZ2l0U3RyICs9IFN0cmluZyhjLnZhbHVlKTtcbiAgICB9IGVsc2UgaWYgKGMub3BlcmF0b3IgPT09ICdjb25jYXQnKSB7XG4gICAgICBpZiAoY3VycmVudERpZ2l0U3RyID09PSAnMCcpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB2YWxpZDogZmFsc2UsXG4gICAgICAgICAgdmFsdWU6IG51bGwsXG4gICAgICAgICAgZXhwcmVzc2lvbjogcmF3RXhwcixcbiAgICAgICAgICB1c2VkQ29uY2F0OiB0cnVlLFxuICAgICAgICAgIGNvbmNhdENvdW50LFxuICAgICAgICAgIGVycm9ySGludDogJzAgXHU0RTBEXHU4MEZEXHU0RjVDXHU0RTNBXHU2MkZDXHU2M0E1XHU4RkQwXHU3Qjk3XHU3Njg0XHU5OTk2XHU0RjREXHU2NTcwXHU1QjU3JyxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHVzZWRDb25jYXQgPSB0cnVlO1xuICAgICAgY29uY2F0Q291bnQrKztcbiAgICB9IGVsc2UgaWYgKGMub3BlcmF0b3IpIHtcbiAgICAgIHRva2Vucy5wdXNoKHsgdHlwZTogJ251bScsIHZhbDogTnVtYmVyKGN1cnJlbnREaWdpdFN0cikgfSk7XG4gICAgICBjdXJyZW50RGlnaXRTdHIgPSAnJztcbiAgICAgIHRva2Vucy5wdXNoKHsgdHlwZTogJ29wJywgb3A6IGMub3BlcmF0b3IgfSk7XG4gICAgfVxuICB9XG4gIGlmIChjdXJyZW50RGlnaXRTdHIubGVuZ3RoID4gMCkge1xuICAgIHRva2Vucy5wdXNoKHsgdHlwZTogJ251bScsIHZhbDogTnVtYmVyKGN1cnJlbnREaWdpdFN0cikgfSk7XG4gIH1cblxuICAvLyBTdGVwIDI6IEV2YWx1YXRlICdcdTAwRDcnXG4gIGNvbnN0IGFkZFRva2VuczogVG9rZW5bXSA9IFtdO1xuICBsZXQgaWR4ID0gMDtcbiAgd2hpbGUgKGlkeCA8IHRva2Vucy5sZW5ndGgpIHtcbiAgICBjb25zdCB0b2sgPSB0b2tlbnNbaWR4XTtcbiAgICBpZiAodG9rLnR5cGUgPT09ICdvcCcgJiYgdG9rLm9wID09PSAnXHUwMEQ3Jykge1xuICAgICAgY29uc3QgcHJldiA9IGFkZFRva2Vucy5wb3AoKTtcbiAgICAgIGNvbnN0IG5leHQgPSB0b2tlbnNbaWR4ICsgMV07XG4gICAgICBpZiAoIXByZXYgfHwgcHJldi50eXBlICE9PSAnbnVtJyB8fCAhbmV4dCB8fCBuZXh0LnR5cGUgIT09ICdudW0nKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgIHZhbHVlOiBudWxsLFxuICAgICAgICAgIGV4cHJlc3Npb246IHJhd0V4cHIsXG4gICAgICAgICAgdXNlZENvbmNhdCxcbiAgICAgICAgICBjb25jYXRDb3VudCxcbiAgICAgICAgICBlcnJvckhpbnQ6ICdcdTRFNThcdTZDRDVcdTdCOTdcdTVGMEZcdTY4M0NcdTVGMEZcdTY1RTBcdTY1NDgnLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICAgYWRkVG9rZW5zLnB1c2goeyB0eXBlOiAnbnVtJywgdmFsOiBwcmV2LnZhbCAqIG5leHQudmFsIH0pO1xuICAgICAgaWR4ICs9IDI7XG4gICAgfSBlbHNlIHtcbiAgICAgIGFkZFRva2Vucy5wdXNoKHRvayk7XG4gICAgICBpZHgrKztcbiAgICB9XG4gIH1cblxuICAvLyBTdGVwIDM6IEV2YWx1YXRlICcrJyBhbmQgJy0nXG4gIGxldCByZXN1bHQgPSAoYWRkVG9rZW5zWzBdIGFzIHsgdHlwZTogJ251bSc7IHZhbDogbnVtYmVyIH0pLnZhbDtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCBhZGRUb2tlbnMubGVuZ3RoOyBpICs9IDIpIHtcbiAgICBjb25zdCBvcFRvayA9IGFkZFRva2Vuc1tpXSBhcyB7IHR5cGU6ICdvcCc7IG9wOiAnKycgfCAnLScgfTtcbiAgICBjb25zdCBudW1Ub2sgPSBhZGRUb2tlbnNbaSArIDFdIGFzIHsgdHlwZTogJ251bSc7IHZhbDogbnVtYmVyIH07XG4gICAgaWYgKG9wVG9rLm9wID09PSAnKycpIHJlc3VsdCArPSBudW1Ub2sudmFsO1xuICAgIGVsc2UgcmVzdWx0IC09IG51bVRvay52YWw7XG4gIH1cblxuICBpZiAoIU51bWJlci5pc0Zpbml0ZShyZXN1bHQpIHx8ICFOdW1iZXIuaXNJbnRlZ2VyKHJlc3VsdCkpIHtcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgdmFsdWU6IG51bGwsXG4gICAgICBleHByZXNzaW9uOiByYXdFeHByLFxuICAgICAgdXNlZENvbmNhdCxcbiAgICAgIGNvbmNhdENvdW50LFxuICAgICAgZXJyb3JIaW50OiAnXHU3RUQzXHU2NzlDXHU1RkM1XHU5ODdCXHU2NjJGXHU2NTc0XHU2NTcwJyxcbiAgICB9O1xuICB9XG5cbiAgaWYgKHJlc3VsdCA8IDEpIHtcbiAgICByZXR1cm4ge1xuICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgdmFsdWU6IHJlc3VsdCxcbiAgICAgIGV4cHJlc3Npb246IHJhd0V4cHIsXG4gICAgICB1c2VkQ29uY2F0LFxuICAgICAgY29uY2F0Q291bnQsXG4gICAgICBlcnJvckhpbnQ6ICdcdTc2RUVcdTY4MDdcdTY1NzBcdTUwM0NcdTk3MDAgXHUyMjY1IDEgXHU2MjREXHU4MEZEXHU1M0QxXHU1MkE4XHU2NTNCXHU1MUZCJyxcbiAgICB9O1xuICB9XG5cbiAgaWYgKHJlc3VsdCA+IDk5OTk5OSkge1xuICAgIHJldHVybiB7XG4gICAgICB2YWxpZDogZmFsc2UsXG4gICAgICB2YWx1ZTogcmVzdWx0LFxuICAgICAgZXhwcmVzc2lvbjogcmF3RXhwcixcbiAgICAgIHVzZWRDb25jYXQsXG4gICAgICBjb25jYXRDb3VudCxcbiAgICAgIGVycm9ySGludDogJ1x1NjU3MFx1NTAzQ1x1OEQ4NVx1NTFGQVx1OUVEMVx1Njc3Rlx1NEUwQVx1OTY1MCAoXHUyMjY0IDk5OSw5OTkpJyxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICB2YWxpZDogdHJ1ZSxcbiAgICB2YWx1ZTogcmVzdWx0LFxuICAgIGV4cHJlc3Npb246IHJhd0V4cHIsXG4gICAgdXNlZENvbmNhdCxcbiAgICBjb25jYXRDb3VudCxcbiAgICBlcnJvckhpbnQ6ICcnLFxuICB9O1xufVxuIiwgImltcG9ydCB7IGFuYWx5emVQcm9wZXJ0aWVzLCBldmFsdWF0ZVNlbGVjdGlvbiwgaXNQcmltZSB9IGZyb20gJy4vbnVtYmVyVGhlb3J5JztcbmltcG9ydCB7IEF0dGFja0JyZWFrZG93biwgQnJlYWtkb3duU3RlcCwgQ2FyZCwgRGVmZW5zZUV2YWxSZXN1bHQsIEVuZW15RGVmLCBNb2R1bGVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuLyoqXG4gKiBEaW1pbmlzaGluZyBtYXJnaW5hbCByZXR1cm5zIGZvciBwZXJtYW5lbnQgT3ZlcmNsb2NrIHVwZ3JhZGVzOlxuICogTHYgMS00OiAgKzggYmFzZSwgKzAuMzB4IG11bHQgcGVyIGxldmVsXG4gKiBMdiA1LTg6ICArNSBiYXNlLCArMC4xNXggbXVsdCBwZXIgbGV2ZWxcbiAqIEx2IDktMTI6ICszIGJhc2UsICswLjA4eCBtdWx0IHBlciBsZXZlbFxuICogTHYgMTMrOiAgKzIgYmFzZSwgKzAuMDV4IG11bHQgcGVyIGxldmVsXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRPdmVyY2xvY2tCb251cyhsZXZlbDogbnVtYmVyKTogeyBiYXNlOiBudW1iZXI7IG11bHQ6IG51bWJlciB9IHtcbiAgbGV0IGJhc2UgPSAwO1xuICBsZXQgbXVsdCA9IDA7XG4gIGZvciAobGV0IGx2ID0gMTsgbHYgPD0gbGV2ZWw7IGx2KyspIHtcbiAgICBpZiAobHYgPD0gNCkge1xuICAgICAgYmFzZSArPSA4O1xuICAgICAgbXVsdCArPSAwLjM7XG4gICAgfSBlbHNlIGlmIChsdiA8PSA4KSB7XG4gICAgICBiYXNlICs9IDU7XG4gICAgICBtdWx0ICs9IDAuMTU7XG4gICAgfSBlbHNlIGlmIChsdiA8PSAxMikge1xuICAgICAgYmFzZSArPSAzO1xuICAgICAgbXVsdCArPSAwLjA4O1xuICAgIH0gZWxzZSB7XG4gICAgICBiYXNlICs9IDI7XG4gICAgICBtdWx0ICs9IDAuMDU7XG4gICAgfVxuICB9XG4gIHJldHVybiB7XG4gICAgYmFzZSxcbiAgICBtdWx0OiBNYXRoLnJvdW5kKG11bHQgKiAxMDApIC8gMTAwLFxuICB9O1xufVxuXG4vKipcbiAqIFNvZnQtY2FwcyBjb21ibyBzdGFja2luZyBzbyBpbmZpbml0ZSBjb21ib3MgY2Fubm90IHRyaXZpYWxseSBjYXJyeSBsb3ctdHJhaXQgbnVtYmVyczpcbiAqIFN0YWNrcyAxLTg6ICAxLjAgcGVyIHN0YWNrXG4gKiBTdGFja3MgOS0xNjogMC41IHBlciBzdGFja1xuICogU3RhY2tzIDE3KzogIDAuMjUgcGVyIHN0YWNrXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRFZmZlY3RpdmVDb21ibyhjb21ibzogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKGNvbWJvIDw9IDApIHJldHVybiAwO1xuICBjb25zdCB0aWVyMSA9IE1hdGgubWluKGNvbWJvLCA4KTtcbiAgY29uc3QgdGllcjIgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihjb21ibywgMTYpIC0gOCkgKiAwLjU7XG4gIGNvbnN0IHRpZXIzID0gTWF0aC5tYXgoMCwgY29tYm8gLSAxNikgKiAwLjI1O1xuICByZXR1cm4gdGllcjEgKyB0aWVyMiArIHRpZXIzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUF0dGFja0JyZWFrZG93bihcbiAgc2VsZWN0ZWRDYXJkczogQ2FyZFtdLFxuICBlbmVteTogRW5lbXlEZWYsXG4gIG1vZHVsZXM6IE1vZHVsZURlZltdLFxuICBjdXJyZW50Q29tYm8gPSAwLFxuICBvdmVyY2xvY2tMZXZlbCA9IDBcbik6IEF0dGFja0JyZWFrZG93biB8IG51bGwge1xuICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVTZWxlY3Rpb24oc2VsZWN0ZWRDYXJkcyk7XG4gIGlmICghZXZhbFJlcy52YWxpZCB8fCBldmFsUmVzLnZhbHVlID09PSBudWxsKSByZXR1cm4gbnVsbDtcblxuICBjb25zdCBuID0gZXZhbFJlcy52YWx1ZTtcbiAgY29uc3QgaGFzTW9kID0gKGlkOiBzdHJpbmcpID0+IG1vZHVsZXMuc29tZSgobSkgPT4gbS5pZCA9PT0gaWQpO1xuXG4gIC8vIFNjYW4gbnVtYmVyLXRoZW9yeSBwcm9wZXJ0aWVzIGZpcnN0IHNvIG92ZXJjbG9jayAmIGNvbWJvIHJlc29uYW5jZSBkZXBlbmQgb24gZ2VudWluZSB0cmFpdCBjcmFmdGluZ1xuICBjb25zdCBhbGxNYXRjaGVkID0gYW5hbHl6ZVByb3BlcnRpZXMobik7XG4gIGxldCBhY3RpdmVQcm9wZXJ0aWVzID0gYWxsTWF0Y2hlZDtcbiAgbGV0IGRyb3BwZWRQcm9wZXJ0aWVzOiB0eXBlb2YgYWxsTWF0Y2hlZCA9IFtdO1xuICBsZXQgcmVzb25hdGVMaW1pdGVkID0gZmFsc2U7XG5cbiAgLy8gU2luZ2xlLWRpZ2l0IGJhbGFuY2UgcnVsZTogbiA8IDEwIGFjdGl2YXRlcyBhdCBtb3N0IHRoZSB0b3AgMiBwcm9wZXJ0aWVzIGJ5IG11bHRCb251c1xuICBpZiAobiA8IDEwICYmIGFsbE1hdGNoZWQubGVuZ3RoID4gMikge1xuICAgIHJlc29uYXRlTGltaXRlZCA9IHRydWU7XG4gICAgY29uc3Qgc29ydGVkID0gWy4uLmFsbE1hdGNoZWRdLnNvcnQoKGEsIGIpID0+IGIubXVsdEJvbnVzIC0gYS5tdWx0Qm9udXMpO1xuICAgIGFjdGl2ZVByb3BlcnRpZXMgPSBzb3J0ZWQuc2xpY2UoMCwgMik7XG4gICAgZHJvcHBlZFByb3BlcnRpZXMgPSBzb3J0ZWQuc2xpY2UoMik7XG4gIH1cblxuICAvLyBSZXNvbmFuY2UgZWZmaWNpZW5jeSBwcmV2ZW50cyB0cml2aWFsIGxvdy10cmFpdCBvciBzaW5nbGUtZGlnaXQgbnVtYmVycyAoZS5nLiA0KSBmcm9tIGFidXNpbmcgb3ZlcmNsb2NrL2NvbWJvXG4gIGxldCByZXNvbmFuY2VSYXRlID0gMC4yNTtcbiAgaWYgKGFjdGl2ZVByb3BlcnRpZXMubGVuZ3RoID09PSAxKSByZXNvbmFuY2VSYXRlID0gMC41NTtcbiAgZWxzZSBpZiAoYWN0aXZlUHJvcGVydGllcy5sZW5ndGggPT09IDIpIHJlc29uYW5jZVJhdGUgPSAwLjg1O1xuICBlbHNlIGlmIChhY3RpdmVQcm9wZXJ0aWVzLmxlbmd0aCA9PT0gMykgcmVzb25hbmNlUmF0ZSA9IDEuMDtcbiAgZWxzZSBpZiAoYWN0aXZlUHJvcGVydGllcy5sZW5ndGggPT09IDQpIHJlc29uYW5jZVJhdGUgPSAxLjI1O1xuICBlbHNlIGlmIChhY3RpdmVQcm9wZXJ0aWVzLmxlbmd0aCA+PSA1KSByZXNvbmFuY2VSYXRlID0gMS40O1xuXG4gIGlmIChuIDwgMTApIHtcbiAgICByZXNvbmFuY2VSYXRlICo9IDAuMzU7XG4gIH1cblxuICBjb25zdCBkaWdpdENvdW50ID0gU3RyaW5nKG4pLmxlbmd0aDtcbiAgY29uc3QgYmFzZUZyb21WYWx1ZSA9IDQgKyBkaWdpdENvdW50ICogMyArIE1hdGgubWluKDIwLCBNYXRoLmZsb29yKE1hdGguc3FydChuKSkpO1xuXG4gIGxldCBiYXNlID0gYmFzZUZyb21WYWx1ZTtcbiAgbGV0IG11bHQgPSAxLjA7XG4gIGxldCBib251c0NvaW5zID0gMDtcbiAgY29uc3Qgc3RlcHM6IEJyZWFrZG93blN0ZXBbXSA9IFtdO1xuXG4gIHN0ZXBzLnB1c2goe1xuICAgIGxhYmVsOiBgXHU3MEJDXHU2MjEwXHU2NTcwXHU1MDNDICR7bn1gLFxuICAgIGRldGFpbDogYFx1NUU5NVx1NTIwNiArJHtiYXNlRnJvbVZhbHVlfWAsXG4gICAgY29sb3I6ICcjZjNmMWU2JyxcbiAgICBiYXNlRGVsdGE6IGJhc2VGcm9tVmFsdWUsXG4gICAgbXVsdERlbHRhOiAwLFxuICB9KTtcblxuICAvLyBNdWx0aS1jYXJkIGFyaXRobWV0aWMgY3JhZnRpbmcgYm9udXMgKHJld2FyZHMgY29tYmluaW5nID49IDMgY2FyZHMpXG4gIGlmIChzZWxlY3RlZENhcmRzLmxlbmd0aCA+PSAzKSB7XG4gICAgY29uc3QgY3JhZnRCb251cyA9IChzZWxlY3RlZENhcmRzLmxlbmd0aCAtIDIpICogODtcbiAgICBiYXNlICs9IGNyYWZ0Qm9udXM7XG4gICAgc3RlcHMucHVzaCh7XG4gICAgICBsYWJlbDogYFx1NTkxQVx1NzI0Q1x1N0VDNFx1NTQwOCAoJHtzZWxlY3RlZENhcmRzLmxlbmd0aH1cdTVGMjApYCxcbiAgICAgIGRldGFpbDogYFx1NTdGQVx1Nzg0MCArJHtjcmFmdEJvbnVzfWAsXG4gICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgYmFzZURlbHRhOiBjcmFmdEJvbnVzLFxuICAgICAgbXVsdERlbHRhOiAwLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gRXhwbGljaXQgY29uY2F0ZW5hdGlvbiBib251c1xuICBjb25zdCBleHBsaWNpdENvbmNhdENvdW50ID0gc2VsZWN0ZWRDYXJkcy5maWx0ZXIoKGMpID0+IGMub3BlcmF0b3IgPT09ICdjb25jYXQnKS5sZW5ndGg7XG4gIGlmIChleHBsaWNpdENvbmNhdENvdW50ID4gMCkge1xuICAgIGNvbnN0IGJvbnVzID0gZXhwbGljaXRDb25jYXRDb3VudCAqIDEyO1xuICAgIGJhc2UgKz0gYm9udXM7XG4gICAgc3RlcHMucHVzaCh7XG4gICAgICBsYWJlbDogYFx1NzBCQ1x1OTFEMVx1NjJGQ1x1NjNBNSBcdTAwRDcke2V4cGxpY2l0Q29uY2F0Q291bnR9YCxcbiAgICAgIGRldGFpbDogYFx1NTdGQVx1Nzg0MCArJHtib251c31gLFxuICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgIGJhc2VEZWx0YTogYm9udXMsXG4gICAgICBtdWx0RGVsdGE6IDAsXG4gICAgfSk7XG4gIH1cblxuICAvLyBPdmVyY2xvY2sgcGVybWFuZW50IHRlcm1pbmFsIHVwZ3JhZGUgKGRpbWluaXNoaW5nIHJldHVybnMgKyB0cmFpdCByZXNvbmFuY2Ugc2NhbGluZylcbiAgaWYgKG92ZXJjbG9ja0xldmVsID4gMCkge1xuICAgIGNvbnN0IHJhd09jID0gZ2V0T3ZlcmNsb2NrQm9udXMob3ZlcmNsb2NrTGV2ZWwpO1xuICAgIGNvbnN0IG9jQmFzZSA9IE1hdGgucm91bmQocmF3T2MuYmFzZSAqIHJlc29uYW5jZVJhdGUpO1xuICAgIGNvbnN0IG9jTXVsdCA9IE1hdGgucm91bmQocmF3T2MubXVsdCAqIHJlc29uYW5jZVJhdGUgKiAxMCkgLyAxMDtcbiAgICBiYXNlICs9IG9jQmFzZTtcbiAgICBtdWx0ICs9IG9jTXVsdDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHJlc29uYW5jZVJhdGUgKiAxMDApO1xuICAgIHN0ZXBzLnB1c2goe1xuICAgICAgbGFiZWw6IGBcdTdCOTdcdTUyOUJcdThEODVcdTk4OTEgTHYuJHtvdmVyY2xvY2tMZXZlbH1gLFxuICAgICAgZGV0YWlsOiBgXHU1MTcxXHU5RTIzICR7cGN0fSUgXHUwMEI3IFx1NTdGQVx1Nzg0MCArJHtvY0Jhc2V9IFx1MDBCNyArJHtvY011bHQudG9GaXhlZCgxKX1cdTAwRDdgLFxuICAgICAgY29sb3I6ICcjZmRlMDY4JyxcbiAgICAgIGJhc2VEZWx0YTogb2NCYXNlLFxuICAgICAgbXVsdERlbHRhOiBvY011bHQsXG4gICAgfSk7XG4gIH1cblxuICAvLyBDb21ibyBib251cyAoc29mdC1jYXBwZWQgKyB0cmFpdCByZXNvbmFuY2Ugc2NhbGluZylcbiAgaWYgKGN1cnJlbnRDb21ibyA+IDApIHtcbiAgICBjb25zdCBlZmZDb21ibyA9IGdldEVmZmVjdGl2ZUNvbWJvKGN1cnJlbnRDb21ibyk7XG4gICAgY29uc3QgY29tYm9CYXNlID0gTWF0aC5yb3VuZChlZmZDb21ibyAqIDUgKiByZXNvbmFuY2VSYXRlKTtcbiAgICBjb25zdCBwZXJDb21ib011bHQgPSBoYXNNb2QoJ2NvbWJvX2R5bmFtbycpID8gMS4wIDogMC41O1xuICAgIGNvbnN0IGNvbWJvTXVsdCA9IE1hdGgucm91bmQoZWZmQ29tYm8gKiBwZXJDb21ib011bHQgKiByZXNvbmFuY2VSYXRlICogMTApIC8gMTA7XG4gICAgYmFzZSArPSBjb21ib0Jhc2U7XG4gICAgbXVsdCArPSBjb21ib011bHQ7XG4gICAgc3RlcHMucHVzaCh7XG4gICAgICBsYWJlbDogYCR7Y3VycmVudENvbWJvfSBcdThGREVcdTUxRkJgLFxuICAgICAgZGV0YWlsOiBgXHU1N0ZBXHU3ODQwICske2NvbWJvQmFzZX0gXHUwMEI3ICske2NvbWJvTXVsdC50b0ZpeGVkKDEpfVx1MDBEN2AsXG4gICAgICBjb2xvcjogJyNmYjkyM2MnLFxuICAgICAgYmFzZURlbHRhOiBjb21ib0Jhc2UsXG4gICAgICBtdWx0RGVsdGE6IGNvbWJvTXVsdCxcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChldmFsUmVzLnVzZWRDb25jYXQgJiYgaGFzTW9kKCdjb25jYXRfb3ZlcmNsb2NrJykpIHtcbiAgICBtdWx0ICs9IDIuMjtcbiAgICBzdGVwcy5wdXNoKHtcbiAgICAgIGxhYmVsOiAnXHU2QTIxXHU1NzU3XHUwMEI3XHU2MkZDXHU2M0E1XHU4RDg1XHU5ODkxXHU1NjY4JyxcbiAgICAgIGRldGFpbDogJysyLjJcdTAwRDcnLFxuICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgIG11bHREZWx0YTogMi4yLFxuICAgIH0pO1xuICB9XG5cbiAgaWYgKHNlbGVjdGVkQ2FyZHMubGVuZ3RoID49IDMgJiYgaGFzTW9kKCdjaGFpbl9jYXRhbHlzdCcpKSB7XG4gICAgYmFzZSArPSAyNDtcbiAgICBtdWx0ICs9IDEuNTtcbiAgICBzdGVwcy5wdXNoKHtcbiAgICAgIGxhYmVsOiAnXHU2QTIxXHU1NzU3XHUwMEI3XHU4RkRFXHU3Qjk3XHU1MEFDXHU1MzE2XHU1MjQyJyxcbiAgICAgIGRldGFpbDogJ1x1NTdGQVx1Nzg0MCArMjQgXHUwMEI3ICsxLjVcdTAwRDcnLFxuICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgIGJhc2VEZWx0YTogMjQsXG4gICAgICBtdWx0RGVsdGE6IDEuNSxcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChuID49IDEwMCAmJiBuIDw9IDk5OSAmJiBoYXNNb2QoJ25hcmNpc3N1c19jb3JlJykpIHtcbiAgICBiYXNlICs9IDI4O1xuICAgIHN0ZXBzLnB1c2goe1xuICAgICAgbGFiZWw6ICdcdTZBMjFcdTU3NTdcdTAwQjdcdTRFMDlcdTRGNERcdTY1NzBcdTY4MzhcdTVGQzMnLFxuICAgICAgZGV0YWlsOiAnXHU1N0ZBXHU3ODQwICsyOCcsXG4gICAgICBjb2xvcjogJyNhNzhiZmEnLFxuICAgICAgYmFzZURlbHRhOiAyOCxcbiAgICAgIG11bHREZWx0YTogMCxcbiAgICB9KTtcbiAgfVxuXG4gIGlmIChuID49IDEwMCAmJiBoYXNNb2QoJ2hpZ2hfZGlnaXRfYm9vc3QnKSkge1xuICAgIGJhc2UgKz0gMjA7XG4gICAgbXVsdCArPSAwLjg7XG4gICAgc3RlcHMucHVzaCh7XG4gICAgICBsYWJlbDogJ1x1NkEyMVx1NTc1N1x1MDBCN1x1OUFEOFx1NEY0RFx1NjU3MFx1NTJBMFx1NjIxMCcsXG4gICAgICBkZXRhaWw6ICdcdTU3RkFcdTc4NDAgKzIwIFx1MDBCNyArMC44XHUwMEQ3JyxcbiAgICAgIGNvbG9yOiAnIzZlZTdiNycsXG4gICAgICBiYXNlRGVsdGE6IDIwLFxuICAgICAgbXVsdERlbHRhOiAwLjgsXG4gICAgfSk7XG4gIH1cblxuICBmb3IgKGNvbnN0IHByb3Agb2YgYWN0aXZlUHJvcGVydGllcykge1xuICAgIGJhc2UgKz0gcHJvcC5iYXNlQm9udXM7XG4gICAgbXVsdCArPSBwcm9wLm11bHRCb251cztcbiAgICBzdGVwcy5wdXNoKHtcbiAgICAgIGxhYmVsOiBwcm9wLm5hbWUsXG4gICAgICBkZXRhaWw6IGArJHtwcm9wLmJhc2VCb251c30gXHUwMEI3ICske3Byb3AubXVsdEJvbnVzfVx1MDBEN2AsXG4gICAgICBjb2xvcjogcHJvcC5jb2xvcixcbiAgICAgIGJhc2VEZWx0YTogcHJvcC5iYXNlQm9udXMsXG4gICAgICBtdWx0RGVsdGE6IHByb3AubXVsdEJvbnVzLFxuICAgIH0pO1xuXG4gICAgaWYgKHByb3AuaWQgPT09ICdwcmltZScgJiYgaGFzTW9kKCdwcmltZV9hbXAnKSkge1xuICAgICAgbXVsdCArPSA4LjA7XG4gICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgbGFiZWw6ICdcdTZBMjFcdTU3NTdcdTAwQjdcdTdEMjBcdTY1NzBcdTU4OUVcdTVFNDVcdTU2NjgnLFxuICAgICAgICBkZXRhaWw6ICcrOC4wXHUwMEQ3JyxcbiAgICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgICAgYmFzZURlbHRhOiAwLFxuICAgICAgICBtdWx0RGVsdGE6IDguMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICgocHJvcC5pZCA9PT0gJ3BhbGluZHJvbWUnIHx8IHByb3AuaWQgPT09ICdwYWxpbmRyb21pY1ByaW1lJykgJiYgaGFzTW9kKCdwYWxpbmRyb21lX21pcnJvcicpKSB7XG4gICAgICBiYXNlICs9IHByb3AuYmFzZUJvbnVzO1xuICAgICAgbXVsdCArPSBwcm9wLm11bHRCb251cztcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NkEyMVx1NTc1N1x1MDBCN1x1NTZERVx1NjU4N1x1OTU1Q1x1OTc2MicsXG4gICAgICAgIGRldGFpbDogYFx1NTE4RFx1ODlFNlx1NTNEMSArJHtwcm9wLmJhc2VCb251c30gXHUwMEI3ICske3Byb3AubXVsdEJvbnVzfVx1MDBEN2AsXG4gICAgICAgIGNvbG9yOiAnI2Y0NzJiNicsXG4gICAgICAgIGJhc2VEZWx0YTogcHJvcC5iYXNlQm9udXMsXG4gICAgICAgIG11bHREZWx0YTogcHJvcC5tdWx0Qm9udXMsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAocHJvcC5jYXRlZ29yeSA9PT0gJ2dlb21ldHJ5JyAmJiBoYXNNb2QoJ2dlb21ldHJ5X3Jlc29uYXRvcicpKSB7XG4gICAgICBtdWx0ICs9IDEuMjtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NkEyMVx1NTc1N1x1MDBCN1x1NTFFMFx1NEY1NVx1NTE3MVx1OUUyM1x1NTY2OCcsXG4gICAgICAgIGRldGFpbDogJysxLjJcdTAwRDcnLFxuICAgICAgICBjb2xvcjogJyM5M2M1ZmQnLFxuICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgIG11bHREZWx0YTogMS4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKChwcm9wLmlkID09PSAnaHlwb3RlbnVzZScgfHwgcHJvcC5pZCA9PT0gJ3B5dGhhZ29yZWFuUHJpbWUnKSAmJiBoYXNNb2QoJ3B5dGhhZ29yZWFuX2FtcCcpKSB7XG4gICAgICBiYXNlICs9IDE4O1xuICAgICAgbXVsdCArPSAyLjA7XG4gICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgbGFiZWw6ICdcdTZBMjFcdTU3NTdcdTAwQjdcdTUyRkVcdTgwQTFcdThDMDNcdThDMTBcdTU2NjgnLFxuICAgICAgICBkZXRhaWw6ICdcdTU3RkFcdTc4NDAgKzE4IFx1MDBCNyArMi4wXHUwMEQ3JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgICAgYmFzZURlbHRhOiAxOCxcbiAgICAgICAgbXVsdERlbHRhOiAyLjAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAocHJvcC5jYXRlZ29yeSA9PT0gJ2Rpdmlzb3InICYmIGhhc01vZCgnZGl2aXNvcl9wcmlzbScpKSB7XG4gICAgICBtdWx0ICs9IDIuMjtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NkEyMVx1NTc1N1x1MDBCN1x1NTZFMFx1NUI1MFx1NjhGMVx1OTU1QycsXG4gICAgICAgIGRldGFpbDogJysyLjJcdTAwRDcnLFxuICAgICAgICBjb2xvcjogJyNmY2QzNGQnLFxuICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgIG11bHREZWx0YTogMi4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKHByb3AucmFyaXR5ID09PSAnXHU0RjIwXHU4QkY0JyAmJiBoYXNNb2QoJ2Vhc3Rlcl9kZWNvZGVyJykpIHtcbiAgICAgIGJhc2UgKz0gNDU7XG4gICAgICBtdWx0ICs9IDQuNTtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NkEyMVx1NTc1N1x1MDBCN1x1NTk0N1x1OEZGOVx1ODlFM1x1NzgwMVx1NTY2OCcsXG4gICAgICAgIGRldGFpbDogJ1x1NTdGQVx1Nzg0MCArNDUgXHUwMEI3ICs0LjVcdTAwRDcnLFxuICAgICAgICBjb2xvcjogJyNmNDcyYjYnLFxuICAgICAgICBiYXNlRGVsdGE6IDQ1LFxuICAgICAgICBtdWx0RGVsdGE6IDQuNSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICgocHJvcC5pZCA9PT0gJ2ZpYm9uYWNjaScgfHwgcHJvcC5pZCA9PT0gJ3Bvd2VyT2YyJykgJiYgaGFzTW9kKCdnb2xkZW5fcmF0aW8nKSkge1xuICAgICAgYmFzZSArPSAzMDtcbiAgICAgIG11bHQgKz0gMi41O1xuICAgICAgc3RlcHMucHVzaCh7XG4gICAgICAgIGxhYmVsOiAnXHU2QTIxXHU1NzU3XHUwMEI3XHU5RUM0XHU5MUQxXHU2QkQ0XHU0RjhCXHU0RUVBJyxcbiAgICAgICAgZGV0YWlsOiAnXHU1N0ZBXHU3ODQwICszMCBcdTAwQjcgKzIuNVx1MDBENycsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIGJhc2VEZWx0YTogMzAsXG4gICAgICAgIG11bHREZWx0YTogMi41LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKChwcm9wLmlkID09PSAnaGFwcHknIHx8IHByb3AuaWQgPT09ICdoYXJzaGFkJykgJiYgaGFzTW9kKCdoYXBweV9oYXJzaGFkX2FtcCcpKSB7XG4gICAgICBtdWx0ICs9IDEuODtcbiAgICAgIGJvbnVzQ29pbnMgKz0gMTtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NkEyMVx1NTc1N1x1MDBCN1x1NUZFQlx1NEU1MFx1NjUzRVx1NTkyN1x1NTY2OCcsXG4gICAgICAgIGRldGFpbDogJysxLjhcdTAwRDcgXHUwMEI3ICsxIFx1NUUwMScsXG4gICAgICAgIGNvbG9yOiAnI2ZkYTRhZicsXG4gICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgbXVsdERlbHRhOiAxLjgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBwcmVTaGllbGRNdWx0ID0gTWF0aC5yb3VuZChtdWx0ICogMTApIC8gMTA7XG5cbiAgLy8gQ29uZ3J1ZW5jZSBTaGllbGQgQ2hlY2sgKCsgb3B0aW9uYWwgc2Vjb25kYXJ5IHNoaWVsZCBjb25kaXRpb24pXG4gIGNvbnN0IHJlbSA9IG4gJSBlbmVteS5tb2RCYXNlO1xuICBjb25zdCBjb25ncnVlbmNlRXhhY3QgPSByZW0gPT09IGVuZW15Lm1vZFRhcmdldDtcbiAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHJlbSAtIGVuZW15Lm1vZFRhcmdldCk7XG4gIGNvbnN0IGNpcmN1bGFyRGlmZiA9IE1hdGgubWluKGRpZmYsIGVuZW15Lm1vZEJhc2UgLSBkaWZmKTtcbiAgY29uc3QgY29uZ3J1ZW5jZU5lYXIgPSAhY29uZ3J1ZW5jZUV4YWN0ICYmIGhhc01vZCgnbW9kX2NhbGlicmF0b3InKSAmJiBjaXJjdWxhckRpZmYgPT09IDE7XG5cbiAgbGV0IHNlY29uZENvbmRNZXQgPSB0cnVlO1xuICBpZiAoZW5lbXkuc2Vjb25kQ29uZCkge1xuICAgIGNvbnN0IHNjID0gZW5lbXkuc2Vjb25kQ29uZDtcbiAgICBpZiAoc2MudHlwZSA9PT0gJ21pblZhbHVlJykge1xuICAgICAgc2Vjb25kQ29uZE1ldCA9IG4gPj0gKHNjLnRocmVzaG9sZCA/PyAwKTtcbiAgICB9IGVsc2UgaWYgKHNjLnR5cGUgPT09ICdtaW5Qcm9wcycpIHtcbiAgICAgIHNlY29uZENvbmRNZXQgPSBhY3RpdmVQcm9wZXJ0aWVzLmxlbmd0aCA+PSAoc2MudGhyZXNob2xkID8/IDEpO1xuICAgIH0gZWxzZSBpZiAoc2MudHlwZSA9PT0gJ21vZDInICYmIHNjLm1vZEJhc2UgJiYgc2MubW9kVGFyZ2V0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHNlY29uZENvbmRNZXQgPSBuICUgc2MubW9kQmFzZSA9PT0gc2MubW9kVGFyZ2V0O1xuICAgIH1cbiAgfVxuXG4gIGxldCBzaGllbGRGYWN0b3IgPSAxLjA7XG4gIGxldCBkdWFsU2hpZWxkQnJva2VuID0gZmFsc2U7XG4gIGNvbnN0IGhhc1Jlc29uYW5jZSA9IGhhc01vZCgnbW9kX3Jlc29uYW5jZScpO1xuXG4gIGlmICghZW5lbXkuc2Vjb25kQ29uZCkge1xuICAgIGlmIChjb25ncnVlbmNlRXhhY3QpIHtcbiAgICAgIHNoaWVsZEZhY3RvciA9IGhhc1Jlc29uYW5jZSA/IDMuMCA6IDIuMDtcbiAgICAgIG11bHQgKj0gc2hpZWxkRmFjdG9yO1xuICAgICAgYm9udXNDb2lucyArPSAxO1xuICAgICAgc3RlcHMucHVzaCh7XG4gICAgICAgIGxhYmVsOiBoYXNSZXNvbmFuY2UgPyAnXHU1NDBDXHU0RjU5XHU1MTcxXHU2MzJGXHU3ODM0XHU3NkZFIScgOiAnXHU1NDBDXHU0RjU5XHU2MkE0XHU3NkZFXHU1MUZCXHU3ODM0IScsXG4gICAgICAgIGRldGFpbDogYFx1NjAzQlx1NTAwRFx1NzM4NyBcdTAwRDcke3NoaWVsZEZhY3Rvcn0gXHUwMEI3ICsxIFx1NUUwMWAsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA2OCcsXG4gICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICBtdWx0RmFjdG9yOiBzaGllbGRGYWN0b3IsXG4gICAgICAgIGlzU2hpZWxkQnJlYWs6IHRydWUsXG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKGNvbmdydWVuY2VOZWFyKSB7XG4gICAgICBzaGllbGRGYWN0b3IgPSAxLjU7XG4gICAgICBtdWx0ICo9IHNoaWVsZEZhY3RvcjtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NjgyMVx1NTFDNlx1NTY2OFx1MDBCN1x1NjRFNlx1OEZCOVx1NzgzNFx1NzZGRSEnLFxuICAgICAgICBkZXRhaWw6ICdcdTYwM0JcdTUwMERcdTczODcgXHUwMEQ3MS41JyxcbiAgICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgICAgYmFzZURlbHRhOiAwLFxuICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgIG11bHRGYWN0b3I6IHNoaWVsZEZhY3RvcixcbiAgICAgICAgaXNTaGllbGRCcmVhazogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBEdWFsLWNvbmRpdGlvbiBzaGllbGRcbiAgICBpZiAoY29uZ3J1ZW5jZUV4YWN0ICYmIHNlY29uZENvbmRNZXQpIHtcbiAgICAgIGR1YWxTaGllbGRCcm9rZW4gPSB0cnVlO1xuICAgICAgc2hpZWxkRmFjdG9yID0gaGFzUmVzb25hbmNlID8gNC4wIDogMi44O1xuICAgICAgbXVsdCAqPSBzaGllbGRGYWN0b3I7XG4gICAgICBib251c0NvaW5zICs9IDI7XG4gICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgbGFiZWw6IGhhc1Jlc29uYW5jZSA/ICdcdTUzQ0NcdTkxQ0RcdTUxNzFcdTYzMkZcdTUxNjhcdTc4MzQhJyA6ICdcdTUzQ0NcdTkxQ0RcdTYyQTRcdTc2RkVcdTUxNjhcdTc4MzQhJyxcbiAgICAgICAgZGV0YWlsOiBgXHU2MDNCXHU1MDBEXHU3Mzg3IFx1MDBENyR7c2hpZWxkRmFjdG9yfSBcdTAwQjcgKzIgXHU1RTAxYCxcbiAgICAgICAgY29sb3I6ICcjZmRlMDY4JyxcbiAgICAgICAgYmFzZURlbHRhOiAwLFxuICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgIG11bHRGYWN0b3I6IHNoaWVsZEZhY3RvcixcbiAgICAgICAgaXNTaGllbGRCcmVhazogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoY29uZ3J1ZW5jZUV4YWN0KSB7XG4gICAgICBzaGllbGRGYWN0b3IgPSBoYXNSZXNvbmFuY2UgPyAyLjAgOiAxLjU7XG4gICAgICBtdWx0ICo9IHNoaWVsZEZhY3RvcjtcbiAgICAgIGJvbnVzQ29pbnMgKz0gMTtcbiAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICBsYWJlbDogJ1x1NEUzQlx1NjJBNFx1NzZGRVx1NTM0QVx1NzgzNCEnLFxuICAgICAgICBkZXRhaWw6IGBcdTYwM0JcdTUwMERcdTczODcgXHUwMEQ3JHtzaGllbGRGYWN0b3J9IFx1MDBCNyArMSBcdTVFMDFgLFxuICAgICAgICBjb2xvcjogJyM2N2U4ZjknLFxuICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgIG11bHREZWx0YTogMCxcbiAgICAgICAgbXVsdEZhY3Rvcjogc2hpZWxkRmFjdG9yLFxuICAgICAgICBpc1NoaWVsZEJyZWFrOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChjb25ncnVlbmNlTmVhcikge1xuICAgICAgc2hpZWxkRmFjdG9yID0gc2Vjb25kQ29uZE1ldCA/IDEuNiA6IDEuMztcbiAgICAgIG11bHQgKj0gc2hpZWxkRmFjdG9yO1xuICAgICAgc3RlcHMucHVzaCh7XG4gICAgICAgIGxhYmVsOiAnXHU2ODIxXHU1MUM2XHU1NjY4XHUwMEI3XHU2NEU2XHU4RkI5XHU3ODM0XHU3NkZFIScsXG4gICAgICAgIGRldGFpbDogYFx1NjAzQlx1NTAwRFx1NzM4NyBcdTAwRDcke3NoaWVsZEZhY3Rvcn1gLFxuICAgICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgIG11bHREZWx0YTogMCxcbiAgICAgICAgbXVsdEZhY3Rvcjogc2hpZWxkRmFjdG9yLFxuICAgICAgICBpc1NoaWVsZEJyZWFrOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgZmluYWxNdWx0ID0gTWF0aC5yb3VuZChtdWx0ICogMTApIC8gMTA7XG5cbiAgLy8gRXZhbHVhdGUgRW5lbXkgRGVmZW5zaXZlIFN0YXRlc1xuICBjb25zdCBkZWZlbnNlUmVzdWx0czogRGVmZW5zZUV2YWxSZXN1bHRbXSA9IFtdO1xuICBsZXQgZGVmZW5zZUZhY3RvciA9IDEuMDtcbiAgbGV0IGRlZmVuc2VCcm9rZW5Db3VudCA9IDA7XG4gIGxldCBkZWZlbnNlQmxvY2tlZENvdW50ID0gMDtcbiAgbGV0IHJlZ2VuVHJpZ2dlcmVkID0gZmFsc2U7XG4gIGxldCByZWdlbkFtb3VudCA9IDA7XG5cbiAgY29uc3QgcHJpbWVGbGFnID0gaXNQcmltZShuKTtcbiAgY29uc3QgY29tcG9zaXRlRmxhZyA9IE51bWJlci5pc0ludGVnZXIobikgJiYgbiA+IDEgJiYgIXByaW1lRmxhZztcbiAgY29uc3Qgc2hpZWxkQnJva2VuQW55ID0gY29uZ3J1ZW5jZUV4YWN0IHx8IGNvbmdydWVuY2VOZWFyO1xuXG4gIGZvciAoY29uc3QgZGVmIG9mIGVuZW15LmRlZmVuc2VzID8/IFtdKSB7XG4gICAgY29uc3QgYmYgPSBkZWYuYmxvY2tGYWN0b3IgPz8gMC41O1xuICAgIGNvbnN0IHJlZFBjdCA9IE1hdGgucm91bmQoKDEgLSBiZikgKiAxMDApO1xuXG4gICAgaWYgKGRlZi50eXBlID09PSAnY29tcG9zaXRlX2JhcnJpZXInKSB7XG4gICAgICBpZiAocHJpbWVGbGFnKSB7XG4gICAgICAgIGRlZmVuc2VCcm9rZW5Db3VudCsrO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogdHJ1ZSxcbiAgICAgICAgICBkYW1hZ2VGYWN0b3I6IDEuMCxcbiAgICAgICAgICBzdGF0dXNUZXh0OiAnXHU3RDIwXHU2NTcwXHU1MUZCXHU3QTdGXHU1OEMxXHU1NzkyIScsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogZmFsc2UsXG4gICAgICAgICAgcmVnZW5BbW91bnQ6IDAsXG4gICAgICAgIH0pO1xuICAgICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1x1NzgzNFx1OTY2NFx1NTQwOFx1NjU3MFx1NThDMVx1NTc5MiEnLFxuICAgICAgICAgIGRldGFpbDogJ1x1N0QyMFx1NjU3MFx1OEQyRlx1OTAxQSBcdTAwQjcgXHU1MTREXHU5NjY0XHU1MUNGXHU0RjI0JyxcbiAgICAgICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgICAgaXNEZWZlbnNlQnJlYWs6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGVmZW5zZUJsb2NrZWRDb3VudCsrO1xuICAgICAgICBkZWZlbnNlRmFjdG9yICo9IGJmO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogZmFsc2UsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiBiZixcbiAgICAgICAgICBzdGF0dXNUZXh0OiBgXHU1OEMxXHU1NzkyXHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICB0cmlnZ2Vyc1JlZ2VuOiBmYWxzZSxcbiAgICAgICAgICByZWdlbkFtb3VudDogMCxcbiAgICAgICAgfSk7XG4gICAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiBgXHU1NDA4XHU2NTcwXHU1OEMxXHU1NzkyXHUwMEI3XHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICBkZXRhaWw6IGBcdTk3NUVcdTdEMjBcdTY1NzAgXHUwMEI3IFx1NEYyNFx1NUJCMyBcdTAwRDcke2JmfWAsXG4gICAgICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIG11bHRGYWN0b3I6IGJmLFxuICAgICAgICAgIGlzRGVmZW5zZUJsb2NrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGRlZi50eXBlID09PSAncHJpbWVfYmFycmllcicpIHtcbiAgICAgIGlmIChjb21wb3NpdGVGbGFnKSB7XG4gICAgICAgIGRlZmVuc2VCcm9rZW5Db3VudCsrO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogdHJ1ZSxcbiAgICAgICAgICBkYW1hZ2VGYWN0b3I6IDEuMCxcbiAgICAgICAgICBzdGF0dXNUZXh0OiAnXHU1NDA4XHU2NTcwXHU1MUZCXHU3QTdGXHU1OEMxXHU1NzkyIScsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogZmFsc2UsXG4gICAgICAgICAgcmVnZW5BbW91bnQ6IDAsXG4gICAgICAgIH0pO1xuICAgICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1x1NzgzNFx1OTY2NFx1N0QyMFx1NjU3MFx1NThDMVx1NTc5MiEnLFxuICAgICAgICAgIGRldGFpbDogJ1x1NTQwOFx1NjU3MFx1OEQyRlx1OTAxQSBcdTAwQjcgXHU1MTREXHU5NjY0XHU1MUNGXHU0RjI0JyxcbiAgICAgICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgICAgaXNEZWZlbnNlQnJlYWs6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGVmZW5zZUJsb2NrZWRDb3VudCsrO1xuICAgICAgICBkZWZlbnNlRmFjdG9yICo9IGJmO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogZmFsc2UsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiBiZixcbiAgICAgICAgICBzdGF0dXNUZXh0OiBgXHU1OEMxXHU1NzkyXHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICB0cmlnZ2Vyc1JlZ2VuOiBmYWxzZSxcbiAgICAgICAgICByZWdlbkFtb3VudDogMCxcbiAgICAgICAgfSk7XG4gICAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiBgXHU3RDIwXHU2NTcwXHU1OEMxXHU1NzkyXHUwMEI3XHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICBkZXRhaWw6IGBcdTdEMjBcdTY1NzAvMSBcdTUzRDdcdTk2M0IgXHUwMEI3IFx1NEYyNFx1NUJCMyBcdTAwRDcke2JmfWAsXG4gICAgICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIG11bHRGYWN0b3I6IGJmLFxuICAgICAgICAgIGlzRGVmZW5zZUJsb2NrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGRlZi50eXBlID09PSAncGFyaXR5X29kZCcpIHtcbiAgICAgIGlmIChuICUgMiA9PT0gMSkge1xuICAgICAgICBkZWZlbnNlQnJva2VuQ291bnQrKztcbiAgICAgICAgZGVmZW5zZVJlc3VsdHMucHVzaCh7XG4gICAgICAgICAgc3RhdGU6IGRlZixcbiAgICAgICAgICBjb3VudGVyZWQ6IHRydWUsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiAxLjAsXG4gICAgICAgICAgc3RhdHVzVGV4dDogJ1x1NTk0N1x1NjU3MFx1NzgzNFx1OTY2NFx1N0VEM1x1NzU0QyEnLFxuICAgICAgICAgIHRyaWdnZXJzUmVnZW46IGZhbHNlLFxuICAgICAgICAgIHJlZ2VuQW1vdW50OiAwLFxuICAgICAgICB9KTtcbiAgICAgICAgc3RlcHMucHVzaCh7XG4gICAgICAgICAgbGFiZWw6ICdcdTc4MzRcdTk2NjRcdTU5NDdcdTY1NzBcdTdFRDNcdTc1NEMhJyxcbiAgICAgICAgICBkZXRhaWw6ICdcdTU5NDdcdTY1NzBcdThEMkZcdTkwMUEgXHUwMEI3IFx1NTE0RFx1OTY2NFx1NTFDRlx1NEYyNCcsXG4gICAgICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIGlzRGVmZW5zZUJyZWFrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRlZmVuc2VCbG9ja2VkQ291bnQrKztcbiAgICAgICAgZGVmZW5zZUZhY3RvciAqPSBiZjtcbiAgICAgICAgZGVmZW5zZVJlc3VsdHMucHVzaCh7XG4gICAgICAgICAgc3RhdGU6IGRlZixcbiAgICAgICAgICBjb3VudGVyZWQ6IGZhbHNlLFxuICAgICAgICAgIGRhbWFnZUZhY3RvcjogYmYsXG4gICAgICAgICAgc3RhdHVzVGV4dDogYFx1N0VEM1x1NzU0Q1x1NTFDRlx1NEYyNCAtJHtyZWRQY3R9JWAsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogZmFsc2UsXG4gICAgICAgICAgcmVnZW5BbW91bnQ6IDAsXG4gICAgICAgIH0pO1xuICAgICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogYFx1NTk0N1x1NjU3MFx1N0VEM1x1NzU0Q1x1MDBCN1x1NTFDRlx1NEYyNCAtJHtyZWRQY3R9JWAsXG4gICAgICAgICAgZGV0YWlsOiBgXHU1MDc2XHU2NTcwXHU1M0Q3XHU5NjNCIFx1MDBCNyBcdTRGMjRcdTVCQjMgXHUwMEQ3JHtiZn1gLFxuICAgICAgICAgIGNvbG9yOiAnI2ZiNzE4NScsXG4gICAgICAgICAgYmFzZURlbHRhOiAwLFxuICAgICAgICAgIG11bHREZWx0YTogMCxcbiAgICAgICAgICBtdWx0RmFjdG9yOiBiZixcbiAgICAgICAgICBpc0RlZmVuc2VCbG9jazogdHJ1ZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChkZWYudHlwZSA9PT0gJ3Bhcml0eV9ldmVuJykge1xuICAgICAgaWYgKG4gJSAyID09PSAwKSB7XG4gICAgICAgIGRlZmVuc2VCcm9rZW5Db3VudCsrO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogdHJ1ZSxcbiAgICAgICAgICBkYW1hZ2VGYWN0b3I6IDEuMCxcbiAgICAgICAgICBzdGF0dXNUZXh0OiAnXHU1MDc2XHU2NTcwXHU3ODM0XHU5NjY0XHU3RUQzXHU3NTRDIScsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogZmFsc2UsXG4gICAgICAgICAgcmVnZW5BbW91bnQ6IDAsXG4gICAgICAgIH0pO1xuICAgICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1x1NzgzNFx1OTY2NFx1NTA3Nlx1NjU3MFx1N0VEM1x1NzU0QyEnLFxuICAgICAgICAgIGRldGFpbDogJ1x1NTA3Nlx1NjU3MFx1OEQyRlx1OTAxQSBcdTAwQjcgXHU1MTREXHU5NjY0XHU1MUNGXHU0RjI0JyxcbiAgICAgICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgICAgaXNEZWZlbnNlQnJlYWs6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGVmZW5zZUJsb2NrZWRDb3VudCsrO1xuICAgICAgICBkZWZlbnNlRmFjdG9yICo9IGJmO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogZmFsc2UsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiBiZixcbiAgICAgICAgICBzdGF0dXNUZXh0OiBgXHU3RUQzXHU3NTRDXHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICB0cmlnZ2Vyc1JlZ2VuOiBmYWxzZSxcbiAgICAgICAgICByZWdlbkFtb3VudDogMCxcbiAgICAgICAgfSk7XG4gICAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiBgXHU1MDc2XHU2NTcwXHU3RUQzXHU3NTRDXHUwMEI3XHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICBkZXRhaWw6IGBcdTU5NDdcdTY1NzBcdTUzRDdcdTk2M0IgXHUwMEI3IFx1NEYyNFx1NUJCMyBcdTAwRDcke2JmfWAsXG4gICAgICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIG11bHRGYWN0b3I6IGJmLFxuICAgICAgICAgIGlzRGVmZW5zZUJsb2NrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGRlZi50eXBlID09PSAndHJhaXRfdHJpYWwnKSB7XG4gICAgICBjb25zdCByZXEgPSBkZWYudGhyZXNob2xkID8/IDI7XG4gICAgICBpZiAoYWN0aXZlUHJvcGVydGllcy5sZW5ndGggPj0gcmVxKSB7XG4gICAgICAgIGRlZmVuc2VCcm9rZW5Db3VudCsrO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogdHJ1ZSxcbiAgICAgICAgICBkYW1hZ2VGYWN0b3I6IDEuMCxcbiAgICAgICAgICBzdGF0dXNUZXh0OiBgXHU5MDFBXHU4RkM3XHU4QkQ1XHU3MEJDICgke2FjdGl2ZVByb3BlcnRpZXMubGVuZ3RofS8ke3JlcX0pYCxcbiAgICAgICAgICB0cmlnZ2Vyc1JlZ2VuOiBmYWxzZSxcbiAgICAgICAgICByZWdlbkFtb3VudDogMCxcbiAgICAgICAgfSk7XG4gICAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiAnXHU5MDFBXHU4RkM3XHU3Mjc5XHU1RjgxXHU4QkQ1XHU3MEJDIScsXG4gICAgICAgICAgZGV0YWlsOiBgXHU2RkMwXHU2RDNCICR7YWN0aXZlUHJvcGVydGllcy5sZW5ndGh9IFx1OTg3OSBcdTAwQjcgXHU1MTREXHU5NjY0XHU1MUNGXHU0RjI0YCxcbiAgICAgICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgICAgaXNEZWZlbnNlQnJlYWs6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGVmZW5zZUJsb2NrZWRDb3VudCsrO1xuICAgICAgICBkZWZlbnNlRmFjdG9yICo9IGJmO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogZmFsc2UsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiBiZixcbiAgICAgICAgICBzdGF0dXNUZXh0OiBgXHU4QkQ1XHU3MEJDXHU2NzJBXHU4RkM3IC0ke3JlZFBjdH0lICgke2FjdGl2ZVByb3BlcnRpZXMubGVuZ3RofS8ke3JlcX0pYCxcbiAgICAgICAgICB0cmlnZ2Vyc1JlZ2VuOiBmYWxzZSxcbiAgICAgICAgICByZWdlbkFtb3VudDogMCxcbiAgICAgICAgfSk7XG4gICAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiBgXHU3Mjc5XHU1RjgxXHU4QkQ1XHU3MEJDXHUwMEI3XHU1MUNGXHU0RjI0IC0ke3JlZFBjdH0lYCxcbiAgICAgICAgICBkZXRhaWw6IGBcdTRFQzUgJHthY3RpdmVQcm9wZXJ0aWVzLmxlbmd0aH0vJHtyZXF9IFx1OTg3OSBcdTAwQjcgXHU0RjI0XHU1QkIzIFx1MDBENyR7YmZ9YCxcbiAgICAgICAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgICAgbXVsdEZhY3RvcjogYmYsXG4gICAgICAgICAgaXNEZWZlbnNlQmxvY2s6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZGVmLnR5cGUgPT09ICd2YWx1ZV9iYXJyaWVyJykge1xuICAgICAgY29uc3QgcmVxID0gZGVmLnRocmVzaG9sZCA/PyAyMDtcbiAgICAgIGlmIChuID49IHJlcSkge1xuICAgICAgICBkZWZlbnNlQnJva2VuQ291bnQrKztcbiAgICAgICAgZGVmZW5zZVJlc3VsdHMucHVzaCh7XG4gICAgICAgICAgc3RhdGU6IGRlZixcbiAgICAgICAgICBjb3VudGVyZWQ6IHRydWUsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiAxLjAsXG4gICAgICAgICAgc3RhdHVzVGV4dDogYFx1NjU3MFx1NTAzQ1x1N0E4MVx1NzgzNCAoJHtufSBcdTIyNjUgJHtyZXF9KWAsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogZmFsc2UsXG4gICAgICAgICAgcmVnZW5BbW91bnQ6IDAsXG4gICAgICAgIH0pO1xuICAgICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1x1NzgzNFx1OTY2NFx1NEY0RVx1NjU3MFx1NThDMVx1NTc5MiEnLFxuICAgICAgICAgIGRldGFpbDogYCR7bn0gXHUyMjY1ICR7cmVxfSBcdTAwQjcgXHU1MTREXHU5NjY0XHU1MUNGXHU0RjI0YCxcbiAgICAgICAgICBjb2xvcjogJyM2ZWU3YjcnLFxuICAgICAgICAgIGJhc2VEZWx0YTogMCxcbiAgICAgICAgICBtdWx0RGVsdGE6IDAsXG4gICAgICAgICAgaXNEZWZlbnNlQnJlYWs6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGVmZW5zZUJsb2NrZWRDb3VudCsrO1xuICAgICAgICBkZWZlbnNlRmFjdG9yICo9IGJmO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogZmFsc2UsXG4gICAgICAgICAgZGFtYWdlRmFjdG9yOiBiZixcbiAgICAgICAgICBzdGF0dXNUZXh0OiBgXHU2NTcwXHU1MDNDXHU4RkM3XHU1QzBGIC0ke3JlZFBjdH0lICgke259LyR7cmVxfSlgLFxuICAgICAgICAgIHRyaWdnZXJzUmVnZW46IGZhbHNlLFxuICAgICAgICAgIHJlZ2VuQW1vdW50OiAwLFxuICAgICAgICB9KTtcbiAgICAgICAgc3RlcHMucHVzaCh7XG4gICAgICAgICAgbGFiZWw6IGBcdTRGNEVcdTY1NzBcdTU4QzFcdTU3OTJcdTAwQjdcdTUxQ0ZcdTRGMjQgLSR7cmVkUGN0fSVgLFxuICAgICAgICAgIGRldGFpbDogYCR7bn0gPCAke3JlcX0gXHUwMEI3IFx1NEYyNFx1NUJCMyBcdTAwRDcke2JmfWAsXG4gICAgICAgICAgY29sb3I6ICcjZmI3MTg1JyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIG11bHRGYWN0b3I6IGJmLFxuICAgICAgICAgIGlzRGVmZW5zZUJsb2NrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGRlZi50eXBlID09PSAnY29uZ3J1ZW5jZV9yZWdlbicpIHtcbiAgICAgIGNvbnN0IHBjdCA9IGRlZi5yZWdlblBjdCA/PyAwLjA4O1xuICAgICAgY29uc3QgaGVhbCA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKGVuZW15Lm1heEhwICogcGN0KSk7XG4gICAgICBpZiAoc2hpZWxkQnJva2VuQW55KSB7XG4gICAgICAgIGRlZmVuc2VCcm9rZW5Db3VudCsrO1xuICAgICAgICBkZWZlbnNlUmVzdWx0cy5wdXNoKHtcbiAgICAgICAgICBzdGF0ZTogZGVmLFxuICAgICAgICAgIGNvdW50ZXJlZDogdHJ1ZSxcbiAgICAgICAgICBkYW1hZ2VGYWN0b3I6IDEuMCxcbiAgICAgICAgICBzdGF0dXNUZXh0OiAnXHU3ODM0XHU3NkZFXHU5NjNCXHU2NUFEXHU1MThEXHU3NTFGIScsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogZmFsc2UsXG4gICAgICAgICAgcmVnZW5BbW91bnQ6IDAsXG4gICAgICAgIH0pO1xuICAgICAgICBzdGVwcy5wdXNoKHtcbiAgICAgICAgICBsYWJlbDogJ1x1NjI1M1x1NjVBRFx1NTQwQ1x1NEY1OVx1NTE4RFx1NzUxRiEnLFxuICAgICAgICAgIGRldGFpbDogJ1x1NzgzNFx1NzZGRVx1OTYzQlx1NjVBRFx1NjU0Q1x1NjVCOVx1NTZERVx1ODg0MCcsXG4gICAgICAgICAgY29sb3I6ICcjZmRlMDY4JyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIGlzRGVmZW5zZUJyZWFrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJlZ2VuVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgcmVnZW5BbW91bnQgKz0gaGVhbDtcbiAgICAgICAgZGVmZW5zZVJlc3VsdHMucHVzaCh7XG4gICAgICAgICAgc3RhdGU6IGRlZixcbiAgICAgICAgICBjb3VudGVyZWQ6IGZhbHNlLFxuICAgICAgICAgIGRhbWFnZUZhY3RvcjogMS4wLFxuICAgICAgICAgIHN0YXR1c1RleHQ6IGBcdTY3MkFcdTc4MzRcdTc2RkUgXHUwMEI3IFx1NUMwNlx1NTZERVx1ODg0MCArJHtoZWFsfWAsXG4gICAgICAgICAgdHJpZ2dlcnNSZWdlbjogdHJ1ZSxcbiAgICAgICAgICByZWdlbkFtb3VudDogaGVhbCxcbiAgICAgICAgfSk7XG4gICAgICAgIHN0ZXBzLnB1c2goe1xuICAgICAgICAgIGxhYmVsOiAnXHU1NDBDXHU0RjU5XHU1MThEXHU3NTFGXHUwMEI3XHU5ODg0XHU4QjY2JyxcbiAgICAgICAgICBkZXRhaWw6IGBcdTY3MkFcdTc4MzRcdTc2RkUgXHUwMEI3IFx1NjU0Q1x1NjVCOVx1NTNEN1x1NTFGQlx1NUMwNlx1NTZERVx1ODg0MCArJHtoZWFsfWAsXG4gICAgICAgICAgY29sb3I6ICcjZmI5MjNjJyxcbiAgICAgICAgICBiYXNlRGVsdGE6IDAsXG4gICAgICAgICAgbXVsdERlbHRhOiAwLFxuICAgICAgICAgIGlzRGVmZW5zZUJsb2NrOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBkZWZlbnNlRmFjdG9yID0gTWF0aC5yb3VuZChkZWZlbnNlRmFjdG9yICogMTAwKSAvIDEwMDtcbiAgY29uc3QgdG90YWxEYW1hZ2UgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKGJhc2UgKiBmaW5hbE11bHQgKiBkZWZlbnNlRmFjdG9yKSk7XG5cbiAgcmV0dXJuIHtcbiAgICBjcmFmdGVkVmFsdWU6IG4sXG4gICAgZXhwcmVzc2lvbjogZXZhbFJlcy5leHByZXNzaW9uLFxuICAgIHByb3BlcnRpZXM6IGFjdGl2ZVByb3BlcnRpZXMsXG4gICAgZHJvcHBlZFByb3BlcnRpZXMsXG4gICAgcmVzb25hdGVMaW1pdGVkLFxuICAgIGNvbmdydWVuY2VFeGFjdCxcbiAgICBjb25ncnVlbmNlTmVhcixcbiAgICBzZWNvbmRDb25kTWV0LFxuICAgIGR1YWxTaGllbGRCcm9rZW4sXG4gICAgc3RlcHMsXG4gICAgZmluYWxCYXNlOiBiYXNlLFxuICAgIHByZVNoaWVsZE11bHQsXG4gICAgc2hpZWxkRmFjdG9yLFxuICAgIGZpbmFsTXVsdCxcbiAgICBkZWZlbnNlUmVzdWx0cyxcbiAgICBkZWZlbnNlRmFjdG9yLFxuICAgIGRlZmVuc2VCcm9rZW5Db3VudCxcbiAgICBkZWZlbnNlQmxvY2tlZENvdW50LFxuICAgIHJlZ2VuVHJpZ2dlcmVkLFxuICAgIHJlZ2VuQW1vdW50LFxuICAgIHRvdGFsRGFtYWdlLFxuICAgIGJvbnVzQ29pbnMsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgQ2FyZCwgRW5lbXlEZWYsIEVuZW15RGVmZW5zZVN0YXRlLCBFbmVteURlZmVuc2VUeXBlLCBNb2R1bGVEZWYsIE9wZXJhdG9yVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTU9EVUxFU19DQVRBTE9HOiBNb2R1bGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAncHJpbWVfYW1wJyxcbiAgICBuYW1lOiAnXHU3RDIwXHU2NTcwXHU1ODlFXHU1RTQ1XHU1NjY4JyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIGNvc3Q6IDYsXG4gICAgZGVzY3JpcHRpb246ICdcdTg5RTZcdTUzRDFcdTMwMENcdTdEMjBcdTY1NzBcdTMwMERcdTcyNzlcdTVGODFcdTY1RjZcdUZGMENcdTY1M0JcdTUxRkJcdTUwMERcdTczODdcdTk4OURcdTU5MTYgKzguMFx1MDBEN1x1MzAwMicsXG4gICAgc2hvcnRUYWc6ICdcdTdEMjBcdTY1NzAgKzhcdTAwRDcnLFxuICAgIGFjY2VudDogJyM2N2U4ZjknLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtb2RfcmVzb25hbmNlJyxcbiAgICBuYW1lOiAnXHU1NDBDXHU0RjU5XHU1MTcxXHU2MzJGXHU0RUVBJyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIGNvc3Q6IDYsXG4gICAgZGVzY3JpcHRpb246ICdcdTUxRkJcdTc4MzRcdTMwMENcdTU0MENcdTRGNTlcdTYyQTRcdTc2RkVcdTMwMERcdTY1RjZcdTc4MzRcdTc2RkVcdTUwMERcdTczODdcdTU5MjdcdTVFNDVcdTYzRDBcdTUzNDdcdUZGMDhcdTUzNTVcdTc2RkUgM1x1MDBENyAvIFx1NTNDQ1x1NzZGRVx1NUI4Q1x1NTE2OFx1NzgzNFx1NzZGRSA0XHUwMEQ3XHVGRjA5XHUzMDAyJyxcbiAgICBzaG9ydFRhZzogJ1x1NzgzNFx1NzZGRVx1NTg5RVx1NUU0NScsXG4gICAgYWNjZW50OiAnI2ZkZTA2OCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BhbGluZHJvbWVfbWlycm9yJyxcbiAgICBuYW1lOiAnXHU1NkRFXHU2NTg3XHU5NTVDXHU5NzYyJyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIGNvc3Q6IDUsXG4gICAgZGVzY3JpcHRpb246ICdcdTg5RTZcdTUzRDFcdTMwMENcdTU2REVcdTY1ODdcdTY1NzBcdTMwMERcdTYyMTZcdTMwMENcdTU2REVcdTY1ODdcdTdEMjBcdTY1NzBcdTMwMERcdTY1RjZcdUZGMENcdTU5NTZcdTUyQjFcdTUxOERcdTk4OURcdTU5MTZcdTdFRDNcdTdCOTdcdTRFMDBcdTZCMjFcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHU1NkRFXHU2NTg3XHU1M0NDXHU1MDBEJyxcbiAgICBhY2NlbnQ6ICcjZjQ3MmI2JyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHl0aGFnb3JlYW5fYW1wJyxcbiAgICBuYW1lOiAnXHU1MkZFXHU4MEExXHU4QzAzXHU4QzEwXHU1NjY4JyxcbiAgICByYXJpdHk6ICdcdTdBMDBcdTY3MDknLFxuICAgIGNvc3Q6IDUsXG4gICAgZGVzY3JpcHRpb246ICdcdTg5RTZcdTUzRDFcdTMwMENcdTUyRkVcdTgwQTFcdTVGMjZcdTY1NzBcdTMwMERcdTYyMTZcdTMwMENcdTUyRkVcdTgwQTFcdTdEMjBcdTY1NzBcdTMwMERcdTY1RjZcdUZGMENcdTU3RkFcdTc4NDAgKzE4IFx1NEUxNFx1NTAwRFx1NzM4NyArMi4wXHUwMEQ3XHUzMDAyJyxcbiAgICBzaG9ydFRhZzogJ1x1NTJGRVx1ODBBMSArMlx1MDBENycsXG4gICAgYWNjZW50OiAnIzM4YmRmOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Rpdmlzb3JfcHJpc20nLFxuICAgIG5hbWU6ICdcdTU2RTBcdTVCNTBcdTY4RjFcdTk1NUMnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgY29zdDogNixcbiAgICBkZXNjcmlwdGlvbjogJ1x1ODlFNlx1NTNEMVx1MzAwQ1x1NTM0QVx1N0QyMFx1NjU3MCAvIFx1OUFEOFx1NTQwOFx1NjIxMFx1NjU3MCAvIFx1NUI4Q1x1NTE2OFx1NjU3MCAvIFx1NEVCMlx1NTQ4Q1x1NjU3MFx1MzAwRFx1NjVGNlx1RkYwQ1x1NkJDRlx1NkIyMVx1OTg5RFx1NTkxNiArMi4yXHUwMEQ3XHUzMDAyJyxcbiAgICBzaG9ydFRhZzogJ1x1NTZFMFx1NUI1MCArMi4yXHUwMEQ3JyxcbiAgICBhY2NlbnQ6ICcjZmNkMzRkJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZWFzdGVyX2RlY29kZXInLFxuICAgIG5hbWU6ICdcdTU5NDdcdThGRjlcdTg5RTNcdTc4MDFcdTU2NjgnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgY29zdDogNyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1ODlFNlx1NTNEMVx1NEVGQlx1NjEwRlx1MzAwQ1x1NEYyMFx1OEJGNFx1N0VBN1x1MzAwRFx1NzI3OVx1NUY4MVx1NjVGNlx1RkYwQ1x1NTdGQVx1Nzg0MCArNDUgXHU0RTE0XHU1MDBEXHU3Mzg3XHU5ODlEXHU1OTE2ICs0LjVcdTAwRDdcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHU0RjIwXHU4QkY0ICs0LjVcdTAwRDcnLFxuICAgIGFjY2VudDogJyNmNDcyYjYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21ib19keW5hbW8nLFxuICAgIG5hbWU6ICdcdThGREVcdTUxRkJcdTUzRDFcdTc1MzVcdTY3M0EnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgY29zdDogNSxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NkJDRlx1NUM0Mlx1OEZERVx1NTFGQlx1NjNEMFx1NEY5Qlx1NzY4NFx1NTAwRFx1NzM4N1x1NTJBMFx1NjIxMFx1N0ZGQlx1NTAwRFx1RkYwOFx1NzUzMSArMC41XHUwMEQ3IFx1NjNEMFx1NTM0N1x1ODFGMyArMS4wXHUwMEQ3XHVGRjA5XHUzMDAyJyxcbiAgICBzaG9ydFRhZzogJ1x1OEZERVx1NTFGQlx1NTNDQ1x1NTAwRCcsXG4gICAgYWNjZW50OiAnI2ZiOTIzYycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvbGRlbl9yYXRpbycsXG4gICAgbmFtZTogJ1x1OUVDNFx1OTFEMVx1NkJENFx1NEY4Qlx1NEVFQScsXG4gICAgcmFyaXR5OiAnXHU3QTAwXHU2NzA5JyxcbiAgICBjb3N0OiA1LFxuICAgIGRlc2NyaXB0aW9uOiAnXHU4OUU2XHU1M0QxXHUzMDBDXHU2NTkwXHU2Q0UyXHU5MEEzXHU1OTUxXHU2NTcwXHUzMDBEXHU2MjE2XHUzMDBDMlx1NzY4NFx1NUU0Mlx1MzAwRFx1NjVGNlx1RkYwQ1x1NTdGQVx1Nzg0MFx1NEYyNFx1NUJCMyArMzAgXHU0RTE0XHU1MDBEXHU3Mzg3ICsyLjVcdTAwRDdcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHU5RUM0XHU5MUQxL1x1NUU0MiArMi41XHUwMEQ3JyxcbiAgICBhY2NlbnQ6ICcjZmJiZjI0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbW9kX2NhbGlicmF0b3InLFxuICAgIG5hbWU6ICdcdTRGNTlcdTY1NzBcdTY4MjFcdTUxQzZcdTU2NjgnLFxuICAgIHJhcml0eTogJ1x1N0EwMFx1NjcwOScsXG4gICAgY29zdDogNSxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NEUzQlx1NTQwQ1x1NEY1OVx1NEY1OVx1NjU3MFx1NzZGOFx1NURFRSBcdTAwQjExIFx1NjVGNlx1NEU1Rlx1NTNFRlx1ODlFNlx1NTNEMVx1NjRFNlx1OEZCOVx1NzgzNFx1NzZGRVx1RkYwOFx1N0NCRVx1NTFDNlx1NEVDRFx1NEUzQVx1NTE2OFx1OTg5RFx1NzgzNFx1NzZGRVx1RkYwOVx1MzAwMicsXG4gICAgc2hvcnRUYWc6ICdcdTRGNTlcdTY1NzAgXHUwMEIxMSBcdTY0RTZcdThGQjknLFxuICAgIGFjY2VudDogJyM2ZWU3YjcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICduYXJjaXNzdXNfY29yZScsXG4gICAgbmFtZTogJ1x1NEUwOVx1NEY0RFx1NjU3MFx1NjgzOFx1NUZDMycsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICBjb3N0OiA0LFxuICAgIGRlc2NyaXB0aW9uOiAnXHU1MUQxXHU1MUZBXHU3Njg0XHU2NzAwXHU3RUM4XHU2NTcwXHU1MDNDXHU0RTNBIDMgXHU0RjREXHU2NTcwICgxMDBcdTIwMTM5OTkpIFx1NjVGNlx1RkYwQ1x1NTdGQVx1Nzg0MFx1NEYyNFx1NUJCMyArMjhcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHU0RTA5XHU0RjREXHU2NTcwICsyOCcsXG4gICAgYWNjZW50OiAnI2E3OGJmYScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hpZ2hfZGlnaXRfYm9vc3QnLFxuICAgIG5hbWU6ICdcdTlBRDhcdTRGNERcdTY1NzBcdTUyQTBcdTYyMTAnLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgY29zdDogMyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NTFEMVx1NTFGQVx1NzY4NFx1NjcwMFx1N0VDOFx1NjU3MFx1NTAzQyBcdTIyNjUgMTAwIFx1NjVGNlx1RkYwQ1x1NTdGQVx1Nzg0MFx1NEYyNFx1NUJCMyArMjAgXHU0RTE0XHU1MDBEXHU3Mzg3ICswLjhcdTAwRDdcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHUyMjY1MTAwIFx1NTg5RVx1NUU0NScsXG4gICAgYWNjZW50OiAnIzZlZTdiNycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dlb21ldHJ5X3Jlc29uYXRvcicsXG4gICAgbmFtZTogJ1x1NTFFMFx1NEY1NVx1NTE3MVx1OUUyM1x1NTY2OCcsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICBjb3N0OiA0LFxuICAgIGRlc2NyaXB0aW9uOiAnXHU0RUZCXHU2MTBGXHUzMDBDXHU1MkZFXHU4MEExXHU0RTBFXHU1MUUwXHU0RjU1XHU3QzdCXHUzMDBEXHU3Mjc5XHU1RjgxXHU2QkNGXHU2QjIxXHU4OUU2XHU1M0QxXHU5ODlEXHU1OTE2ICsxLjJcdTAwRDdcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHU1MUUwXHU0RjU1ICsxLjJcdTAwRDcnLFxuICAgIGFjY2VudDogJyM5M2M1ZmQnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaGFpbl9jYXRhbHlzdCcsXG4gICAgbmFtZTogJ1x1OEZERVx1N0I5N1x1NTBBQ1x1NTMxNlx1NTI0MicsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICBjb3N0OiA0LFxuICAgIGRlc2NyaXB0aW9uOiAnXHU1MzU1XHU2QjIxXHU1MUZBXHU3MjRDXHU0RjdGXHU3NTI4IFx1MjI2NSAzIFx1NUYyMFx1NjI0Qlx1NzI0Q1x1NjVGNlx1RkYwQ1x1NTdGQVx1Nzg0MFx1NEYyNFx1NUJCMyArMjQgXHU0RTE0XHU1MDBEXHU3Mzg3ICsxLjVcdTAwRDdcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnXHUyMjY1M1x1NzI0Q1x1NTg5RVx1NUU0NScsXG4gICAgYWNjZW50OiAnI2ZiYmYyNCcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbmNhdF9vdmVyY2xvY2snLFxuICAgIG5hbWU6ICdcdTYyRkNcdTYzQTVcdThEODVcdTk4OTFcdTU2NjgnLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgY29zdDogNCxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NEY3Rlx1NzUyOFx1MzAwQ1x1NjJGQ1x1NjNBNSAoXHUyMDE2KVx1MzAwRFx1NzI0Q1x1NTQwOFx1NjIxMFx1NjU3MFx1NTAzQ1x1NjVGNlx1RkYwQ1x1NTAwRFx1NzM4N1x1OTg5RFx1NTkxNiArMi4yXHUwMEQ3XHUzMDAyJyxcbiAgICBzaG9ydFRhZzogJ1x1NjJGQ1x1NjNBNSArMi4yXHUwMEQ3JyxcbiAgICBhY2NlbnQ6ICcjMzhiZGY4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFwcHlfaGFyc2hhZF9hbXAnLFxuICAgIG5hbWU6ICdcdTVGRUJcdTRFNTBcdTY1M0VcdTU5MjdcdTU2NjgnLFxuICAgIHJhcml0eTogJ1x1NjY2RVx1OTAxQScsXG4gICAgY29zdDogMyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1ODlFNlx1NTNEMVx1MzAwQ1x1NUZFQlx1NEU1MFx1NjU3MFx1MzAwRFx1NjIxNlx1MzAwQ1x1NTRDOFx1NkM5OVx1NUZCN1x1NjU3MFx1MzAwRFx1NjVGNlx1RkYwQ1x1NTAwRFx1NzM4NyArMS44XHUwMEQ3IFx1NUU3Nlx1OTg5RFx1NTkxNlx1ODNCN1x1NUY5NyAxIFx1N0M4OVx1N0IxNFx1NUUwMVx1MzAwMicsXG4gICAgc2hvcnRUYWc6ICdcdTVGRUJcdTRFNTAvXHU1NEM4XHU2Qzk5XHU1RkI3K1x1NUUwMScsXG4gICAgYWNjZW50OiAnI2ZkYTRhZicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2J1ZmZlcl9yZWdpc3RlcicsXG4gICAgbmFtZTogJ1x1NUJCOVx1OTUxOVx1N0YxM1x1NTFCMlx1NTMzQScsXG4gICAgcmFyaXR5OiAnXHU2NjZFXHU5MDFBJyxcbiAgICBjb3N0OiA0LFxuICAgIGRlc2NyaXB0aW9uOiAnXHU2QkNGXHU1NkRFXHU1NDA4XHU1RjAwXHU1OUNCXHU2NUY2XHU5ODlEXHU1OTE2XHU4M0I3XHU1Rjk3ICsxIFx1NkIyMVx1NTFGQVx1NzI0Q1x1NkIyMVx1NjU3MFx1NEUwRSArMSBcdTZCMjFcdTVGMDNcdTcyNENcdTZCMjFcdTY1NzBcdTMwMDInLFxuICAgIHNob3J0VGFnOiAnKzFcdTUxRkFcdTcyNEMgKzFcdTVGMDNcdTcyNEMnLFxuICAgIGFjY2VudDogJyNmM2YxZTYnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIG1ha2VEZWZlbnNlU3RhdGUoXG4gIHR5cGU6IEVuZW15RGVmZW5zZVR5cGUsXG4gIHRocmVzaG9sZCA9IDIsXG4gIGJsb2NrRmFjdG9yID0gMC41LFxuICByZWdlblBjdCA9IDAuMDhcbik6IEVuZW15RGVmZW5zZVN0YXRlIHtcbiAgY29uc3QgcmVkUGN0ID0gTWF0aC5yb3VuZCgoMSAtIGJsb2NrRmFjdG9yKSAqIDEwMCk7XG4gIGNvbnN0IGhlYWxQY3QgPSBNYXRoLnJvdW5kKHJlZ2VuUGN0ICogMTAwKTtcbiAgc3dpdGNoICh0eXBlKSB7XG4gICAgY2FzZSAnY29tcG9zaXRlX2JhcnJpZXInOlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdHlwZSxcbiAgICAgICAgbmFtZTogJ1x1NTQwOFx1NjU3MFx1NThDMVx1NTc5MicsXG4gICAgICAgIHNob3J0RGVzYzogYFx1OTcwMFx1MzAwQ1x1N0QyMFx1NjU3MFx1MzAwRFx1NTFGQlx1N0E3Rlx1RkYwQ1x1OTc1RVx1N0QyMFx1NjU3MFx1NEYyNFx1NUJCMyAtJHtyZWRQY3R9JWAsXG4gICAgICAgIGJsb2NrRmFjdG9yLFxuICAgICAgICBhY2NlbnQ6ICcjNjdlOGY5JyxcbiAgICAgIH07XG4gICAgY2FzZSAncHJpbWVfYmFycmllcic6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0eXBlLFxuICAgICAgICBuYW1lOiAnXHU3RDIwXHU2NTcwXHU1OEMxXHU1NzkyJyxcbiAgICAgICAgc2hvcnREZXNjOiBgXHU5NzAwXHUzMDBDXHU1NDA4XHU2NTcwXHUzMDBEXHU1MUZCXHU3QTdGXHVGRjBDXHU3RDIwXHU2NTcwLzEgXHU0RjI0XHU1QkIzIC0ke3JlZFBjdH0lYCxcbiAgICAgICAgYmxvY2tGYWN0b3IsXG4gICAgICAgIGFjY2VudDogJyNhNzhiZmEnLFxuICAgICAgfTtcbiAgICBjYXNlICdwYXJpdHlfb2RkJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHR5cGUsXG4gICAgICAgIG5hbWU6ICdcdTU5NDdcdTY1NzBcdTdFRDNcdTc1NEMnLFxuICAgICAgICBzaG9ydERlc2M6IGBcdTk3MDBcdTMwMENcdTU5NDdcdTY1NzBcdTMwMERcdTc4MzRcdTk2NjRcdUZGMENcdTUwNzZcdTY1NzBcdTRGMjRcdTVCQjMgLSR7cmVkUGN0fSVgLFxuICAgICAgICBibG9ja0ZhY3RvcixcbiAgICAgICAgYWNjZW50OiAnI2ZiYmYyNCcsXG4gICAgICB9O1xuICAgIGNhc2UgJ3Bhcml0eV9ldmVuJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHR5cGUsXG4gICAgICAgIG5hbWU6ICdcdTUwNzZcdTY1NzBcdTdFRDNcdTc1NEMnLFxuICAgICAgICBzaG9ydERlc2M6IGBcdTk3MDBcdTMwMENcdTUwNzZcdTY1NzBcdTMwMERcdTc4MzRcdTk2NjRcdUZGMENcdTU5NDdcdTY1NzBcdTRGMjRcdTVCQjMgLSR7cmVkUGN0fSVgLFxuICAgICAgICBibG9ja0ZhY3RvcixcbiAgICAgICAgYWNjZW50OiAnIzM0ZDM5OScsXG4gICAgICB9O1xuICAgIGNhc2UgJ3RyYWl0X3RyaWFsJzpcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHR5cGUsXG4gICAgICAgIG5hbWU6IGBcdTcyNzlcdTVGODFcdThCRDVcdTcwQkMgXHUyMjY1JHt0aHJlc2hvbGR9YCxcbiAgICAgICAgc2hvcnREZXNjOiBgXHU5NzAwXHU4OUU2XHU1M0QxIFx1MjI2NSR7dGhyZXNob2xkfSBcdTk4NzlcdTcyNzlcdTVGODFcdUZGMENcdTRFMERcdThEQjNcdTRGMjRcdTVCQjMgLSR7cmVkUGN0fSVgLFxuICAgICAgICB0aHJlc2hvbGQsXG4gICAgICAgIGJsb2NrRmFjdG9yLFxuICAgICAgICBhY2NlbnQ6ICcjZjQ3MmI2JyxcbiAgICAgIH07XG4gICAgY2FzZSAndmFsdWVfYmFycmllcic6XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0eXBlLFxuICAgICAgICBuYW1lOiBgXHU0RjRFXHU2NTcwXHU1OEMxXHU1NzkyIFx1MjI2NSR7dGhyZXNob2xkfWAsXG4gICAgICAgIHNob3J0RGVzYzogYFx1OTcwMFx1NzBCQ1x1NjIxMCBcdTIyNjUke3RocmVzaG9sZH0gXHU3Njg0XHU2NTc0XHU2NTcwXHVGRjBDXHU4RkM3XHU1QzBGXHU0RjI0XHU1QkIzIC0ke3JlZFBjdH0lYCxcbiAgICAgICAgdGhyZXNob2xkLFxuICAgICAgICBibG9ja0ZhY3RvcixcbiAgICAgICAgYWNjZW50OiAnI2ZiNzE4NScsXG4gICAgICB9O1xuICAgIGNhc2UgJ2NvbmdydWVuY2VfcmVnZW4nOlxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdHlwZSxcbiAgICAgICAgbmFtZTogJ1x1NTQwQ1x1NEY1OVx1NTE4RFx1NzUxRicsXG4gICAgICAgIHNob3J0RGVzYzogYFx1NjcyQVx1NzgzNFx1NzZGRVx1NTNEN1x1NTFGQlx1NTZERVx1NTkwRCAke2hlYWxQY3R9JSBcdTc1MUZcdTU0N0RcdUZGMENcdTc4MzRcdTc2RkVcdTUzRUZcdTk2M0JcdTY1QURgLFxuICAgICAgICByZWdlblBjdCxcbiAgICAgICAgYWNjZW50OiAnI2ZiOTIzYycsXG4gICAgICB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jRW5lbXlEZWZlbnNlcyhlbmVteTogRW5lbXlEZWYpOiBFbmVteURlZiB7XG4gIGNvbnN0IHN0YXRpY0xpc3QgPSBlbmVteS5zdGF0aWNEZWZlbnNlcyA/PyBbXTtcbiAgaWYgKGVuZW15LmRlZmVuc2VDeWNsZSAmJiBlbmVteS5kZWZlbnNlQ3ljbGUubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IGlkeCA9IChlbmVteS5kZWZlbnNlQ3ljbGVJbmRleCA/PyAwKSAlIGVuZW15LmRlZmVuc2VDeWNsZS5sZW5ndGg7XG4gICAgZW5lbXkuZGVmZW5zZUN5Y2xlSW5kZXggPSBpZHg7XG4gICAgZW5lbXkuZGVmZW5zZXMgPSBbLi4uc3RhdGljTGlzdCwgZW5lbXkuZGVmZW5zZUN5Y2xlW2lkeF1dO1xuICB9IGVsc2Uge1xuICAgIGVuZW15LmRlZmVuc2VzID0gWy4uLnN0YXRpY0xpc3RdO1xuICB9XG4gIHJldHVybiBlbmVteTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJvdGF0ZUVuZW15RGVmZW5zZShlbmVteTogRW5lbXlEZWYpOiBFbmVteURlZmVuc2VTdGF0ZSB8IG51bGwge1xuICBpZiAoIWVuZW15LmRlZmVuc2VDeWNsZSB8fCBlbmVteS5kZWZlbnNlQ3ljbGUubGVuZ3RoIDw9IDEpIHJldHVybiBudWxsO1xuICBlbmVteS5kZWZlbnNlQ3ljbGVJbmRleCA9ICgoZW5lbXkuZGVmZW5zZUN5Y2xlSW5kZXggPz8gMCkgKyAxKSAlIGVuZW15LmRlZmVuc2VDeWNsZS5sZW5ndGg7XG4gIHN5bmNFbmVteURlZmVuc2VzKGVuZW15KTtcbiAgcmV0dXJuIGVuZW15LmRlZmVuc2VDeWNsZVtlbmVteS5kZWZlbnNlQ3ljbGVJbmRleF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXROZXh0Um90YXRpbmdEZWZlbnNlKGVuZW15OiBFbmVteURlZik6IEVuZW15RGVmZW5zZVN0YXRlIHwgbnVsbCB7XG4gIGlmICghZW5lbXkuZGVmZW5zZUN5Y2xlIHx8IGVuZW15LmRlZmVuc2VDeWNsZS5sZW5ndGggPD0gMSkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IG5leHRJZHggPSAoKGVuZW15LmRlZmVuc2VDeWNsZUluZGV4ID8/IDApICsgMSkgJSBlbmVteS5kZWZlbnNlQ3ljbGUubGVuZ3RoO1xuICByZXR1cm4gZW5lbXkuZGVmZW5zZUN5Y2xlW25leHRJZHhdO1xufVxuXG5leHBvcnQgY29uc3QgRU5FTVlfUk9VTkRTOiBFbmVteURlZltdID0gW1xuICB7XG4gICAgcm91bmQ6IDEsXG4gICAgbmFtZTogJ1x1OTZGNlx1NTNGN1x1NTRFOFx1NTE3NScsXG4gICAgdGFnOiAnXHU3QjJDIDEgXHU1MTczIFx1MDBCNyBcdTdCOTdcdTY3MkZcdTk1RThcdTUzNkInLFxuICAgIG1heEhwOiAxNTAsXG4gICAgbW9kQmFzZTogMyxcbiAgICBtb2RUYXJnZXQ6IDEsXG4gICAgZGVmZW5zZXM6IFtdLFxuICAgIHJld2FyZENvaW5zOiA0LFxuICAgIHNpZ2lsVHlwZTogJ3RyaWFuZ2xlJyxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiAyLFxuICAgIG5hbWU6ICdcdTRFOTRcdTkxQ0RcdTk1MDFcdTUzNkInLFxuICAgIHRhZzogJ1x1N0IyQyAyIFx1NTE3MyBcdTAwQjcgXHU1OTQ3XHU2NTcwXHU3RUQzXHU3NTRDJyxcbiAgICBtYXhIcDogMzYwLFxuICAgIG1vZEJhc2U6IDUsXG4gICAgbW9kVGFyZ2V0OiAzLFxuICAgIHN0YXRpY0RlZmVuc2VzOiBbbWFrZURlZmVuc2VTdGF0ZSgncGFyaXR5X29kZCcsIDIsIDAuNSldLFxuICAgIGRlZmVuc2VzOiBbbWFrZURlZmVuc2VTdGF0ZSgncGFyaXR5X29kZCcsIDIsIDAuNSldLFxuICAgIHJld2FyZENvaW5zOiA1LFxuICAgIHNpZ2lsVHlwZTogJ3BlbnRhZ29uJyxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiAzLFxuICAgIG5hbWU6ICdcdTU2REJcdTY1QjlcdTc3RTlcdTk2MzUnLFxuICAgIHRhZzogJ1x1N0IyQyAzIFx1NTE3MyBcdTAwQjcgXHU3RDIwXHU2NTcwXHU1OEMxXHU1NzkyJyxcbiAgICBtYXhIcDogNzIwLFxuICAgIG1vZEJhc2U6IDQsXG4gICAgbW9kVGFyZ2V0OiAxLFxuICAgIHN0YXRpY0RlZmVuc2VzOiBbbWFrZURlZmVuc2VTdGF0ZSgncHJpbWVfYmFycmllcicsIDIsIDAuNSldLFxuICAgIGRlZmVuc2VzOiBbbWFrZURlZmVuc2VTdGF0ZSgncHJpbWVfYmFycmllcicsIDIsIDAuNSldLFxuICAgIHJld2FyZENvaW5zOiA2LFxuICAgIHNpZ2lsVHlwZTogJ3NxdWFyZScsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogNCxcbiAgICBuYW1lOiAnXHU0RTAzXHU5NjM2XHU4N0JBXHU2NUNCJyxcbiAgICB0YWc6ICdcdTdCMkMgNCBcdTUxNzMgXHUwMEI3IFx1NTQwOFx1NjU3MFx1NThDMVx1NTc5MicsXG4gICAgbWF4SHA6IDE0MDAsXG4gICAgbW9kQmFzZTogNyxcbiAgICBtb2RUYXJnZXQ6IDIsXG4gICAgc3RhdGljRGVmZW5zZXM6IFttYWtlRGVmZW5zZVN0YXRlKCdjb21wb3NpdGVfYmFycmllcicsIDIsIDAuNSldLFxuICAgIGRlZmVuc2VzOiBbbWFrZURlZmVuc2VTdGF0ZSgnY29tcG9zaXRlX2JhcnJpZXInLCAyLCAwLjUpXSxcbiAgICByZXdhcmRDb2luczogNyxcbiAgICBzaWdpbFR5cGU6ICdzcGlyYWwnLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDUsXG4gICAgbmFtZTogJ1x1NEU1RFx1OEZERVx1NUU3RFx1NUY3MScsXG4gICAgdGFnOiAnXHU3QjJDIDUgXHU1MTczIFx1N0NCRVx1ODJGMSBcdTAwQjcgXHU4QkQ1XHU3MEJDXHU1OEMxXHU1NzkyJyxcbiAgICBtYXhIcDogMjgwMCxcbiAgICBtb2RCYXNlOiA2LFxuICAgIG1vZFRhcmdldDogMSxcbiAgICBzZWNvbmRDb25kOiB7XG4gICAgICB0eXBlOiAnbWluVmFsdWUnLFxuICAgICAgdGhyZXNob2xkOiAyNSxcbiAgICAgIGxhYmVsOiAnXHU0RTE0IFx1NjU3MFx1NTAzQyBcdTIyNjUgMjUnLFxuICAgIH0sXG4gICAgc3RhdGljRGVmZW5zZXM6IFttYWtlRGVmZW5zZVN0YXRlKCd0cmFpdF90cmlhbCcsIDIsIDAuNDUpLCBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgMTUsIDAuNDUpXSxcbiAgICBkZWZlbnNlczogW21ha2VEZWZlbnNlU3RhdGUoJ3RyYWl0X3RyaWFsJywgMiwgMC40NSksIG1ha2VEZWZlbnNlU3RhdGUoJ3ZhbHVlX2JhcnJpZXInLCAxNSwgMC40NSldLFxuICAgIHJld2FyZENvaW5zOiA5LFxuICAgIHNpZ2lsVHlwZTogJ25vbmFnb24nLFxuICAgIGlzQm9zczogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiA2LFxuICAgIG5hbWU6ICdcdTU0RTVcdTVGQjdcdTVERjRcdThENkJcdTc3RTlcdTk2MzUnLFxuICAgIHRhZzogJ1x1N0IyQyA2IFx1NTE3MyBcdTk5OTZcdTk4ODYgXHUwMEI3IFx1NTlGRlx1NjAwMVx1OEY2RVx1NjM2MicsXG4gICAgbWF4SHA6IDQ0MDAsXG4gICAgbW9kQmFzZTogMTEsXG4gICAgbW9kVGFyZ2V0OiA1LFxuICAgIHNlY29uZENvbmQ6IHtcbiAgICAgIHR5cGU6ICdtaW5Qcm9wcycsXG4gICAgICB0aHJlc2hvbGQ6IDIsXG4gICAgICBsYWJlbDogJ1x1NEUxNCBcdTg5RTZcdTUzRDEgXHUyMjY1IDIgXHU5ODc5XHU3Mjc5XHU1RjgxJyxcbiAgICB9LFxuICAgIHN0YXRpY0RlZmVuc2VzOiBbbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIDAuNCwgMC4xMCldLFxuICAgIGRlZmVuc2VDeWNsZTogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29tcG9zaXRlX2JhcnJpZXInLCAyLCAwLjQpLFxuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgncGFyaXR5X2V2ZW4nLCAyLCAwLjQpLFxuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCAyLCAwLjQpLFxuICAgIF0sXG4gICAgZGVmZW5zZUN5Y2xlSW5kZXg6IDAsXG4gICAgZGVmZW5zZXM6IFttYWtlRGVmZW5zZVN0YXRlKCdjb25ncnVlbmNlX3JlZ2VuJywgMiwgMC40LCAwLjEwKSwgbWFrZURlZmVuc2VTdGF0ZSgnY29tcG9zaXRlX2JhcnJpZXInLCAyLCAwLjQpXSxcbiAgICByZXdhcmRDb2luczogMTEsXG4gICAgc2lnaWxUeXBlOiAnbWF0cml4JyxcbiAgICBpc0Jvc3M6IHRydWUsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogNyxcbiAgICBuYW1lOiAnXHU4RDM5XHU5QTZDXHU1NEU4XHU1ODU0JyxcbiAgICB0YWc6ICdcdTdCMkMgNyBcdTUxNzMgXHUwMEI3IFx1NTE4RFx1NzUxRlx1NTM4Qlx1NTIzNicsXG4gICAgbWF4SHA6IDcyMDAsXG4gICAgbW9kQmFzZTogNyxcbiAgICBtb2RUYXJnZXQ6IDMsXG4gICAgc2Vjb25kQ29uZDoge1xuICAgICAgdHlwZTogJ21vZDInLFxuICAgICAgbW9kQmFzZTogMixcbiAgICAgIG1vZFRhcmdldDogMSxcbiAgICAgIGxhYmVsOiAnXHU0RTE0IFx1MjI2MSAxIChtb2QgMiwgXHU1OTQ3XHU2NTcwKScsXG4gICAgfSxcbiAgICBzdGF0aWNEZWZlbnNlczogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIDAuNCwgMC4xMiksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgMjUsIDAuNCksXG4gICAgXSxcbiAgICBkZWZlbnNlczogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIDAuNCwgMC4xMiksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgMjUsIDAuNCksXG4gICAgXSxcbiAgICByZXdhcmRDb2luczogMTEsXG4gICAgc2lnaWxUeXBlOiAncGVudGFnb24nLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDgsXG4gICAgbmFtZTogJ1x1NkIyN1x1NjJDOVx1NkYyOVx1NkRBMScsXG4gICAgdGFnOiAnXHU3QjJDIDggXHU1MTczIFx1MDBCNyBcdTUzQ0NcdTkxQ0RcdTk2MzJcdTdFQkYnLFxuICAgIG1heEhwOiAxMTUwMCxcbiAgICBtb2RCYXNlOiA5LFxuICAgIG1vZFRhcmdldDogNCxcbiAgICBzZWNvbmRDb25kOiB7XG4gICAgICB0eXBlOiAnbWluVmFsdWUnLFxuICAgICAgdGhyZXNob2xkOiA1MCxcbiAgICAgIGxhYmVsOiAnXHU0RTE0IFx1NjU3MFx1NTAzQyBcdTIyNjUgNTAnLFxuICAgIH0sXG4gICAgc3RhdGljRGVmZW5zZXM6IFtcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ByaW1lX2JhcnJpZXInLCAyLCAwLjM1KSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3Bhcml0eV9ldmVuJywgMiwgMC4zNSksXG4gICAgXSxcbiAgICBkZWZlbnNlQ3ljbGU6IFtcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3RyYWl0X3RyaWFsJywgMywgMC4zNSksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgMzAsIDAuMzUpLFxuICAgIF0sXG4gICAgZGVmZW5zZUN5Y2xlSW5kZXg6IDAsXG4gICAgZGVmZW5zZXM6IFtcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ByaW1lX2JhcnJpZXInLCAyLCAwLjM1KSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3Bhcml0eV9ldmVuJywgMiwgMC4zNSksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCd0cmFpdF90cmlhbCcsIDMsIDAuMzUpLFxuICAgIF0sXG4gICAgcmV3YXJkQ29pbnM6IDEyLFxuICAgIHNpZ2lsVHlwZTogJ3NwaXJhbCcsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogOSxcbiAgICBuYW1lOiAnXHU1MzYxXHU2NjZFXHU5NkY3XHU1MzYxXHU1QzE0XHU5QjU0XHU2NUI5JyxcbiAgICB0YWc6ICdcdTdCMkMgOSBcdTUxNzMgXHUwMEI3IFx1NEUwOVx1OTFDRFx1OEJENVx1NzBCQycsXG4gICAgbWF4SHA6IDE4MDAwLFxuICAgIG1vZEJhc2U6IDEyLFxuICAgIG1vZFRhcmdldDogNyxcbiAgICBzZWNvbmRDb25kOiB7XG4gICAgICB0eXBlOiAnbWluUHJvcHMnLFxuICAgICAgdGhyZXNob2xkOiAzLFxuICAgICAgbGFiZWw6ICdcdTRFMTQgXHU4OUU2XHU1M0QxIFx1MjI2NSAzIFx1OTg3OVx1NzI3OVx1NUY4MScsXG4gICAgfSxcbiAgICBzdGF0aWNEZWZlbnNlczogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCAzLCAwLjM1KSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ2NvbmdydWVuY2VfcmVnZW4nLCAyLCAwLjM1LCAwLjEyKSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ZhbHVlX2JhcnJpZXInLCAzNSwgMC4zNSksXG4gICAgXSxcbiAgICBkZWZlbnNlczogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCAzLCAwLjM1KSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ2NvbmdydWVuY2VfcmVnZW4nLCAyLCAwLjM1LCAwLjEyKSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ZhbHVlX2JhcnJpZXInLCAzNSwgMC4zNSksXG4gICAgXSxcbiAgICByZXdhcmRDb2luczogMTMsXG4gICAgc2lnaWxUeXBlOiAnc3F1YXJlJyxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiAxMCxcbiAgICBuYW1lOiAnXHU2MkM5XHU5QTZDXHU1MkFBXHU5MUQxXHU2ODM4XHU1RkMzJyxcbiAgICB0YWc6ICdcdTdCMkMgMTAgXHU1MTczIFx1OTk5Nlx1OTg4NiBcdTAwQjcgXHU3RUM4XHU3MTA5XHU3N0U5XHU5NjM1JyxcbiAgICBtYXhIcDogMjgwMDAsXG4gICAgbW9kQmFzZTogMTMsXG4gICAgbW9kVGFyZ2V0OiA1LFxuICAgIHNlY29uZENvbmQ6IHtcbiAgICAgIHR5cGU6ICdtaW5Qcm9wcycsXG4gICAgICB0aHJlc2hvbGQ6IDMsXG4gICAgICBsYWJlbDogJ1x1NEUxNCBcdTg5RTZcdTUzRDEgXHUyMjY1IDMgXHU5ODc5XHU3Mjc5XHU1RjgxJyxcbiAgICB9LFxuICAgIHN0YXRpY0RlZmVuc2VzOiBbXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCdjb25ncnVlbmNlX3JlZ2VuJywgMiwgMC4zLCAwLjE0KSxcbiAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ZhbHVlX2JhcnJpZXInLCAzNSwgMC4zKSxcbiAgICBdLFxuICAgIGRlZmVuc2VDeWNsZTogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29tcG9zaXRlX2JhcnJpZXInLCAyLCAwLjMpLFxuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCAzLCAwLjMpLFxuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgncGFyaXR5X29kZCcsIDIsIDAuMyksXG4gICAgXSxcbiAgICBkZWZlbnNlQ3ljbGVJbmRleDogMCxcbiAgICBkZWZlbnNlczogW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIDAuMywgMC4xNCksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgMzUsIDAuMyksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCdjb21wb3NpdGVfYmFycmllcicsIDIsIDAuMyksXG4gICAgXSxcbiAgICByZXdhcmRDb2luczogMTYsXG4gICAgc2lnaWxUeXBlOiAnbWF0cml4JyxcbiAgICBpc0Jvc3M6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRW5lbXlGb3JSb3VuZChyb3VuZDogbnVtYmVyKTogRW5lbXlEZWYge1xuICBpZiAocm91bmQgPD0gRU5FTVlfUk9VTkRTLmxlbmd0aCkge1xuICAgIGNvbnN0IGJhc2UgPSBFTkVNWV9ST1VORFNbcm91bmQgLSAxXTtcbiAgICBjb25zdCBjb3B5OiBFbmVteURlZiA9IHtcbiAgICAgIC4uLmJhc2UsXG4gICAgICBzZWNvbmRDb25kOiBiYXNlLnNlY29uZENvbmQgPyB7IC4uLmJhc2Uuc2Vjb25kQ29uZCB9IDogdW5kZWZpbmVkLFxuICAgICAgc3RhdGljRGVmZW5zZXM6IGJhc2Uuc3RhdGljRGVmZW5zZXMgPyBiYXNlLnN0YXRpY0RlZmVuc2VzLm1hcCgoZCkgPT4gKHsgLi4uZCB9KSkgOiB1bmRlZmluZWQsXG4gICAgICBkZWZlbnNlQ3ljbGU6IGJhc2UuZGVmZW5zZUN5Y2xlID8gYmFzZS5kZWZlbnNlQ3ljbGUubWFwKChkKSA9PiAoeyAuLi5kIH0pKSA6IHVuZGVmaW5lZCxcbiAgICAgIGRlZmVuc2VzOiBiYXNlLmRlZmVuc2VzLm1hcCgoZCkgPT4gKHsgLi4uZCB9KSksXG4gICAgfTtcbiAgICByZXR1cm4gc3luY0VuZW15RGVmZW5zZXMoY29weSk7XG4gIH1cblxuICBjb25zdCBlbmRsZXNzSW5kZXggPSByb3VuZCAtIEVORU1ZX1JPVU5EUy5sZW5ndGg7XG4gIGNvbnN0IGJhc2VzID0gWzcsIDksIDExLCAxMywgMTUsIDE3LCAxOSwgMjNdO1xuICBjb25zdCBtb2RCYXNlID0gYmFzZXNbKHJvdW5kIC0gMSkgJSBiYXNlcy5sZW5ndGhdO1xuICBjb25zdCBtb2RUYXJnZXQgPSAocm91bmQgKiA1ICsgMykgJSBtb2RCYXNlO1xuICBjb25zdCBpc0Jvc3MgPSByb3VuZCAlIDUgPT09IDA7XG4gIGNvbnN0IHNpZ2lsczogRW5lbXlEZWZbJ3NpZ2lsVHlwZSddW10gPSBbJ3RyaWFuZ2xlJywgJ3BlbnRhZ29uJywgJ3NxdWFyZScsICdzcGlyYWwnLCAnbm9uYWdvbicsICdtYXRyaXgnXTtcblxuICAvLyBIYXJkZXIgc2Vjb25kYXJ5IHNoaWVsZCBjb25kaXRpb24gc2NhbGluZyBpbiBlbmRsZXNzIHJvdW5kc1xuICBsZXQgc2Vjb25kQ29uZDogRW5lbXlEZWZbJ3NlY29uZENvbmQnXTtcbiAgY29uc3QgcGF0dGVybiA9IHJvdW5kICUgMztcbiAgaWYgKHBhdHRlcm4gPT09IDApIHtcbiAgICBjb25zdCBtaW5Qcm9wcyA9IHJvdW5kID49IDE1ID8gNCA6IDM7XG4gICAgc2Vjb25kQ29uZCA9IHtcbiAgICAgIHR5cGU6ICdtaW5Qcm9wcycsXG4gICAgICB0aHJlc2hvbGQ6IG1pblByb3BzLFxuICAgICAgbGFiZWw6IGBcdTRFMTQgXHU4OUU2XHU1M0QxIFx1MjI2NSAke21pblByb3BzfSBcdTk4NzlcdTcyNzlcdTVGODFgLFxuICAgIH07XG4gIH0gZWxzZSBpZiAocGF0dGVybiA9PT0gMSkge1xuICAgIGNvbnN0IHRocmVzaG9sZCA9IE1hdGgubWluKDI1MCwgNzAgKyBlbmRsZXNzSW5kZXggKiAyMCk7XG4gICAgc2Vjb25kQ29uZCA9IHtcbiAgICAgIHR5cGU6ICdtaW5WYWx1ZScsXG4gICAgICB0aHJlc2hvbGQsXG4gICAgICBsYWJlbDogYFx1NEUxNCBcdTY1NzBcdTUwM0MgXHUyMjY1ICR7dGhyZXNob2xkfWAsXG4gICAgfTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBtb2QyQmFzZSA9IG1vZEJhc2UgJSAyID09PSAwID8gMyA6IDI7XG4gICAgY29uc3QgbW9kMlRhcmdldCA9IHJvdW5kICUgbW9kMkJhc2U7XG4gICAgY29uc3QgaGludCA9IG1vZDJCYXNlID09PSAyID8gKG1vZDJUYXJnZXQgPT09IDEgPyAnLCBcdTU5NDdcdTY1NzAnIDogJywgXHU1MDc2XHU2NTcwJykgOiAnJztcbiAgICBzZWNvbmRDb25kID0ge1xuICAgICAgdHlwZTogJ21vZDInLFxuICAgICAgbW9kQmFzZTogbW9kMkJhc2UsXG4gICAgICBtb2RUYXJnZXQ6IG1vZDJUYXJnZXQsXG4gICAgICBsYWJlbDogYFx1NEUxNCBcdTIyNjEgJHttb2QyVGFyZ2V0fSAobW9kICR7bW9kMkJhc2V9JHtoaW50fSlgLFxuICAgIH07XG4gIH1cblxuICAvLyBFc2NhbGF0aW5nIGRlZmVuc2Ugc3RyZW5ndGggJiBtdWx0aS1sYXllciBkZWZlbnNpdmUgc3RhdGVzIGluIGVuZGxlc3Mgd2F2ZXNcbiAgY29uc3QgZm9yY2VzRXZlbiA9IHNlY29uZENvbmQudHlwZSA9PT0gJ21vZDInICYmIHNlY29uZENvbmQubW9kQmFzZSA9PT0gMiAmJiBzZWNvbmRDb25kLm1vZFRhcmdldCA9PT0gMDtcbiAgY29uc3QgZm9yY2VzT2RkID0gc2Vjb25kQ29uZC50eXBlID09PSAnbW9kMicgJiYgc2Vjb25kQ29uZC5tb2RCYXNlID09PSAyICYmIHNlY29uZENvbmQubW9kVGFyZ2V0ID09PSAxO1xuICBjb25zdCB0cmlhbFJlcSA9IHJvdW5kID49IDE1ID8gNCA6IDM7XG4gIGNvbnN0IHZhbFJlcSA9IE1hdGgubWluKDEwMCwgMzUgKyBlbmRsZXNzSW5kZXggKiA4KTtcbiAgY29uc3QgYmxvY2tGYWN0b3IgPSByb3VuZCA+PSAxNSA/IDAuMjUgOiAwLjMwO1xuICBjb25zdCByZWdlblBjdCA9IHJvdW5kID49IDE1ID8gMC4xOCA6IDAuMTU7XG5cbiAgbGV0IHN0YXRpY0RlZmVuc2VzOiBFbmVteURlZmVuc2VTdGF0ZVtdID0gW107XG4gIGxldCBkZWZlbnNlQ3ljbGU6IEVuZW15RGVmZW5zZVN0YXRlW10gfCB1bmRlZmluZWQ7XG5cbiAgaWYgKGlzQm9zcykge1xuICAgIHN0YXRpY0RlZmVuc2VzID0gW1xuICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIGJsb2NrRmFjdG9yLCByZWdlblBjdCksXG4gICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgdmFsUmVxLCBibG9ja0ZhY3RvciksXG4gICAgXTtcbiAgICBpZiAoZm9yY2VzRXZlbikge1xuICAgICAgZGVmZW5zZUN5Y2xlID0gW1xuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCdwcmltZV9iYXJyaWVyJywgMiwgYmxvY2tGYWN0b3IpLFxuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCdwYXJpdHlfZXZlbicsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCB0cmlhbFJlcSwgYmxvY2tGYWN0b3IpLFxuICAgICAgXTtcbiAgICB9IGVsc2UgaWYgKGZvcmNlc09kZCkge1xuICAgICAgZGVmZW5zZUN5Y2xlID0gW1xuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCdjb21wb3NpdGVfYmFycmllcicsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgncGFyaXR5X29kZCcsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCB0cmlhbFJlcSwgYmxvY2tGYWN0b3IpLFxuICAgICAgXTtcbiAgICB9IGVsc2Uge1xuICAgICAgZGVmZW5zZUN5Y2xlID0gW1xuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCdjb21wb3NpdGVfYmFycmllcicsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgncHJpbWVfYmFycmllcicsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndHJhaXRfdHJpYWwnLCB0cmlhbFJlcSwgYmxvY2tGYWN0b3IpLFxuICAgICAgXTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZGVmVmFyaWFudCA9IHJvdW5kICUgNDtcbiAgICBpZiAoZGVmVmFyaWFudCA9PT0gMCkge1xuICAgICAgc3RhdGljRGVmZW5zZXMgPSBmb3JjZXNFdmVuXG4gICAgICAgID8gW1xuICAgICAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgncHJpbWVfYmFycmllcicsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3Bhcml0eV9ldmVuJywgMiwgYmxvY2tGYWN0b3IpLFxuICAgICAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgndmFsdWVfYmFycmllcicsIHZhbFJlcSwgYmxvY2tGYWN0b3IpLFxuICAgICAgICAgIF1cbiAgICAgICAgOiBbXG4gICAgICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCdjb21wb3NpdGVfYmFycmllcicsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3Bhcml0eV9vZGQnLCAyLCBibG9ja0ZhY3RvciksXG4gICAgICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgdmFsUmVxLCBibG9ja0ZhY3RvciksXG4gICAgICAgICAgXTtcbiAgICB9IGVsc2UgaWYgKGRlZlZhcmlhbnQgPT09IDEpIHtcbiAgICAgIHN0YXRpY0RlZmVuc2VzID0gW1xuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCd0cmFpdF90cmlhbCcsIHRyaWFsUmVxLCBibG9ja0ZhY3RvciksXG4gICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ2NvbmdydWVuY2VfcmVnZW4nLCAyLCBibG9ja0ZhY3RvciwgcmVnZW5QY3QpLFxuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCd2YWx1ZV9iYXJyaWVyJywgdmFsUmVxLCBibG9ja0ZhY3RvciksXG4gICAgICBdO1xuICAgIH0gZWxzZSBpZiAoZGVmVmFyaWFudCA9PT0gMikge1xuICAgICAgc3RhdGljRGVmZW5zZXMgPSBbbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIGJsb2NrRmFjdG9yLCByZWdlblBjdCldO1xuICAgICAgZGVmZW5zZUN5Y2xlID0gZm9yY2VzRXZlblxuICAgICAgICA/IFtcbiAgICAgICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ByaW1lX2JhcnJpZXInLCAyLCBibG9ja0ZhY3RvciksXG4gICAgICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCd0cmFpdF90cmlhbCcsIHRyaWFsUmVxLCBibG9ja0ZhY3RvciksXG4gICAgICAgICAgXVxuICAgICAgICA6IFtcbiAgICAgICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ2NvbXBvc2l0ZV9iYXJyaWVyJywgMiwgYmxvY2tGYWN0b3IpLFxuICAgICAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgncGFyaXR5X2V2ZW4nLCAyLCBibG9ja0ZhY3RvciksXG4gICAgICAgICAgXTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhdGljRGVmZW5zZXMgPSBbXG4gICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoZm9yY2VzRXZlbiA/ICdwYXJpdHlfZXZlbicgOiAncGFyaXR5X29kZCcsIDIsIGJsb2NrRmFjdG9yKSxcbiAgICAgICAgbWFrZURlZmVuc2VTdGF0ZSgnY29uZ3J1ZW5jZV9yZWdlbicsIDIsIGJsb2NrRmFjdG9yLCByZWdlblBjdCksXG4gICAgICBdO1xuICAgICAgZGVmZW5zZUN5Y2xlID0gW1xuICAgICAgICBtYWtlRGVmZW5zZVN0YXRlKCd0cmFpdF90cmlhbCcsIHRyaWFsUmVxLCBibG9ja0ZhY3RvciksXG4gICAgICAgIG1ha2VEZWZlbnNlU3RhdGUoJ3ZhbHVlX2JhcnJpZXInLCB2YWxSZXEsIGJsb2NrRmFjdG9yKSxcbiAgICAgIF07XG4gICAgfVxuICB9XG5cbiAgY29uc3QgaHBTY2FsZSA9IE1hdGgucG93KDEuNDIsIGVuZGxlc3NJbmRleCkgKiAoMSArIGVuZGxlc3NJbmRleCAqIDAuMDQpICogKGlzQm9zcyA/IDEuMjUgOiAxLjApO1xuICBjb25zdCBlbmVteTogRW5lbXlEZWYgPSB7XG4gICAgcm91bmQsXG4gICAgbmFtZTogaXNCb3NzID8gYFx1NkRGN1x1NkM4Q1x1N0I5N1x1NjgzOCBNSy0ke2VuZGxlc3NJbmRleH1gIDogYFx1OUFEOFx1OTYzNlx1NTQwQ1x1NEY1OVx1NEY1MyAjJHtyb3VuZH1gLFxuICAgIHRhZzogaXNCb3NzID8gYFx1N0IyQyAke3JvdW5kfSBcdTUxNzMgXHU5OTk2XHU5ODg2IFx1MDBCNyBcdTY1RTBcdTk2NTBcdTZGMTRcdThGREJgIDogYFx1N0IyQyAke3JvdW5kfSBcdTUxNzMgXHUwMEI3IFx1NjVFMFx1OTY1MFx1NkYxNFx1OEZEQmAsXG4gICAgbWF4SHA6IE1hdGgucm91bmQoMjgwMDAgKiBocFNjYWxlKSxcbiAgICBtb2RCYXNlLFxuICAgIG1vZFRhcmdldCxcbiAgICBzZWNvbmRDb25kLFxuICAgIHN0YXRpY0RlZmVuc2VzLFxuICAgIGRlZmVuc2VDeWNsZSxcbiAgICBkZWZlbnNlQ3ljbGVJbmRleDogMCxcbiAgICBkZWZlbnNlczogW10sXG4gICAgcmV3YXJkQ29pbnM6IDEyICsgTWF0aC5taW4oMTAsIE1hdGguZmxvb3IoZW5kbGVzc0luZGV4IC8gMikpICsgKGlzQm9zcyA/IDMgOiAwKSxcbiAgICBzaWdpbFR5cGU6IHNpZ2lsc1socm91bmQgLSAxKSAlIHNpZ2lscy5sZW5ndGhdLFxuICAgIGlzQm9zcyxcbiAgfTtcbiAgcmV0dXJuIHN5bmNFbmVteURlZmVuc2VzKGVuZW15KTtcbn1cblxubGV0IGNhcmRVaWRDb3VudGVyID0gMTtcbmZ1bmN0aW9uIG5leHRJZCgpOiBzdHJpbmcge1xuICByZXR1cm4gYGNfJHtjYXJkVWlkQ291bnRlcisrfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVOdW1iZXJDYXJkKHZhbHVlOiBudW1iZXIpOiBDYXJkIHtcbiAgY29uc3QgaXNTcGVjaWFsID0gdmFsdWUgPj0gMTA7XG4gIHJldHVybiB7XG4gICAgaWQ6IG5leHRJZCgpLFxuICAgIGtpbmQ6ICdudW1iZXInLFxuICAgIHZhbHVlLFxuICAgIGxhYmVsOiBTdHJpbmcodmFsdWUpLFxuICAgIHN1YkxhYmVsOiBpc1NwZWNpYWwgPyAnXHU1OTBEXHU1NDA4XHU2NTcwJyA6ICdcdTY1NzBcdTVCNTcnLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlT3BlcmF0b3JDYXJkKG9wOiBPcGVyYXRvclR5cGUpOiBDYXJkIHtcbiAgY29uc3QgbGFiZWxzOiBSZWNvcmQ8T3BlcmF0b3JUeXBlLCBzdHJpbmc+ID0ge1xuICAgICcrJzogJysnLFxuICAgICctJzogJ1x1MjIxMicsXG4gICAgJ1x1MDBENyc6ICdcdTAwRDcnLFxuICAgIGNvbmNhdDogJ1x1NjJGQ1x1NjNBNScsXG4gIH07XG4gIGNvbnN0IHN1YnM6IFJlY29yZDxPcGVyYXRvclR5cGUsIHN0cmluZz4gPSB7XG4gICAgJysnOiAnXHU1MkEwXHU2Q0Q1JyxcbiAgICAnLSc6ICdcdTUxQ0ZcdTZDRDUnLFxuICAgICdcdTAwRDcnOiAnXHU0RTU4XHU2Q0Q1JyxcbiAgICBjb25jYXQ6ICdcdTcwQkNcdTkxRDFcdTYyRkNcdTYzQTUnLFxuICB9O1xuICByZXR1cm4ge1xuICAgIGlkOiBuZXh0SWQoKSxcbiAgICBraW5kOiAnb3BlcmF0b3InLFxuICAgIHZhbHVlOiAwLFxuICAgIG9wZXJhdG9yOiBvcCxcbiAgICBsYWJlbDogbGFiZWxzW29wXSxcbiAgICBzdWJMYWJlbDogc3Vic1tvcF0sXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFN0YXJ0aW5nRGVjaygpOiBDYXJkW10ge1xuICBjb25zdCBkZWNrOiBDYXJkW10gPSBbXTtcbiAgY29uc3QgZGlnaXRDb3VudHM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7XG4gICAgMDogMixcbiAgICAxOiA0LFxuICAgIDI6IDMsXG4gICAgMzogNCxcbiAgICA0OiAyLFxuICAgIDU6IDMsXG4gICAgNjogMixcbiAgICA3OiAzLFxuICAgIDg6IDIsXG4gICAgOTogMixcbiAgfTtcbiAgZm9yIChjb25zdCBbZFN0ciwgY291bnRdIG9mIE9iamVjdC5lbnRyaWVzKGRpZ2l0Q291bnRzKSkge1xuICAgIGNvbnN0IGQgPSBOdW1iZXIoZFN0cik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSBkZWNrLnB1c2goY3JlYXRlTnVtYmVyQ2FyZChkKSk7XG4gIH1cblxuICAvLyBTdHJhdGVnaWMgbXVsdGktZGlnaXQgY2FyZHMgZm9yIGFyaXRobWV0aWMgJiBjb25jYXRlbmF0aW9uIGNvbWJvcyAoZS5nLiwgMTRcdTIwMTY1PTE0NSwgMTdcdTIwMTYyOT0xNzI5LCAzNywgMjgpXG4gIGNvbnN0IHNwZWNpYWxzID0gWzEwLCAxMSwgMTIsIDEzLCAxNCwgMTUsIDE3LCAxOSwgMjUsIDI4LCAzNiwgMzcsIDQ1LCA1MCwgMTAwXTtcbiAgZm9yIChjb25zdCB2IG9mIHNwZWNpYWxzKSB7XG4gICAgZGVjay5wdXNoKGNyZWF0ZU51bWJlckNhcmQodikpO1xuICB9XG5cbiAgLy8gT3BlcmF0b3IgY2FyZHMgXHUyMDE0IHBsZW50aWZ1bCBleHBsaWNpdCAnY29uY2F0JyBjYXJkcyBzbyBkaWdpdCBqb2luaW5nIGZlZWxzIGludGVudGlvbmFsICYgdGFjdGljYWxcbiAgY29uc3Qgb3BzOiBbT3BlcmF0b3JUeXBlLCBudW1iZXJdW10gPSBbXG4gICAgWycrJywgNV0sXG4gICAgWyctJywgNF0sXG4gICAgWydcdTAwRDcnLCA0XSxcbiAgICBbJ2NvbmNhdCcsIDZdLFxuICBdO1xuICBmb3IgKGNvbnN0IFtvcCwgY291bnRdIG9mIG9wcykge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykgZGVjay5wdXNoKGNyZWF0ZU9wZXJhdG9yQ2FyZChvcCkpO1xuICB9XG5cbiAgcmV0dXJuIHNodWZmbGVBcnJheShkZWNrKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNodWZmbGVBcnJheTxUPihhcnI6IFRbXSk6IFRbXSB7XG4gIGNvbnN0IGNvcHkgPSBbLi4uYXJyXTtcbiAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG4iLCAiY29uc3QgbWVtRmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGludGVyZmFjZSBMaWZldGltZVJlY29yZHMge1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdFJvdW5kOiBudW1iZXI7XG4gIGRpc2NvdmVyZWRQcm9wczogc3RyaW5nW107XG59XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEUzogTGlmZXRpbWVSZWNvcmRzID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RSb3VuZDogMSxcbiAgZGlzY292ZXJlZFByb3BzOiBbXSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzdG9yYWdlR2V0PFQ+KGtleTogc3RyaW5nLCBmYWxsYmFjazogVCk6IFByb21pc2U8VD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmKSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBwZi5nZXQ8VD4oa2V5LCBmYWxsYmFjayksXG4gICAgICAgIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoZmFsbGJhY2spLCAzNTApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHZhbCA/PyBmYWxsYmFjaztcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGBjY18ke2tleX1gKTtcbiAgICBpZiAocmF3ICE9PSBudWxsKSByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHNhbmRib3hlZCBpZnJhbWUgbG9jYWxTdG9yYWdlIHRocm93cyBTZWN1cml0eUVycm9yXG4gIH1cbiAgcmV0dXJuIG1lbUZhbGxiYWNrLmhhcyhrZXkpID8gKG1lbUZhbGxiYWNrLmdldChrZXkpIGFzIFQpIDogZmFsbGJhY2s7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzdG9yYWdlU2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8dm9pZD4ge1xuICBtZW1GYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGYpIHtcbiAgICAgIGF3YWl0IHBmLnNldChrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGBjY18ke2tleX1gLCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFJlY29yZHMoKTogUHJvbWlzZTxMaWZldGltZVJlY29yZHM+IHtcbiAgY29uc3QgaGlnaFNjb3JlID0gYXdhaXQgc3RvcmFnZUdldDxudW1iZXI+KCdoaWdoX3Njb3JlJywgMCk7XG4gIGNvbnN0IGJlc3RSb3VuZCA9IGF3YWl0IHN0b3JhZ2VHZXQ8bnVtYmVyPignYmVzdF9yb3VuZCcsIDEpO1xuICBjb25zdCBkaXNjb3ZlcmVkUHJvcHMgPSBhd2FpdCBzdG9yYWdlR2V0PHN0cmluZ1tdPignZGlzY292ZXJlZF9wcm9wcycsIFtdKTtcbiAgcmV0dXJuIHtcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShoaWdoU2NvcmUpID8gaGlnaFNjb3JlIDogREVGQVVMVF9SRUNPUkRTLmhpZ2hTY29yZSxcbiAgICBiZXN0Um91bmQ6IE51bWJlci5pc0Zpbml0ZShiZXN0Um91bmQpID8gYmVzdFJvdW5kIDogREVGQVVMVF9SRUNPUkRTLmJlc3RSb3VuZCxcbiAgICBkaXNjb3ZlcmVkUHJvcHM6IEFycmF5LmlzQXJyYXkoZGlzY292ZXJlZFByb3BzKSA/IGRpc2NvdmVyZWRQcm9wcyA6IFtdLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVJlY29yZHMocmVjb3JkczogTGlmZXRpbWVSZWNvcmRzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICBzdG9yYWdlU2V0KCdoaWdoX3Njb3JlJywgcmVjb3Jkcy5oaWdoU2NvcmUpLFxuICAgIHN0b3JhZ2VTZXQoJ2Jlc3Rfcm91bmQnLCByZWNvcmRzLmJlc3RSb3VuZCksXG4gICAgc3RvcmFnZVNldCgnZGlzY292ZXJlZF9wcm9wcycsIHJlY29yZHMuZGlzY292ZXJlZFByb3BzKSxcbiAgXSk7XG59XG4iLCAiaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IENoYWxrQ2FudmFzIH0gZnJvbSAnLi9jaGFsa0NhbnZhcyc7XG5pbXBvcnQgeyBjb21wdXRlQXR0YWNrQnJlYWtkb3duLCBnZXRPdmVyY2xvY2tCb251cyB9IGZyb20gJy4vY29tYmF0JztcbmltcG9ydCB7XG4gIGJ1aWxkU3RhcnRpbmdEZWNrLFxuICBjcmVhdGVFbmVteUZvclJvdW5kLFxuICBjcmVhdGVOdW1iZXJDYXJkLFxuICBjcmVhdGVPcGVyYXRvckNhcmQsXG4gIGdldE5leHRSb3RhdGluZ0RlZmVuc2UsXG4gIE1PRFVMRVNfQ0FUQUxPRyxcbiAgcm90YXRlRW5lbXlEZWZlbnNlLFxuICBzaHVmZmxlQXJyYXksXG59IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBldmFsdWF0ZVNlbGVjdGlvbiwgUFJPUEVSVElFUyB9IGZyb20gJy4vbnVtYmVyVGhlb3J5JztcbmltcG9ydCB7IExpZmV0aW1lUmVjb3JkcywgbG9hZFJlY29yZHMsIHNhdmVSZWNvcmRzIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBBdHRhY2tCcmVha2Rvd24sXG4gIENhcmQsXG4gIEVuZW15RGVmLFxuICBHYW1lUGhhc2UsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBNb2R1bGVEZWYsXG4gIFByb3BlcnR5Q2F0ZWdvcnksXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBIQU5EX1NJWkUgPSA4O1xuY29uc3QgTUFYX1NFTEVDVCA9IDU7XG5jb25zdCBNQVhfTU9EVUxFUyA9IDU7XG5jb25zdCBCQVNFX1BMQVlTID0gNDtcbmNvbnN0IEJBU0VfRElTQ0FSRFMgPSAzO1xuXG5jb25zdCBSQVJJVFlfQ09MT1I6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIFx1NjY2RVx1OTAxQTogJyNiM2MwYjgnLFxuICBcdThGREJcdTk2MzY6ICcjNjdlOGY5JyxcbiAgXHU3QTAwXHU2NzA5OiAnI2E3OGJmYScsXG4gIFx1NEYyMFx1OEJGNDogJyNmZGUwNjgnLFxufTtcblxuY2xhc3MgQ2hhbGtib2FyZENpcGhlckdhbWUge1xuICBwcml2YXRlIGZ4OiBDaGFsa0NhbnZhcztcbiAgcHJpdmF0ZSBwaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHJvdW5kID0gMTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgY29pbnMgPSAzO1xuICBwcml2YXRlIGNvbWJvID0gMDtcbiAgcHJpdmF0ZSBvdmVyY2xvY2tMZXZlbCA9IDA7XG4gIHByaXZhdGUgYmVzdFNpbmdsZUhpdCA9IDA7XG5cbiAgcHJpdmF0ZSBlbmVteTogRW5lbXlEZWYgPSBjcmVhdGVFbmVteUZvclJvdW5kKDEpO1xuICBwcml2YXRlIGVuZW15SHAgPSB0aGlzLmVuZW15Lm1heEhwO1xuXG4gIHByaXZhdGUgZGVjazogQ2FyZFtdID0gW107XG4gIHByaXZhdGUgZGlzY2FyZFBpbGU6IENhcmRbXSA9IFtdO1xuICBwcml2YXRlIGhhbmQ6IENhcmRbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkSWRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIHByaXZhdGUgcGxheXNMZWZ0ID0gQkFTRV9QTEFZUztcbiAgcHJpdmF0ZSBkaXNjYXJkc0xlZnQgPSBCQVNFX0RJU0NBUkRTO1xuXG4gIHByaXZhdGUgbW9kdWxlczogTW9kdWxlRGVmW10gPSBbXTtcbiAgcHJpdmF0ZSBzaG9wT2ZmZXJzOiAoTW9kdWxlRGVmICYgeyBzb2xkPzogYm9vbGVhbiB9KVtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlR3VpZGVDYXQ6ICdhbGwnIHwgUHJvcGVydHlDYXRlZ29yeSA9ICdhbGwnO1xuXG4gIHByaXZhdGUgcmVjb3JkczogTGlmZXRpbWVSZWNvcmRzID0ge1xuICAgIGhpZ2hTY29yZTogMCxcbiAgICBiZXN0Um91bmQ6IDEsXG4gICAgZGlzY292ZXJlZFByb3BzOiBbXSxcbiAgfTtcbiAgcHJpdmF0ZSBydW5EaXNjb3ZlcmVkUHJvcHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAvLyBSZXNvbHZpbmcgY2FzY2FkZSBzdGF0ZSAoZHJpdmVuIGJ5IGdhbWUgdGltZSBmb3IgZGV0ZXJtaW5pc3RpYyBzaW0oKSlcbiAgcHJpdmF0ZSByZXNvbHZlVGltZXIgPSAwO1xuICBwcml2YXRlIHJlc29sdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgYXR0YWNrQXBwbGllZCA9IGZhbHNlO1xuICBwcml2YXRlIGFjdGl2ZUJyZWFrZG93bjogQXR0YWNrQnJlYWtkb3duIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ1JvdW5kQ2xlYXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZW5kaW5nRGVmZWF0ID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbCA9IHtcbiAgICByb3VuZFBpbGw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3VuZC1waWxsJykhLFxuICAgIGNvaW5QaWxsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29pbi1waWxsJykhLFxuICAgIHNjb3JlUGlsbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Njb3JlLXBpbGwnKSEsXG4gICAgY29tYm9QaWxsOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tYm8tcGlsbCcpISxcbiAgICBtb2R1bGVzU3RyaXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2R1bGVzLXN0cmlwJykhLFxuICAgIGVuZW15VGFnOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5lbXktdGFnJykhLFxuICAgIGVuZW15SHBUZXh0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5lbXktaHAtdGV4dCcpISxcbiAgICBlbmVteU5hbWU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVteS1uYW1lJykhLFxuICAgIGVuZW15SHBCYXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVteS1ocC1iYXInKSEsXG4gICAgZW5lbXlTaWdpbFdyYXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVteS1zaWdpbC13cmFwJykhLFxuICAgIGVuZW15U2lnaWw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmVteS1zaWdpbCcpISxcbiAgICBzaGllbGRCb3g6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGllbGQtYm94JykhLFxuICAgIHNoaWVsZFRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hpZWxkLXRpdGxlJykhLFxuICAgIHNoaWVsZENvbmQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGllbGQtY29uZCcpISxcbiAgICBzaGllbGRTZWNvbmQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGllbGQtc2Vjb25kJykhLFxuICAgIHNoaWVsZEhpbnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGllbGQtaGludCcpISxcbiAgICBkZWZlbnNlU3RhdGVzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVmZW5zZS1zdGF0ZXMnKSEsXG4gICAgc2VsZWN0aW9uQ291bnQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWxlY3Rpb24tY291bnQnKSEsXG4gICAgZm9ybXVsYVNsb3RzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9ybXVsYS1zbG90cycpISxcbiAgICBmb3JtdWxhRXF1YWxzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9ybXVsYS1lcXVhbHMnKSEsXG4gICAgcHJldmlld01vZDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXZpZXctbW9kJykhLFxuICAgIHByZXZpZXdUcmFpdHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmV2aWV3LXRyYWl0cycpISxcbiAgICBwcmV2aWV3RGVmZW5zZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXZpZXctZGVmZW5zZScpISxcbiAgICBwcmV2aWV3Q2FsYzogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXZpZXctY2FsYycpISxcbiAgICBzY2FubmVySWRsZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW5uZXItaWRsZScpISxcbiAgICBzY2FubmVyUGlsbHM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2FubmVyLXBpbGxzJykhLFxuICAgIHNjYW5uZXJUb3RhbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYW5uZXItdG90YWwnKSEsXG4gICAgcGxheXNDaGlwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheXMtY2hpcCcpISxcbiAgICBkaXNjYXJkc0NoaXA6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNjYXJkcy1jaGlwJykhLFxuICAgIGRlY2tDaGlwOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVjay1jaGlwJykhLFxuICAgIGhhbmRDYXJkczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hhbmQtY2FyZHMnKSEsXG4gICAgYnRuQ2xlYXI6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBidG5EaXNjYXJkOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRpc2NhcmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBidG5QbGF5OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBidG5SdWxlczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ydWxlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0bkd1aWRlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgYnRuTXV0ZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgYnRuUmVzdGFydDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgb3ZlcmxheVRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpISxcbiAgICBidG5TdGFydDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0blRpdGxlUnVsZXM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtcnVsZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCxcbiAgICBidG5UaXRsZUd1aWRlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLWd1aWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdGl0bGVCZXN0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpISxcbiAgICBvdmVybGF5U2hvcDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktc2hvcCcpISxcbiAgICBzaG9wU3VidGl0bGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLXN1YnRpdGxlJykhLFxuICAgIHNob3BXYWxsZXQ6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLXdhbGxldCcpISxcbiAgICBzaG9wT3duZWRMaXN0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1vd25lZC1saXN0JykhLFxuICAgIHNob3BPZmZlcnM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLW9mZmVycycpISxcbiAgICBzaG9wT3ZlcmNsb2NrVGl0bGU6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLW92ZXJjbG9jay10aXRsZScpISxcbiAgICBidG5TaG9wT3ZlcmNsb2NrOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3Atb3ZlcmNsb2NrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgYnRuU2hvcFJlcm9sbDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaG9wLXJlcm9sbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGJ0blNob3BOZXh0OiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIG92ZXJsYXlSdWxlczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktcnVsZXMnKSEsXG4gICAgYnRuQ2xvc2VSdWxlczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1ydWxlcycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIG92ZXJsYXlHdWlkZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZ3VpZGUnKSEsXG4gICAgYnRuQ2xvc2VHdWlkZTogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1ndWlkZScpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGd1aWRlUHJvZ3Jlc3M6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS1wcm9ncmVzcycpISxcbiAgICBndWlkZVRhYnM6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdndWlkZS10YWJzJykhLFxuICAgIGd1aWRlR3JpZDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2d1aWRlLWdyaWQnKSEsXG4gICAgb3ZlcmxheUVuZDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktZW5kJykhLFxuICAgIGVuZEJhZGdlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWJhZGdlJykhLFxuICAgIGVuZFRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXRpdGxlJykhLFxuICAgIGVuZFN1YnRpdGxlOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN1YnRpdGxlJykhLFxuICAgIGVuZFN0YXRzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLXN0YXRzJykhLFxuICAgIGJ0blBsYXlBZ2FpbjogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gICAgdG9vbHRpcDogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAnKSEsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgYmdDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZngtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3QgZnhDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFydGljbGVzLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZnggPSBuZXcgQ2hhbGtDYW52YXMoYmdDYW52YXMsIGZ4Q2FudmFzKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnNldHVwSW5pdGlhbFByZXZpZXdCb2FyZCgpO1xuICAgIHRoaXMucmVnaXN0ZXJHbG9iYWxIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaW5pdEFzeW5jKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGluaXRBc3luYygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBmYWxsYmFja1xuICAgIH1cbiAgICB0aGlzLnJlY29yZHMgPSBhd2FpdCBsb2FkUmVjb3JkcygpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnJlY29yZHMuZGlzY292ZXJlZFByb3BzKSB7XG4gICAgICB0aGlzLnJ1bkRpc2NvdmVyZWRQcm9wcy5hZGQocCk7XG4gICAgfVxuICAgIHRoaXMuZWwudGl0bGVCZXN0LnRleHRDb250ZW50ID0gYFx1NTM4Nlx1NTNGMlx1NjcwMFx1OUFEOFx1NTIwNjogJHt0aGlzLnJlY29yZHMuaGlnaFNjb3JlfSBcdTAwQjcgXHU2NzAwXHU5QUQ4XHU1MTczXHU1MzYxOiBcdTdCMkMgJHt0aGlzLnJlY29yZHMuYmVzdFJvdW5kfSBcdTUxNzNgO1xuICAgIHRoaXMucmVuZGVyR3VpZGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbml0aWFsUHJldmlld0JvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuZW5lbXkgPSBjcmVhdGVFbmVteUZvclJvdW5kKDEpO1xuICAgIHRoaXMuZW5lbXlIcCA9IHRoaXMuZW5lbXkubWF4SHA7XG4gICAgdGhpcy5kZWNrID0gYnVpbGRTdGFydGluZ0RlY2soKTtcbiAgICB0aGlzLmhhbmQgPSBbXTtcbiAgICB0aGlzLmRyYXdVcFRvSGFuZFNpemUoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB0aGlzLmZ4LnJlc2l6ZSgpKTtcblxuICAgIGNvbnN0IHVubG9ja0F1ZGlvID0gKCkgPT4gYXVkaW8udW5sb2NrKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrQXVkaW8sIHsgb25jZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja0F1ZGlvLCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgICB0aGlzLmVsLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBhdWRpby5wbGF5KCd0YXAnKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwuYnRuVGl0bGVSdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgYXVkaW8ucGxheSgndGFwJyk7XG4gICAgICB0aGlzLm9wZW5SdWxlcygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5idG5SdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3RhcCcpO1xuICAgICAgdGhpcy5vcGVuUnVsZXMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwuYnRuQ2xvc2VSdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3RhcCcpO1xuICAgICAgdGhpcy5lbC5vdmVybGF5UnVsZXMuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0blRpdGxlR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3RhcCcpO1xuICAgICAgdGhpcy5vcGVuR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWwuYnRuR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCd0YXAnKTtcbiAgICAgIHRoaXMub3Blbkd1aWRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0bkNsb3NlR3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCd0YXAnKTtcbiAgICAgIHRoaXMuZWwub3ZlcmxheUd1aWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5ndWlkZVRhYnMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5jbG9zZXN0KCcuZ3VpZGUtdGFiJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCFidG4pIHJldHVybjtcbiAgICAgIGNvbnN0IGNhdCA9IChidG4uZGF0YXNldC5jYXQgPz8gJ2FsbCcpIGFzICdhbGwnIHwgUHJvcGVydHlDYXRlZ29yeTtcbiAgICAgIHRoaXMuYWN0aXZlR3VpZGVDYXQgPSBjYXQ7XG4gICAgICB0aGlzLmVsLmd1aWRlVGFicy5xdWVyeVNlbGVjdG9yQWxsKCcuZ3VpZGUtdGFiJykuZm9yRWFjaCgodCkgPT4ge1xuICAgICAgICB0LmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHQgPT09IGJ0bik7XG4gICAgICB9KTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3RhcCcpO1xuICAgICAgdGhpcy5yZW5kZXJHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuZWwuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1OTdGM1x1NjU0ODogXHU1MTczJyA6ICdcdTk3RjNcdTY1NDg6IFx1NUYwMCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCdlcmFzZScpO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5idG5DbGVhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2xlYXJTZWxlY3Rpb24oKSk7XG4gICAgdGhpcy5lbC5idG5EaXNjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5kaXNjYXJkU2VsZWN0ZWQoKSk7XG4gICAgdGhpcy5lbC5idG5QbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5wbGF5U2VsZWN0ZWQoKSk7XG5cbiAgICB0aGlzLmVsLmJ0blNob3BPdmVyY2xvY2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1eU92ZXJjbG9jaygpKTtcbiAgICB0aGlzLmVsLmJ0blNob3BSZXJvbGwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnJlcm9sbFNob3AoKSk7XG4gICAgdGhpcy5lbC5idG5TaG9wTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWR2YW5jZVRvTmV4dFJvdW5kKCkpO1xuXG4gICAgdGhpcy5lbC5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCd0YXAnKTtcbiAgICAgIHRoaXMuZWwub3ZlcmxheUVuZC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIC8vIENsaWNrIGJhY2tkcm9wIG9mIGd1aWRlIC8gcnVsZXMgbW9kYWxzIHRvIGNsb3NlXG4gICAgdGhpcy5lbC5vdmVybGF5R3VpZGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsLm92ZXJsYXlHdWlkZSkge1xuICAgICAgICB0aGlzLmVsLm92ZXJsYXlHdWlkZS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmVsLm92ZXJsYXlSdWxlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZWwub3ZlcmxheVJ1bGVzKSB7XG4gICAgICAgIHRoaXMuZWwub3ZlcmxheVJ1bGVzLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZWwub3ZlcmxheVJ1bGVzLmNsYXNzTGlzdC5jb250YWlucygnYWN0aXZlJykpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAncicpIHtcbiAgICAgICAgICB0aGlzLmVsLm92ZXJsYXlSdWxlcy5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5lbC5vdmVybGF5R3VpZGUuY2xhc3NMaXN0LmNvbnRhaW5zKCdhY3RpdmUnKSkge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdnJykge1xuICAgICAgICAgIHRoaXMuZWwub3ZlcmxheUd1aWRlLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzgnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICB0aGlzLnNlbGVjdENhcmRJbmRleChpZHgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5wbGF5U2VsZWN0ZWQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnIHx8IGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdkJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZGlzY2FyZFNlbGVjdGVkKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJyB8fCBlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnYycpIHtcbiAgICAgICAgdGhpcy5jbGVhclNlbGVjdGlvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZycpIHtcbiAgICAgICAgdGhpcy5vcGVuR3VpZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3InKSB7XG4gICAgICAgIHRoaXMub3BlblJ1bGVzKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5lbC5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgdGhpcy5lbC5vdmVybGF5U2hvcC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB0aGlzLmVsLm92ZXJsYXlFbmQuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgdGhpcy5lbC5vdmVybGF5R3VpZGUuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgdGhpcy5lbC5vdmVybGF5UnVsZXMuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuY29pbnMgPSAzO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMub3ZlcmNsb2NrTGV2ZWwgPSAwO1xuICAgIHRoaXMuYmVzdFNpbmdsZUhpdCA9IDA7XG4gICAgdGhpcy5tb2R1bGVzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZElkcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQnJlYWtkb3duID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdSb3VuZENsZWFyID0gZmFsc2U7XG4gICAgdGhpcy5wZW5kaW5nRGVmZWF0ID0gZmFsc2U7XG5cbiAgICB0aGlzLnN0YXJ0Um91bmQoMSk7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuZWwuZW5lbXlTaWdpbFdyYXAuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5meC5zcGF3bkNoYWxrQnVyc3QocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wICsgcmVjdC5oZWlnaHQgLyAyLCAnI2ZkZTA2OCcsIDI0LCAxNTApO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFJvdW5kKHJvdW5kTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kID0gcm91bmROdW07XG4gICAgY29uc3QgYmFzZUVuZW15ID0gY3JlYXRlRW5lbXlGb3JSb3VuZChyb3VuZE51bSk7XG4gICAgdGhpcy5lbmVteSA9IGJhc2VFbmVteTtcbiAgICB0aGlzLmVuZW15SHAgPSBiYXNlRW5lbXkubWF4SHA7XG5cbiAgICBjb25zdCBleHRyYUJ1ZmZlciA9IHRoaXMubW9kdWxlcy5maWx0ZXIoKG0pID0+IG0uaWQgPT09ICdidWZmZXJfcmVnaXN0ZXInKS5sZW5ndGg7XG4gICAgdGhpcy5wbGF5c0xlZnQgPSBCQVNFX1BMQVlTICsgZXh0cmFCdWZmZXI7XG4gICAgdGhpcy5kaXNjYXJkc0xlZnQgPSBCQVNFX0RJU0NBUkRTICsgZXh0cmFCdWZmZXI7XG5cbiAgICB0aGlzLmRlY2sgPSBidWlsZFN0YXJ0aW5nRGVjaygpO1xuICAgIHRoaXMuZGlzY2FyZFBpbGUgPSBbXTtcbiAgICB0aGlzLmhhbmQgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkSWRzID0gW107XG4gICAgdGhpcy5hY3RpdmVCcmVha2Rvd24gPSBudWxsO1xuICAgIHRoaXMucGhhc2UgPSAncGxheWluZyc7XG5cbiAgICB0aGlzLmRyYXdVcFRvSGFuZFNpemUoKTtcbiAgICB0aGlzLnJlc2V0U2Nhbm5lcklkbGUoKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJvbURlY2soKTogQ2FyZCB7XG4gICAgaWYgKHRoaXMuZGVjay5sZW5ndGggPT09IDApIHtcbiAgICAgIGlmICh0aGlzLmRpc2NhcmRQaWxlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5kZWNrID0gc2h1ZmZsZUFycmF5KHRoaXMuZGlzY2FyZFBpbGUpO1xuICAgICAgICB0aGlzLmRpc2NhcmRQaWxlID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRlY2sgPSBidWlsZFN0YXJ0aW5nRGVjaygpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5kZWNrLnBvcCgpITtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1VwVG9IYW5kU2l6ZSgpOiB2b2lkIHtcbiAgICB3aGlsZSAodGhpcy5oYW5kLmxlbmd0aCA8IEhBTkRfU0laRSkge1xuICAgICAgdGhpcy5oYW5kLnB1c2godGhpcy5kcmF3RnJvbURlY2soKSk7XG4gICAgfVxuXG4gICAgLy8gR3VhcmFudGVlIGF0IGxlYXN0IDMgb3BlcmF0b3JzIChpbmNsdWRpbmcgYXQgbGVhc3QgMSBjb25jYXQpIGFuZCA0IG51bWJlcnMgc28gaGFuZHMgYXJlIGFsd2F5cyBjcmFmdGFibGVcbiAgICBsZXQgb3BDb3VudCA9IHRoaXMuaGFuZC5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ29wZXJhdG9yJykubGVuZ3RoO1xuICAgIHdoaWxlIChvcENvdW50IDwgMykge1xuICAgICAgY29uc3QgaWR4ID0gdGhpcy5oYW5kLmZpbmRJbmRleCgoYykgPT4gYy5raW5kID09PSAnbnVtYmVyJyk7XG4gICAgICBpZiAoaWR4IDwgMCkgYnJlYWs7XG4gICAgICBjb25zdCBvcHMgPSBbJysnLCAnLScsICdcdTAwRDcnLCAnY29uY2F0J10gYXMgY29uc3Q7XG4gICAgICBjb25zdCBoYXNDb25jYXQgPSB0aGlzLmhhbmQuc29tZSgoYykgPT4gYy5vcGVyYXRvciA9PT0gJ2NvbmNhdCcpO1xuICAgICAgY29uc3Qgb3AgPSBoYXNDb25jYXQgPyBvcHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogb3BzLmxlbmd0aCldIDogJ2NvbmNhdCc7XG4gICAgICB0aGlzLmhhbmRbaWR4XSA9IGNyZWF0ZU9wZXJhdG9yQ2FyZChvcCk7XG4gICAgICBvcENvdW50Kys7XG4gICAgfVxuICAgIGxldCBudW1Db3VudCA9IHRoaXMuaGFuZC5maWx0ZXIoKGMpID0+IGMua2luZCA9PT0gJ251bWJlcicpLmxlbmd0aDtcbiAgICB3aGlsZSAobnVtQ291bnQgPCA0KSB7XG4gICAgICBjb25zdCBpZHggPSB0aGlzLmhhbmQuZmluZEluZGV4KChjKSA9PiBjLmtpbmQgPT09ICdvcGVyYXRvcicpO1xuICAgICAgaWYgKGlkeCA8IDApIGJyZWFrO1xuICAgICAgY29uc3QgcG9vbCA9IFsxLCAyLCAzLCA1LCA3LCA4LCA5LCAxMywgMTQsIDE1LCAyNSwgMzddO1xuICAgICAgdGhpcy5oYW5kW2lkeF0gPSBjcmVhdGVOdW1iZXJDYXJkKHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXSk7XG4gICAgICBudW1Db3VudCsrO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RDYXJkSW5kZXgoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGlkeCA8IDAgfHwgaWR4ID49IHRoaXMuaGFuZC5sZW5ndGgpIHJldHVybjtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5oYW5kW2lkeF07XG4gICAgdGhpcy50b2dnbGVDYXJkKGNhcmQuaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVDYXJkKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGV4aXN0aW5nSWR4ID0gdGhpcy5zZWxlY3RlZElkcy5pbmRleE9mKGNhcmRJZCk7XG4gICAgaWYgKGV4aXN0aW5nSWR4ID49IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRJZHMuc3BsaWNlKGV4aXN0aW5nSWR4LCAxKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3RhcCcsIDAuOSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkSWRzLmxlbmd0aCA+PSBNQVhfU0VMRUNUKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2VsZWN0ZWRJZHMucHVzaChjYXJkSWQpO1xuICAgICAgYXVkaW8ucGxheSgndGFwJywgMS4wNSArIHRoaXMuc2VsZWN0ZWRJZHMubGVuZ3RoICogMC4wNSk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyU2VsZWN0aW9uQW5kSGFuZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNlbGVjdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2VsZWN0ZWRJZHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgdGhpcy5zZWxlY3RlZElkcyA9IFtdO1xuICAgIGF1ZGlvLnBsYXkoJ2VyYXNlJyk7XG4gICAgdGhpcy5yZW5kZXJTZWxlY3Rpb25BbmRIYW5kKCk7XG4gIH1cblxuICBwdWJsaWMgZGlzY2FyZFNlbGVjdGVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5kaXNjYXJkc0xlZnQgPD0gMCB8fCB0aGlzLnNlbGVjdGVkSWRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5kaXNjYXJkc0xlZnQtLTtcbiAgICBjb25zdCBzZWxlY3RlZFNldCA9IG5ldyBTZXQodGhpcy5zZWxlY3RlZElkcyk7XG4gICAgY29uc3Qga2VwdDogQ2FyZFtdID0gW107XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuaGFuZCkge1xuICAgICAgaWYgKHNlbGVjdGVkU2V0LmhhcyhjLmlkKSkge1xuICAgICAgICB0aGlzLmRpc2NhcmRQaWxlLnB1c2goYyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBrZXB0LnB1c2goYyk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuaGFuZCA9IGtlcHQ7XG4gICAgdGhpcy5zZWxlY3RlZElkcyA9IFtdO1xuICAgIHRoaXMuZHJhd1VwVG9IYW5kU2l6ZSgpO1xuICAgIGF1ZGlvLnBsYXkoJ2VyYXNlJyk7XG5cbiAgICBjb25zdCByZWN0ID0gdGhpcy5lbC5oYW5kQ2FyZHMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5meC5zcGF3bkNoYWxrQnVyc3QocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wICsgMzAsICcjZmI3MTg1JywgMTYsIDEzMCk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2VsZWN0ZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBsYXlzTGVmdCA8PSAwKSB7XG4gICAgICBhdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNlbGVjdGVkQ2FyZHMgPSB0aGlzLmdldFNlbGVjdGVkQ2FyZHMoKTtcbiAgICBjb25zdCBicmVha2Rvd24gPSBjb21wdXRlQXR0YWNrQnJlYWtkb3duKFxuICAgICAgc2VsZWN0ZWRDYXJkcyxcbiAgICAgIHRoaXMuZW5lbXksXG4gICAgICB0aGlzLm1vZHVsZXMsXG4gICAgICB0aGlzLmNvbWJvLFxuICAgICAgdGhpcy5vdmVyY2xvY2tMZXZlbFxuICAgICk7XG4gICAgaWYgKCFicmVha2Rvd24pIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wbGF5c0xlZnQtLTtcbiAgICB0aGlzLmFjdGl2ZUJyZWFrZG93biA9IGJyZWFrZG93bjtcbiAgICB0aGlzLnBoYXNlID0gJ3Jlc29sdmluZyc7XG4gICAgdGhpcy5yZXNvbHZlVGltZXIgPSAwO1xuICAgIHRoaXMucmVzb2x2ZUluZGV4ID0gMDtcbiAgICB0aGlzLmF0dGFja0FwcGxpZWQgPSBmYWxzZTtcblxuICAgIC8vIFRyYWNrIGRpc2NvdmVyZWQgcHJvcGVydGllc1xuICAgIGZvciAoY29uc3QgcCBvZiBicmVha2Rvd24ucHJvcGVydGllcykge1xuICAgICAgdGhpcy5ydW5EaXNjb3ZlcmVkUHJvcHMuYWRkKHAuaWQpO1xuICAgIH1cbiAgICBpZiAoYnJlYWtkb3duLnByb3BlcnRpZXMubGVuZ3RoID4gMCB8fCBicmVha2Rvd24uY29uZ3J1ZW5jZUV4YWN0KSB7XG4gICAgICB0aGlzLmNvbWJvKys7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIH1cblxuICAgIC8vIE1vdmUgcGxheWVkIGNhcmRzIHRvIGRpc2NhcmQgYW5kIHJlZmlsbCBoYW5kIGFmdGVyIHJlc29sdmluZ1xuICAgIGNvbnN0IHNlbGVjdGVkU2V0ID0gbmV3IFNldCh0aGlzLnNlbGVjdGVkSWRzKTtcbiAgICBjb25zdCByZW1haW5pbmc6IENhcmRbXSA9IFtdO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmhhbmQpIHtcbiAgICAgIGlmIChzZWxlY3RlZFNldC5oYXMoYy5pZCkpIHRoaXMuZGlzY2FyZFBpbGUucHVzaChjKTtcbiAgICAgIGVsc2UgcmVtYWluaW5nLnB1c2goYyk7XG4gICAgfVxuICAgIHRoaXMuaGFuZCA9IHJlbWFpbmluZztcbiAgICB0aGlzLnNlbGVjdGVkSWRzID0gW107XG5cbiAgICAvLyBDbGVhciBzY2FubmVyIFVJIHRvIHByZXBhcmUgc2VxdWVudGlhbCBwb3B1cHNcbiAgICB0aGlzLmVsLnNjYW5uZXJJZGxlLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgdGhpcy5lbC5zY2FubmVyUGlsbHMuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5lbC5zY2FubmVyVG90YWwudGV4dENvbnRlbnQgPSAnJztcblxuICAgIC8vIERpc2FibGUgYWN0aW9uIGJ1dHRvbnMgd2hpbGUgcmVzb2x2aW5nXG4gICAgdGhpcy5yZW5kZXJCdXR0b25zKCk7XG4gICAgdGhpcy5yZW5kZXJDb3VudGVycygpO1xuICAgIHRoaXMucmVuZGVySGFuZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUmVzb2x2aW5nKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3Jlc29sdmluZycgfHwgIXRoaXMuYWN0aXZlQnJlYWtkb3duKSByZXR1cm47XG5cbiAgICB0aGlzLnJlc29sdmVUaW1lciArPSBkdDtcbiAgICBjb25zdCBzdGVwSW50ZXJ2YWwgPSAwLjE0O1xuXG4gICAgd2hpbGUgKFxuICAgICAgdGhpcy5yZXNvbHZlSW5kZXggPCB0aGlzLmFjdGl2ZUJyZWFrZG93bi5zdGVwcy5sZW5ndGggJiZcbiAgICAgIHRoaXMucmVzb2x2ZVRpbWVyID49IHRoaXMucmVzb2x2ZUluZGV4ICogc3RlcEludGVydmFsXG4gICAgKSB7XG4gICAgICBjb25zdCBzdGVwID0gdGhpcy5hY3RpdmVCcmVha2Rvd24uc3RlcHNbdGhpcy5yZXNvbHZlSW5kZXhdO1xuICAgICAgdGhpcy5zaG93U2Nhbm5lclN0ZXAoc3RlcCwgdGhpcy5yZXNvbHZlSW5kZXgpO1xuICAgICAgdGhpcy5yZXNvbHZlSW5kZXgrKztcbiAgICB9XG5cbiAgICBjb25zdCBpbXBhY3RUaW1lID0gdGhpcy5hY3RpdmVCcmVha2Rvd24uc3RlcHMubGVuZ3RoICogc3RlcEludGVydmFsICsgMC4xNDtcbiAgICBpZiAoIXRoaXMuYXR0YWNrQXBwbGllZCAmJiB0aGlzLnJlc29sdmVUaW1lciA+PSBpbXBhY3RUaW1lKSB7XG4gICAgICB0aGlzLmF0dGFja0FwcGxpZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hcHBseUF0dGFja0ltcGFjdCgpO1xuICAgIH1cblxuICAgIGNvbnN0IGVuZFdhaXQgPSB0aGlzLnBlbmRpbmdSb3VuZENsZWFyIHx8IHRoaXMucGVuZGluZ0RlZmVhdCA/IDAuNiA6IDAuMTQ7XG4gICAgaWYgKHRoaXMuYXR0YWNrQXBwbGllZCAmJiB0aGlzLnJlc29sdmVUaW1lciA+PSBpbXBhY3RUaW1lICsgZW5kV2FpdCkge1xuICAgICAgdGhpcy5jb21wbGV0ZUF0dGFja1RyYW5zaXRpb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dTY2FubmVyU3RlcChzdGVwOiBBdHRhY2tCcmVha2Rvd25bJ3N0ZXBzJ11bbnVtYmVyXSwgaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwaWxsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcGlsbC5jbGFzc05hbWUgPSAnc2Nhbi1waWxsJztcbiAgICBpZiAoc3RlcC5pc0RlZmVuc2VCcmVhaykgcGlsbC5jbGFzc0xpc3QuYWRkKCdkZWZlbnNlLWJyZWFrJyk7XG4gICAgaWYgKHN0ZXAuaXNEZWZlbnNlQmxvY2spIHBpbGwuY2xhc3NMaXN0LmFkZCgnZGVmZW5zZS1ibG9jaycpO1xuICAgIHBpbGwuc3R5bGUuY29sb3IgPSBzdGVwLmNvbG9yO1xuICAgIHBpbGwudGV4dENvbnRlbnQgPSBgJHtzdGVwLmxhYmVsfSAoJHtzdGVwLmRldGFpbH0pYDtcbiAgICB0aGlzLmVsLnNjYW5uZXJQaWxscy5hcHBlbmRDaGlsZChwaWxsKTtcblxuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmVsLnNjYW5uZXJQaWxscy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBweCA9IHJlY3QubGVmdCArIE1hdGgubWluKHJlY3Qud2lkdGggLSA0MCwgNjAgKyBpZHggKiA2NSk7XG4gICAgY29uc3QgcHkgPSByZWN0LnRvcCArIDIwO1xuICAgIHRoaXMuZnguc3Bhd25DaGFsa0J1cnN0KHB4LCBweSwgc3RlcC5jb2xvciwgc3RlcC5pc1NoaWVsZEJyZWFrID8gMjggOiAxMSwgMTQwKTtcblxuICAgIGlmIChzdGVwLmlzU2hpZWxkQnJlYWspIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NoaWVsZEJyZWFrJyk7XG4gICAgfSBlbHNlIGlmIChzdGVwLmlzRGVmZW5zZUJsb2NrKSB7XG4gICAgICBhdWRpby5wbGF5KCdlcnJvcicsIDAuODUpO1xuICAgIH0gZWxzZSBpZiAoc3RlcC5pc0RlZmVuc2VCcmVhaykge1xuICAgICAgYXVkaW8ucGxheSgnY2hpbWUnLCAxLjM1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheSgnY2hpbWUnLCAwLjkyICsgTWF0aC5taW4oMC42NSwgaWR4ICogMC4wNykpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlBdHRhY2tJbXBhY3QoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUJyZWFrZG93bikgcmV0dXJuO1xuICAgIGNvbnN0IGJkID0gdGhpcy5hY3RpdmVCcmVha2Rvd247XG5cbiAgICBjb25zdCBzaGllbGRQYXJ0ID0gYmQuc2hpZWxkRmFjdG9yID4gMSA/IGAgXHUwMEQ3IFx1NzgzNFx1NzZGRSAke2JkLnNoaWVsZEZhY3Rvcn1cdTAwRDdgIDogJyc7XG4gICAgY29uc3QgZGVmZW5zZVBhcnQgPSBiZC5kZWZlbnNlRmFjdG9yIDwgMSA/IGAgXHUwMEQ3IFx1OTYzMlx1NUZBMVx1NTFDRlx1NEYyNCAke2JkLmRlZmVuc2VGYWN0b3J9XHUwMEQ3YCA6ICcnO1xuICAgIHRoaXMuZWwuc2Nhbm5lclRvdGFsLnRleHRDb250ZW50ID0gYFx1OEJBMVx1N0I5N1x1NUYwRjogXHU1N0ZBXHU3ODQwICR7YmQuZmluYWxCYXNlfSBcdTAwRDcgXHU3Mjc5XHU1RjgxXHU1MDBEXHU3Mzg3ICR7YmQucHJlU2hpZWxkTXVsdH1cdTAwRDcke3NoaWVsZFBhcnR9JHtkZWZlbnNlUGFydH0gPSAke2JkLnRvdGFsRGFtYWdlfSBcdTRGMjRcdTVCQjMhYDtcblxuICAgIHRoaXMuZW5lbXlIcCA9IE1hdGgubWF4KDAsIHRoaXMuZW5lbXlIcCAtIGJkLnRvdGFsRGFtYWdlKTtcbiAgICB0aGlzLnNjb3JlICs9IGJkLnRvdGFsRGFtYWdlO1xuICAgIHRoaXMuY29pbnMgKz0gYmQuYm9udXNDb2lucztcbiAgICB0aGlzLmJlc3RTaW5nbGVIaXQgPSBNYXRoLm1heCh0aGlzLmJlc3RTaW5nbGVIaXQsIGJkLnRvdGFsRGFtYWdlKTtcblxuICAgIC8vIEVuZW15IGhpdCB2aXN1YWwgJiBGWFxuICAgIGNvbnN0IHNpZ2lsUmVjdCA9IHRoaXMuZWwuZW5lbXlTaWdpbFdyYXAuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgZXggPSBzaWdpbFJlY3QubGVmdCArIHNpZ2lsUmVjdC53aWR0aCAvIDI7XG4gICAgY29uc3QgZXkgPSBzaWdpbFJlY3QudG9wICsgc2lnaWxSZWN0LmhlaWdodCAvIDI7XG4gICAgY29uc3QgY2FsbG91dFggPSBNYXRoLm1heCg4OCwgZXgpO1xuICAgIGxldCBjYWxsb3V0WSA9IGV5ICsgMTA7XG5cbiAgICB0aGlzLmVsLmVuZW15U2lnaWxXcmFwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpdCcsICdzaGllbGQtYnJva2VuJyk7XG4gICAgdm9pZCB0aGlzLmVsLmVuZW15U2lnaWxXcmFwLm9mZnNldFdpZHRoO1xuICAgIHRoaXMuZWwuZW5lbXlTaWdpbFdyYXAuY2xhc3NMaXN0LmFkZCgnaGl0Jyk7XG4gICAgaWYgKGJkLmNvbmdydWVuY2VFeGFjdCB8fCBiZC5jb25ncnVlbmNlTmVhcikge1xuICAgICAgdGhpcy5lbC5lbmVteVNpZ2lsV3JhcC5jbGFzc0xpc3QuYWRkKCdzaGllbGQtYnJva2VuJyk7XG4gICAgICB0aGlzLmZ4LnNwYXduU2hvY2tSaW5nKGV4LCBleSwgJyNmZGUwNjgnLCAxNTApO1xuICAgICAgdGhpcy5meC5zcGF3bkNoYWxrQnVyc3QoZXgsIGV5LCAnI2ZkZTA2OCcsIDM0LCAyNDApO1xuICAgICAgdGhpcy5meC50cmlnZ2VyU2hha2UoMTAsIDAuMjgpO1xuICAgICAgY29uc3QgbGFiZWwgPSBiZC5kdWFsU2hpZWxkQnJva2VuID8gYFx1NTNDQ1x1NzZGRVx1NTE2OFx1NzgzNCAtJHtiZC50b3RhbERhbWFnZX0hYCA6IGBcdTc4MzRcdTc2RkUgLSR7YmQudG90YWxEYW1hZ2V9IWA7XG4gICAgICB0aGlzLmZ4LnNwYXduQ2FsbG91dChjYWxsb3V0WCwgZXkgLSAyMiwgbGFiZWwsICcjZmRlMDY4JywgMzApO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5KCdoaXQnKTtcbiAgICAgIHRoaXMuZnguc3Bhd25DaGFsa0J1cnN0KGV4LCBleSwgJyNmYjcxODUnLCAyMiwgMTc1KTtcbiAgICAgIHRoaXMuZngudHJpZ2dlclNoYWtlKDUsIDAuMTYpO1xuICAgICAgdGhpcy5meC5zcGF3bkNhbGxvdXQoY2FsbG91dFgsIGV5IC0gMTgsIGAtJHtiZC50b3RhbERhbWFnZX1gLCAnI2ZiNzE4NScsIDI2KTtcbiAgICB9XG5cbiAgICBpZiAoYmQuZGVmZW5zZUJsb2NrZWRDb3VudCA+IDApIHtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoKDEgLSBiZC5kZWZlbnNlRmFjdG9yKSAqIDEwMCk7XG4gICAgICBjb25zdCBmaXJzdEJsb2NrZWQgPSBiZC5kZWZlbnNlUmVzdWx0cy5maW5kKChyKSA9PiAhci5jb3VudGVyZWQgJiYgIXIudHJpZ2dlcnNSZWdlbik7XG4gICAgICBsZXQgYmxvY2tMYWJlbCA9IGBcdTk2MzJcdTVGQTFcdTUxQ0ZcdTRGMjQgLSR7cGN0fSVgO1xuICAgICAgaWYgKGJkLmRlZmVuc2VCbG9ja2VkQ291bnQgPT09IDEgJiYgZmlyc3RCbG9ja2VkKSB7XG4gICAgICAgIGlmIChmaXJzdEJsb2NrZWQuc3RhdGUudHlwZSA9PT0gJ3Bhcml0eV9vZGQnIHx8IGZpcnN0QmxvY2tlZC5zdGF0ZS50eXBlID09PSAncGFyaXR5X2V2ZW4nKSB7XG4gICAgICAgICAgYmxvY2tMYWJlbCA9IGBcdTdFRDNcdTc1NENcdTUxQ0ZcdTRGMjQgLSR7cGN0fSVgO1xuICAgICAgICB9IGVsc2UgaWYgKGZpcnN0QmxvY2tlZC5zdGF0ZS50eXBlID09PSAndHJhaXRfdHJpYWwnKSB7XG4gICAgICAgICAgYmxvY2tMYWJlbCA9IGBcdThCRDVcdTcwQkNcdTUxQ0ZcdTRGMjQgLSR7cGN0fSVgO1xuICAgICAgICB9IGVsc2UgaWYgKGZpcnN0QmxvY2tlZC5zdGF0ZS50eXBlID09PSAndmFsdWVfYmFycmllcicpIHtcbiAgICAgICAgICBibG9ja0xhYmVsID0gYFx1NEY0RVx1NjU3MFx1NThDMVx1NTc5MiAtJHtwY3R9JWA7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYmxvY2tMYWJlbCA9IGBcdTU4QzFcdTU3OTJcdTUxQ0ZcdTRGMjQgLSR7cGN0fSVgO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmZ4LnNwYXduQ2FsbG91dChjYWxsb3V0WCwgY2FsbG91dFksIGJsb2NrTGFiZWwsICcjZmI3MTg1JywgMTYpO1xuICAgICAgY2FsbG91dFkgKz0gMjY7XG4gICAgfSBlbHNlIGlmIChiZC5kZWZlbnNlQnJva2VuQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmZ4LnNwYXduQ2FsbG91dChjYWxsb3V0WCwgY2FsbG91dFksICdcdTc4MzRcdTk2NjRcdTk2MzJcdTVGQTFcdTU5RkZcdTYwMDEhJywgJyM2ZWU3YjcnLCAxNik7XG4gICAgICB0aGlzLmZ4LnNwYXduQ2hhbGtCdXJzdChleCwgZXksICcjNmVlN2I3JywgMTQsIDE1MCk7XG4gICAgICBjYWxsb3V0WSArPSAyNjtcbiAgICB9XG5cbiAgICBpZiAoYmQuYm9udXNDb2lucyA+IDApIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NvaW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNSZWNvcmRzKCk7XG4gICAgdGhpcy5yZW5kZXJUb3BIdWQoKTtcbiAgICB0aGlzLnJlbmRlckVuZW15KCk7XG5cbiAgICBpZiAodGhpcy5lbmVteUhwIDw9IDApIHtcbiAgICAgIHRoaXMucGVuZGluZ1JvdW5kQ2xlYXIgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgZW5lbXlDaGFuZ2VkID0gZmFsc2U7XG4gICAgICBpZiAoYmQuY29uZ3J1ZW5jZUV4YWN0KSB7XG4gICAgICAgIGNvbnN0IHNoaWZ0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmVuZW15Lm1vZEJhc2UgLyAyKSk7XG4gICAgICAgIHRoaXMuZW5lbXkubW9kVGFyZ2V0ID0gKHRoaXMuZW5lbXkubW9kVGFyZ2V0ICsgc2hpZnQpICUgdGhpcy5lbmVteS5tb2RCYXNlO1xuICAgICAgICB0aGlzLmZ4LnNwYXduQ2FsbG91dChjYWxsb3V0WCwgY2FsbG91dFksICdcdTYyQTRcdTc2RkVcdTRGNTlcdTY1NzBcdTVERjJcdTkxQ0RcdTk0RjghJywgJyM2N2U4ZjknLCAxNSk7XG4gICAgICAgIGNhbGxvdXRZICs9IDI0O1xuICAgICAgICBlbmVteUNoYW5nZWQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoYmQucmVnZW5UcmlnZ2VyZWQgJiYgYmQucmVnZW5BbW91bnQgPiAwKSB7XG4gICAgICAgIHRoaXMuZW5lbXlIcCA9IE1hdGgubWluKHRoaXMuZW5lbXkubWF4SHAsIHRoaXMuZW5lbXlIcCArIGJkLnJlZ2VuQW1vdW50KTtcbiAgICAgICAgdGhpcy5meC5zcGF3bkNhbGxvdXQoY2FsbG91dFgsIGNhbGxvdXRZLCBgXHU1NDBDXHU0RjU5XHU1MThEXHU3NTFGICske2JkLnJlZ2VuQW1vdW50fWAsICcjZmI5MjNjJywgMTYpO1xuICAgICAgICB0aGlzLmZ4LnNwYXduQ2hhbGtCdXJzdChleCwgZXksICcjZmI5MjNjJywgMTQsIDEzMCk7XG4gICAgICAgIGNhbGxvdXRZICs9IDI0O1xuICAgICAgICBlbmVteUNoYW5nZWQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByb3RhdGVkID0gcm90YXRlRW5lbXlEZWZlbnNlKHRoaXMuZW5lbXkpO1xuICAgICAgaWYgKHJvdGF0ZWQpIHtcbiAgICAgICAgdGhpcy5meC5zcGF3bkNhbGxvdXQoY2FsbG91dFgsIGNhbGxvdXRZLCBgXHU1OUZGXHU2MDAxXHU4RjZFXHU2MzYyIFx1MjE5MiAke3JvdGF0ZWQubmFtZX1gLCAnIzY3ZThmOScsIDE1KTtcbiAgICAgICAgZW5lbXlDaGFuZ2VkID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGVuZW15Q2hhbmdlZCkge1xuICAgICAgICB0aGlzLnJlbmRlckVuZW15KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnBsYXlzTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMucGVuZGluZ0RlZmVhdCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUF0dGFja1RyYW5zaXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVCcmVha2Rvd24gPSBudWxsO1xuICAgIGlmICh0aGlzLnBlbmRpbmdSb3VuZENsZWFyKSB7XG4gICAgICB0aGlzLm9uRW5lbXlEZWZlYXRlZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5wZW5kaW5nRGVmZWF0KSB7XG4gICAgICB0aGlzLm9uRGVmZWF0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZHJhd1VwVG9IYW5kU2l6ZSgpO1xuICAgIHRoaXMucGhhc2UgPSAncGxheWluZyc7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25FbmVteURlZmVhdGVkKCk6IHZvaWQge1xuICAgIHRoaXMucGVuZGluZ1JvdW5kQ2xlYXIgPSBmYWxzZTtcbiAgICBhdWRpby5wbGF5KCd2aWN0b3J5Jyk7XG4gICAgY29uc3QgdW51c2VkUGxheUJvbnVzID0gdGhpcy5wbGF5c0xlZnQgKiAxO1xuICAgIGNvbnN0IHRvdGFsQ29pbnNFYXJuZWQgPSB0aGlzLmVuZW15LnJld2FyZENvaW5zICsgdW51c2VkUGxheUJvbnVzO1xuICAgIHRoaXMuY29pbnMgKz0gdG90YWxDb2luc0Vhcm5lZDtcbiAgICB0aGlzLnNjb3JlICs9IHVudXNlZFBsYXlCb251cyAqIDI1O1xuICAgIHRoaXMuc3luY1JlY29yZHMoKTtcblxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgLy8gSW5maW5pdGUgcHJvZ3Jlc3Npb246IGV2ZXJ5IGNsZWFyZWQgcm91bmQgb3BlbnMgdGhlIG1vZHVsZSBzaG9wIGJlZm9yZSBhZHZhbmNpbmcgdG8gcm91bmQgKyAxXG4gICAgdGhpcy5vcGVuU2hvcCh0b3RhbENvaW5zRWFybmVkKTtcbiAgfVxuXG4gIHByaXZhdGUgb25EZWZlYXQoKTogdm9pZCB7XG4gICAgdGhpcy5wZW5kaW5nRGVmZWF0ID0gZmFsc2U7XG4gICAgdGhpcy5waGFzZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zeW5jUmVjb3JkcygpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgdGhpcy5zaG93RW5kTW9kYWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1JlY29yZHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWVyZ2VkUHJvcHMgPSBBcnJheS5mcm9tKG5ldyBTZXQoWy4uLnRoaXMucmVjb3Jkcy5kaXNjb3ZlcmVkUHJvcHMsIC4uLnRoaXMucnVuRGlzY292ZXJlZFByb3BzXSkpO1xuICAgIHRoaXMucmVjb3JkcyA9IHtcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0Um91bmQ6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0Um91bmQsIHRoaXMucm91bmQpLFxuICAgICAgZGlzY292ZXJlZFByb3BzOiBtZXJnZWRQcm9wcyxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZVJlY29yZHModGhpcy5yZWNvcmRzKTtcbiAgICB0aGlzLmVsLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGBcdTUzODZcdTUzRjJcdTY3MDBcdTlBRDhcdTUyMDY6ICR7dGhpcy5yZWNvcmRzLmhpZ2hTY29yZX0gXHUwMEI3IFx1NjcwMFx1OUFEOFx1NTE3M1x1NTM2MTogXHU3QjJDICR7dGhpcy5yZWNvcmRzLmJlc3RSb3VuZH0gXHU1MTczYDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0T3ZlcmNsb2NrQ29zdCgpOiBudW1iZXIge1xuICAgIHJldHVybiA1ICsgdGhpcy5vdmVyY2xvY2tMZXZlbCAqIDQgKyBNYXRoLmZsb29yKE1hdGgubWF4KDAsIHRoaXMub3ZlcmNsb2NrTGV2ZWwgLSAzKSAqIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU2hvcChlYXJuZWRDb2lucyA9IDApOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3Nob3AnO1xuICAgIHRoaXMucm9sbFNob3BPZmZlcnMoKTtcbiAgICB0aGlzLmVsLnNob3BTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICBlYXJuZWRDb2lucyA+IDBcbiAgICAgICAgPyBgXHU3QjJDICR7dGhpcy5yb3VuZH0gXHU1MTczXHU3QTgxXHU3ODM0XHVGRjAxXHU4M0I3XHU1Rjk3ICR7ZWFybmVkQ29pbnN9IFx1N0M4OVx1N0IxNFx1NUUwMVx1RkYwOFx1NTQyQlx1NTI2OVx1NEY1OVx1NTFGQVx1NzI0Q1x1NTk1Nlx1NTJCMVx1RkYwOWBcbiAgICAgICAgOiAnXHU2MzExXHU5MDA5XHU4RkQwXHU3Qjk3XHU2QTIxXHU1NzU3XHU1RjNBXHU1MzE2XHU0RjYwXHU3Njg0XHU2NTcwXHU4QkJBXHU3RUM4XHU3QUVGJztcbiAgICB0aGlzLnJlbmRlclNob3AoKTtcbiAgICB0aGlzLmVsLm92ZXJsYXlTaG9wLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICB9XG5cbiAgcHJpdmF0ZSByb2xsU2hvcE9mZmVycygpOiB2b2lkIHtcbiAgICBjb25zdCBvd25lZElkcyA9IG5ldyBTZXQodGhpcy5tb2R1bGVzLm1hcCgobSkgPT4gbS5pZCkpO1xuICAgIGNvbnN0IHBvb2wgPSBNT0RVTEVTX0NBVEFMT0cuZmlsdGVyKChtKSA9PiAhb3duZWRJZHMuaGFzKG0uaWQpKTtcbiAgICBjb25zdCBwaWNrZWQgPSBzaHVmZmxlQXJyYXkocG9vbC5sZW5ndGggPj0gMyA/IHBvb2wgOiBNT0RVTEVTX0NBVEFMT0cpLnNsaWNlKDAsIDMpO1xuICAgIHRoaXMuc2hvcE9mZmVycyA9IHBpY2tlZC5tYXAoKG0pID0+ICh7IC4uLm0sIHNvbGQ6IGZhbHNlIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVyb2xsU2hvcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb2lucyA8IDIpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY29pbnMgLT0gMjtcbiAgICBhdWRpby5wbGF5KCdlcmFzZScpO1xuICAgIHRoaXMucm9sbFNob3BPZmZlcnMoKTtcbiAgICB0aGlzLnJlbmRlclNob3AoKTtcbiAgICB0aGlzLnJlbmRlclRvcEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidXlPdmVyY2xvY2soKTogdm9pZCB7XG4gICAgY29uc3QgY29zdCA9IHRoaXMuZ2V0T3ZlcmNsb2NrQ29zdCgpO1xuICAgIGlmICh0aGlzLmNvaW5zIDwgY29zdCkge1xuICAgICAgYXVkaW8ucGxheSgnZXJyb3InKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jb2lucyAtPSBjb3N0O1xuICAgIHRoaXMub3ZlcmNsb2NrTGV2ZWwrKztcbiAgICBhdWRpby5wbGF5KCdjb2luJyk7XG4gICAgdGhpcy5yZW5kZXJTaG9wKCk7XG4gICAgdGhpcy5yZW5kZXJUb3BIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnV5TW9kdWxlKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgb2ZmZXIgPSB0aGlzLnNob3BPZmZlcnNbaWR4XTtcbiAgICBpZiAoIW9mZmVyIHx8IG9mZmVyLnNvbGQpIHJldHVybjtcbiAgICBpZiAodGhpcy5jb2lucyA8IG9mZmVyLmNvc3QpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLm1vZHVsZXMubGVuZ3RoID49IE1BWF9NT0RVTEVTKSB7XG4gICAgICBhdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5lbC5zaG9wU3VidGl0bGUudGV4dENvbnRlbnQgPSAnXHU2QTIxXHU1NzU3XHU2OUZEXHU0RjREXHU1REYyXHU2RUUxXHVGRjA4XHU4QkY3XHU1MTQ4XHU3MEI5XHU1MUZCXHU0RTBCXHU2NUI5XHU1REYyXHU4OEM1XHU5MTREXHU2QTIxXHU1NzU3XHU1Mzc4XHU0RTBCXHU1NDBFXHU1MThEXHU4RDJEXHU0RTcwXHVGRjA5JztcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jb2lucyAtPSBvZmZlci5jb3N0O1xuICAgIHRoaXMubW9kdWxlcy5wdXNoKHsgLi4ub2ZmZXIgfSk7XG4gICAgb2ZmZXIuc29sZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheSgnY29pbicpO1xuICAgIHRoaXMucmVuZGVyU2hvcCgpO1xuICAgIHRoaXMucmVuZGVyVG9wSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGxNb2R1bGUoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtb2QgPSB0aGlzLm1vZHVsZXNbaWR4XTtcbiAgICBpZiAoIW1vZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IobW9kLmNvc3QgLyAyKSk7XG4gICAgdGhpcy5tb2R1bGVzLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMuY29pbnMgKz0gcmVmdW5kO1xuICAgIGF1ZGlvLnBsYXkoJ2NvaW4nKTtcbiAgICB0aGlzLnJlbmRlclNob3AoKTtcbiAgICB0aGlzLnJlbmRlclRvcEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0Um91bmQoKTogdm9pZCB7XG4gICAgYXVkaW8ucGxheSgndGFwJyk7XG4gICAgdGhpcy5lbC5vdmVybGF5U2hvcC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB0aGlzLnN0YXJ0Um91bmQodGhpcy5yb3VuZCArIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuUnVsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5lbC5vdmVybGF5UnVsZXMuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5HdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckd1aWRlKCk7XG4gICAgdGhpcy5lbC5vdmVybGF5R3VpZGUuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dFbmRNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsLm92ZXJsYXlFbmQuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGhpcy5lbC5lbmRCYWRnZS50ZXh0Q29udGVudCA9ICdcdTY1RTBcdTk2NTBcdTZGMTRcdTdCOTdcdTdFQzhcdTZCNjInO1xuICAgIHRoaXMuZWwuZW5kVGl0bGUudGV4dENvbnRlbnQgPSBgXHU2QjYyXHU2QjY1XHU0RThFXHU3QjJDICR7dGhpcy5yb3VuZH0gXHU1MTczYDtcbiAgICB0aGlzLmVsLmVuZFN1YnRpdGxlLnRleHRDb250ZW50ID0gYCR7dGhpcy5lbmVteS5uYW1lfSBcdTc2ODRcdTU0MENcdTRGNTlcdTYyQTRcdTc2RkVcdTRFQ0RcdTY3MkFcdTVCOENcdTUxNjhcdTUxRkJcdTc4OEVcdUZGMENcdTYwM0JcdTdFRDNcdTUxNkNcdTVGMEZcdTUxOERcdTY3NjVcdTYzMTFcdTYyMThcdTY3ODFcdTk2NTBcdUZGMDFgO1xuXG4gICAgdGhpcy5lbC5lbmRTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC1sYWJlbFwiPlx1NjcyQ1x1NUM0MFx1NjAzQlx1NTIwNjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtdmFsXCI+JHt0aGlzLnNjb3JlfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtYm94XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC1sYWJlbFwiPlx1NjcwMFx1OUFEOFx1NTM1NVx1NkIyMVx1NEYyNFx1NUJCMzwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtdmFsXCI+JHt0aGlzLmJlc3RTaW5nbGVIaXR9PC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC1ib3hcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWxhYmVsXCI+XHU3QTgxXHU3ODM0XHU1MTczXHU1MzYxPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlbmQtc3RhdC12YWxcIj5cdTdCMkMgJHt0aGlzLnJvdW5kfSBcdTUxNzM8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LWJveFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZW5kLXN0YXQtbGFiZWxcIj5cdTY3MkNcdTVDNDBcdTg5RTZcdTUzRDFcdTcyNzlcdTVGODE8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGF0LXZhbFwiPiR7dGhpcy5ydW5EaXNjb3ZlcmVkUHJvcHMuc2l6ZX0gLyAke1BST1BFUlRJRVMubGVuZ3RofTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2VsZWN0ZWRDYXJkcygpOiBDYXJkW10ge1xuICAgIGNvbnN0IG1hcCA9IG5ldyBNYXAodGhpcy5oYW5kLm1hcCgoYykgPT4gW2MuaWQsIGNdKSk7XG4gICAgcmV0dXJuIHRoaXMuc2VsZWN0ZWRJZHMubWFwKChpZCkgPT4gbWFwLmdldChpZCkpLmZpbHRlcigoYyk6IGMgaXMgQ2FyZCA9PiBCb29sZWFuKGMpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRTY2FubmVySWRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsLnNjYW5uZXJJZGxlLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgIHRoaXMuZWwuc2Nhbm5lclBpbGxzLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuZWwuc2Nhbm5lclRvdGFsLnRleHRDb250ZW50ID0gJyc7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlclRvcEh1ZCgpO1xuICAgIHRoaXMucmVuZGVyRW5lbXkoKTtcbiAgICB0aGlzLnJlbmRlckNvdW50ZXJzKCk7XG4gICAgdGhpcy5yZW5kZXJTZWxlY3Rpb25BbmRIYW5kKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsLnJvdW5kUGlsbC50ZXh0Q29udGVudCA9IGBcdTdCMkMgJHt0aGlzLnJvdW5kfSAvIFx1MjIxRSBcdTUxNzNgO1xuICAgIHRoaXMuZWwuY29pblBpbGwudGV4dENvbnRlbnQgPSBgXHU3Qzg5XHU3QjE0XHU1RTAxOiAke3RoaXMuY29pbnN9YDtcbiAgICB0aGlzLmVsLnNjb3JlUGlsbC50ZXh0Q29udGVudCA9IGBcdTYwM0JcdTUyMDY6ICR7dGhpcy5zY29yZX1gO1xuICAgIHRoaXMuZWwuY29tYm9QaWxsLnRleHRDb250ZW50ID0gYFx1OEZERVx1NTFGQjogJHt0aGlzLmNvbWJvfWA7XG4gICAgdGhpcy5lbC5jb21ib1BpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaG90JywgdGhpcy5jb21ibyA+IDApO1xuXG4gICAgdGhpcy5lbC5tb2R1bGVzU3RyaXAuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfTU9EVUxFUzsgaSsrKSB7XG4gICAgICBjb25zdCBtb2QgPSB0aGlzLm1vZHVsZXNbaV07XG4gICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90LmNsYXNzTmFtZSA9IG1vZCA/ICdtb2R1bGUtc2xvdCBmaWxsZWQnIDogJ21vZHVsZS1zbG90JztcbiAgICAgIGlmIChtb2QpIHtcbiAgICAgICAgc2xvdC5zdHlsZS5ib3JkZXJDb2xvciA9IG1vZC5hY2NlbnQ7XG4gICAgICAgIHNsb3Quc3R5bGUuY29sb3IgPSBtb2QuYWNjZW50O1xuICAgICAgICBzbG90LnRleHRDb250ZW50ID0gbW9kLnNob3J0VGFnO1xuICAgICAgICBzbG90LmFkZEV2ZW50TGlzdGVuZXIoJ21vdXNlZW50ZXInLCAoZSkgPT4gdGhpcy5zaG93VG9vbHRpcChlLCBgJHttb2QubmFtZX1cdUZGMUEke21vZC5kZXNjcmlwdGlvbn1gKSk7XG4gICAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignbW91c2VsZWF2ZScsICgpID0+IHRoaXMuaGlkZVRvb2x0aXAoKSk7XG4gICAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgIHRoaXMuc2hvd1Rvb2x0aXAoZSwgYCR7bW9kLm5hbWV9XHVGRjFBJHttb2QuZGVzY3JpcHRpb259YCk7XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2xvdC50ZXh0Q29udGVudCA9ICdcdTdBN0FcdTY5RkRcdTRGNEQnO1xuICAgICAgfVxuICAgICAgdGhpcy5lbC5tb2R1bGVzU3RyaXAuYXBwZW5kQ2hpbGQoc2xvdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmVteShwcmV2aWV3QnJlYWtkb3duPzogQXR0YWNrQnJlYWtkb3duIHwgbnVsbCk6IHZvaWQge1xuICAgIHRoaXMuZWwuZW5lbXlUYWcudGV4dENvbnRlbnQgPSB0aGlzLmVuZW15LnRhZztcbiAgICB0aGlzLmVsLmVuZW15TmFtZS50ZXh0Q29udGVudCA9IHRoaXMuZW5lbXkubmFtZTtcbiAgICB0aGlzLmVsLmVuZW15SHBUZXh0LnRleHRDb250ZW50ID0gYCR7dGhpcy5lbmVteUhwfSAvICR7dGhpcy5lbmVteS5tYXhIcH1gO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHRoaXMuZW5lbXlIcCAvIHRoaXMuZW5lbXkubWF4SHApICogMTAwKSk7XG4gICAgdGhpcy5lbC5lbmVteUhwQmFyLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuXG4gICAgY29uc3QgbW9kRXh0cmEgPVxuICAgICAgdGhpcy5lbmVteS5tb2RCYXNlID09PSAyICYmIHRoaXMuZW5lbXkubW9kVGFyZ2V0ID09PSAwXG4gICAgICAgID8gJyAoXHU1MDc2XHU2NTcwKSdcbiAgICAgICAgOiB0aGlzLmVuZW15Lm1vZEJhc2UgPT09IDIgJiYgdGhpcy5lbmVteS5tb2RUYXJnZXQgPT09IDFcbiAgICAgICAgICA/ICcgKFx1NTk0N1x1NjU3MCknXG4gICAgICAgICAgOiAnJztcbiAgICB0aGlzLmVsLnNoaWVsZENvbmQudGV4dENvbnRlbnQgPSBgXHUyMjYxICR7dGhpcy5lbmVteS5tb2RUYXJnZXR9IChtb2QgJHt0aGlzLmVuZW15Lm1vZEJhc2V9KSR7bW9kRXh0cmF9YDtcblxuICAgIGNvbnN0IGhhc1JlcyA9IHRoaXMubW9kdWxlcy5zb21lKChtKSA9PiBtLmlkID09PSAnbW9kX3Jlc29uYW5jZScpO1xuICAgIGlmICh0aGlzLmVuZW15LnNlY29uZENvbmQpIHtcbiAgICAgIHRoaXMuZWwuc2hpZWxkVGl0bGUudGV4dENvbnRlbnQgPSAnXHU1M0NDXHU5MUNEXHU1NDBDXHU0RjU5XHU2MkE0XHU3NkZFJztcbiAgICAgIHRoaXMuZWwuc2hpZWxkU2Vjb25kLmhpZGRlbiA9IGZhbHNlO1xuICAgICAgdGhpcy5lbC5zaGllbGRTZWNvbmQudGV4dENvbnRlbnQgPSBgXHU5NjQ0XHU1MkEwXHU2NzYxXHU0RUY2OiAke3RoaXMuZW5lbXkuc2Vjb25kQ29uZC5sYWJlbH1gO1xuICAgICAgdGhpcy5lbC5zaGllbGRIaW50LnRleHRDb250ZW50ID0gaGFzUmVzXG4gICAgICAgID8gJ1x1NTE3MVx1NjMyRlx1NEVFQVx1RkYxQVx1NTM1NVx1NEUyRFx1NEUzQlx1NzZGRSAyXHUwMEQ3IFx1MDBCNyBcdTUzQ0NcdTY3NjFcdTRFRjZcdTUxNjhcdTc4MzQgNFx1MDBENyAoKzIgXHU1RTAxKSdcbiAgICAgICAgOiAnXHU1MzU1XHU0RTJEXHU0RTNCXHU3NkZFIDEuNVx1MDBENyBcdTAwQjcgXHU1M0NDXHU2NzYxXHU0RUY2XHU1MTY4XHU3ODM0IDIuOFx1MDBENyAoKzIgXHU1RTAxKSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWwuc2hpZWxkVGl0bGUudGV4dENvbnRlbnQgPSAnXHU1NDBDXHU0RjU5XHU2MkE0XHU3NkZFJztcbiAgICAgIHRoaXMuZWwuc2hpZWxkU2Vjb25kLmhpZGRlbiA9IHRydWU7XG4gICAgICB0aGlzLmVsLnNoaWVsZEhpbnQudGV4dENvbnRlbnQgPSBoYXNSZXNcbiAgICAgICAgPyAnXHU1MTcxXHU2MzJGXHU0RUVBXHU2RkMwXHU2RDNCXHVGRjFBXHU1NDdEXHU0RTJEXHU3ODM0XHU3NkZFIDNcdTAwRDcgXHU0RjI0XHU1QkIzICsgMSBcdTdDODlcdTdCMTRcdTVFMDEnXG4gICAgICAgIDogJ1x1NTQ3RFx1NEUyRFx1NEY1OVx1NjU3MFx1NzgzNFx1NzZGRSAyXHUwMEQ3IFx1NEYyNFx1NUJCMyArIDEgXHU3Qzg5XHU3QjE0XHU1RTAxJztcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckVuZW15RGVmZW5zZXMocHJldmlld0JyZWFrZG93bik7XG4gICAgdGhpcy5yZW5kZXJFbmVteVNpZ2lsU3ZnKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVuZW15RGVmZW5zZXMocHJldmlld0JyZWFrZG93bj86IEF0dGFja0JyZWFrZG93biB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCBkZWZlbnNlcyA9IHRoaXMuZW5lbXkuZGVmZW5zZXMgPz8gW107XG4gICAgY29uc3QgbmV4dFJvdGF0ZSA9IGdldE5leHRSb3RhdGluZ0RlZmVuc2UodGhpcy5lbmVteSk7XG5cbiAgICBpZiAoZGVmZW5zZXMubGVuZ3RoID09PSAwICYmICFuZXh0Um90YXRlKSB7XG4gICAgICB0aGlzLmVsLmRlZmVuc2VTdGF0ZXMuaGlkZGVuID0gdHJ1ZTtcbiAgICAgIHRoaXMuZWwuZGVmZW5zZVN0YXRlcy5pbm5lckhUTUwgPSAnJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmVsLmRlZmVuc2VTdGF0ZXMuaGlkZGVuID0gZmFsc2U7XG4gICAgdGhpcy5lbC5kZWZlbnNlU3RhdGVzLmlubmVySFRNTCA9ICcnO1xuXG4gICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaGVhZGVyLmNsYXNzTmFtZSA9ICdkZWZlbnNlLXN0YXRlcy1oZWFkZXInO1xuXG4gICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgdGl0bGUuY2xhc3NOYW1lID0gJ2RlZmVuc2Utc3RhdGVzLXRpdGxlJztcbiAgICB0aXRsZS50ZXh0Q29udGVudCA9IGRlZmVuc2VzLmxlbmd0aCA+IDEgPyBgXHU2NTRDXHU2NUI5XHU5NjMyXHU1RkExXHU1OUZGXHU2MDAxICgke2RlZmVuc2VzLmxlbmd0aH0pYCA6ICdcdTY1NENcdTY1QjlcdTk2MzJcdTVGQTFcdTU5RkZcdTYwMDEnO1xuICAgIGhlYWRlci5hcHBlbmRDaGlsZCh0aXRsZSk7XG5cbiAgICBpZiAobmV4dFJvdGF0ZSkge1xuICAgICAgY29uc3Qgcm90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcm90LmNsYXNzTmFtZSA9ICdkZWZlbnNlLXJvdGF0ZS1oaW50JztcbiAgICAgIHJvdC50ZXh0Q29udGVudCA9IGBcdTIxQkIgXHU1M0Q3XHU1MUZCXHU1NDBFXHU1MjA3XHU2MzYyIFx1MjE5MiAke25leHRSb3RhdGUubmFtZX1gO1xuICAgICAgaGVhZGVyLmFwcGVuZENoaWxkKHJvdCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbC5kZWZlbnNlU3RhdGVzLmFwcGVuZENoaWxkKGhlYWRlcik7XG5cbiAgICBjb25zdCBsaXN0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgbGlzdC5jbGFzc05hbWUgPSAnZGVmZW5zZS1iYWRnZXMnO1xuXG4gICAgZGVmZW5zZXMuZm9yRWFjaCgoZGVmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGV2YWxSZXMgPSBwcmV2aWV3QnJlYWtkb3duPy5kZWZlbnNlUmVzdWx0cz8uW2lkeF07XG4gICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ2RlZmVuc2UtYmFkZ2UnO1xuICAgICAgYmFkZ2Uuc3R5bGUuYm9yZGVyQ29sb3IgPSBkZWYuYWNjZW50O1xuXG4gICAgICBpZiAoZXZhbFJlcykge1xuICAgICAgICBiYWRnZS5jbGFzc0xpc3QuYWRkKGV2YWxSZXMuY291bnRlcmVkID8gJ2NvdW50ZXJlZCcgOiAnYmxvY2tlZCcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB0b3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRvcC5jbGFzc05hbWUgPSAnZGVmZW5zZS1iYWRnZS10b3AnO1xuXG4gICAgICBjb25zdCBuYW1lRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBuYW1lRWwuY2xhc3NOYW1lID0gJ2RlZmVuc2UtYmFkZ2UtbmFtZSc7XG4gICAgICBuYW1lRWwuc3R5bGUuY29sb3IgPSBkZWYuYWNjZW50O1xuICAgICAgbmFtZUVsLnRleHRDb250ZW50ID0gYFx1MjVDNiAke2RlZi5uYW1lfWA7XG4gICAgICB0b3AuYXBwZW5kQ2hpbGQobmFtZUVsKTtcblxuICAgICAgaWYgKGV2YWxSZXMpIHtcbiAgICAgICAgY29uc3Qgc3RhdHVzRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHN0YXR1c0VsLmNsYXNzTmFtZSA9IGBkZWZlbnNlLWJhZGdlLXN0YXR1cyAke1xuICAgICAgICAgIGV2YWxSZXMuY291bnRlcmVkID8gJ29rJyA6IGV2YWxSZXMudHJpZ2dlcnNSZWdlbiA/ICdyZWdlbicgOiAnd2FybidcbiAgICAgICAgfWA7XG4gICAgICAgIHN0YXR1c0VsLnRleHRDb250ZW50ID0gZXZhbFJlcy5jb3VudGVyZWRcbiAgICAgICAgICA/IGBcdTI3MTMgJHtldmFsUmVzLnN0YXR1c1RleHR9YFxuICAgICAgICAgIDogZXZhbFJlcy50cmlnZ2Vyc1JlZ2VuXG4gICAgICAgICAgICA/IGBcdTI2QTAgJHtldmFsUmVzLnN0YXR1c1RleHR9YFxuICAgICAgICAgICAgOiBgXHUyNzE1ICR7ZXZhbFJlcy5zdGF0dXNUZXh0fWA7XG4gICAgICAgIHRvcC5hcHBlbmRDaGlsZChzdGF0dXNFbCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGRlc2NFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZGVzY0VsLmNsYXNzTmFtZSA9ICdkZWZlbnNlLWJhZGdlLWRlc2MnO1xuICAgICAgZGVzY0VsLnRleHRDb250ZW50ID0gZGVmLnNob3J0RGVzYztcblxuICAgICAgYmFkZ2UuYXBwZW5kKHRvcCwgZGVzY0VsKTtcbiAgICAgIGxpc3QuYXBwZW5kQ2hpbGQoYmFkZ2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbC5kZWZlbnNlU3RhdGVzLmFwcGVuZENoaWxkKGxpc3QpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJFbmVteVNpZ2lsU3ZnKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9yID0gdGhpcy5lbmVteS5pc0Jvc3MgPyAnI2ZkZTA2OCcgOiAnIzY3ZThmOSc7XG4gICAgY29uc3QgdHlwZSA9IHRoaXMuZW5lbXkuc2lnaWxUeXBlO1xuICAgIGxldCBpbm5lciA9ICcnO1xuICAgIGlmICh0eXBlID09PSAndHJpYW5nbGUnKSB7XG4gICAgICBpbm5lciA9IGBcbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNjAsMTYgMTAyLDkyIDE4LDkyXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIke2NvbG9yfVwiIHN0cm9rZS13aWR0aD1cIjNcIiBzdHJva2UtZGFzaGFycmF5PVwiNiAzXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNjBcIiBjeT1cIjY2XCIgcj1cIjE0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjZjNmMWU2XCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdwZW50YWdvbicpIHtcbiAgICAgIGlubmVyID0gYFxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI2MCwxNCAxMDQsNDYgODcsOTggMzMsOTggMTYsNDZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiR7Y29sb3J9XCIgc3Ryb2tlLXdpZHRoPVwiM1wiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNjAsMzAgODYsODQgMzQsODRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmZGUwNjhcIiBzdHJva2Utd2lkdGg9XCIyXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjQgM1wiLz5cbiAgICAgIGA7XG4gICAgfSBlbHNlIGlmICh0eXBlID09PSAnc3F1YXJlJykge1xuICAgICAgaW5uZXIgPSBgXG4gICAgICAgIDxyZWN0IHg9XCIyNFwiIHk9XCIyNFwiIHdpZHRoPVwiNzJcIiBoZWlnaHQ9XCI3MlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiJHtjb2xvcn1cIiBzdHJva2Utd2lkdGg9XCIzXCIvPlxuICAgICAgICA8cmVjdCB4PVwiMzhcIiB5PVwiMzhcIiB3aWR0aD1cIjQ0XCIgaGVpZ2h0PVwiNDRcIiB0cmFuc2Zvcm09XCJyb3RhdGUoNDUgNjAgNjApXCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNmVlN2I3XCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdzcGlyYWwnKSB7XG4gICAgICBpbm5lciA9IGBcbiAgICAgICAgPGNpcmNsZSBjeD1cIjYwXCIgY3k9XCI2MFwiIHI9XCI0MlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiJHtjb2xvcn1cIiBzdHJva2Utd2lkdGg9XCIyLjVcIiBzdHJva2UtZGFzaGFycmF5PVwiOCA0XCIvPlxuICAgICAgICA8cGF0aCBkPVwiTTYwLDYwIG0wLC00IGE0LDQgMCAxLDEgLTQsNCBhMTAsMTAgMCAxLDEgMTAsMTAgYTE4LDE4IDAgMSwxIC0xOCwtMTggYTI2LDI2IDAgMSwxIDI2LDI2XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjZmRlMDY4XCIgc3Ryb2tlLXdpZHRoPVwiMi44XCIvPlxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdub25hZ29uJykge1xuICAgICAgaW5uZXIgPSBgXG4gICAgICAgIDxjaXJjbGUgY3g9XCI2MFwiIGN5PVwiNjBcIiByPVwiNDJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiR7Y29sb3J9XCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI2MCwxOCA5Niw0MiA5Niw3OCA2MCwxMDIgMjQsNzggMjQsNDJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNDcyYjZcIiBzdHJva2Utd2lkdGg9XCIyLjVcIi8+XG4gICAgICAgIDxjaXJjbGUgY3g9XCI2MFwiIGN5PVwiNjBcIiByPVwiMTJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmM2YxZTZcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgaW5uZXIgPSBgXG4gICAgICAgIDxjaXJjbGUgY3g9XCI2MFwiIGN5PVwiNjBcIiByPVwiNDVcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmZGUwNjhcIiBzdHJva2Utd2lkdGg9XCIzXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjcgNFwiLz5cbiAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNjAsMTQgMTAwLDg0IDIwLDg0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjNjdlOGY5XCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI2MCwxMDYgMjAsMzYgMTAwLDM2XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjZmI3MTg1XCIgc3Ryb2tlLXdpZHRoPVwiMi41XCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNjBcIiBjeT1cIjYwXCIgcj1cIjEwXCIgZmlsbD1cIiNmZGUwNjhcIiBvcGFjaXR5PVwiMC44XCIvPlxuICAgICAgYDtcbiAgICB9XG4gICAgdGhpcy5lbC5lbmVteVNpZ2lsLmlubmVySFRNTCA9IGlubmVyO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb3VudGVycygpOiB2b2lkIHtcbiAgICB0aGlzLmVsLnBsYXlzQ2hpcC50ZXh0Q29udGVudCA9IGBcdTUxRkFcdTcyNEM6ICR7dGhpcy5wbGF5c0xlZnR9YDtcbiAgICB0aGlzLmVsLmRpc2NhcmRzQ2hpcC50ZXh0Q29udGVudCA9IGBcdTVGMDNcdTcyNEM6ICR7dGhpcy5kaXNjYXJkc0xlZnR9YDtcbiAgICB0aGlzLmVsLmRlY2tDaGlwLnRleHRDb250ZW50ID0gYFx1NzI0Q1x1NUU5MzogJHt0aGlzLmRlY2subGVuZ3RofWA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNlbGVjdGlvbkFuZEhhbmQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSB0aGlzLmdldFNlbGVjdGVkQ2FyZHMoKTtcbiAgICBjb25zdCBldmFsUmVzID0gZXZhbHVhdGVTZWxlY3Rpb24oc2VsZWN0ZWQpO1xuXG4gICAgdGhpcy5lbC5zZWxlY3Rpb25Db3VudC50ZXh0Q29udGVudCA9IGBcdTVERjJcdTkwMDkgJHtzZWxlY3RlZC5sZW5ndGh9LyR7TUFYX1NFTEVDVH0gXHU1RjIwYDtcbiAgICB0aGlzLmVsLnNlbGVjdGlvbkNvdW50LmNsYXNzTGlzdC50b2dnbGUoJ2Z1bGwnLCBzZWxlY3RlZC5sZW5ndGggPj0gTUFYX1NFTEVDVCk7XG5cbiAgICAvLyBGb3JtdWxhIHNsb3RzXG4gICAgdGhpcy5lbC5mb3JtdWxhU2xvdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHNlbGVjdGVkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgcGggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHBoLmNsYXNzTmFtZSA9ICdmb3JtdWxhLXBsYWNlaG9sZGVyJztcbiAgICAgIHBoLnRleHRDb250ZW50ID0gJ1x1NzBCOVx1NTFGQlx1NEUwQlx1NjVCOVx1NjI0Qlx1NzI0Q1x1N0VDNFx1NjIxMFx1N0I5N1x1NUYwRlx1MjAyNic7XG4gICAgICB0aGlzLmVsLmZvcm11bGFTbG90cy5hcHBlbmRDaGlsZChwaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNlbGVjdGVkLmZvckVhY2goKGNhcmQpID0+IHtcbiAgICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgY2hpcC5jbGFzc05hbWUgPSBjYXJkLmtpbmQgPT09ICdvcGVyYXRvcicgPyAnZm9ybXVsYS1jaGlwIG9wJyA6ICdmb3JtdWxhLWNoaXAnO1xuICAgICAgICBjaGlwLnRleHRDb250ZW50ID0gY2FyZC5sYWJlbDtcbiAgICAgICAgY2hpcC50aXRsZSA9ICdcdTcwQjlcdTUxRkJcdTc5RkJcdTUxRkFcdTdCOTdcdTVGMEYnO1xuICAgICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy50b2dnbGVDYXJkKGNhcmQuaWQpKTtcbiAgICAgICAgdGhpcy5lbC5mb3JtdWxhU2xvdHMuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmVsLmZvcm11bGFFcXVhbHMudGV4dENvbnRlbnQgPVxuICAgICAgZXZhbFJlcy52YWxpZCAmJiBldmFsUmVzLnZhbHVlICE9PSBudWxsID8gYD0gJHtldmFsUmVzLnZhbHVlfWAgOiAnPSA/JztcblxuICAgIC8vIExpdmUgY29uZ3J1ZW5jZSAmIGZvcm11bGEgYnJlYWtkb3duIHByZXZpZXcgKGZpbmFsIHRvdGFsIGRhbWFnZSBoaWRkZW4gdW50aWwgcGxheWVkKVxuICAgIHRoaXMuZWwucHJldmlld1RyYWl0cy5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmVsLnByZXZpZXdEZWZlbnNlLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5lbC5wcmV2aWV3RGVmZW5zZS5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLmVsLnByZXZpZXdNb2QuY2xhc3NOYW1lID0gJ3ByZXZpZXctbW9kIG1vbm8nO1xuICAgIHRoaXMuZWwuc2hpZWxkQm94LmNsYXNzTGlzdC5yZW1vdmUoJ21hdGNoZWQnKTtcbiAgICB0aGlzLmVsLnNoaWVsZFNlY29uZC5jbGFzc0xpc3QucmVtb3ZlKCdtZXQnKTtcbiAgICB0aGlzLmVsLnByZXZpZXdDYWxjLmNsYXNzTmFtZSA9ICdwcmV2aWV3LWNhbGMgbW9ubyc7XG5cbiAgICBsZXQgcHJldmlld0JkOiBBdHRhY2tCcmVha2Rvd24gfCBudWxsID0gbnVsbDtcblxuICAgIGlmIChldmFsUmVzLnZhbGlkICYmIGV2YWxSZXMudmFsdWUgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGJkID0gY29tcHV0ZUF0dGFja0JyZWFrZG93bihcbiAgICAgICAgc2VsZWN0ZWQsXG4gICAgICAgIHRoaXMuZW5lbXksXG4gICAgICAgIHRoaXMubW9kdWxlcyxcbiAgICAgICAgdGhpcy5jb21ibyxcbiAgICAgICAgdGhpcy5vdmVyY2xvY2tMZXZlbFxuICAgICAgKTtcbiAgICAgIHByZXZpZXdCZCA9IGJkO1xuICAgICAgY29uc3QgbiA9IGV2YWxSZXMudmFsdWU7XG4gICAgICBjb25zdCByZW0gPSBuICUgdGhpcy5lbmVteS5tb2RCYXNlO1xuXG4gICAgICBpZiAoYmQpIHtcbiAgICAgICAgaWYgKHRoaXMuZW5lbXkuc2Vjb25kQ29uZCAmJiBiZC5zZWNvbmRDb25kTWV0KSB7XG4gICAgICAgICAgdGhpcy5lbC5zaGllbGRTZWNvbmQuY2xhc3NMaXN0LmFkZCgnbWV0Jyk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYmQuZHVhbFNoaWVsZEJyb2tlbikge1xuICAgICAgICAgIHRoaXMuZWwucHJldmlld01vZC5jbGFzc0xpc3QuYWRkKCdoaXQnKTtcbiAgICAgICAgICB0aGlzLmVsLnByZXZpZXdNb2QudGV4dENvbnRlbnQgPSBgJHtufSBcdTIyNjEgJHtyZW19IChtb2QgJHt0aGlzLmVuZW15Lm1vZEJhc2V9KSBcdTAwQjcgXHU1M0NDXHU5MUNEXHU2NzYxXHU0RUY2XHU1MTY4XHU3ODM0IWA7XG4gICAgICAgICAgdGhpcy5lbC5zaGllbGRCb3guY2xhc3NMaXN0LmFkZCgnbWF0Y2hlZCcpO1xuICAgICAgICB9IGVsc2UgaWYgKGJkLmNvbmdydWVuY2VFeGFjdCkge1xuICAgICAgICAgIHRoaXMuZWwucHJldmlld01vZC5jbGFzc0xpc3QuYWRkKCdoaXQnKTtcbiAgICAgICAgICB0aGlzLmVsLnByZXZpZXdNb2QudGV4dENvbnRlbnQgPSB0aGlzLmVuZW15LnNlY29uZENvbmRcbiAgICAgICAgICAgID8gYCR7bn0gXHUyMjYxICR7cmVtfSAobW9kICR7dGhpcy5lbmVteS5tb2RCYXNlfSkgXHUwMEI3IFx1NTQ3RFx1NEUyRFx1NEUzQlx1NjJBNFx1NzZGRSAoXHU1MzRBXHU3ODM0KWBcbiAgICAgICAgICAgIDogYCR7bn0gXHUyMjYxICR7cmVtfSAobW9kICR7dGhpcy5lbmVteS5tb2RCYXNlfSkgXHUwMEI3IFx1NTQwQ1x1NEY1OVx1NTQ3RFx1NEUyRFx1NzgzNFx1NzZGRSFgO1xuICAgICAgICAgIHRoaXMuZWwuc2hpZWxkQm94LmNsYXNzTGlzdC5hZGQoJ21hdGNoZWQnKTtcbiAgICAgICAgfSBlbHNlIGlmIChiZC5jb25ncnVlbmNlTmVhcikge1xuICAgICAgICAgIHRoaXMuZWwucHJldmlld01vZC5jbGFzc0xpc3QuYWRkKCduZWFyJyk7XG4gICAgICAgICAgdGhpcy5lbC5wcmV2aWV3TW9kLnRleHRDb250ZW50ID0gYCR7bn0gXHUyMjYxICR7cmVtfSAobW9kICR7dGhpcy5lbmVteS5tb2RCYXNlfSkgXHUwMEI3IFx1NjgyMVx1NTFDNlx1NTY2OFx1NjRFNlx1OEZCOVx1NzgzNFx1NzZGRSFgO1xuICAgICAgICAgIHRoaXMuZWwuc2hpZWxkQm94LmNsYXNzTGlzdC5hZGQoJ21hdGNoZWQnKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVsLnByZXZpZXdNb2QudGV4dENvbnRlbnQgPSBgJHtufSBtb2QgJHt0aGlzLmVuZW15Lm1vZEJhc2V9ID0gJHtyZW19IChcdTk3MDAgJHt0aGlzLmVuZW15Lm1vZFRhcmdldH1cdUZGMENcdTY3MkFcdTc4MzRcdTc2RkVcdTRFQ0RcdTUzRUZcdTkwMjBcdTYyMTBcdTY2NkVcdTkwMUFcdTRGMjRcdTVCQjMpYDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChiZC5wcm9wZXJ0aWVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICB0YWcuY2xhc3NOYW1lID0gJ3RyYWl0LXByZXZpZXctdGFnJztcbiAgICAgICAgICB0YWcuc3R5bGUuY29sb3IgPSAnI2IzYzBiOCc7XG4gICAgICAgICAgdGFnLnRleHRDb250ZW50ID0gJ1x1NjY2RVx1OTAxQVx1NjU3NFx1NjU3MCc7XG4gICAgICAgICAgdGhpcy5lbC5wcmV2aWV3VHJhaXRzLmFwcGVuZENoaWxkKHRhZyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZm9yIChjb25zdCBwIG9mIGJkLnByb3BlcnRpZXMpIHtcbiAgICAgICAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICAgIHRhZy5jbGFzc05hbWUgPSAndHJhaXQtcHJldmlldy10YWcnO1xuICAgICAgICAgICAgdGFnLnN0eWxlLmNvbG9yID0gcC5jb2xvcjtcbiAgICAgICAgICAgIHRhZy50ZXh0Q29udGVudCA9IGAke3AubmFtZX0gKyR7cC5tdWx0Qm9udXN9XHUwMEQ3YDtcbiAgICAgICAgICAgIHRoaXMuZWwucHJldmlld1RyYWl0cy5hcHBlbmRDaGlsZCh0YWcpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoYmQucmVzb25hdGVMaW1pdGVkKSB7XG4gICAgICAgICAgICBjb25zdCBsaW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgICAgICBsaW0uY2xhc3NOYW1lID0gJ3RyYWl0LXByZXZpZXctdGFnJztcbiAgICAgICAgICAgIGxpbS5zdHlsZS5jb2xvciA9ICcjZmRlMDY4JztcbiAgICAgICAgICAgIGxpbS50ZXh0Q29udGVudCA9IGBcdTRFMkFcdTRGNERcdTY1NzBcdTk2NTBcdTUyNEQyXHU5ODc5ICgrJHtiZC5kcm9wcGVkUHJvcGVydGllcy5sZW5ndGh9XHU2NzJBXHU2RkMwXHU2RDNCKWA7XG4gICAgICAgICAgICB0aGlzLmVsLnByZXZpZXdUcmFpdHMuYXBwZW5kQ2hpbGQobGltKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYmQuZGVmZW5zZVJlc3VsdHMubGVuZ3RoID4gMCkge1xuICAgICAgICAgIHRoaXMuZWwucHJldmlld0RlZmVuc2UuaGlkZGVuID0gZmFsc2U7XG4gICAgICAgICAgZm9yIChjb25zdCBkciBvZiBiZC5kZWZlbnNlUmVzdWx0cykge1xuICAgICAgICAgICAgY29uc3QgZFRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgICAgIGRUYWcuY2xhc3NOYW1lID0gYGRlZmVuc2UtcHJldmlldy10YWcgJHtcbiAgICAgICAgICAgICAgZHIuY291bnRlcmVkID8gJ29rJyA6IGRyLnRyaWdnZXJzUmVnZW4gPyAncmVnZW4nIDogJ3dhcm4nXG4gICAgICAgICAgICB9YDtcbiAgICAgICAgICAgIGRUYWcudGV4dENvbnRlbnQgPSBgJHtkci5zdGF0ZS5uYW1lfVx1RkYxQSR7ZHIuY291bnRlcmVkID8gJ1x1MjcxMyAnIDogZHIudHJpZ2dlcnNSZWdlbiA/ICdcdTI2QTAgJyA6ICdcdTI3MTUgJ30ke2RyLnN0YXR1c1RleHR9YDtcbiAgICAgICAgICAgIHRoaXMuZWwucHJldmlld0RlZmVuc2UuYXBwZW5kQ2hpbGQoZFRhZyk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgY29uc3Qgc2hpZWxkVGV4dCA9IGJkLnNoaWVsZEZhY3RvciA+IDEgPyBgIFx1MDBENyBcdTc4MzRcdTc2RkUgJHtiZC5zaGllbGRGYWN0b3J9XHUwMEQ3YCA6ICcnO1xuICAgICAgICBjb25zdCBkZWZlbnNlVGV4dCA9IGJkLmRlZmVuc2VGYWN0b3IgPCAxID8gYCBcdTAwRDcgXHU5NjMyXHU1RkExXHU1MUNGXHU0RjI0ICR7YmQuZGVmZW5zZUZhY3Rvcn1cdTAwRDdgIDogJyc7XG4gICAgICAgIHRoaXMuZWwucHJldmlld0NhbGMuY2xhc3NMaXN0LmFkZCgncmVhZHknKTtcbiAgICAgICAgaWYgKGJkLmRlZmVuc2VGYWN0b3IgPCAxKSB7XG4gICAgICAgICAgdGhpcy5lbC5wcmV2aWV3Q2FsYy5jbGFzc0xpc3QuYWRkKCdyZWR1Y2VkJyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5lbC5wcmV2aWV3Q2FsYy50ZXh0Q29udGVudCA9IGBcdTUxNkNcdTVGMEZcdTdFQzRcdTYyMTA6IFx1NTdGQVx1Nzg0MCAke2JkLmZpbmFsQmFzZX0gXHUwMEQ3IFx1NzI3OVx1NUY4MVx1NTAwRFx1NzM4NyAke2JkLnByZVNoaWVsZE11bHR9XHUwMEQ3JHtzaGllbGRUZXh0fSR7ZGVmZW5zZVRleHR9ID0gPyBcdTRGMjRcdTVCQjNgO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsLnByZXZpZXdNb2QudGV4dENvbnRlbnQgPSBldmFsUmVzLmVycm9ySGludDtcbiAgICAgIHRoaXMuZWwucHJldmlld0NhbGMudGV4dENvbnRlbnQgPVxuICAgICAgICBzZWxlY3RlZC5sZW5ndGggPT09IDBcbiAgICAgICAgICA/ICdcdTcwQjlcdTkwMDlcdTY1NzBcdTVCNTdcdTRFMEVcdThGRDBcdTdCOTdcdTdCMjZcdUZGMDhcdTY3MDBcdTU5MUEgNSBcdTVGMjBcdUZGMDlcdUZGMENcdTUzRUZcdTcwQjlcdTUxRkJcdTMwMENcdThCQTFcdTdCOTdcdTg5QzRcdTUyMTlcdTMwMERcdTY3RTVcdTc3MEJcdTVCOENcdTY1NzRcdThCRjRcdTY2MEVcdTRFNjYnXG4gICAgICAgICAgOiAnXHU1QjhDXHU2MjEwXHU2NzA5XHU2NTQ4XHU3Qjk3XHU1RjBGXHU1NDBFXHVGRjBDXHU2QjY0XHU1OTA0XHU1QzA2XHU1QzU1XHU1RjAwXHU1N0ZBXHU3ODQwXHU1MjA2XHU0RTBFXHU1MDBEXHU3Mzg3XHU1MTZDXHU1RjBGXHVGRjA4XHU2MDNCXHU0RjI0XHU1QkIzXHU1MUZBXHU3MjRDXHU1NDBFXHU3RUQzXHU3Qjk3XHVGRjA5JztcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckVuZW15RGVmZW5zZXMocHJldmlld0JkKTtcbiAgICB0aGlzLnJlbmRlckJ1dHRvbnMoZXZhbFJlcy52YWxpZCk7XG4gICAgdGhpcy5yZW5kZXJIYW5kKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJ1dHRvbnMoaXNFdmFsVmFsaWQ/OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdmFsaWQgPVxuICAgICAgaXNFdmFsVmFsaWQgIT09IHVuZGVmaW5lZCA/IGlzRXZhbFZhbGlkIDogZXZhbHVhdGVTZWxlY3Rpb24odGhpcy5nZXRTZWxlY3RlZENhcmRzKCkpLnZhbGlkO1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmVsLmJ0bkNsZWFyLmRpc2FibGVkID0gIWlzUGxheWluZyB8fCB0aGlzLnNlbGVjdGVkSWRzLmxlbmd0aCA9PT0gMDtcbiAgICB0aGlzLmVsLmJ0bkRpc2NhcmQuZGlzYWJsZWQgPVxuICAgICAgIWlzUGxheWluZyB8fCB0aGlzLnNlbGVjdGVkSWRzLmxlbmd0aCA9PT0gMCB8fCB0aGlzLmRpc2NhcmRzTGVmdCA8PSAwO1xuICAgIHRoaXMuZWwuYnRuUGxheS5kaXNhYmxlZCA9ICFpc1BsYXlpbmcgfHwgIXZhbGlkIHx8IHRoaXMucGxheXNMZWZ0IDw9IDA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhhbmQoKTogdm9pZCB7XG4gICAgdGhpcy5lbC5oYW5kQ2FyZHMuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5oYW5kLmZvckVhY2goKGNhcmQsIGluZGV4KSA9PiB7XG4gICAgICBjb25zdCBzZWxPcmRlciA9IHRoaXMuc2VsZWN0ZWRJZHMuaW5kZXhPZihjYXJkLmlkKTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncGxheS1jYXJkJztcbiAgICAgIGlmIChjYXJkLmtpbmQgPT09ICdvcGVyYXRvcicpIGJ0bi5jbGFzc0xpc3QuYWRkKCdvcGVyYXRvci1jYXJkJyk7XG4gICAgICBpZiAoc2VsT3JkZXIgPj0gMCkgYnRuLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG5cbiAgICAgIGNvbnN0IGtleUhpbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBrZXlIaW50LmNsYXNzTmFtZSA9ICdjYXJkLWtleS1oaW50JztcbiAgICAgIGtleUhpbnQudGV4dENvbnRlbnQgPSBTdHJpbmcoaW5kZXggKyAxKTtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChrZXlIaW50KTtcblxuICAgICAgaWYgKHNlbE9yZGVyID49IDApIHtcbiAgICAgICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdjYXJkLW9yZGVyLWJhZGdlJztcbiAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBTdHJpbmcoc2VsT3JkZXIgKyAxKTtcbiAgICAgICAgYnRuLmFwcGVuZENoaWxkKGJhZGdlKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbWFpbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG1haW4uY2xhc3NOYW1lID0gJ2NhcmQtbWFpbic7XG4gICAgICBtYWluLnRleHRDb250ZW50ID0gY2FyZC5sYWJlbDtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChtYWluKTtcblxuICAgICAgY29uc3Qgc3ViID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3ViLmNsYXNzTmFtZSA9ICdjYXJkLXN1Yic7XG4gICAgICBzdWIudGV4dENvbnRlbnQgPSBjYXJkLnN1YkxhYmVsO1xuICAgICAgYnRuLmFwcGVuZENoaWxkKHN1Yik7XG5cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlQ2FyZChjYXJkLmlkKSk7XG4gICAgICB0aGlzLmVsLmhhbmRDYXJkcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaG9wKCk6IHZvaWQge1xuICAgIHRoaXMuZWwuc2hvcFdhbGxldC50ZXh0Q29udGVudCA9IGBcdTdDODlcdTdCMTRcdTVFMDE6ICR7dGhpcy5jb2luc31gO1xuICAgIHRoaXMuZWwuYnRuU2hvcFJlcm9sbC5kaXNhYmxlZCA9IHRoaXMuY29pbnMgPCAyO1xuICAgIHRoaXMuZWwuYnRuU2hvcE5leHQudGV4dENvbnRlbnQgPSBgXHU4RkRCXHU1MTY1XHU3QjJDICR7dGhpcy5yb3VuZCArIDF9IFx1NTE3M2A7XG5cbiAgICBjb25zdCBvY0Nvc3QgPSB0aGlzLmdldE92ZXJjbG9ja0Nvc3QoKTtcbiAgICBjb25zdCBjdXJPYyA9IGdldE92ZXJjbG9ja0JvbnVzKHRoaXMub3ZlcmNsb2NrTGV2ZWwpO1xuICAgIGNvbnN0IG5leHRPYyA9IGdldE92ZXJjbG9ja0JvbnVzKHRoaXMub3ZlcmNsb2NrTGV2ZWwgKyAxKTtcbiAgICBjb25zdCBkQmFzZSA9IG5leHRPYy5iYXNlIC0gY3VyT2MuYmFzZTtcbiAgICBjb25zdCBkTXVsdCA9IE1hdGgucm91bmQoKG5leHRPYy5tdWx0IC0gY3VyT2MubXVsdCkgKiAxMDApIC8gMTAwO1xuICAgIHRoaXMuZWwuc2hvcE92ZXJjbG9ja1RpdGxlLnRleHRDb250ZW50ID0gYFx1N0VDOFx1N0FFRlx1N0I5N1x1NTI5Qlx1OEQ4NVx1OTg5MSBMdi4ke3RoaXMub3ZlcmNsb2NrTGV2ZWx9XHVGRjA4KyR7Y3VyT2MuYmFzZX0gXHU1N0ZBXHU3ODQwIC8gKyR7Y3VyT2MubXVsdC50b0ZpeGVkKDIpfVx1MDBENyBcdTAwQjcgXHU0RTBCXHU3RUE3ICske2RCYXNlfSAvICske2RNdWx0LnRvRml4ZWQoMil9XHUwMEQ3XHVGRjA5YDtcbiAgICB0aGlzLmVsLmJ0blNob3BPdmVyY2xvY2sudGV4dENvbnRlbnQgPSBgXHU4RDg1XHU5ODkxXHU1RjNBXHU1MzE2ICgke29jQ29zdH1cdTVFMDEpYDtcbiAgICB0aGlzLmVsLmJ0blNob3BPdmVyY2xvY2suZGlzYWJsZWQgPSB0aGlzLmNvaW5zIDwgb2NDb3N0O1xuXG4gICAgdGhpcy5lbC5zaG9wT3duZWRMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0aGlzLm1vZHVsZXMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBlbXB0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGVtcHR5LmNsYXNzTmFtZSA9ICdzaG9wLXNlY3Rpb24tbGFiZWwnO1xuICAgICAgZW1wdHkudGV4dENvbnRlbnQgPSAnXHU2NjgyXHU2NUUwXHU1REYyXHU4OEM1XHU5MTREXHU2QTIxXHU1NzU3JztcbiAgICAgIHRoaXMuZWwuc2hvcE93bmVkTGlzdC5hcHBlbmRDaGlsZChlbXB0eSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubW9kdWxlcy5mb3JFYWNoKChtb2QsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGNoaXAudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBjaGlwLmNsYXNzTmFtZSA9ICdtb2R1bGUtc2xvdCBmaWxsZWQnO1xuICAgICAgICBjaGlwLnN0eWxlLmJvcmRlckNvbG9yID0gbW9kLmFjY2VudDtcbiAgICAgICAgY2hpcC5zdHlsZS5jb2xvciA9IG1vZC5hY2NlbnQ7XG4gICAgICAgIGNvbnN0IHJlZnVuZCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IobW9kLmNvc3QgLyAyKSk7XG4gICAgICAgIGNoaXAudGV4dENvbnRlbnQgPSBgJHttb2QubmFtZX0gKFx1NTM3OFx1NEUwQiske3JlZnVuZH1cdTVFMDEpYDtcbiAgICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsbE1vZHVsZShpZHgpKTtcbiAgICAgICAgdGhpcy5lbC5zaG9wT3duZWRMaXN0LmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbC5zaG9wT2ZmZXJzLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuc2hvcE9mZmVycy5mb3JFYWNoKChvZmZlciwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdvZmZlci1jYXJkJztcbiAgICAgIGNhcmQuc3R5bGUuYm9yZGVyQ29sb3IgPSBvZmZlci5zb2xkID8gJ3JnYmEoMjQzLDI0MSwyMzAsMC4xNSknIDogb2ZmZXIuYWNjZW50O1xuXG4gICAgICBjb25zdCB0b3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRvcC5jbGFzc05hbWUgPSAnb2ZmZXItdG9wJztcbiAgICAgIGNvbnN0IG5hbWUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBuYW1lLmNsYXNzTmFtZSA9ICdvZmZlci1uYW1lJztcbiAgICAgIG5hbWUuc3R5bGUuY29sb3IgPSBvZmZlci5hY2NlbnQ7XG4gICAgICBuYW1lLnRleHRDb250ZW50ID0gb2ZmZXIubmFtZTtcbiAgICAgIGNvbnN0IHJhcml0eSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHJhcml0eS5jbGFzc05hbWUgPSAnb2ZmZXItcmFyaXR5JztcbiAgICAgIHJhcml0eS5zdHlsZS5jb2xvciA9IG9mZmVyLnJhcml0eSA9PT0gJ1x1N0EwMFx1NjcwOScgPyAnI2ZkZTA2OCcgOiAnI2IzYzBiOCc7XG4gICAgICByYXJpdHkudGV4dENvbnRlbnQgPSBvZmZlci5yYXJpdHk7XG4gICAgICB0b3AuYXBwZW5kKG5hbWUsIHJhcml0eSk7XG5cbiAgICAgIGNvbnN0IGRlc2MgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBkZXNjLmNsYXNzTmFtZSA9ICdvZmZlci1kZXNjJztcbiAgICAgIGRlc2MudGV4dENvbnRlbnQgPSBvZmZlci5kZXNjcmlwdGlvbjtcblxuICAgICAgY29uc3QgYnV5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidXlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnV5QnRuLmNsYXNzTmFtZSA9ICdjaGFsay1idG4gYnRuLXByaW1hcnknO1xuICAgICAgaWYgKG9mZmVyLnNvbGQpIHtcbiAgICAgICAgYnV5QnRuLnRleHRDb250ZW50ID0gJ1x1NURGMlx1ODhDNVx1OTE0RCc7XG4gICAgICAgIGJ1eUJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidXlCdG4udGV4dENvbnRlbnQgPSBgXHU4RDJEXHU0RTcwICgke29mZmVyLmNvc3R9IFx1NUUwMSlgO1xuICAgICAgICBidXlCdG4uZGlzYWJsZWQgPSB0aGlzLmNvaW5zIDwgb2ZmZXIuY29zdCB8fCB0aGlzLm1vZHVsZXMubGVuZ3RoID49IE1BWF9NT0RVTEVTO1xuICAgICAgICBidXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmJ1eU1vZHVsZShpZHgpKTtcbiAgICAgIH1cblxuICAgICAgY2FyZC5hcHBlbmQodG9wLCBkZXNjLCBidXlCdG4pO1xuICAgICAgdGhpcy5lbC5zaG9wT2ZmZXJzLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHdWlkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsLmd1aWRlUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgJHt0aGlzLnJ1bkRpc2NvdmVyZWRQcm9wcy5zaXplfSAvICR7UFJPUEVSVElFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsLmd1aWRlR3JpZC5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGxpc3QgPVxuICAgICAgdGhpcy5hY3RpdmVHdWlkZUNhdCA9PT0gJ2FsbCdcbiAgICAgICAgPyBQUk9QRVJUSUVTXG4gICAgICAgIDogUFJPUEVSVElFUy5maWx0ZXIoKHApID0+IHAuY2F0ZWdvcnkgPT09IHRoaXMuYWN0aXZlR3VpZGVDYXQpO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIGxpc3QpIHtcbiAgICAgIGNvbnN0IGRpc2NvdmVyZWQgPSB0aGlzLnJ1bkRpc2NvdmVyZWRQcm9wcy5oYXMocC5pZCk7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9ICdndWlkZS1pdGVtJztcbiAgICAgIGl0ZW0uc3R5bGUuYm9yZGVyQ29sb3IgPSBkaXNjb3ZlcmVkID8gcC5jb2xvciA6ICdyZ2JhKDI0MywgMjQxLCAyMzAsIDAuMiknO1xuICAgICAgY29uc3QgcmFyaXR5Q29sb3IgPSBSQVJJVFlfQ09MT1JbcC5yYXJpdHldID8/ICcjYjNjMGI4JztcblxuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtLWhlYWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaXRlbS10aXRsZS13cmFwXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImd1aWRlLWl0ZW0tbmFtZVwiIHN0eWxlPVwiY29sb3I6JHtwLmNvbG9yfVwiPiR7cC5uYW1lfSAke2Rpc2NvdmVyZWQgPyAnXHUyNzEzJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3VpZGUtcmFyaXR5LWJhZGdlXCIgc3R5bGU9XCJjb2xvcjoke3Jhcml0eUNvbG9yfVwiPiR7cC5yYXJpdHl9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZ3VpZGUtaXRlbS1ib251c1wiPiske3AuYmFzZUJvbnVzfSAvICske3AubXVsdEJvbnVzfVx1MDBENzwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1pdGVtLXJ1bGVcIj4ke3AucnVsZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWl0ZW0tZXhcIj5cdTc5M0FcdTRGOEI6ICR7cC5leGFtcGxlc308L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmVsLmd1aWRlR3JpZC5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb29sdGlwKGU6IE1vdXNlRXZlbnQsIHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZWwudG9vbHRpcC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy5lbC50b29sdGlwLmhpZGRlbiA9IGZhbHNlO1xuICAgIGNvbnN0IHggPSBNYXRoLm1pbih3aW5kb3cuaW5uZXJXaWR0aCAtIDI2MCwgTWF0aC5tYXgoMTIsIGUuY2xpZW50WCAtIDgwKSk7XG4gICAgY29uc3QgeSA9IE1hdGgubWluKHdpbmRvdy5pbm5lckhlaWdodCAtIDkwLCBlLmNsaWVudFkgKyAxOCk7XG4gICAgdGhpcy5lbC50b29sdGlwLnN0eWxlLmxlZnQgPSBgJHt4fXB4YDtcbiAgICB0aGlzLmVsLnRvb2x0aXAuc3R5bGUudG9wID0gYCR7eX1weGA7XG4gIH1cblxuICBwcml2YXRlIGhpZGVUb29sdGlwKCk6IHZvaWQge1xuICAgIHRoaXMuZWwudG9vbHRpcC5oaWRkZW4gPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuZnguc3RlcChkdCk7XG4gICAgdGhpcy5zdGVwUmVzb2x2aW5nKGR0KTtcbiAgICB0aGlzLmZ4LnJlbmRlcigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3Rlckdsb2JhbEhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIGNvbnN0IGV2YWxSZXMgPSBldmFsdWF0ZVNlbGVjdGlvbihzZWxmLmdldFNlbGVjdGVkQ2FyZHMoKSk7XG4gICAgICAgIGNvbnN0IG1hcHBlZFNjcmVlbjogR2FtZVN0YXRlU25hcHNob3RbJ3NjcmVlbiddID1cbiAgICAgICAgICBzZWxmLnBoYXNlID09PSAndGl0bGUnXG4gICAgICAgICAgICA/ICd0aXRsZSdcbiAgICAgICAgICAgIDogc2VsZi5waGFzZSA9PT0gJ3ZpY3RvcnknIHx8IHNlbGYucGhhc2UgPT09ICdnYW1lb3ZlcidcbiAgICAgICAgICAgICAgPyAnZ2FtZW92ZXInXG4gICAgICAgICAgICAgIDogJ3BsYXlpbmcnO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogbWFwcGVkU2NyZWVuLFxuICAgICAgICAgIHBoYXNlOiBzZWxmLnBoYXNlLFxuICAgICAgICAgIHNjb3JlOiBzZWxmLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBzZWxmLnBsYXlzTGVmdCxcbiAgICAgICAgICByb3VuZDogc2VsZi5yb3VuZCxcbiAgICAgICAgICB0b3RhbFJvdW5kczogMCwgLy8gMCBpbmRpY2F0ZXMgaW5maW5pdGUgcHJvZ3Jlc3Npb25cbiAgICAgICAgICBocDogc2VsZi5lbmVteUhwLFxuICAgICAgICAgIG1heEhwOiBzZWxmLmVuZW15Lm1heEhwLFxuICAgICAgICAgIGNvaW5zOiBzZWxmLmNvaW5zLFxuICAgICAgICAgIGNvbWJvOiBzZWxmLmNvbWJvLFxuICAgICAgICAgIGVuZW15RGVmZW5zZXM6IChzZWxmLmVuZW15LmRlZmVuc2VzID8/IFtdKS5tYXAoKGQpID0+IGQudHlwZSksXG4gICAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgICBoYW5kQ291bnQ6IHNlbGYuaGFuZC5sZW5ndGgsXG4gICAgICAgICAgICBzZWxlY3RlZENvdW50OiBzZWxmLnNlbGVjdGVkSWRzLmxlbmd0aCxcbiAgICAgICAgICAgIGNyYWZ0ZWRWYWx1ZTogZXZhbFJlcy52YWxpZCA/IGV2YWxSZXMudmFsdWUgOiBudWxsLFxuICAgICAgICAgICAgbW9kdWxlQ291bnQ6IHNlbGYubW9kdWxlcy5sZW5ndGgsXG4gICAgICAgICAgICBkaXNjYXJkc0xlZnQ6IHNlbGYuZGlzY2FyZHNMZWZ0LFxuICAgICAgICAgICAgZGVja0NvdW50OiBzZWxmLmRlY2subGVuZ3RoLFxuICAgICAgICAgIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2VsZWN0Q2FyZEluZGV4KGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZWxlY3RDYXJkSW5kZXgoaW5kZXgpO1xuICAgICAgfSxcbiAgICAgIHBsYXlTZWxlY3RlZCgpIHtcbiAgICAgICAgc2VsZi5wbGF5U2VsZWN0ZWQoKTtcbiAgICAgIH0sXG4gICAgICBkaXNjYXJkU2VsZWN0ZWQoKSB7XG4gICAgICAgIHNlbGYuZGlzY2FyZFNlbGVjdGVkKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuY29uc3QgZ2FtZSA9IG5ldyBDaGFsa2JvYXJkQ2lwaGVyR2FtZSgpO1xubGV0IGxhc3RUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG5mdW5jdGlvbiBsb29wKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4xLCBNYXRoLm1heCgwLCAobm93IC0gbGFzdFRpbWUpIC8gMTAwMCkpO1xuICBsYXN0VGltZSA9IG5vdztcbiAgZ2FtZS5zdGVwKGR0KTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxucmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxNQUFNO0FBR1gsaUJBQUssYUFBYTtBQUdsQixpQkFBSyxPQUFPO0FBRVosbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsZ0JBQUksT0FBTyxRQUFRQTtBQUNuQixrQkFBTSxXQUFXLEdBQUc7QUFHcEIsZ0JBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixnQ0FBa0I7QUFBQSxZQUNwQjtBQUVBLGdCQUFJLE9BQU8sUUFBUSxlQUFlLE9BQU8sS0FBSyxPQUFPLEdBQUc7QUFDdEQsbUJBQUssVUFBVTtBQUdmLGtCQUFJLEtBQUssUUFBUTtBQUNmLHVCQUFPO0FBQUEsY0FDVDtBQUdBLGtCQUFJLEtBQUssZUFBZTtBQUN0QixxQkFBSyxXQUFXLEtBQUssZUFBZSxLQUFLQSxRQUFPLElBQUksV0FBVztBQUFBLGNBQ2pFO0FBR0EsdUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxvQkFBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVztBQUU3QixzQkFBSSxNQUFNLEtBQUssT0FBTyxDQUFDLEVBQUUsYUFBYTtBQUd0QywyQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQix3QkFBSSxRQUFRLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU1Qyx3QkFBSSxTQUFTLE1BQU0sT0FBTztBQUN4Qiw0QkFBTSxNQUFNLFNBQVMsTUFBTSxVQUFVO0FBQUEsb0JBQ3ZDO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFFQSxxQkFBTztBQUFBLFlBQ1Q7QUFFQSxtQkFBTyxLQUFLO0FBQUEsVUFDZDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxNQUFNLFNBQVMsT0FBTztBQUNwQixnQkFBSSxPQUFPLFFBQVFBO0FBR25CLGdCQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsZ0NBQWtCO0FBQUEsWUFDcEI7QUFFQSxpQkFBSyxTQUFTO0FBR2QsZ0JBQUksS0FBSyxlQUFlO0FBQ3RCLG1CQUFLLFdBQVcsS0FBSyxlQUFlLFFBQVEsSUFBSSxLQUFLLFNBQVNBLFFBQU8sSUFBSSxXQUFXO0FBQUEsWUFDdEY7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLGtCQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXO0FBRTdCLG9CQUFJLE1BQU0sS0FBSyxPQUFPLENBQUMsRUFBRSxhQUFhO0FBR3RDLHlCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLHNCQUFJLFFBQVEsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRTVDLHNCQUFJLFNBQVMsTUFBTSxPQUFPO0FBQ3hCLDBCQUFNLE1BQU0sUUFBUyxRQUFTLE9BQU8sTUFBTTtBQUFBLGtCQUM3QztBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxtQkFBSyxPQUFPLENBQUMsRUFBRSxLQUFLO0FBQUEsWUFDdEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU8sUUFBUUE7QUFFbkIscUJBQVMsSUFBRSxLQUFLLE9BQU8sU0FBTyxHQUFHLEtBQUcsR0FBRyxLQUFLO0FBQzFDLG1CQUFLLE9BQU8sQ0FBQyxFQUFFLE9BQU87QUFBQSxZQUN4QjtBQUdBLGdCQUFJLEtBQUssaUJBQWlCLEtBQUssT0FBTyxPQUFPLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDM0UsbUJBQUssSUFBSSxNQUFNO0FBQ2YsbUJBQUssTUFBTTtBQUNYLGdDQUFrQjtBQUFBLFlBQ3BCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsb0JBQVEsUUFBUUEsU0FBUSxRQUFRLElBQUksUUFBUSxPQUFPLEVBQUUsQ0FBQztBQUFBLFVBQ3hEO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLFFBQVEsV0FBVztBQUNqQixnQkFBSSxPQUFPLFFBQVFBO0FBR25CLGlCQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxTQUFTLGNBQWM7QUFHeEQsaUJBQUssYUFBYTtBQUdsQixnQkFBSSxDQUFDLEtBQUssZUFBZTtBQUV2QixrQkFBSSxPQUFPLFVBQVUsYUFBYTtBQUNoQyxvQkFBSTtBQUNGLHNCQUFJLE9BQU8sSUFBSSxNQUFNO0FBR3JCLHNCQUFJLE9BQU8sS0FBSyxxQkFBcUIsYUFBYTtBQUNoRCx5QkFBSyxnQkFBZ0I7QUFBQSxrQkFDdkI7QUFBQSxnQkFDRixTQUFRLEdBQUc7QUFDVCx1QkFBSyxVQUFVO0FBQUEsZ0JBQ2pCO0FBQUEsY0FDRixPQUFPO0FBQ0wscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBQUEsWUFDRjtBQUdBLGdCQUFJO0FBQ0Ysa0JBQUksT0FBTyxJQUFJLE1BQU07QUFDckIsa0JBQUksS0FBSyxPQUFPO0FBQ2QscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBQUEsWUFDRixTQUFTLEdBQUc7QUFBQSxZQUFDO0FBR2IsZ0JBQUksQ0FBQyxLQUFLLFNBQVM7QUFDakIsbUJBQUssYUFBYTtBQUFBLFlBQ3BCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLGNBQWMsV0FBVztBQUN2QixnQkFBSSxPQUFPLFFBQVFBO0FBQ25CLGdCQUFJLFlBQVk7QUFHaEIsZ0JBQUk7QUFDRiwwQkFBYSxPQUFPLFVBQVUsY0FBZSxJQUFJLE1BQU0sSUFBSTtBQUFBLFlBQzdELFNBQVMsS0FBSztBQUNaLHFCQUFPO0FBQUEsWUFDVDtBQUVBLGdCQUFJLENBQUMsYUFBYSxPQUFPLFVBQVUsZ0JBQWdCLFlBQVk7QUFDN0QscUJBQU87QUFBQSxZQUNUO0FBRUEsZ0JBQUksV0FBVyxVQUFVLFlBQVksYUFBYSxFQUFFLFFBQVEsUUFBUSxFQUFFO0FBR3RFLGdCQUFJLEtBQUssS0FBSyxhQUFhLEtBQUssV0FBVyxZQUFZO0FBQ3ZELGdCQUFJLGFBQWEsR0FBRyxNQUFNLGFBQWE7QUFDdkMsZ0JBQUksYUFBYyxjQUFjLFNBQVMsV0FBVyxDQUFDLEVBQUUsTUFBTSxHQUFHLEVBQUUsQ0FBQyxHQUFHLEVBQUUsSUFBSTtBQUM1RSxnQkFBSSxjQUFjLEdBQUcsUUFBUSxRQUFRLE1BQU0sTUFBTSxHQUFHLFFBQVEsUUFBUSxNQUFNO0FBQzFFLGdCQUFJLGdCQUFnQixHQUFHLE1BQU0saUJBQWlCO0FBQzlDLGdCQUFJLGNBQWUsZUFBZSxpQkFBaUIsU0FBUyxjQUFjLENBQUMsR0FBRyxFQUFFLElBQUk7QUFFcEYsaUJBQUssVUFBVTtBQUFBLGNBQ2IsS0FBSyxDQUFDLEVBQUUsQ0FBQyxlQUFlLFlBQVksVUFBVSxZQUFZLFlBQVksRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzFGLE1BQU0sQ0FBQyxDQUFDO0FBQUEsY0FDUixNQUFNLENBQUMsQ0FBQyxVQUFVLFlBQVksMEJBQTBCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM1RSxLQUFLLENBQUMsQ0FBQyxVQUFVLFlBQVksNEJBQTRCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RSxLQUFLLENBQUMsQ0FBQyxVQUFVLFlBQVksNEJBQTRCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RSxLQUFLLENBQUMsRUFBRSxVQUFVLFlBQVksdUJBQXVCLEtBQUssVUFBVSxZQUFZLFdBQVcsR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQ2hILEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSxZQUFZLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RCxLQUFLLENBQUMsQ0FBQyxVQUFVLFlBQVksY0FBYyxFQUFFLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDL0QsS0FBSyxDQUFDLEVBQUUsVUFBVSxZQUFZLGNBQWMsS0FBSyxVQUFVLFlBQVksWUFBWSxLQUFLLFVBQVUsWUFBWSxZQUFZLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUMvSSxLQUFLLENBQUMsRUFBRSxVQUFVLFlBQVksY0FBYyxLQUFLLFVBQVUsWUFBWSxZQUFZLEtBQUssVUFBVSxZQUFZLFlBQVksR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQy9JLEtBQUssQ0FBQyxFQUFFLFVBQVUsWUFBWSxjQUFjLEtBQUssVUFBVSxZQUFZLFlBQVksS0FBSyxVQUFVLFlBQVksWUFBWSxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDL0ksTUFBTSxDQUFDLEVBQUUsQ0FBQyxlQUFlLFVBQVUsWUFBWSw2QkFBNkIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQ2hHLE1BQU0sQ0FBQyxFQUFFLENBQUMsZUFBZSxVQUFVLFlBQVksNkJBQTZCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUNoRyxPQUFPLENBQUMsQ0FBQyxVQUFVLFlBQVksMEJBQTBCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RSxNQUFNLENBQUMsRUFBRSxVQUFVLFlBQVksZUFBZSxLQUFLLFVBQVUsWUFBWSxhQUFhLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFBQSxZQUM3RztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsY0FBYyxXQUFXO0FBQ3ZCLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsZ0JBQUksS0FBSyxrQkFBa0IsQ0FBQyxLQUFLLEtBQUs7QUFDcEM7QUFBQSxZQUNGO0FBRUEsaUJBQUssaUJBQWlCO0FBQ3RCLGlCQUFLLGFBQWE7QUFLbEIsZ0JBQUksQ0FBQyxLQUFLLG1CQUFtQixLQUFLLElBQUksZUFBZSxPQUFPO0FBQzFELG1CQUFLLGtCQUFrQjtBQUN2QixtQkFBSyxPQUFPO0FBQUEsWUFDZDtBQUlBLGlCQUFLLGlCQUFpQixLQUFLLElBQUksYUFBYSxHQUFHLEdBQUcsS0FBSztBQUt2RCxnQkFBSSxTQUFTLFNBQVMsR0FBRztBQU92QixxQkFBTyxLQUFLLGdCQUFnQixTQUFTLEtBQUssZUFBZTtBQUN2RCxvQkFBSTtBQUNGLHNCQUFJLFlBQVksSUFBSSxNQUFNO0FBSTFCLDRCQUFVLFlBQVk7QUFHdEIsdUJBQUssbUJBQW1CLFNBQVM7QUFBQSxnQkFDbkMsU0FBU0MsSUFBRztBQUNWLHVCQUFLLFVBQVU7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUdBLHVCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDdkMsb0JBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVc7QUFFN0Isc0JBQUksTUFBTSxLQUFLLE9BQU8sQ0FBQyxFQUFFLGFBQWE7QUFHdEMsMkJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFDL0Isd0JBQUksUUFBUSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFNUMsd0JBQUksU0FBUyxNQUFNLFNBQVMsQ0FBQyxNQUFNLE1BQU0sV0FBVztBQUNsRCw0QkFBTSxNQUFNLFlBQVk7QUFDeEIsNEJBQU0sTUFBTSxLQUFLO0FBQUEsb0JBQ25CO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFHQSxtQkFBSyxZQUFZO0FBR2pCLGtCQUFJLFNBQVMsS0FBSyxJQUFJLG1CQUFtQjtBQUN6QyxxQkFBTyxTQUFTLEtBQUs7QUFDckIscUJBQU8sUUFBUSxLQUFLLElBQUksV0FBVztBQUduQyxrQkFBSSxPQUFPLE9BQU8sVUFBVSxhQUFhO0FBQ3ZDLHVCQUFPLE9BQU8sQ0FBQztBQUFBLGNBQ2pCLE9BQU87QUFDTCx1QkFBTyxNQUFNLENBQUM7QUFBQSxjQUNoQjtBQUdBLGtCQUFJLE9BQU8sS0FBSyxJQUFJLFdBQVcsWUFBWTtBQUN6QyxxQkFBSyxJQUFJLE9BQU87QUFBQSxjQUNsQjtBQUdBLHFCQUFPLFVBQVUsV0FBVztBQUMxQix1QkFBTyxXQUFXLENBQUM7QUFHbkIscUJBQUssaUJBQWlCO0FBR3RCLHlCQUFTLG9CQUFvQixjQUFjLFFBQVEsSUFBSTtBQUN2RCx5QkFBUyxvQkFBb0IsWUFBWSxRQUFRLElBQUk7QUFDckQseUJBQVMsb0JBQW9CLFNBQVMsUUFBUSxJQUFJO0FBQ2xELHlCQUFTLG9CQUFvQixXQUFXLFFBQVEsSUFBSTtBQUdwRCx5QkFBU0MsS0FBRSxHQUFHQSxLQUFFLEtBQUssT0FBTyxRQUFRQSxNQUFLO0FBQ3ZDLHVCQUFLLE9BQU9BLEVBQUMsRUFBRSxNQUFNLFFBQVE7QUFBQSxnQkFDL0I7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLHFCQUFTLGlCQUFpQixjQUFjLFFBQVEsSUFBSTtBQUNwRCxxQkFBUyxpQkFBaUIsWUFBWSxRQUFRLElBQUk7QUFDbEQscUJBQVMsaUJBQWlCLFNBQVMsUUFBUSxJQUFJO0FBQy9DLHFCQUFTLGlCQUFpQixXQUFXLFFBQVEsSUFBSTtBQUVqRCxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxtQkFBbUIsV0FBVztBQUM1QixnQkFBSSxPQUFPLFFBQVFGO0FBR25CLGdCQUFJLEtBQUssZ0JBQWdCLFFBQVE7QUFDL0IscUJBQU8sS0FBSyxnQkFBZ0IsSUFBSTtBQUFBLFlBQ2xDO0FBR0EsZ0JBQUksV0FBVyxJQUFJLE1BQU0sRUFBRSxLQUFLO0FBQ2hDLGdCQUFJLFlBQVksT0FBTyxZQUFZLGdCQUFnQixvQkFBb0IsV0FBVyxPQUFPLFNBQVMsU0FBUyxhQUFhO0FBQ3RILHVCQUFTLE1BQU0sV0FBVztBQUN4Qix3QkFBUSxLQUFLLHdFQUF3RTtBQUFBLGNBQ3ZGLENBQUM7QUFBQSxZQUNIO0FBRUEsbUJBQU8sSUFBSSxNQUFNO0FBQUEsVUFDbkI7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsb0JBQW9CLFNBQVNHLFFBQU87QUFDbEMsZ0JBQUksT0FBTyxRQUFRSDtBQUduQixnQkFBSUcsT0FBTSxXQUFXO0FBQ25CLG1CQUFLLGdCQUFnQixLQUFLQSxNQUFLO0FBQUEsWUFDakM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxjQUFjLFdBQVc7QUFDdkIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLENBQUMsS0FBSyxlQUFlLENBQUMsS0FBSyxPQUFPLE9BQU8sS0FBSyxJQUFJLFlBQVksZUFBZSxDQUFDSCxRQUFPLGVBQWU7QUFDdEc7QUFBQSxZQUNGO0FBR0EscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxrQkFBSSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVc7QUFDNUIseUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLENBQUMsRUFBRSxRQUFRLFFBQVEsS0FBSztBQUNsRCxzQkFBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUUsUUFBUSxDQUFDLEVBQUUsU0FBUztBQUN0QywyQkFBTztBQUFBLGtCQUNUO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLEtBQUssZUFBZTtBQUN0QiwyQkFBYSxLQUFLLGFBQWE7QUFBQSxZQUNqQztBQUdBLGlCQUFLLGdCQUFnQixXQUFXLFdBQVc7QUFDekMsa0JBQUksQ0FBQyxLQUFLLGFBQWE7QUFDckI7QUFBQSxjQUNGO0FBRUEsbUJBQUssZ0JBQWdCO0FBQ3JCLG1CQUFLLFFBQVE7QUFHYixrQkFBSSxtQkFBbUIsV0FBVztBQUNoQyxxQkFBSyxRQUFRO0FBRWIsb0JBQUksS0FBSyxxQkFBcUI7QUFDNUIseUJBQU8sS0FBSztBQUNaLHVCQUFLLFlBQVk7QUFBQSxnQkFDbkI7QUFBQSxjQUNGO0FBSUEsbUJBQUssSUFBSSxRQUFRLEVBQUUsS0FBSyxrQkFBa0IsZ0JBQWdCO0FBQUEsWUFDNUQsR0FBRyxHQUFLO0FBRVIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLGFBQWEsV0FBVztBQUN0QixnQkFBSSxPQUFPO0FBRVgsZ0JBQUksQ0FBQyxLQUFLLE9BQU8sT0FBTyxLQUFLLElBQUksV0FBVyxlQUFlLENBQUNBLFFBQU8sZUFBZTtBQUNoRjtBQUFBLFlBQ0Y7QUFFQSxnQkFBSSxLQUFLLFVBQVUsYUFBYSxLQUFLLElBQUksVUFBVSxpQkFBaUIsS0FBSyxlQUFlO0FBQ3RGLDJCQUFhLEtBQUssYUFBYTtBQUMvQixtQkFBSyxnQkFBZ0I7QUFBQSxZQUN2QixXQUFXLEtBQUssVUFBVSxlQUFlLEtBQUssVUFBVSxhQUFhLEtBQUssSUFBSSxVQUFVLGVBQWU7QUFDckcsbUJBQUssSUFBSSxPQUFPLEVBQUUsS0FBSyxXQUFXO0FBQ2hDLHFCQUFLLFFBQVE7QUFHYix5QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLHVCQUFLLE9BQU8sQ0FBQyxFQUFFLE1BQU0sUUFBUTtBQUFBLGdCQUMvQjtBQUFBLGNBQ0YsQ0FBQztBQUVELGtCQUFJLEtBQUssZUFBZTtBQUN0Qiw2QkFBYSxLQUFLLGFBQWE7QUFDL0IscUJBQUssZ0JBQWdCO0FBQUEsY0FDdkI7QUFBQSxZQUNGLFdBQVcsS0FBSyxVQUFVLGNBQWM7QUFDdEMsbUJBQUssc0JBQXNCO0FBQUEsWUFDN0I7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBR0EsWUFBSUEsVUFBUyxJQUFJRCxjQUFhO0FBUzlCLFlBQUlLLFFBQU8sU0FBUyxHQUFHO0FBQ3JCLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxFQUFFLE9BQU8sRUFBRSxJQUFJLFdBQVcsR0FBRztBQUNoQyxvQkFBUSxNQUFNLDREQUE0RDtBQUMxRTtBQUFBLFVBQ0Y7QUFFQSxlQUFLLEtBQUssQ0FBQztBQUFBLFFBQ2I7QUFDQSxRQUFBQSxNQUFLLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNZixNQUFNLFNBQVMsR0FBRztBQUNoQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksQ0FBQ0osUUFBTyxLQUFLO0FBQ2YsZ0NBQWtCO0FBQUEsWUFDcEI7QUFHQSxpQkFBSyxZQUFZLEVBQUUsWUFBWTtBQUMvQixpQkFBSyxVQUFXLE9BQU8sRUFBRSxXQUFXLFdBQVksRUFBRSxTQUFTLENBQUMsRUFBRSxNQUFNO0FBQ3BFLGlCQUFLLFNBQVMsRUFBRSxTQUFTO0FBQ3pCLGlCQUFLLFNBQVMsRUFBRSxRQUFRO0FBQ3hCLGlCQUFLLFFBQVEsRUFBRSxRQUFRO0FBQ3ZCLGlCQUFLLFFBQVEsRUFBRSxRQUFRO0FBQ3ZCLGlCQUFLLFdBQVksT0FBTyxFQUFFLFlBQVksYUFBYSxFQUFFLFlBQVksYUFBYyxFQUFFLFVBQVU7QUFDM0YsaUJBQUssUUFBUSxFQUFFLFFBQVE7QUFDdkIsaUJBQUssVUFBVSxFQUFFLFVBQVUsQ0FBQztBQUM1QixpQkFBSyxPQUFRLE9BQU8sRUFBRSxRQUFRLFdBQVksRUFBRSxNQUFNLENBQUMsRUFBRSxHQUFHO0FBQ3hELGlCQUFLLFVBQVUsRUFBRSxXQUFXLFNBQVksRUFBRSxTQUFTO0FBQ25ELGlCQUFLLE9BQU87QUFBQSxjQUNWLFFBQVEsRUFBRSxPQUFPLEVBQUUsSUFBSSxTQUFTLEVBQUUsSUFBSSxTQUFTO0FBQUEsY0FDL0MsU0FBUyxFQUFFLE9BQU8sRUFBRSxJQUFJLFVBQVUsRUFBRSxJQUFJLFVBQVU7QUFBQSxjQUNsRCxpQkFBaUIsRUFBRSxPQUFPLEVBQUUsSUFBSSxrQkFBa0IsRUFBRSxJQUFJLGtCQUFrQjtBQUFBLFlBQzVFO0FBR0EsaUJBQUssWUFBWTtBQUNqQixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLGFBQWEsQ0FBQztBQUNuQixpQkFBSyxTQUFTLENBQUM7QUFDZixpQkFBSyxZQUFZO0FBR2pCLGlCQUFLLFNBQVMsRUFBRSxRQUFRLENBQUMsRUFBQyxJQUFJLEVBQUUsTUFBSyxDQUFDLElBQUksQ0FBQztBQUMzQyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLGVBQWUsRUFBRSxjQUFjLENBQUMsRUFBQyxJQUFJLEVBQUUsWUFBVyxDQUFDLElBQUksQ0FBQztBQUM3RCxpQkFBSyxlQUFlLEVBQUUsY0FBYyxDQUFDLEVBQUMsSUFBSSxFQUFFLFlBQVcsQ0FBQyxJQUFJLENBQUM7QUFDN0QsaUJBQUssV0FBVyxFQUFFLFVBQVUsQ0FBQyxFQUFDLElBQUksRUFBRSxRQUFPLENBQUMsSUFBSSxDQUFDO0FBQ2pELGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLFlBQVksRUFBRSxXQUFXLENBQUMsRUFBQyxJQUFJLEVBQUUsU0FBUSxDQUFDLElBQUksQ0FBQztBQUNwRCxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLFlBQVksRUFBRSxXQUFXLENBQUMsRUFBQyxJQUFJLEVBQUUsU0FBUSxDQUFDLElBQUksQ0FBQztBQUNwRCxpQkFBSyxZQUFZLENBQUM7QUFHbEIsaUJBQUssWUFBWUEsUUFBTyxpQkFBaUIsQ0FBQyxLQUFLO0FBRy9DLGdCQUFJLE9BQU9BLFFBQU8sUUFBUSxlQUFlQSxRQUFPLE9BQU9BLFFBQU8sWUFBWTtBQUN4RSxjQUFBQSxRQUFPLGFBQWE7QUFBQSxZQUN0QjtBQUdBLFlBQUFBLFFBQU8sT0FBTyxLQUFLLElBQUk7QUFHdkIsZ0JBQUksS0FBSyxXQUFXO0FBQ2xCLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSztBQUFBLGdCQUNaO0FBQUEsY0FDRixDQUFDO0FBQUEsWUFDSDtBQUdBLGdCQUFJLEtBQUssWUFBWSxLQUFLLGFBQWEsUUFBUTtBQUM3QyxtQkFBSyxLQUFLO0FBQUEsWUFDWjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTTtBQUdWLGdCQUFJQSxRQUFPLFNBQVM7QUFDbEIsbUJBQUssTUFBTSxhQUFhLE1BQU0sbUJBQW1CO0FBQ2pEO0FBQUEsWUFDRjtBQUdBLGdCQUFJLE9BQU8sS0FBSyxTQUFTLFVBQVU7QUFDakMsbUJBQUssT0FBTyxDQUFDLEtBQUssSUFBSTtBQUFBLFlBQ3hCO0FBR0EscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxLQUFLLFFBQVEsS0FBSztBQUNyQyxrQkFBSSxLQUFLO0FBRVQsa0JBQUksS0FBSyxXQUFXLEtBQUssUUFBUSxDQUFDLEdBQUc7QUFFbkMsc0JBQU0sS0FBSyxRQUFRLENBQUM7QUFBQSxjQUN0QixPQUFPO0FBRUwsc0JBQU0sS0FBSyxLQUFLLENBQUM7QUFDakIsb0JBQUksT0FBTyxRQUFRLFVBQVU7QUFDM0IsdUJBQUssTUFBTSxhQUFhLE1BQU0sd0RBQXdEO0FBQ3RGO0FBQUEsZ0JBQ0Y7QUFHQSxzQkFBTSwwQkFBMEIsS0FBSyxHQUFHO0FBQ3hDLG9CQUFJLENBQUMsS0FBSztBQUNSLHdCQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDO0FBQUEsZ0JBQzlDO0FBRUEsb0JBQUksS0FBSztBQUNQLHdCQUFNLElBQUksQ0FBQyxFQUFFLFlBQVk7QUFBQSxnQkFDM0I7QUFBQSxjQUNGO0FBR0Esa0JBQUksQ0FBQyxLQUFLO0FBQ1Isd0JBQVEsS0FBSyw0RkFBNEY7QUFBQSxjQUMzRztBQUdBLGtCQUFJLE9BQU9BLFFBQU8sT0FBTyxHQUFHLEdBQUc7QUFDN0Isc0JBQU0sS0FBSyxLQUFLLENBQUM7QUFDakI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLENBQUMsS0FBSztBQUNSLG1CQUFLLE1BQU0sYUFBYSxNQUFNLDhDQUE4QztBQUM1RTtBQUFBLFlBQ0Y7QUFFQSxpQkFBSyxPQUFPO0FBQ1osaUJBQUssU0FBUztBQUlkLGdCQUFJLE9BQU8sU0FBUyxhQUFhLFlBQVksSUFBSSxNQUFNLEdBQUcsQ0FBQyxNQUFNLFNBQVM7QUFDeEUsbUJBQUssU0FBUztBQUNkLG1CQUFLLFlBQVk7QUFBQSxZQUNuQjtBQUdBLGdCQUFJSyxPQUFNLElBQUk7QUFHZCxnQkFBSSxLQUFLLFdBQVc7QUFDbEIseUJBQVcsSUFBSTtBQUFBLFlBQ2pCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxNQUFNLFNBQVMsUUFBUSxVQUFVO0FBQy9CLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxLQUFLO0FBR1QsZ0JBQUksT0FBTyxXQUFXLFVBQVU7QUFDOUIsbUJBQUs7QUFDTCx1QkFBUztBQUFBLFlBQ1gsV0FBVyxPQUFPLFdBQVcsWUFBWSxLQUFLLFdBQVcsWUFBWSxDQUFDLEtBQUssUUFBUSxNQUFNLEdBQUc7QUFFMUYscUJBQU87QUFBQSxZQUNULFdBQVcsT0FBTyxXQUFXLGFBQWE7QUFFeEMsdUJBQVM7QUFJVCxrQkFBSSxDQUFDLEtBQUssV0FBVztBQUNuQixvQkFBSSxNQUFNO0FBQ1YseUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUN4QyxzQkFBSSxLQUFLLFFBQVEsQ0FBQyxFQUFFLFdBQVcsQ0FBQyxLQUFLLFFBQVEsQ0FBQyxFQUFFLFFBQVE7QUFDdEQ7QUFDQSx5QkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQUEsa0JBQ3ZCO0FBQUEsZ0JBQ0Y7QUFFQSxvQkFBSSxRQUFRLEdBQUc7QUFDYiwyQkFBUztBQUFBLGdCQUNYLE9BQU87QUFDTCx1QkFBSztBQUFBLGdCQUNQO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFHQSxnQkFBSSxRQUFRLEtBQUssS0FBSyxXQUFXLEVBQUUsSUFBSSxLQUFLLGVBQWU7QUFHM0QsZ0JBQUksQ0FBQyxPQUFPO0FBQ1YscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksTUFBTSxDQUFDLFFBQVE7QUFDakIsdUJBQVMsTUFBTSxXQUFXO0FBQUEsWUFDNUI7QUFLQSxnQkFBSSxLQUFLLFdBQVcsVUFBVTtBQUU1QixvQkFBTSxVQUFVO0FBR2hCLG9CQUFNLFNBQVM7QUFHZixrQkFBSSxVQUFVLE1BQU07QUFDcEIsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE9BQU87QUFBQSxnQkFDbkI7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxNQUFNLENBQUMsTUFBTSxTQUFTO0FBRXhCLGtCQUFJLENBQUMsVUFBVTtBQUNiLHFCQUFLLFdBQVcsTUFBTTtBQUFBLGNBQ3hCO0FBRUEscUJBQU8sTUFBTTtBQUFBLFlBQ2Y7QUFHQSxnQkFBSSxLQUFLLFdBQVc7QUFDbEIsY0FBQUwsUUFBTyxZQUFZO0FBQUEsWUFDckI7QUFHQSxnQkFBSSxPQUFPLEtBQUssSUFBSSxHQUFHLE1BQU0sUUFBUSxJQUFJLE1BQU0sUUFBUSxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsSUFBSSxHQUFJO0FBQ3JGLGdCQUFJLFdBQVcsS0FBSyxJQUFJLElBQUssS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLElBQUksS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLEtBQUssTUFBUSxJQUFJO0FBQzlGLGdCQUFJLFVBQVcsV0FBVyxNQUFRLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFDdEQsZ0JBQUksUUFBUSxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsSUFBSTtBQUN0QyxnQkFBSSxRQUFRLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxJQUFJLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxLQUFLO0FBQ2pFLGtCQUFNLFVBQVU7QUFJaEIsa0JBQU0sU0FBUztBQUdmLGdCQUFJLFlBQVksV0FBVztBQUN6QixvQkFBTSxVQUFVO0FBQ2hCLG9CQUFNLFFBQVE7QUFDZCxvQkFBTSxTQUFTO0FBQ2Ysb0JBQU0sUUFBUTtBQUNkLG9CQUFNLFFBQVEsQ0FBQyxFQUFFLE1BQU0sU0FBUyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUM7QUFBQSxZQUN4RDtBQUdBLGdCQUFJLFFBQVEsTUFBTTtBQUNoQixtQkFBSyxPQUFPLEtBQUs7QUFDakI7QUFBQSxZQUNGO0FBR0EsZ0JBQUksT0FBTyxNQUFNO0FBQ2pCLGdCQUFJLEtBQUssV0FBVztBQUVsQixrQkFBSSxlQUFlLFdBQVc7QUFDNUIscUJBQUssWUFBWTtBQUNqQiwwQkFBVTtBQUNWLHFCQUFLLGVBQWUsS0FBSztBQUd6QixvQkFBSSxNQUFPLE1BQU0sVUFBVSxLQUFLLFNBQVUsSUFBSSxNQUFNO0FBQ3BELHFCQUFLLEtBQUssZUFBZSxLQUFLQSxRQUFPLElBQUksV0FBVztBQUNwRCxzQkFBTSxhQUFhQSxRQUFPLElBQUk7QUFHOUIsb0JBQUksT0FBTyxLQUFLLGFBQWEsVUFBVSxhQUFhO0FBQ2xELHdCQUFNLFFBQVEsS0FBSyxhQUFhLFlBQVksR0FBRyxNQUFNLEtBQUssSUFBSSxLQUFLLGFBQWEsWUFBWSxHQUFHLE1BQU0sUUFBUTtBQUFBLGdCQUMvRyxPQUFPO0FBQ0wsd0JBQU0sUUFBUSxLQUFLLGFBQWEsTUFBTSxHQUFHLE1BQU0sS0FBSyxJQUFJLEtBQUssYUFBYSxNQUFNLEdBQUcsTUFBTSxRQUFRO0FBQUEsZ0JBQ25HO0FBR0Esb0JBQUksWUFBWSxVQUFVO0FBQ3hCLHVCQUFLLFdBQVcsTUFBTSxHQUFHLElBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxPQUFPO0FBQUEsZ0JBQ2hGO0FBRUEsb0JBQUksQ0FBQyxVQUFVO0FBQ2IsNkJBQVcsV0FBVztBQUNwQix5QkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQzVCLHlCQUFLLFdBQVc7QUFBQSxrQkFDbEIsR0FBRyxDQUFDO0FBQUEsZ0JBQ047QUFBQSxjQUNGO0FBRUEsa0JBQUlBLFFBQU8sVUFBVSxhQUFhQSxRQUFPLElBQUksVUFBVSxlQUFlO0FBQ3BFLDZCQUFhO0FBQUEsY0FDZixPQUFPO0FBQ0wscUJBQUssWUFBWTtBQUdqQixxQkFBSyxLQUFLLFVBQVUsWUFBWTtBQUdoQyxxQkFBSyxZQUFZLE1BQU0sR0FBRztBQUFBLGNBQzVCO0FBQUEsWUFDRixPQUFPO0FBRUwsa0JBQUksWUFBWSxXQUFXO0FBQ3pCLHFCQUFLLGNBQWM7QUFDbkIscUJBQUssUUFBUSxNQUFNLFVBQVUsS0FBSyxVQUFVQSxRQUFPLFVBQVUsS0FBSztBQUNsRSxxQkFBSyxTQUFTLE1BQU0sVUFBVUEsUUFBTyxPQUFPO0FBQzVDLHFCQUFLLGVBQWUsTUFBTTtBQUcxQixvQkFBSTtBQUNGLHNCQUFJLE9BQU8sS0FBSyxLQUFLO0FBR3JCLHNCQUFJLFFBQVEsT0FBTyxZQUFZLGdCQUFnQixnQkFBZ0IsV0FBVyxPQUFPLEtBQUssU0FBUyxhQUFhO0FBRTFHLHlCQUFLLFlBQVk7QUFHakIsOEJBQVU7QUFHVix5QkFDRyxLQUFLLFdBQVc7QUFDZiwyQkFBSyxZQUFZO0FBQ2pCLDJCQUFLLFlBQVk7QUFDakIsMEJBQUksQ0FBQyxVQUFVO0FBQ2IsNkJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLHNCQUM5QixPQUFPO0FBQ0wsNkJBQUssV0FBVztBQUFBLHNCQUNsQjtBQUFBLG9CQUNGLENBQUMsRUFDQSxNQUFNLFdBQVc7QUFDaEIsMkJBQUssWUFBWTtBQUNqQiwyQkFBSyxNQUFNLGFBQWEsTUFBTSxLQUFLLDZJQUMrQztBQUdsRiw0QkFBTSxTQUFTO0FBQ2YsNEJBQU0sVUFBVTtBQUFBLG9CQUNsQixDQUFDO0FBQUEsa0JBQ0wsV0FBVyxDQUFDLFVBQVU7QUFDcEIseUJBQUssWUFBWTtBQUNqQiw4QkFBVTtBQUNWLHlCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxrQkFDOUI7QUFHQSx1QkFBSyxlQUFlLE1BQU07QUFHMUIsc0JBQUksS0FBSyxRQUFRO0FBQ2YseUJBQUssTUFBTSxhQUFhLE1BQU0sS0FBSyw2SUFDK0M7QUFDbEY7QUFBQSxrQkFDRjtBQUdBLHNCQUFJLFdBQVcsZUFBZSxNQUFNLE9BQU87QUFDekMseUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLE9BQU87QUFBQSxrQkFDaEYsT0FBTztBQUNMLHlCQUFLLFdBQVcsTUFBTSxHQUFHLElBQUksV0FBVztBQUV0QywyQkFBSyxPQUFPLEtBQUs7QUFHakIsMkJBQUssb0JBQW9CLFNBQVMsS0FBSyxXQUFXLE1BQU0sR0FBRyxHQUFHLEtBQUs7QUFBQSxvQkFDckU7QUFDQSx5QkFBSyxpQkFBaUIsU0FBUyxLQUFLLFdBQVcsTUFBTSxHQUFHLEdBQUcsS0FBSztBQUFBLGtCQUNsRTtBQUFBLGdCQUNGLFNBQVMsS0FBSztBQUNaLHVCQUFLLE1BQU0sYUFBYSxNQUFNLEtBQUssR0FBRztBQUFBLGdCQUN4QztBQUFBLGNBQ0Y7QUFHQSxrQkFBSSxLQUFLLFFBQVEsMEZBQTBGO0FBQ3pHLHFCQUFLLE1BQU0sS0FBSztBQUNoQixxQkFBSyxLQUFLO0FBQUEsY0FDWjtBQUdBLGtCQUFJLHFCQUFzQixVQUFVLE9BQU8sVUFBWSxDQUFDLEtBQUssY0FBY0EsUUFBTyxXQUFXO0FBQzdGLGtCQUFJLEtBQUssY0FBYyxLQUFLLG9CQUFvQjtBQUM5QywwQkFBVTtBQUFBLGNBQ1osT0FBTztBQUNMLHFCQUFLLFlBQVk7QUFDakIscUJBQUssU0FBUztBQUVkLG9CQUFJLFdBQVcsV0FBVztBQUN4Qix1QkFBSyxTQUFTO0FBR2QsNEJBQVU7QUFHVix1QkFBSyxvQkFBb0JBLFFBQU8sZUFBZSxVQUFVLEtBQUs7QUFBQSxnQkFDaEU7QUFDQSxxQkFBSyxpQkFBaUJBLFFBQU8sZUFBZSxVQUFVLEtBQUs7QUFHM0QscUJBQUssWUFBWSxNQUFNLEdBQUc7QUFBQSxjQUM1QjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTyxNQUFNO0FBQUEsVUFDZjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLE9BQU8sU0FBUyxJQUFJO0FBQ2xCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxLQUFLLFdBQVcsWUFBWSxLQUFLLFdBQVc7QUFDOUMsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxNQUFNLEVBQUU7QUFBQSxnQkFDZjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFFOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsbUJBQUssWUFBWSxJQUFJLENBQUMsQ0FBQztBQUd2QixrQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxrQkFBSSxTQUFTLENBQUMsTUFBTSxTQUFTO0FBRTNCLHNCQUFNLFFBQVEsS0FBSyxLQUFLLElBQUksQ0FBQyxDQUFDO0FBQzlCLHNCQUFNLFlBQVk7QUFDbEIsc0JBQU0sVUFBVTtBQUdoQixxQkFBSyxVQUFVLElBQUksQ0FBQyxDQUFDO0FBRXJCLG9CQUFJLE1BQU0sT0FBTztBQUNmLHNCQUFJLEtBQUssV0FBVztBQUVsQix3QkFBSSxDQUFDLE1BQU0sTUFBTSxjQUFjO0FBQzdCO0FBQUEsb0JBQ0Y7QUFFQSx3QkFBSSxPQUFPLE1BQU0sTUFBTSxhQUFhLFNBQVMsYUFBYTtBQUN4RCw0QkFBTSxNQUFNLGFBQWEsUUFBUSxDQUFDO0FBQUEsb0JBQ3BDLE9BQU87QUFDTCw0QkFBTSxNQUFNLGFBQWEsS0FBSyxDQUFDO0FBQUEsb0JBQ2pDO0FBR0EseUJBQUssYUFBYSxNQUFNLEtBQUs7QUFBQSxrQkFDL0IsV0FBVyxDQUFDLE1BQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sYUFBYSxVQUFVO0FBQzVFLDBCQUFNLE1BQU0sTUFBTTtBQUFBLGtCQUNwQjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUdBLGtCQUFJLENBQUMsVUFBVSxDQUFDLEdBQUc7QUFDakIscUJBQUssTUFBTSxTQUFTLFFBQVEsTUFBTSxNQUFNLElBQUk7QUFBQSxjQUM5QztBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVFBLE1BQU0sU0FBUyxJQUFJLFVBQVU7QUFDM0IsZ0JBQUksT0FBTztBQUdYLGdCQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssV0FBVztBQUM5QyxtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLEtBQUssRUFBRTtBQUFBLGdCQUNkO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUU5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixtQkFBSyxZQUFZLElBQUksQ0FBQyxDQUFDO0FBR3ZCLGtCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRWxDLGtCQUFJLE9BQU87QUFFVCxzQkFBTSxRQUFRLE1BQU0sVUFBVTtBQUM5QixzQkFBTSxZQUFZO0FBQ2xCLHNCQUFNLFVBQVU7QUFDaEIsc0JBQU0sU0FBUztBQUdmLHFCQUFLLFVBQVUsSUFBSSxDQUFDLENBQUM7QUFFckIsb0JBQUksTUFBTSxPQUFPO0FBQ2Ysc0JBQUksS0FBSyxXQUFXO0FBRWxCLHdCQUFJLE1BQU0sTUFBTSxjQUFjO0FBQzVCLDBCQUFJLE9BQU8sTUFBTSxNQUFNLGFBQWEsU0FBUyxhQUFhO0FBQ3hELDhCQUFNLE1BQU0sYUFBYSxRQUFRLENBQUM7QUFBQSxzQkFDcEMsT0FBTztBQUNMLDhCQUFNLE1BQU0sYUFBYSxLQUFLLENBQUM7QUFBQSxzQkFDakM7QUFHQSwyQkFBSyxhQUFhLE1BQU0sS0FBSztBQUFBLG9CQUMvQjtBQUFBLGtCQUNGLFdBQVcsQ0FBQyxNQUFNLE1BQU0sTUFBTSxRQUFRLEtBQUssTUFBTSxNQUFNLGFBQWEsVUFBVTtBQUM1RSwwQkFBTSxNQUFNLGNBQWMsTUFBTSxVQUFVO0FBQzFDLDBCQUFNLE1BQU0sTUFBTTtBQUdsQix3QkFBSSxNQUFNLE1BQU0sYUFBYSxVQUFVO0FBQ3JDLDJCQUFLLFlBQVksTUFBTSxLQUFLO0FBQUEsb0JBQzlCO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUVBLG9CQUFJLENBQUMsVUFBVTtBQUNiLHVCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxnQkFDOUI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsTUFBTSxTQUFTLE9BQU8sSUFBSTtBQUN4QixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksS0FBSyxXQUFXLFlBQVcsS0FBSyxXQUFXO0FBQzdDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxPQUFPLEVBQUU7QUFBQSxnQkFDckI7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixrQkFBSSxPQUFPLFVBQVUsV0FBVztBQUM5QixxQkFBSyxTQUFTO0FBQUEsY0FDaEIsT0FBTztBQUNMLHVCQUFPLEtBQUs7QUFBQSxjQUNkO0FBQUEsWUFDRjtBQUdBLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFFOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0Isa0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsa0JBQUksT0FBTztBQUNULHNCQUFNLFNBQVM7QUFHZixvQkFBSSxNQUFNLFdBQVc7QUFDbkIsdUJBQUssVUFBVSxNQUFNLEdBQUc7QUFBQSxnQkFDMUI7QUFFQSxvQkFBSSxLQUFLLGFBQWEsTUFBTSxPQUFPO0FBQ2pDLHdCQUFNLE1BQU0sS0FBSyxlQUFlLFFBQVEsSUFBSSxNQUFNLFNBQVNBLFFBQU8sSUFBSSxXQUFXO0FBQUEsZ0JBQ25GLFdBQVcsTUFBTSxPQUFPO0FBQ3RCLHdCQUFNLE1BQU0sUUFBUUEsUUFBTyxTQUFTLE9BQU87QUFBQSxnQkFDN0M7QUFFQSxxQkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQUEsY0FDOUI7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksS0FBSztBQUdULGdCQUFJLEtBQUssV0FBVyxHQUFHO0FBRXJCLHFCQUFPLEtBQUs7QUFBQSxZQUNkLFdBQVcsS0FBSyxXQUFXLEtBQUssS0FBSyxXQUFXLEtBQUssT0FBTyxLQUFLLENBQUMsTUFBTSxhQUFhO0FBRW5GLGtCQUFJLE1BQU0sS0FBSyxhQUFhO0FBQzVCLGtCQUFJLFFBQVEsSUFBSSxRQUFRLEtBQUssQ0FBQyxDQUFDO0FBQy9CLGtCQUFJLFNBQVMsR0FBRztBQUNkLHFCQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLGNBQzNCLE9BQU87QUFDTCxzQkFBTSxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQUEsY0FDMUI7QUFBQSxZQUNGLFdBQVcsS0FBSyxVQUFVLEdBQUc7QUFDM0Isb0JBQU0sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUN4QixtQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxZQUMzQjtBQUdBLGdCQUFJO0FBQ0osZ0JBQUksT0FBTyxRQUFRLGVBQWUsT0FBTyxLQUFLLE9BQU8sR0FBRztBQUV0RCxrQkFBSSxLQUFLLFdBQVcsWUFBVyxLQUFLLFdBQVc7QUFDN0MscUJBQUssT0FBTyxLQUFLO0FBQUEsa0JBQ2YsT0FBTztBQUFBLGtCQUNQLFFBQVEsV0FBVztBQUNqQix5QkFBSyxPQUFPLE1BQU0sTUFBTSxJQUFJO0FBQUEsa0JBQzlCO0FBQUEsZ0JBQ0YsQ0FBQztBQUVELHVCQUFPO0FBQUEsY0FDVDtBQUdBLGtCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLHFCQUFLLFVBQVU7QUFBQSxjQUNqQjtBQUdBLG1CQUFLLEtBQUssYUFBYSxFQUFFO0FBQ3pCLHVCQUFTLElBQUUsR0FBRyxJQUFFLEdBQUcsUUFBUSxLQUFLO0FBRTlCLHdCQUFRLEtBQUssV0FBVyxHQUFHLENBQUMsQ0FBQztBQUU3QixvQkFBSSxPQUFPO0FBQ1Qsd0JBQU0sVUFBVTtBQUdoQixzQkFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHO0FBQ1oseUJBQUssVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLGtCQUN0QjtBQUVBLHNCQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsQ0FBQyxNQUFNLFFBQVE7QUFDbEQsMEJBQU0sTUFBTSxLQUFLLGVBQWUsS0FBS0EsUUFBTyxJQUFJLFdBQVc7QUFBQSxrQkFDN0QsV0FBVyxNQUFNLFNBQVMsQ0FBQyxNQUFNLFFBQVE7QUFDdkMsMEJBQU0sTUFBTSxTQUFTLE1BQU1BLFFBQU8sT0FBTztBQUFBLGtCQUMzQztBQUVBLHVCQUFLLE1BQU0sVUFBVSxNQUFNLEdBQUc7QUFBQSxnQkFDaEM7QUFBQSxjQUNGO0FBQUEsWUFDRixPQUFPO0FBQ0wsc0JBQVEsS0FBSyxLQUFLLFdBQVcsRUFBRSxJQUFJLEtBQUssUUFBUSxDQUFDO0FBQ2pELHFCQUFPLFFBQVEsTUFBTSxVQUFVO0FBQUEsWUFDakM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxNQUFNLFNBQVMsTUFBTSxJQUFJLEtBQUssSUFBSTtBQUNoQyxnQkFBSSxPQUFPO0FBR1gsZ0JBQUksS0FBSyxXQUFXLFlBQVksS0FBSyxXQUFXO0FBQzlDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxNQUFNLElBQUksS0FBSyxFQUFFO0FBQUEsZ0JBQzdCO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsbUJBQU8sS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLFdBQVcsSUFBSSxDQUFDLEdBQUcsQ0FBQztBQUNoRCxpQkFBSyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsV0FBVyxFQUFFLENBQUMsR0FBRyxDQUFDO0FBQzVDLGtCQUFNLFdBQVcsR0FBRztBQUdwQixpQkFBSyxPQUFPLE1BQU0sRUFBRTtBQUdwQixnQkFBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLHFCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBRS9CLGtCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBR2xDLGtCQUFJLE9BQU87QUFFVCxvQkFBSSxDQUFDLElBQUk7QUFDUCx1QkFBSyxVQUFVLElBQUksQ0FBQyxDQUFDO0FBQUEsZ0JBQ3ZCO0FBR0Esb0JBQUksS0FBSyxhQUFhLENBQUMsTUFBTSxRQUFRO0FBQ25DLHNCQUFJLGNBQWNBLFFBQU8sSUFBSTtBQUM3QixzQkFBSSxNQUFNLGNBQWUsTUFBTTtBQUMvQix3QkFBTSxVQUFVO0FBQ2hCLHdCQUFNLE1BQU0sS0FBSyxlQUFlLE1BQU0sV0FBVztBQUNqRCx3QkFBTSxNQUFNLEtBQUssd0JBQXdCLElBQUksR0FBRztBQUFBLGdCQUNsRDtBQUVBLHFCQUFLLG1CQUFtQixPQUFPLE1BQU0sSUFBSSxLQUFLLElBQUksQ0FBQyxHQUFHLE9BQU8sT0FBTyxXQUFXO0FBQUEsY0FDakY7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFXQSxvQkFBb0IsU0FBUyxPQUFPLE1BQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM5RCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTTtBQUNWLGdCQUFJLE9BQU8sS0FBSztBQUNoQixnQkFBSSxRQUFRLEtBQUssSUFBSSxPQUFPLElBQUk7QUFDaEMsZ0JBQUksVUFBVSxLQUFLLElBQUksR0FBSSxRQUFRLElBQUssTUFBTSxRQUFRLEdBQUc7QUFDekQsZ0JBQUksV0FBVyxLQUFLLElBQUk7QUFHeEIsa0JBQU0sVUFBVTtBQUdoQixrQkFBTSxZQUFZLFlBQVksV0FBVztBQUV2QyxrQkFBSSxRQUFRLEtBQUssSUFBSSxJQUFJLFlBQVk7QUFDckMseUJBQVcsS0FBSyxJQUFJO0FBQ3BCLHFCQUFPLE9BQU87QUFHZCxvQkFBTSxLQUFLLE1BQU0sTUFBTSxHQUFHLElBQUk7QUFHOUIsa0JBQUksT0FBTyxHQUFHO0FBQ1osc0JBQU0sS0FBSyxJQUFJLElBQUksR0FBRztBQUFBLGNBQ3hCLE9BQU87QUFDTCxzQkFBTSxLQUFLLElBQUksSUFBSSxHQUFHO0FBQUEsY0FDeEI7QUFHQSxrQkFBSSxLQUFLLFdBQVc7QUFDbEIsc0JBQU0sVUFBVTtBQUFBLGNBQ2xCLE9BQU87QUFDTCxxQkFBSyxPQUFPLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxjQUNsQztBQUdBLGtCQUFJLFNBQVM7QUFDWCxxQkFBSyxVQUFVO0FBQUEsY0FDakI7QUFHQSxrQkFBSyxLQUFLLFFBQVEsT0FBTyxNQUFRLEtBQUssUUFBUSxPQUFPLElBQUs7QUFDeEQsOEJBQWMsTUFBTSxTQUFTO0FBQzdCLHNCQUFNLFlBQVk7QUFDbEIsc0JBQU0sVUFBVTtBQUNoQixxQkFBSyxPQUFPLElBQUksTUFBTSxHQUFHO0FBQ3pCLHFCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxjQUM5QjtBQUFBLFlBQ0YsR0FBRyxPQUFPO0FBQUEsVUFDWjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsV0FBVyxTQUFTLElBQUk7QUFDdEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFFOUIsZ0JBQUksU0FBUyxNQUFNLFdBQVc7QUFDNUIsa0JBQUksS0FBSyxXQUFXO0FBQ2xCLHNCQUFNLE1BQU0sS0FBSyxzQkFBc0JBLFFBQU8sSUFBSSxXQUFXO0FBQUEsY0FDL0Q7QUFFQSw0QkFBYyxNQUFNLFNBQVM7QUFDN0Isb0JBQU0sWUFBWTtBQUNsQixtQkFBSyxPQUFPLE1BQU0sU0FBUyxFQUFFO0FBQzdCLG9CQUFNLFVBQVU7QUFDaEIsbUJBQUssTUFBTSxRQUFRLEVBQUU7QUFBQSxZQUN2QjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUlNLE9BQU0sSUFBSTtBQUdkLGdCQUFJLEtBQUssV0FBVyxHQUFHO0FBRXJCLHFCQUFPLEtBQUs7QUFBQSxZQUNkLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFDNUIsa0JBQUksT0FBTyxLQUFLLENBQUMsTUFBTSxXQUFXO0FBQ2hDLGdCQUFBQSxRQUFPLEtBQUssQ0FBQztBQUNiLHFCQUFLLFFBQVFBO0FBQUEsY0FDZixPQUFPO0FBRUwsd0JBQVEsS0FBSyxXQUFXLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO0FBQzdDLHVCQUFPLFFBQVEsTUFBTSxRQUFRO0FBQUEsY0FDL0I7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFDNUIsY0FBQUEsUUFBTyxLQUFLLENBQUM7QUFDYixtQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxZQUMzQjtBQUdBLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFDL0Isc0JBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRTlCLGtCQUFJLE9BQU87QUFDVCxzQkFBTSxRQUFRQTtBQUNkLG9CQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsTUFBTSxNQUFNLGNBQWM7QUFDN0Qsd0JBQU0sTUFBTSxhQUFhLE9BQU9BO0FBQ2hDLHNCQUFJQSxPQUFNO0FBQ1IsMEJBQU0sTUFBTSxhQUFhLFlBQVksTUFBTSxVQUFVO0FBQ3JELDBCQUFNLE1BQU0sYUFBYSxVQUFVLE1BQU07QUFHekMsd0JBQUksS0FBSyxRQUFRLElBQUksQ0FBQyxDQUFDLEdBQUc7QUFDeEIsMkJBQUssTUFBTSxJQUFJLENBQUMsR0FBRyxJQUFJO0FBQ3ZCLDJCQUFLLEtBQUssSUFBSSxDQUFDLEdBQUcsSUFBSTtBQUFBLG9CQUN4QjtBQUFBLGtCQUNGO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTTtBQUdWLGdCQUFJLEtBQUssV0FBVyxHQUFHO0FBRXJCLG1CQUFLLEtBQUssUUFBUSxDQUFDLEVBQUU7QUFBQSxZQUN2QixXQUFXLEtBQUssV0FBVyxHQUFHO0FBRTVCLGtCQUFJLE1BQU0sS0FBSyxhQUFhO0FBQzVCLGtCQUFJLFFBQVEsSUFBSSxRQUFRLEtBQUssQ0FBQyxDQUFDO0FBQy9CLGtCQUFJLFNBQVMsR0FBRztBQUNkLHFCQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLGNBQzNCLE9BQU87QUFDTCx1QkFBTyxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQUEsY0FDM0I7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFDNUIscUJBQU8sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUN6QixtQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxZQUMzQjtBQUdBLGdCQUFJO0FBQ0osZ0JBQUksT0FBTyxTQUFTLFVBQVU7QUFFNUIsa0JBQUksS0FBSyxXQUFXLFlBQVksS0FBSyxXQUFXO0FBQzlDLHFCQUFLLE9BQU8sS0FBSztBQUFBLGtCQUNmLE9BQU87QUFBQSxrQkFDUCxRQUFRLFdBQVc7QUFDakIseUJBQUssS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUFBLGtCQUM1QjtBQUFBLGdCQUNGLENBQUM7QUFFRCx1QkFBTztBQUFBLGNBQ1Q7QUFHQSxrQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixxQkFBSyxRQUFRO0FBQUEsY0FDZjtBQUdBLG1CQUFLLEtBQUssYUFBYSxFQUFFO0FBQ3pCLHVCQUFTLElBQUUsR0FBRyxJQUFFLEdBQUcsUUFBUSxLQUFLO0FBRTlCLHdCQUFRLEtBQUssV0FBVyxHQUFHLENBQUMsQ0FBQztBQUU3QixvQkFBSSxPQUFPO0FBR1Qsc0JBQUksS0FBSyxRQUFRLEdBQUcsQ0FBQyxDQUFDLEdBQUc7QUFDdkIsMEJBQU0sWUFBWSxLQUFLLEtBQUssR0FBRyxDQUFDLENBQUM7QUFDakMsMEJBQU0sYUFBYSxLQUFLLFlBQVlOLFFBQU8sSUFBSSxjQUFjLE1BQU07QUFBQSxrQkFDckU7QUFDQSx3QkFBTSxRQUFRO0FBR2Qsc0JBQUksS0FBSyxhQUFhLE1BQU0sU0FBUyxNQUFNLE1BQU0sY0FBYztBQUM3RCwwQkFBTSxNQUFNLGFBQWEsYUFBYSxlQUFlLE1BQU1BLFFBQU8sSUFBSSxXQUFXO0FBQUEsa0JBQ25GLFdBQVcsTUFBTSxPQUFPO0FBQ3RCLDBCQUFNLE1BQU0sZUFBZTtBQUFBLGtCQUM3QjtBQUdBLHNCQUFJLE9BQU8sS0FBSyxLQUFLLEdBQUcsQ0FBQyxDQUFDO0FBQzFCLHNCQUFJLFlBQWEsS0FBSyxRQUFRLE1BQU0sT0FBTyxFQUFFLENBQUMsSUFBSSxLQUFLLFFBQVEsTUFBTSxPQUFPLEVBQUUsQ0FBQyxLQUFLLE1BQVE7QUFDNUYsc0JBQUksVUFBVyxXQUFXLE1BQVEsS0FBSyxJQUFJLE1BQU0sS0FBSztBQUd0RCxzQkFBSSxLQUFLLFdBQVcsR0FBRyxDQUFDLENBQUMsS0FBSyxDQUFDLE1BQU0sU0FBUztBQUM1Qyx5QkFBSyxZQUFZLEdBQUcsQ0FBQyxDQUFDO0FBQ3RCLHlCQUFLLFdBQVcsR0FBRyxDQUFDLENBQUMsSUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLE9BQU87QUFBQSxrQkFDNUU7QUFFQSx1QkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQUEsZ0JBQzlCO0FBQUEsY0FDRjtBQUFBLFlBQ0YsT0FBTztBQUNMLHNCQUFRLEtBQUssV0FBVyxFQUFFO0FBQzFCLHFCQUFPLFFBQVEsTUFBTSxRQUFRLEtBQUs7QUFBQSxZQUNwQztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTTtBQUdWLGdCQUFJLEtBQUssV0FBVyxHQUFHO0FBRXJCLGtCQUFJLEtBQUssUUFBUSxRQUFRO0FBQ3ZCLHFCQUFLLEtBQUssUUFBUSxDQUFDLEVBQUU7QUFBQSxjQUN2QjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUU1QixrQkFBSSxNQUFNLEtBQUssYUFBYTtBQUM1QixrQkFBSSxRQUFRLElBQUksUUFBUSxLQUFLLENBQUMsQ0FBQztBQUMvQixrQkFBSSxTQUFTLEdBQUc7QUFDZCxxQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxjQUMzQixXQUFXLEtBQUssUUFBUSxRQUFRO0FBQzlCLHFCQUFLLEtBQUssUUFBUSxDQUFDLEVBQUU7QUFDckIsdUJBQU8sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUFBLGNBQzNCO0FBQUEsWUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLHFCQUFPLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFDekIsbUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsWUFDM0I7QUFHQSxnQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxPQUFPLFNBQVMsYUFBYSxLQUFLLFdBQVcsWUFBWSxLQUFLLFlBQVk7QUFDNUUsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQUEsZ0JBQzVCO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUU5QixnQkFBSSxPQUFPO0FBQ1Qsa0JBQUksT0FBTyxTQUFTLFlBQVksUUFBUSxHQUFHO0FBRXpDLG9CQUFJLFVBQVUsS0FBSyxRQUFRLEVBQUU7QUFDN0Isb0JBQUksU0FBUztBQUNYLHVCQUFLLE1BQU0sSUFBSSxJQUFJO0FBQUEsZ0JBQ3JCO0FBR0Esc0JBQU0sUUFBUTtBQUNkLHNCQUFNLFNBQVM7QUFDZixxQkFBSyxZQUFZLEVBQUU7QUFHbkIsb0JBQUksQ0FBQyxLQUFLLGFBQWEsTUFBTSxTQUFTLENBQUMsTUFBTSxNQUFNLE1BQU0sUUFBUSxHQUFHO0FBQ2xFLHdCQUFNLE1BQU0sY0FBYztBQUFBLGdCQUM1QjtBQUdBLG9CQUFJLGNBQWMsV0FBVztBQUUzQixzQkFBSSxTQUFTO0FBQ1gseUJBQUssS0FBSyxJQUFJLElBQUk7QUFBQSxrQkFDcEI7QUFFQSx1QkFBSyxNQUFNLFFBQVEsRUFBRTtBQUFBLGdCQUN2QjtBQUdBLG9CQUFJLFdBQVcsQ0FBQyxLQUFLLFdBQVc7QUFDOUIsc0JBQUksV0FBVyxXQUFXO0FBQ3hCLHdCQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLGtDQUFZO0FBQUEsb0JBQ2QsT0FBTztBQUNMLGlDQUFXLFVBQVUsQ0FBQztBQUFBLG9CQUN4QjtBQUFBLGtCQUNGO0FBQ0EsNkJBQVcsVUFBVSxDQUFDO0FBQUEsZ0JBQ3hCLE9BQU87QUFDTCw4QkFBWTtBQUFBLGdCQUNkO0FBQUEsY0FDRixPQUFPO0FBQ0wsb0JBQUksS0FBSyxXQUFXO0FBQ2xCLHNCQUFJLFdBQVcsS0FBSyxRQUFRLEVBQUUsSUFBSUEsUUFBTyxJQUFJLGNBQWMsTUFBTSxhQUFhO0FBQzlFLHNCQUFJLFdBQVcsTUFBTSxZQUFZLE1BQU0sWUFBWSxNQUFNLFFBQVE7QUFDakUseUJBQU8sTUFBTSxTQUFTLFdBQVcsV0FBVyxLQUFLLElBQUksTUFBTSxLQUFLO0FBQUEsZ0JBQ2xFLE9BQU87QUFDTCx5QkFBTyxNQUFNLE1BQU07QUFBQSxnQkFDckI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLFNBQVMsU0FBUyxJQUFJO0FBQ3BCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxPQUFPLE9BQU8sVUFBVTtBQUMxQixrQkFBSSxRQUFRLEtBQUssV0FBVyxFQUFFO0FBQzlCLHFCQUFPLFFBQVEsQ0FBQyxNQUFNLFVBQVU7QUFBQSxZQUNsQztBQUdBLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsa0JBQUksQ0FBQyxLQUFLLFFBQVEsQ0FBQyxFQUFFLFNBQVM7QUFDNUIsdUJBQU87QUFBQSxjQUNUO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLFVBQVUsU0FBUyxJQUFJO0FBQ3JCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxXQUFXLEtBQUs7QUFHcEIsZ0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUM5QixnQkFBSSxPQUFPO0FBQ1QseUJBQVcsS0FBSyxRQUFRLE1BQU0sT0FBTyxFQUFFLENBQUMsSUFBSTtBQUFBLFlBQzlDO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE9BQU8sV0FBVztBQUNoQixtQkFBTyxLQUFLO0FBQUEsVUFDZDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUdYLGdCQUFJLFNBQVMsS0FBSztBQUNsQixxQkFBUyxJQUFFLEdBQUcsSUFBRSxPQUFPLFFBQVEsS0FBSztBQUVsQyxrQkFBSSxDQUFDLE9BQU8sQ0FBQyxFQUFFLFNBQVM7QUFDdEIscUJBQUssS0FBSyxPQUFPLENBQUMsRUFBRSxHQUFHO0FBQUEsY0FDekI7QUFHQSxrQkFBSSxDQUFDLEtBQUssV0FBVztBQUVuQixxQkFBSyxZQUFZLE9BQU8sQ0FBQyxFQUFFLEtBQUs7QUFHaEMsdUJBQU8sQ0FBQyxFQUFFLE1BQU0sb0JBQW9CLFNBQVMsT0FBTyxDQUFDLEVBQUUsVUFBVSxLQUFLO0FBQ3RFLHVCQUFPLENBQUMsRUFBRSxNQUFNLG9CQUFvQkEsUUFBTyxlQUFlLE9BQU8sQ0FBQyxFQUFFLFNBQVMsS0FBSztBQUNsRix1QkFBTyxDQUFDLEVBQUUsTUFBTSxvQkFBb0IsU0FBUyxPQUFPLENBQUMsRUFBRSxRQUFRLEtBQUs7QUFHcEUsZ0JBQUFBLFFBQU8sbUJBQW1CLE9BQU8sQ0FBQyxFQUFFLEtBQUs7QUFBQSxjQUMzQztBQUdBLHFCQUFPLE9BQU8sQ0FBQyxFQUFFO0FBR2pCLG1CQUFLLFlBQVksT0FBTyxDQUFDLEVBQUUsR0FBRztBQUFBLFlBQ2hDO0FBR0EsZ0JBQUksUUFBUUEsUUFBTyxPQUFPLFFBQVEsSUFBSTtBQUN0QyxnQkFBSSxTQUFTLEdBQUc7QUFDZCxjQUFBQSxRQUFPLE9BQU8sT0FBTyxPQUFPLENBQUM7QUFBQSxZQUMvQjtBQUdBLGdCQUFJLFdBQVc7QUFDZixpQkFBSyxJQUFFLEdBQUcsSUFBRUEsUUFBTyxPQUFPLFFBQVEsS0FBSztBQUNyQyxrQkFBSUEsUUFBTyxPQUFPLENBQUMsRUFBRSxTQUFTLEtBQUssUUFBUSxLQUFLLEtBQUssUUFBUUEsUUFBTyxPQUFPLENBQUMsRUFBRSxJQUFJLEtBQUssR0FBRztBQUN4RiwyQkFBVztBQUNYO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxnQkFBSSxTQUFTLFVBQVU7QUFDckIscUJBQU8sTUFBTSxLQUFLLElBQUk7QUFBQSxZQUN4QjtBQUdBLFlBQUFBLFFBQU8sVUFBVTtBQUdqQixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLG1CQUFPO0FBRVAsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsSUFBSSxTQUFTLE9BQU8sSUFBSSxJQUFJLE1BQU07QUFDaEMsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIscUJBQU8sS0FBSyxPQUFPLEVBQUMsSUFBUSxJQUFRLEtBQVUsSUFBSSxFQUFDLElBQVEsR0FBTSxDQUFDO0FBQUEsWUFDcEU7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBU0EsS0FBSyxTQUFTLE9BQU8sSUFBSSxJQUFJO0FBQzNCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUssUUFBUSxLQUFLO0FBQy9CLGdCQUFJLElBQUk7QUFHUixnQkFBSSxPQUFPLE9BQU8sVUFBVTtBQUMxQixtQkFBSztBQUNMLG1CQUFLO0FBQUEsWUFDUDtBQUVBLGdCQUFJLE1BQU0sSUFBSTtBQUVaLG1CQUFLLElBQUUsR0FBRyxJQUFFLE9BQU8sUUFBUSxLQUFLO0FBQzlCLG9CQUFJLE9BQVEsT0FBTyxPQUFPLENBQUMsRUFBRTtBQUM3QixvQkFBSSxPQUFPLE9BQU8sQ0FBQyxFQUFFLE1BQU0sUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUM5Qyx5QkFBTyxPQUFPLEdBQUcsQ0FBQztBQUNsQjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUFBLFlBQ0YsV0FBVyxPQUFPO0FBRWhCLG1CQUFLLFFBQVEsS0FBSyxJQUFJLENBQUM7QUFBQSxZQUN6QixPQUFPO0FBRUwsa0JBQUksT0FBTyxPQUFPLEtBQUssSUFBSTtBQUMzQixtQkFBSyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsS0FBSztBQUM1QixvQkFBSyxLQUFLLENBQUMsRUFBRSxRQUFRLEtBQUssTUFBTSxLQUFNLE1BQU0sUUFBUSxLQUFLLEtBQUssQ0FBQyxDQUFDLENBQUMsR0FBRztBQUNsRSx1QkFBSyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUM7QUFBQSxnQkFDbkI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFTQSxNQUFNLFNBQVMsT0FBTyxJQUFJLElBQUk7QUFDNUIsZ0JBQUksT0FBTztBQUdYLGlCQUFLLEdBQUcsT0FBTyxJQUFJLElBQUksQ0FBQztBQUV4QixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBU0EsT0FBTyxTQUFTLE9BQU8sSUFBSSxLQUFLO0FBQzlCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUssUUFBUSxLQUFLO0FBRy9CLHFCQUFTLElBQUUsT0FBTyxTQUFPLEdBQUcsS0FBRyxHQUFHLEtBQUs7QUFFckMsa0JBQUksQ0FBQyxPQUFPLENBQUMsRUFBRSxNQUFNLE9BQU8sQ0FBQyxFQUFFLE9BQU8sTUFBTSxVQUFVLFFBQVE7QUFDNUQsMkJBQVcsU0FBUyxJQUFJO0FBQ3RCLHFCQUFHLEtBQUssTUFBTSxJQUFJLEdBQUc7QUFBQSxnQkFDdkIsRUFBRSxLQUFLLE1BQU0sT0FBTyxDQUFDLEVBQUUsRUFBRSxHQUFHLENBQUM7QUFHN0Isb0JBQUksT0FBTyxDQUFDLEVBQUUsTUFBTTtBQUNsQix1QkFBSyxJQUFJLE9BQU8sT0FBTyxDQUFDLEVBQUUsSUFBSSxPQUFPLENBQUMsRUFBRSxFQUFFO0FBQUEsZ0JBQzVDO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFHQSxpQkFBSyxXQUFXLEtBQUs7QUFFckIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxZQUFZLFNBQVMsT0FBTztBQUMxQixnQkFBSSxPQUFPO0FBRVgsZ0JBQUksS0FBSyxPQUFPLFNBQVMsR0FBRztBQUMxQixrQkFBSSxPQUFPLEtBQUssT0FBTyxDQUFDO0FBR3hCLGtCQUFJLEtBQUssVUFBVSxPQUFPO0FBQ3hCLHFCQUFLLE9BQU8sTUFBTTtBQUNsQixxQkFBSyxXQUFXO0FBQUEsY0FDbEI7QUFHQSxrQkFBSSxDQUFDLE9BQU87QUFDVixxQkFBSyxPQUFPO0FBQUEsY0FDZDtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsT0FBTztBQUN0QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxNQUFNO0FBS25CLGdCQUFJLENBQUMsS0FBSyxhQUFhLE1BQU0sU0FBUyxDQUFDLE1BQU0sTUFBTSxVQUFVLENBQUMsTUFBTSxNQUFNLFNBQVMsTUFBTSxNQUFNLGNBQWMsTUFBTSxPQUFPO0FBQ3hILHlCQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLEdBQUc7QUFDN0MscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUlNLFFBQU8sQ0FBQyxFQUFFLE1BQU0sU0FBUyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUM7QUFHbkQsaUJBQUssTUFBTSxPQUFPLE1BQU0sR0FBRztBQUczQixnQkFBSSxDQUFDLEtBQUssYUFBYUEsT0FBTTtBQUMzQixtQkFBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUUsS0FBSyxNQUFNLEdBQUc7QUFBQSxZQUMzQztBQUdBLGdCQUFJLEtBQUssYUFBYUEsT0FBTTtBQUMxQixtQkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQzVCLG9CQUFNLFFBQVEsTUFBTSxVQUFVO0FBQzlCLG9CQUFNLFlBQVk7QUFDbEIsb0JBQU0sYUFBYU4sUUFBTyxJQUFJO0FBRTlCLGtCQUFJLFdBQVksTUFBTSxRQUFRLE1BQU0sVUFBVSxNQUFRLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFDMUUsbUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLE9BQU87QUFBQSxZQUNoRjtBQUdBLGdCQUFJLEtBQUssYUFBYSxDQUFDTSxPQUFNO0FBQzNCLG9CQUFNLFVBQVU7QUFDaEIsb0JBQU0sU0FBUztBQUNmLG9CQUFNLFFBQVEsTUFBTSxVQUFVO0FBQzlCLG9CQUFNLFlBQVk7QUFDbEIsbUJBQUssWUFBWSxNQUFNLEdBQUc7QUFHMUIsbUJBQUssYUFBYSxNQUFNLEtBQUs7QUFHN0IsY0FBQU4sUUFBTyxhQUFhO0FBQUEsWUFDdEI7QUFHQSxnQkFBSSxDQUFDLEtBQUssYUFBYSxDQUFDTSxPQUFNO0FBQzVCLG1CQUFLLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxZQUMzQjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGFBQWEsU0FBUyxJQUFJO0FBQ3hCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxLQUFLLFdBQVcsRUFBRSxHQUFHO0FBRXZCLGtCQUFJLE9BQU8sS0FBSyxXQUFXLEVBQUUsTUFBTSxZQUFZO0FBQzdDLDZCQUFhLEtBQUssV0FBVyxFQUFFLENBQUM7QUFBQSxjQUNsQyxPQUFPO0FBQ0wsb0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUM5QixvQkFBSSxTQUFTLE1BQU0sT0FBTztBQUN4Qix3QkFBTSxNQUFNLG9CQUFvQixTQUFTLEtBQUssV0FBVyxFQUFFLEdBQUcsS0FBSztBQUFBLGdCQUNyRTtBQUFBLGNBQ0Y7QUFFQSxxQkFBTyxLQUFLLFdBQVcsRUFBRTtBQUFBLFlBQzNCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsWUFBWSxTQUFTLElBQUk7QUFDdkIsZ0JBQUksT0FBTztBQUdYLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsa0JBQUksT0FBTyxLQUFLLFFBQVEsQ0FBQyxFQUFFLEtBQUs7QUFDOUIsdUJBQU8sS0FBSyxRQUFRLENBQUM7QUFBQSxjQUN2QjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsZ0JBQWdCLFdBQVc7QUFDekIsZ0JBQUksT0FBTztBQUVYLGlCQUFLLE9BQU87QUFHWixxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLGtCQUFJLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUMxQix1QkFBTyxLQUFLLFFBQVEsQ0FBQyxFQUFFLE1BQU07QUFBQSxjQUMvQjtBQUFBLFlBQ0Y7QUFHQSxtQkFBTyxJQUFJRCxPQUFNLElBQUk7QUFBQSxVQUN2QjtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxRQUFRLEtBQUs7QUFDakIsZ0JBQUksTUFBTTtBQUNWLGdCQUFJLElBQUk7QUFHUixnQkFBSSxLQUFLLFFBQVEsU0FBUyxPQUFPO0FBQy9CO0FBQUEsWUFDRjtBQUdBLGlCQUFLLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDcEMsa0JBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxRQUFRO0FBQzFCO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFHQSxpQkFBSyxJQUFFLEtBQUssUUFBUSxTQUFTLEdBQUcsS0FBRyxHQUFHLEtBQUs7QUFDekMsa0JBQUksT0FBTyxPQUFPO0FBQ2hCO0FBQUEsY0FDRjtBQUVBLGtCQUFJLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUUxQixvQkFBSSxLQUFLLGFBQWEsS0FBSyxRQUFRLENBQUMsRUFBRSxPQUFPO0FBQzNDLHVCQUFLLFFBQVEsQ0FBQyxFQUFFLE1BQU0sV0FBVyxDQUFDO0FBQUEsZ0JBQ3BDO0FBR0EscUJBQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUN4QjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGNBQWMsU0FBUyxJQUFJO0FBQ3pCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixrQkFBSSxNQUFNLENBQUM7QUFDWCx1QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLG9CQUFJLEtBQUssS0FBSyxRQUFRLENBQUMsRUFBRSxHQUFHO0FBQUEsY0FDOUI7QUFFQSxxQkFBTztBQUFBLFlBQ1QsT0FBTztBQUNMLHFCQUFPLENBQUMsRUFBRTtBQUFBLFlBQ1o7QUFBQSxVQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsZ0JBQWdCLFNBQVMsT0FBTztBQUM5QixnQkFBSSxPQUFPO0FBR1gsa0JBQU0sTUFBTSxlQUFlTCxRQUFPLElBQUksbUJBQW1CO0FBQ3pELGtCQUFNLE1BQU0sYUFBYSxTQUFTLE1BQU0sS0FBSyxJQUFJO0FBR2pELGdCQUFJLE1BQU0sU0FBUztBQUNqQixvQkFBTSxNQUFNLGFBQWEsUUFBUSxNQUFNLE9BQU87QUFBQSxZQUNoRCxPQUFPO0FBQ0wsb0JBQU0sTUFBTSxhQUFhLFFBQVEsTUFBTSxLQUFLO0FBQUEsWUFDOUM7QUFHQSxrQkFBTSxNQUFNLGFBQWEsT0FBTyxNQUFNO0FBQ3RDLGdCQUFJLE1BQU0sT0FBTztBQUNmLG9CQUFNLE1BQU0sYUFBYSxZQUFZLE1BQU0sVUFBVTtBQUNyRCxvQkFBTSxNQUFNLGFBQWEsVUFBVSxNQUFNLFNBQVM7QUFBQSxZQUNwRDtBQUNBLGtCQUFNLE1BQU0sYUFBYSxhQUFhLGVBQWUsTUFBTSxPQUFPQSxRQUFPLElBQUksV0FBVztBQUV4RixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxjQUFjLFNBQVMsTUFBTTtBQUMzQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksUUFBUUEsUUFBTyxjQUFjQSxRQUFPLFdBQVcsT0FBTyxRQUFRLE9BQU8sS0FBSztBQUU5RSxnQkFBSSxDQUFDLEtBQUssY0FBYztBQUN0QixxQkFBTztBQUFBLFlBQ1Q7QUFFQSxnQkFBSUEsUUFBTyxrQkFBa0IsS0FBSyxjQUFjO0FBQzlDLG1CQUFLLGFBQWEsVUFBVTtBQUM1QixtQkFBSyxhQUFhLFdBQVcsQ0FBQztBQUM5QixrQkFBSSxPQUFPO0FBQ1Qsb0JBQUk7QUFBRSx1QkFBSyxhQUFhLFNBQVNBLFFBQU87QUFBQSxnQkFBZ0IsU0FBUSxHQUFHO0FBQUEsZ0JBQUM7QUFBQSxjQUN0RTtBQUFBLFlBQ0Y7QUFDQSxpQkFBSyxlQUFlO0FBRXBCLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxhQUFhLFNBQVMsTUFBTTtBQUMxQixnQkFBSSxVQUFVLGtCQUFrQixLQUFLQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxTQUFTO0FBQ3JGLGdCQUFJLENBQUMsU0FBUztBQUNaLG1CQUFLLE1BQU07QUFBQSxZQUNiO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFTQSxZQUFJSyxTQUFRLFNBQVMsTUFBTTtBQUN6QixlQUFLLFVBQVU7QUFDZixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0EsUUFBQUEsT0FBTSxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtoQixNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGlCQUFLLFNBQVMsT0FBTztBQUNyQixpQkFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQUssVUFBVSxPQUFPO0FBQ3RCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxRQUFRO0FBQ2IsaUJBQUssVUFBVTtBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBR2YsaUJBQUssTUFBTSxFQUFFTCxRQUFPO0FBR3BCLG1CQUFPLFFBQVEsS0FBSyxJQUFJO0FBR3hCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFDbEIsZ0JBQUksU0FBVUEsUUFBTyxVQUFVLEtBQUssVUFBVSxLQUFLLFFBQVEsU0FBVSxJQUFJLEtBQUs7QUFFOUUsZ0JBQUksT0FBTyxXQUFXO0FBRXBCLG1CQUFLLFFBQVMsT0FBT0EsUUFBTyxJQUFJLGVBQWUsY0FBZUEsUUFBTyxJQUFJLGVBQWUsSUFBSUEsUUFBTyxJQUFJLFdBQVc7QUFDbEgsbUJBQUssTUFBTSxLQUFLLGVBQWUsUUFBUUEsUUFBTyxJQUFJLFdBQVc7QUFDN0QsbUJBQUssTUFBTSxTQUFTO0FBQ3BCLG1CQUFLLE1BQU0sUUFBUUEsUUFBTyxVQUFVO0FBQUEsWUFDdEMsV0FBVyxDQUFDQSxRQUFPLFNBQVM7QUFFMUIsbUJBQUssUUFBUUEsUUFBTyxrQkFBa0I7QUFHdEMsbUJBQUssV0FBVyxLQUFLLGVBQWUsS0FBSyxJQUFJO0FBQzdDLG1CQUFLLE1BQU0saUJBQWlCLFNBQVMsS0FBSyxVQUFVLEtBQUs7QUFHekQsbUJBQUssVUFBVSxLQUFLLGNBQWMsS0FBSyxJQUFJO0FBQzNDLG1CQUFLLE1BQU0saUJBQWlCQSxRQUFPLGVBQWUsS0FBSyxTQUFTLEtBQUs7QUFJckUsbUJBQUssU0FBUyxLQUFLLGFBQWEsS0FBSyxJQUFJO0FBQ3pDLG1CQUFLLE1BQU0saUJBQWlCLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFHdkQsbUJBQUssTUFBTSxNQUFNLE9BQU87QUFDeEIsbUJBQUssTUFBTSxVQUFVLE9BQU8sYUFBYSxPQUFPLFNBQVMsT0FBTztBQUNoRSxtQkFBSyxNQUFNLFNBQVMsU0FBU0EsUUFBTyxPQUFPO0FBRzNDLG1CQUFLLE1BQU0sS0FBSztBQUFBLFlBQ2xCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE9BQU8sV0FBVztBQUNoQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGlCQUFLLFNBQVMsT0FBTztBQUNyQixpQkFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQUssVUFBVSxPQUFPO0FBQ3RCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxRQUFRO0FBQ2IsaUJBQUssWUFBWTtBQUNqQixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFHZixpQkFBSyxNQUFNLEVBQUVBLFFBQU87QUFFcEIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLQSxnQkFBZ0IsV0FBVztBQUN6QixnQkFBSSxPQUFPO0FBR1gsaUJBQUssUUFBUSxNQUFNLGFBQWEsS0FBSyxLQUFLLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTSxNQUFNLE9BQU8sQ0FBQztBQUd0RixpQkFBSyxNQUFNLG9CQUFvQixTQUFTLEtBQUssVUFBVSxLQUFLO0FBQUEsVUFDOUQ7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLGVBQWUsV0FBVztBQUN4QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLG1CQUFPLFlBQVksS0FBSyxLQUFLLEtBQUssTUFBTSxXQUFXLEVBQUUsSUFBSTtBQUd6RCxnQkFBSSxPQUFPLEtBQUssT0FBTyxPQUFPLEVBQUUsV0FBVyxHQUFHO0FBQzVDLHFCQUFPLFVBQVUsRUFBQyxXQUFXLENBQUMsR0FBRyxPQUFPLFlBQVksR0FBSSxFQUFDO0FBQUEsWUFDM0Q7QUFFQSxnQkFBSSxPQUFPLFdBQVcsVUFBVTtBQUM5QixxQkFBTyxTQUFTO0FBQ2hCLHFCQUFPLE1BQU0sTUFBTTtBQUNuQixxQkFBTyxXQUFXO0FBQUEsWUFDcEI7QUFHQSxpQkFBSyxNQUFNLG9CQUFvQkEsUUFBTyxlQUFlLEtBQUssU0FBUyxLQUFLO0FBQUEsVUFDMUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLGNBQWMsV0FBVztBQUN2QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGdCQUFJLE9BQU8sY0FBYyxVQUFVO0FBR2pDLHFCQUFPLFlBQVksS0FBSyxLQUFLLEtBQUssTUFBTSxXQUFXLEVBQUUsSUFBSTtBQUd6RCxrQkFBSSxPQUFPLFFBQVEsVUFBVSxDQUFDLE1BQU0sVUFBVTtBQUM1Qyx1QkFBTyxRQUFRLFVBQVUsQ0FBQyxJQUFJLE9BQU8sWUFBWTtBQUFBLGNBQ25EO0FBR0EscUJBQU8sT0FBTyxJQUFJO0FBQUEsWUFDcEI7QUFHQSxpQkFBSyxNQUFNLG9CQUFvQixTQUFTLEtBQUssUUFBUSxLQUFLO0FBQUEsVUFDNUQ7QUFBQSxRQUNGO0FBS0EsWUFBSSxRQUFRLENBQUM7QUFNYixZQUFJLGFBQWEsU0FBUyxNQUFNO0FBQzlCLGNBQUksTUFBTSxLQUFLO0FBR2YsY0FBSSxNQUFNLEdBQUcsR0FBRztBQUVkLGlCQUFLLFlBQVksTUFBTSxHQUFHLEVBQUU7QUFHNUIsc0JBQVUsSUFBSTtBQUVkO0FBQUEsVUFDRjtBQUVBLGNBQUksc0JBQXNCLEtBQUssR0FBRyxHQUFHO0FBRW5DLGdCQUFJLE9BQU8sS0FBSyxJQUFJLE1BQU0sR0FBRyxFQUFFLENBQUMsQ0FBQztBQUNqQyxnQkFBSSxXQUFXLElBQUksV0FBVyxLQUFLLE1BQU07QUFDekMscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLEVBQUUsR0FBRztBQUNoQyx1QkFBUyxDQUFDLElBQUksS0FBSyxXQUFXLENBQUM7QUFBQSxZQUNqQztBQUVBLDRCQUFnQixTQUFTLFFBQVEsSUFBSTtBQUFBLFVBQ3ZDLE9BQU87QUFFTCxnQkFBSSxNQUFNLElBQUksZUFBZTtBQUM3QixnQkFBSSxLQUFLLEtBQUssS0FBSyxRQUFRLEtBQUssSUFBSTtBQUNwQyxnQkFBSSxrQkFBa0IsS0FBSyxLQUFLO0FBQ2hDLGdCQUFJLGVBQWU7QUFHbkIsZ0JBQUksS0FBSyxLQUFLLFNBQVM7QUFDckIscUJBQU8sS0FBSyxLQUFLLEtBQUssT0FBTyxFQUFFLFFBQVEsU0FBUyxLQUFLO0FBQ25ELG9CQUFJLGlCQUFpQixLQUFLLEtBQUssS0FBSyxRQUFRLEdBQUcsQ0FBQztBQUFBLGNBQ2xELENBQUM7QUFBQSxZQUNIO0FBRUEsZ0JBQUksU0FBUyxXQUFXO0FBRXRCLGtCQUFJLFFBQVEsSUFBSSxTQUFTLElBQUksQ0FBQztBQUM5QixrQkFBSSxTQUFTLE9BQU8sU0FBUyxPQUFPLFNBQVMsS0FBSztBQUNoRCxxQkFBSyxNQUFNLGFBQWEsTUFBTSw0Q0FBNEMsSUFBSSxTQUFTLEdBQUc7QUFDMUY7QUFBQSxjQUNGO0FBRUEsOEJBQWdCLElBQUksVUFBVSxJQUFJO0FBQUEsWUFDcEM7QUFDQSxnQkFBSSxVQUFVLFdBQVc7QUFFdkIsa0JBQUksS0FBSyxXQUFXO0FBQ2xCLHFCQUFLLFNBQVM7QUFDZCxxQkFBSyxZQUFZO0FBQ2pCLHFCQUFLLFVBQVUsQ0FBQztBQUNoQix1QkFBTyxNQUFNLEdBQUc7QUFDaEIscUJBQUssS0FBSztBQUFBLGNBQ1o7QUFBQSxZQUNGO0FBQ0Esd0JBQVksR0FBRztBQUFBLFVBQ2pCO0FBQUEsUUFDRjtBQU1BLFlBQUksY0FBYyxTQUFTLEtBQUs7QUFDOUIsY0FBSTtBQUNGLGdCQUFJLEtBQUs7QUFBQSxVQUNYLFNBQVMsR0FBRztBQUNWLGdCQUFJLFFBQVE7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQU9BLFlBQUksa0JBQWtCLFNBQVMsYUFBYSxNQUFNO0FBRWhELGNBQUksUUFBUSxXQUFXO0FBQ3JCLGlCQUFLLE1BQU0sYUFBYSxNQUFNLDZCQUE2QjtBQUFBLFVBQzdEO0FBR0EsY0FBSSxVQUFVLFNBQVMsUUFBUTtBQUM3QixnQkFBSSxVQUFVLEtBQUssUUFBUSxTQUFTLEdBQUc7QUFDckMsb0JBQU0sS0FBSyxJQUFJLElBQUk7QUFDbkIsd0JBQVUsTUFBTSxNQUFNO0FBQUEsWUFDeEIsT0FBTztBQUNMLG9CQUFNO0FBQUEsWUFDUjtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE9BQU8sWUFBWSxlQUFlQSxRQUFPLElBQUksZ0JBQWdCLFdBQVcsR0FBRztBQUM3RSxZQUFBQSxRQUFPLElBQUksZ0JBQWdCLFdBQVcsRUFBRSxLQUFLLE9BQU8sRUFBRSxNQUFNLEtBQUs7QUFBQSxVQUNuRSxPQUFPO0FBQ0wsWUFBQUEsUUFBTyxJQUFJLGdCQUFnQixhQUFhLFNBQVMsS0FBSztBQUFBLFVBQ3hEO0FBQUEsUUFDRjtBQU9BLFlBQUksWUFBWSxTQUFTLE1BQU0sUUFBUTtBQUVyQyxjQUFJLFVBQVUsQ0FBQyxLQUFLLFdBQVc7QUFDN0IsaUJBQUssWUFBWSxPQUFPO0FBQUEsVUFDMUI7QUFHQSxjQUFJLE9BQU8sS0FBSyxLQUFLLE9BQU8sRUFBRSxXQUFXLEdBQUc7QUFDMUMsaUJBQUssVUFBVSxFQUFDLFdBQVcsQ0FBQyxHQUFHLEtBQUssWUFBWSxHQUFJLEVBQUM7QUFBQSxVQUN2RDtBQUdBLGNBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsaUJBQUssU0FBUztBQUNkLGlCQUFLLE1BQU0sTUFBTTtBQUNqQixpQkFBSyxXQUFXO0FBQUEsVUFDbEI7QUFBQSxRQUNGO0FBS0EsWUFBSSxvQkFBb0IsV0FBVztBQUVqQyxjQUFJLENBQUNBLFFBQU8sZUFBZTtBQUN6QjtBQUFBLFVBQ0Y7QUFHQSxjQUFJO0FBQ0YsZ0JBQUksT0FBTyxpQkFBaUIsYUFBYTtBQUN2QyxjQUFBQSxRQUFPLE1BQU0sSUFBSSxhQUFhO0FBQUEsWUFDaEMsV0FBVyxPQUFPLHVCQUF1QixhQUFhO0FBQ3BELGNBQUFBLFFBQU8sTUFBTSxJQUFJLG1CQUFtQjtBQUFBLFlBQ3RDLE9BQU87QUFDTCxjQUFBQSxRQUFPLGdCQUFnQjtBQUFBLFlBQ3pCO0FBQUEsVUFDRixTQUFRLEdBQUc7QUFDVCxZQUFBQSxRQUFPLGdCQUFnQjtBQUFBLFVBQ3pCO0FBR0EsY0FBSSxDQUFDQSxRQUFPLEtBQUs7QUFDZixZQUFBQSxRQUFPLGdCQUFnQjtBQUFBLFVBQ3pCO0FBSUEsY0FBSSxNQUFPLGlCQUFpQixLQUFLQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxRQUFRO0FBQ2hGLGNBQUksYUFBYUEsUUFBTyxjQUFjQSxRQUFPLFdBQVcsV0FBVyxNQUFNLHdCQUF3QjtBQUNqRyxjQUFJLFVBQVUsYUFBYSxTQUFTLFdBQVcsQ0FBQyxHQUFHLEVBQUUsSUFBSTtBQUN6RCxjQUFJLE9BQU8sV0FBVyxVQUFVLEdBQUc7QUFDakMsZ0JBQUksU0FBUyxTQUFTLEtBQUtBLFFBQU8sY0FBY0EsUUFBTyxXQUFXLFVBQVUsWUFBWSxDQUFDO0FBQ3pGLGdCQUFJQSxRQUFPLGNBQWMsQ0FBQyxRQUFRO0FBQ2hDLGNBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsWUFDekI7QUFBQSxVQUNGO0FBR0EsY0FBSUEsUUFBTyxlQUFlO0FBQ3hCLFlBQUFBLFFBQU8sYUFBYyxPQUFPQSxRQUFPLElBQUksZUFBZSxjQUFlQSxRQUFPLElBQUksZUFBZSxJQUFJQSxRQUFPLElBQUksV0FBVztBQUN6SCxZQUFBQSxRQUFPLFdBQVcsS0FBSyxlQUFlQSxRQUFPLFNBQVMsSUFBSUEsUUFBTyxTQUFTQSxRQUFPLElBQUksV0FBVztBQUNoRyxZQUFBQSxRQUFPLFdBQVcsUUFBUUEsUUFBTyxJQUFJLFdBQVc7QUFBQSxVQUNsRDtBQUdBLFVBQUFBLFFBQU8sT0FBTztBQUFBLFFBQ2hCO0FBR0EsWUFBSSxPQUFPLFdBQVcsY0FBYyxPQUFPLEtBQUs7QUFDOUMsaUJBQU8sQ0FBQyxHQUFHLFdBQVc7QUFDcEIsbUJBQU87QUFBQSxjQUNMLFFBQVFBO0FBQUEsY0FDUixNQUFNSTtBQUFBLFlBQ1I7QUFBQSxVQUNGLENBQUM7QUFBQSxRQUNIO0FBR0EsWUFBSSxPQUFPLFlBQVksYUFBYTtBQUNsQyxrQkFBUSxTQUFTSjtBQUNqQixrQkFBUSxPQUFPSTtBQUFBLFFBQ2pCO0FBR0EsWUFBSSxPQUFPLFdBQVcsYUFBYTtBQUNqQyxpQkFBTyxlQUFlTDtBQUN0QixpQkFBTyxTQUFTQztBQUNoQixpQkFBTyxPQUFPSTtBQUNkLGlCQUFPLFFBQVFDO0FBQUEsUUFDakIsV0FBVyxPQUFPLFdBQVcsYUFBYTtBQUN4QyxpQkFBTyxlQUFlTjtBQUN0QixpQkFBTyxTQUFTQztBQUNoQixpQkFBTyxPQUFPSTtBQUNkLGlCQUFPLFFBQVFDO0FBQUEsUUFDakI7QUFBQSxNQUNGLEdBQUc7QUFlSCxPQUFDLFdBQVc7QUFFVjtBQUdBLHFCQUFhLFVBQVUsT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQ3RDLHFCQUFhLFVBQVUsZUFBZSxDQUFDLEdBQUcsR0FBRyxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBV3hELHFCQUFhLFVBQVUsU0FBUyxTQUFTLEtBQUs7QUFDNUMsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEtBQUssSUFBSSxVQUFVO0FBQ25DLG1CQUFPO0FBQUEsVUFDVDtBQUdBLG1CQUFTLElBQUUsS0FBSyxPQUFPLFNBQU8sR0FBRyxLQUFHLEdBQUcsS0FBSztBQUMxQyxpQkFBSyxPQUFPLENBQUMsRUFBRSxPQUFPLEdBQUc7QUFBQSxVQUMzQjtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLHFCQUFhLFVBQVUsTUFBTSxTQUFTLEdBQUcsR0FBRyxHQUFHO0FBQzdDLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksVUFBVTtBQUNuQyxtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFLLE9BQU8sTUFBTSxXQUFZLEtBQUssS0FBSyxDQUFDLElBQUk7QUFDN0MsY0FBSyxPQUFPLE1BQU0sV0FBWSxLQUFLLEtBQUssQ0FBQyxJQUFJO0FBRTdDLGNBQUksT0FBTyxNQUFNLFVBQVU7QUFDekIsaUJBQUssT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBRXBCLGdCQUFJLE9BQU8sS0FBSyxJQUFJLFNBQVMsY0FBYyxhQUFhO0FBQ3RELG1CQUFLLElBQUksU0FBUyxVQUFVLGdCQUFnQixLQUFLLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDckYsbUJBQUssSUFBSSxTQUFTLFVBQVUsZ0JBQWdCLEtBQUssS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUNyRixtQkFBSyxJQUFJLFNBQVMsVUFBVSxnQkFBZ0IsS0FBSyxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQUEsWUFDdkYsT0FBTztBQUNMLG1CQUFLLElBQUksU0FBUyxZQUFZLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxDQUFDO0FBQUEsWUFDeEU7QUFBQSxVQUNGLE9BQU87QUFDTCxtQkFBTyxLQUFLO0FBQUEsVUFDZDtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQWdCQSxxQkFBYSxVQUFVLGNBQWMsU0FBUyxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssS0FBSztBQUNwRSxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLFVBQVU7QUFDbkMsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLEtBQUs7QUFDZCxjQUFLLE9BQU8sTUFBTSxXQUFZLEdBQUcsQ0FBQyxJQUFJO0FBQ3RDLGNBQUssT0FBTyxNQUFNLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDdEMsZ0JBQU8sT0FBTyxRQUFRLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDMUMsZ0JBQU8sT0FBTyxRQUFRLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDMUMsZ0JBQU8sT0FBTyxRQUFRLFdBQVksR0FBRyxDQUFDLElBQUk7QUFFMUMsY0FBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixpQkFBSyxlQUFlLENBQUMsR0FBRyxHQUFHLEdBQUcsS0FBSyxLQUFLLEdBQUc7QUFFM0MsZ0JBQUksT0FBTyxLQUFLLElBQUksU0FBUyxhQUFhLGFBQWE7QUFDckQsbUJBQUssSUFBSSxTQUFTLFNBQVMsZ0JBQWdCLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUN6RSxtQkFBSyxJQUFJLFNBQVMsU0FBUyxnQkFBZ0IsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3pFLG1CQUFLLElBQUksU0FBUyxTQUFTLGdCQUFnQixHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDekUsbUJBQUssSUFBSSxTQUFTLElBQUksZ0JBQWdCLEtBQUssT0FBTyxJQUFJLGFBQWEsR0FBRztBQUN0RSxtQkFBSyxJQUFJLFNBQVMsSUFBSSxnQkFBZ0IsS0FBSyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3RFLG1CQUFLLElBQUksU0FBUyxJQUFJLGdCQUFnQixLQUFLLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFBQSxZQUN4RSxPQUFPO0FBQ0wsbUJBQUssSUFBSSxTQUFTLGVBQWUsR0FBRyxHQUFHLEdBQUcsS0FBSyxLQUFLLEdBQUc7QUFBQSxZQUN6RDtBQUFBLFVBQ0YsT0FBTztBQUNMLG1CQUFPO0FBQUEsVUFDVDtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLGFBQUssVUFBVSxPQUFRLDBCQUFTLFFBQVE7QUFDdEMsaUJBQU8sU0FBUyxHQUFHO0FBQ2pCLGdCQUFJLE9BQU87QUFHWCxpQkFBSyxlQUFlLEVBQUUsZUFBZSxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQzdDLGlCQUFLLFVBQVUsRUFBRSxVQUFVO0FBQzNCLGlCQUFLLE9BQU8sRUFBRSxPQUFPO0FBQ3JCLGlCQUFLLGNBQWM7QUFBQSxjQUNqQixnQkFBZ0IsT0FBTyxFQUFFLG1CQUFtQixjQUFjLEVBQUUsaUJBQWlCO0FBQUEsY0FDN0UsZ0JBQWdCLE9BQU8sRUFBRSxtQkFBbUIsY0FBYyxFQUFFLGlCQUFpQjtBQUFBLGNBQzdFLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCO0FBQUEsY0FDMUUsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0I7QUFBQSxjQUMxRSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWM7QUFBQSxjQUNwRSxjQUFjLE9BQU8sRUFBRSxpQkFBaUIsY0FBYyxFQUFFLGVBQWU7QUFBQSxjQUN2RSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWM7QUFBQSxjQUNwRSxlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQjtBQUFBLFlBQzVFO0FBR0EsaUJBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGlCQUFLLFNBQVMsRUFBRSxRQUFRLENBQUMsRUFBQyxJQUFJLEVBQUUsTUFBSyxDQUFDLElBQUksQ0FBQztBQUMzQyxpQkFBSyxpQkFBaUIsRUFBRSxnQkFBZ0IsQ0FBQyxFQUFDLElBQUksRUFBRSxjQUFhLENBQUMsSUFBSSxDQUFDO0FBR25FLG1CQUFPLE9BQU8sS0FBSyxNQUFNLENBQUM7QUFBQSxVQUM1QjtBQUFBLFFBQ0YsR0FBRyxLQUFLLFVBQVUsSUFBSTtBQVF0QixhQUFLLFVBQVUsU0FBUyxTQUFTLEtBQUssSUFBSTtBQUN4QyxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsaUJBQUssT0FBTyxLQUFLO0FBQUEsY0FDZixPQUFPO0FBQUEsY0FDUCxRQUFRLFdBQVc7QUFDakIscUJBQUssT0FBTyxLQUFLLEVBQUU7QUFBQSxjQUNyQjtBQUFBLFlBQ0YsQ0FBQztBQUVELG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksYUFBYyxPQUFPLE9BQU8sSUFBSSx1QkFBdUIsY0FBZSxZQUFZO0FBR3RGLGNBQUksT0FBTyxPQUFPLGFBQWE7QUFFN0IsZ0JBQUksT0FBTyxRQUFRLFVBQVU7QUFDM0IsbUJBQUssVUFBVTtBQUNmLG1CQUFLLE9BQU8sQ0FBQyxLQUFLLEdBQUcsQ0FBQztBQUFBLFlBQ3hCLE9BQU87QUFDTCxxQkFBTyxLQUFLO0FBQUEsWUFDZDtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIsbUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sUUFBUSxVQUFVO0FBQzNCLHNCQUFNLFVBQVU7QUFDaEIsc0JBQU0sT0FBTyxDQUFDLEtBQUssR0FBRyxDQUFDO0FBRXZCLG9CQUFJLE1BQU0sT0FBTztBQUVmLHdCQUFNLFlBQVksZUFBZTtBQUdqQyxzQkFBSSxDQUFDLE1BQU0sV0FBVyxDQUFDLE1BQU0sUUFBUSxLQUFLO0FBQ3hDLGdDQUFZLE9BQU8sVUFBVTtBQUFBLGtCQUMvQjtBQUVBLHNCQUFJLGVBQWUsV0FBVztBQUM1Qix3QkFBSSxPQUFPLE1BQU0sUUFBUSxjQUFjLGFBQWE7QUFDbEQsNEJBQU0sUUFBUSxVQUFVLGVBQWUsS0FBSyxPQUFPLElBQUksV0FBVztBQUNsRSw0QkFBTSxRQUFRLFVBQVUsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ2hFLDRCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxvQkFDbEUsT0FBTztBQUNMLDRCQUFNLFFBQVEsWUFBWSxLQUFLLEdBQUcsQ0FBQztBQUFBLG9CQUNyQztBQUFBLGtCQUNGLE9BQU87QUFDTCwwQkFBTSxRQUFRLElBQUksZUFBZSxLQUFLLE9BQU8sSUFBSSxXQUFXO0FBQUEsa0JBQzlEO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxNQUFNLFVBQVUsTUFBTSxHQUFHO0FBQUEsY0FDaEMsT0FBTztBQUNMLHVCQUFPLE1BQU07QUFBQSxjQUNmO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxpQkFBTztBQUFBLFFBQ1Q7QUFVQSxhQUFLLFVBQVUsTUFBTSxTQUFTLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFDekMsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssV0FBVztBQUNuQixtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEtBQUssV0FBVyxVQUFVO0FBQzVCLGlCQUFLLE9BQU8sS0FBSztBQUFBLGNBQ2YsT0FBTztBQUFBLGNBQ1AsUUFBUSxXQUFXO0FBQ2pCLHFCQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLGNBQ3RCO0FBQUEsWUFDRixDQUFDO0FBRUQsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSyxPQUFPLE1BQU0sV0FBWSxJQUFJO0FBQ2xDLGNBQUssT0FBTyxNQUFNLFdBQVksT0FBTztBQUdyQyxjQUFJLE9BQU8sT0FBTyxhQUFhO0FBRTdCLGdCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLG1CQUFLLE9BQU8sQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFlBQ3RCLE9BQU87QUFDTCxxQkFBTyxLQUFLO0FBQUEsWUFDZDtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIsbUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLHNCQUFNLE9BQU8sQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUVyQixvQkFBSSxNQUFNLE9BQU87QUFFZixzQkFBSSxDQUFDLE1BQU0sV0FBVyxNQUFNLFFBQVEsS0FBSztBQUN2QyxnQ0FBWSxPQUFPLFNBQVM7QUFBQSxrQkFDOUI7QUFFQSxzQkFBSSxPQUFPLE1BQU0sUUFBUSxjQUFjLGFBQWE7QUFDbEQsMEJBQU0sUUFBUSxVQUFVLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUNoRSwwQkFBTSxRQUFRLFVBQVUsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ2hFLDBCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxrQkFDbEUsT0FBTztBQUNMLDBCQUFNLFFBQVEsWUFBWSxHQUFHLEdBQUcsQ0FBQztBQUFBLGtCQUNuQztBQUFBLGdCQUNGO0FBRUEscUJBQUssTUFBTSxPQUFPLE1BQU0sR0FBRztBQUFBLGNBQzdCLE9BQU87QUFDTCx1QkFBTyxNQUFNO0FBQUEsY0FDZjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBWUEsYUFBSyxVQUFVLGNBQWMsU0FBUyxHQUFHLEdBQUcsR0FBRyxJQUFJO0FBQ2pELGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixpQkFBSyxPQUFPLEtBQUs7QUFBQSxjQUNmLE9BQU87QUFBQSxjQUNQLFFBQVEsV0FBVztBQUNqQixxQkFBSyxZQUFZLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxjQUM5QjtBQUFBLFlBQ0YsQ0FBQztBQUVELG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUssT0FBTyxNQUFNLFdBQVksS0FBSyxhQUFhLENBQUMsSUFBSTtBQUNyRCxjQUFLLE9BQU8sTUFBTSxXQUFZLEtBQUssYUFBYSxDQUFDLElBQUk7QUFHckQsY0FBSSxPQUFPLE9BQU8sYUFBYTtBQUU3QixnQkFBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixtQkFBSyxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxZQUM5QixPQUFPO0FBQ0wscUJBQU8sS0FBSztBQUFBLFlBQ2Q7QUFBQSxVQUNGO0FBR0EsY0FBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLG1CQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBRS9CLGdCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRWxDLGdCQUFJLE9BQU87QUFDVCxrQkFBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixzQkFBTSxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFFN0Isb0JBQUksTUFBTSxPQUFPO0FBRWYsc0JBQUksQ0FBQyxNQUFNLFNBQVM7QUFFbEIsd0JBQUksQ0FBQyxNQUFNLE1BQU07QUFDZiw0QkFBTSxPQUFPLEtBQUssUUFBUSxDQUFDLEdBQUcsR0FBRyxJQUFJO0FBQUEsb0JBQ3ZDO0FBRUEsZ0NBQVksT0FBTyxTQUFTO0FBQUEsa0JBQzlCO0FBRUEsc0JBQUksT0FBTyxNQUFNLFFBQVEsaUJBQWlCLGFBQWE7QUFDckQsMEJBQU0sUUFBUSxhQUFhLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUNuRSwwQkFBTSxRQUFRLGFBQWEsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ25FLDBCQUFNLFFBQVEsYUFBYSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxrQkFDckUsT0FBTztBQUNMLDBCQUFNLFFBQVEsZUFBZSxHQUFHLEdBQUcsQ0FBQztBQUFBLGtCQUN0QztBQUFBLGdCQUNGO0FBRUEscUJBQUssTUFBTSxlQUFlLE1BQU0sR0FBRztBQUFBLGNBQ3JDLE9BQU87QUFDTCx1QkFBTyxNQUFNO0FBQUEsY0FDZjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBZ0NBLGFBQUssVUFBVSxhQUFhLFdBQVc7QUFDckMsY0FBSSxPQUFPO0FBQ1gsY0FBSSxPQUFPO0FBQ1gsY0FBSSxHQUFHLElBQUk7QUFHWCxjQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIsbUJBQU8sS0FBSztBQUFBLFVBQ2QsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixnQkFBSSxPQUFPLEtBQUssQ0FBQyxNQUFNLFVBQVU7QUFDL0Isa0JBQUksS0FBSyxDQUFDO0FBR1Ysa0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0Isb0JBQUksQ0FBQyxFQUFFLFlBQVk7QUFDakIsb0JBQUUsYUFBYTtBQUFBLG9CQUNiLGdCQUFnQixFQUFFO0FBQUEsb0JBQ2xCLGdCQUFnQixFQUFFO0FBQUEsb0JBQ2xCLGVBQWUsRUFBRTtBQUFBLG9CQUNqQixlQUFlLEVBQUU7QUFBQSxvQkFDakIsYUFBYSxFQUFFO0FBQUEsb0JBQ2YsYUFBYSxFQUFFO0FBQUEsb0JBQ2YsZUFBZSxFQUFFO0FBQUEsb0JBQ2pCLGNBQWMsRUFBRTtBQUFBLGtCQUNsQjtBQUFBLGdCQUNGO0FBRUEscUJBQUssY0FBYztBQUFBLGtCQUNqQixnQkFBZ0IsT0FBTyxFQUFFLFdBQVcsbUJBQW1CLGNBQWMsRUFBRSxXQUFXLGlCQUFpQixLQUFLO0FBQUEsa0JBQ3hHLGdCQUFnQixPQUFPLEVBQUUsV0FBVyxtQkFBbUIsY0FBYyxFQUFFLFdBQVcsaUJBQWlCLEtBQUs7QUFBQSxrQkFDeEcsZUFBZSxPQUFPLEVBQUUsV0FBVyxrQkFBa0IsY0FBYyxFQUFFLFdBQVcsZ0JBQWdCLEtBQUs7QUFBQSxrQkFDckcsZUFBZSxPQUFPLEVBQUUsV0FBVyxrQkFBa0IsY0FBYyxFQUFFLFdBQVcsZ0JBQWdCLEtBQUs7QUFBQSxrQkFDckcsYUFBYSxPQUFPLEVBQUUsV0FBVyxnQkFBZ0IsY0FBYyxFQUFFLFdBQVcsY0FBYyxLQUFLO0FBQUEsa0JBQy9GLGFBQWEsT0FBTyxFQUFFLFdBQVcsZ0JBQWdCLGNBQWMsRUFBRSxXQUFXLGNBQWMsS0FBSztBQUFBLGtCQUMvRixlQUFlLE9BQU8sRUFBRSxXQUFXLGtCQUFrQixjQUFjLEVBQUUsV0FBVyxnQkFBZ0IsS0FBSztBQUFBLGtCQUNyRyxjQUFjLE9BQU8sRUFBRSxXQUFXLGlCQUFpQixjQUFjLEVBQUUsV0FBVyxlQUFlLEtBQUs7QUFBQSxnQkFDcEc7QUFBQSxjQUNGO0FBQUEsWUFDRixPQUFPO0FBRUwsc0JBQVEsS0FBSyxXQUFXLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO0FBQzdDLHFCQUFPLFFBQVEsTUFBTSxjQUFjLEtBQUs7QUFBQSxZQUMxQztBQUFBLFVBQ0YsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixnQkFBSSxLQUFLLENBQUM7QUFDVixpQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxVQUMzQjtBQUdBLGNBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixtQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQixvQkFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFOUIsZ0JBQUksT0FBTztBQUVULGtCQUFJLEtBQUssTUFBTTtBQUNmLG1CQUFLO0FBQUEsZ0JBQ0gsZ0JBQWdCLE9BQU8sRUFBRSxtQkFBbUIsY0FBYyxFQUFFLGlCQUFpQixHQUFHO0FBQUEsZ0JBQ2hGLGdCQUFnQixPQUFPLEVBQUUsbUJBQW1CLGNBQWMsRUFBRSxpQkFBaUIsR0FBRztBQUFBLGdCQUNoRixlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQixHQUFHO0FBQUEsZ0JBQzdFLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCLEdBQUc7QUFBQSxnQkFDN0UsYUFBYSxPQUFPLEVBQUUsZ0JBQWdCLGNBQWMsRUFBRSxjQUFjLEdBQUc7QUFBQSxnQkFDdkUsYUFBYSxPQUFPLEVBQUUsZ0JBQWdCLGNBQWMsRUFBRSxjQUFjLEdBQUc7QUFBQSxnQkFDdkUsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0IsR0FBRztBQUFBLGdCQUM3RSxjQUFjLE9BQU8sRUFBRSxpQkFBaUIsY0FBYyxFQUFFLGVBQWUsR0FBRztBQUFBLGNBQzVFO0FBR0Esa0JBQUksU0FBUyxNQUFNO0FBQ25CLGtCQUFJLENBQUMsUUFBUTtBQUVYLG9CQUFJLENBQUMsTUFBTSxNQUFNO0FBQ2Ysd0JBQU0sT0FBTyxLQUFLLFFBQVEsQ0FBQyxHQUFHLEdBQUcsSUFBSTtBQUFBLGdCQUN2QztBQUdBLDRCQUFZLE9BQU8sU0FBUztBQUM1Qix5QkFBUyxNQUFNO0FBQUEsY0FDakI7QUFHQSxxQkFBTyxpQkFBaUIsR0FBRztBQUMzQixxQkFBTyxpQkFBaUIsR0FBRztBQUMzQixxQkFBTyxnQkFBZ0IsR0FBRztBQUMxQixxQkFBTyxnQkFBZ0IsR0FBRztBQUMxQixxQkFBTyxjQUFjLEdBQUc7QUFDeEIscUJBQU8sY0FBYyxHQUFHO0FBQ3hCLHFCQUFPLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFPLGVBQWUsR0FBRztBQUFBLFlBQzNCO0FBQUEsVUFDRjtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLGNBQU0sVUFBVSxPQUFRLDBCQUFTLFFBQVE7QUFDdkMsaUJBQU8sV0FBVztBQUNoQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGlCQUFLLGVBQWUsT0FBTztBQUMzQixpQkFBSyxVQUFVLE9BQU87QUFDdEIsaUJBQUssT0FBTyxPQUFPO0FBQ25CLGlCQUFLLGNBQWMsT0FBTztBQUcxQixtQkFBTyxLQUFLLElBQUk7QUFHaEIsZ0JBQUksS0FBSyxTQUFTO0FBQ2hCLHFCQUFPLE9BQU8sS0FBSyxPQUFPO0FBQUEsWUFDNUIsV0FBVyxLQUFLLE1BQU07QUFDcEIscUJBQU8sSUFBSSxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEdBQUc7QUFBQSxZQUMvRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGLEdBQUcsTUFBTSxVQUFVLElBQUk7QUFPdkIsY0FBTSxVQUFVLFFBQVMsMEJBQVMsUUFBUTtBQUN4QyxpQkFBTyxXQUFXO0FBQ2hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssZUFBZSxPQUFPO0FBQzNCLGlCQUFLLFVBQVUsT0FBTztBQUN0QixpQkFBSyxPQUFPLE9BQU87QUFDbkIsaUJBQUssY0FBYyxPQUFPO0FBRzFCLGdCQUFJLEtBQUssU0FBUztBQUNoQixxQkFBTyxPQUFPLEtBQUssT0FBTztBQUFBLFlBQzVCLFdBQVcsS0FBSyxNQUFNO0FBQ3BCLHFCQUFPLElBQUksS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxHQUFHO0FBQUEsWUFDL0QsV0FBVyxLQUFLLFNBQVM7QUFFdkIsbUJBQUssUUFBUSxXQUFXLENBQUM7QUFDekIsbUJBQUssVUFBVTtBQUNmLHFCQUFPLGVBQWUsSUFBSTtBQUFBLFlBQzVCO0FBR0EsbUJBQU8sT0FBTyxLQUFLLElBQUk7QUFBQSxVQUN6QjtBQUFBLFFBQ0YsR0FBRyxNQUFNLFVBQVUsS0FBSztBQVV4QixZQUFJLGNBQWMsU0FBUyxPQUFPLE1BQU07QUFDdEMsaUJBQU8sUUFBUTtBQUdmLGNBQUksU0FBUyxXQUFXO0FBQ3RCLGtCQUFNLFVBQVUsT0FBTyxJQUFJLGFBQWE7QUFDeEMsa0JBQU0sUUFBUSxpQkFBaUIsTUFBTSxZQUFZO0FBQ2pELGtCQUFNLFFBQVEsaUJBQWlCLE1BQU0sWUFBWTtBQUNqRCxrQkFBTSxRQUFRLGdCQUFnQixNQUFNLFlBQVk7QUFDaEQsa0JBQU0sUUFBUSxnQkFBZ0IsTUFBTSxZQUFZO0FBQ2hELGtCQUFNLFFBQVEsY0FBYyxNQUFNLFlBQVk7QUFDOUMsa0JBQU0sUUFBUSxjQUFjLE1BQU0sWUFBWTtBQUM5QyxrQkFBTSxRQUFRLGdCQUFnQixNQUFNLFlBQVk7QUFDaEQsa0JBQU0sUUFBUSxlQUFlLE1BQU0sWUFBWTtBQUUvQyxnQkFBSSxPQUFPLE1BQU0sUUFBUSxjQUFjLGFBQWE7QUFDbEQsb0JBQU0sUUFBUSxVQUFVLGVBQWUsTUFBTSxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUM1RSxvQkFBTSxRQUFRLFVBQVUsZUFBZSxNQUFNLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQzVFLG9CQUFNLFFBQVEsVUFBVSxlQUFlLE1BQU0sS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxZQUM5RSxPQUFPO0FBQ0wsb0JBQU0sUUFBUSxZQUFZLE1BQU0sS0FBSyxDQUFDLEdBQUcsTUFBTSxLQUFLLENBQUMsR0FBRyxNQUFNLEtBQUssQ0FBQyxDQUFDO0FBQUEsWUFDdkU7QUFFQSxnQkFBSSxPQUFPLE1BQU0sUUFBUSxpQkFBaUIsYUFBYTtBQUNyRCxvQkFBTSxRQUFRLGFBQWEsZUFBZSxNQUFNLGFBQWEsQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ3ZGLG9CQUFNLFFBQVEsYUFBYSxlQUFlLE1BQU0sYUFBYSxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDdkYsb0JBQU0sUUFBUSxhQUFhLGVBQWUsTUFBTSxhQUFhLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLFlBQ3pGLE9BQU87QUFDTCxvQkFBTSxRQUFRLGVBQWUsTUFBTSxhQUFhLENBQUMsR0FBRyxNQUFNLGFBQWEsQ0FBQyxHQUFHLE1BQU0sYUFBYSxDQUFDLENBQUM7QUFBQSxZQUNsRztBQUFBLFVBQ0YsT0FBTztBQUNMLGtCQUFNLFVBQVUsT0FBTyxJQUFJLG1CQUFtQjtBQUM5QyxrQkFBTSxRQUFRLElBQUksZUFBZSxNQUFNLFNBQVMsT0FBTyxJQUFJLFdBQVc7QUFBQSxVQUN4RTtBQUVBLGdCQUFNLFFBQVEsUUFBUSxNQUFNLEtBQUs7QUFHakMsY0FBSSxDQUFDLE1BQU0sU0FBUztBQUNsQixrQkFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLLE1BQU0sS0FBSyxJQUFJO0FBQUEsVUFDM0Q7QUFBQSxRQUNGO0FBQUEsTUFDRixHQUFHO0FBQUE7QUFBQTs7O0FDL3FHSCxzQkFBNkI7QUFZN0IsTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDVCxNQUFtQjtBQUFBLElBQ25CLE1BQXFDLENBQUM7QUFBQSxJQUN0QyxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsSUFFbkIsU0FBZTtBQUNiLFVBQUksS0FBSyxTQUFVO0FBQ25CLFdBQUssV0FBVztBQUVoQixXQUFLLElBQUksTUFBTSxJQUFJLG1CQUFLLEVBQUUsS0FBSyxDQUFDLDRCQUE0QixHQUFHLFFBQVEsS0FBSyxDQUFDO0FBQzdFLFdBQUssSUFBSSxRQUFRLElBQUksbUJBQUssRUFBRSxLQUFLLENBQUMsOEJBQThCLEdBQUcsUUFBUSxJQUFJLENBQUM7QUFDaEYsV0FBSyxJQUFJLFFBQVEsSUFBSSxtQkFBSyxFQUFFLEtBQUssQ0FBQyw2QkFBNkIsR0FBRyxRQUFRLEtBQUssQ0FBQztBQUNoRixXQUFLLElBQUksY0FBYyxJQUFJLG1CQUFLLEVBQUUsS0FBSyxDQUFDLCtCQUErQixHQUFHLFFBQVEsS0FBSyxDQUFDO0FBQ3hGLFdBQUssSUFBSSxNQUFNLElBQUksbUJBQUssRUFBRSxLQUFLLENBQUMsNkJBQTZCLEdBQUcsUUFBUSxJQUFJLENBQUM7QUFDN0UsV0FBSyxJQUFJLE9BQU8sSUFBSSxtQkFBSyxFQUFFLEtBQUssQ0FBQyx1QkFBdUIsR0FBRyxRQUFRLEtBQUssQ0FBQztBQUN6RSxXQUFLLElBQUksVUFBVSxJQUFJLG1CQUFLLEVBQUUsS0FBSyxDQUFDLDBCQUEwQixHQUFHLFFBQVEsSUFBSSxDQUFDO0FBQzlFLFdBQUssSUFBSSxRQUFRLElBQUksbUJBQUssRUFBRSxLQUFLLENBQUMsd0JBQXdCLEdBQUcsUUFBUSxLQUFLLENBQUM7QUFFM0UsV0FBSyxNQUFNLElBQUksbUJBQUs7QUFBQSxRQUNsQixLQUFLLENBQUMsc0JBQXNCO0FBQUEsUUFDNUIsTUFBTTtBQUFBLFFBQ04sUUFBUTtBQUFBLE1BQ1YsQ0FBQztBQUNELFVBQUksQ0FBQyxLQUFLLE9BQU87QUFDZixhQUFLLElBQUksS0FBSztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLElBRUEsS0FBSyxLQUFhLE9BQU8sR0FBVztBQUNsQyxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBVTtBQUNsQyxZQUFNLElBQUksS0FBSyxJQUFJLEdBQUc7QUFDdEIsVUFBSSxDQUFDLEVBQUc7QUFDUixZQUFNLEtBQUssRUFBRSxLQUFLO0FBQ2xCLFVBQUksU0FBUyxHQUFLO0FBQ2hCLFVBQUUsS0FBSyxNQUFNLEVBQUU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVBLGFBQXNCO0FBQ3BCLFdBQUssUUFBUSxDQUFDLEtBQUs7QUFDbkIsMkJBQU8sS0FBSyxLQUFLLEtBQUs7QUFDdEIsVUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksUUFBUSxHQUFHO0FBQ2xELGFBQUssSUFBSSxLQUFLO0FBQUEsTUFDaEI7QUFDQSxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFQSxVQUFtQjtBQUNqQixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUVPLE1BQU0sUUFBUSxJQUFJLGFBQWE7OztBQ2hCdEMsTUFBTSxjQUEyQjtBQUFBLElBQy9CLEVBQUUsTUFBTSwrQkFBc0IsSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQUEsSUFDM0UsRUFBRSxNQUFNLHNCQUFpQixJQUFJLE1BQU0sSUFBSSxNQUFNLEtBQUssTUFBTSxPQUFPLE1BQU07QUFBQSxJQUNyRSxFQUFFLE1BQU0sdURBQW9CLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSyxNQUFNLE9BQU8sTUFBTTtBQUFBLElBQ3hFLEVBQUUsTUFBTSxzQkFBaUIsSUFBSSxNQUFNLElBQUksTUFBTSxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQUEsSUFDdEUsRUFBRSxNQUFNLDJCQUFpQixJQUFJLEtBQUssSUFBSSxNQUFNLEtBQUssTUFBTSxPQUFPLEtBQUs7QUFBQSxFQUNyRTtBQUVPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxVQUFVO0FBQUEsSUFDVixRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxNQUFNO0FBQUEsSUFFTixZQUE0QixDQUFDO0FBQUEsSUFDN0IsUUFBcUIsQ0FBQztBQUFBLElBQ3RCLFdBQThCLENBQUM7QUFBQSxJQUMvQixRQUF1QixDQUFDO0FBQUEsSUFDeEIsWUFBWTtBQUFBLElBQ1osaUJBQWlCO0FBQUEsSUFFekIsWUFBWSxVQUE2QixVQUE2QjtBQUNwRSxXQUFLLFNBQVM7QUFDZCxXQUFLLFdBQVc7QUFDaEIsWUFBTSxNQUFNLFNBQVMsV0FBVyxJQUFJO0FBQ3BDLFlBQU0sUUFBUSxTQUFTLFdBQVcsSUFBSTtBQUN0QyxVQUFJLENBQUMsT0FBTyxDQUFDLE1BQU8sT0FBTSxJQUFJLE1BQU0sd0JBQXdCO0FBQzVELFdBQUssTUFBTTtBQUNYLFdBQUssUUFBUTtBQUViLFdBQUssUUFBUSxJQUFJLE1BQU07QUFDdkIsV0FBSyxNQUFNLFNBQVMsTUFBTTtBQUN4QixhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUNBLFdBQUssTUFBTSxNQUFNO0FBRWpCLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssTUFBTSxLQUFLO0FBQUEsVUFDZCxHQUFHLEtBQUssT0FBTztBQUFBLFVBQ2YsR0FBRyxLQUFLLE9BQU87QUFBQSxVQUNmLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksUUFBUyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzdCLEdBQUcsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ3pCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2hDLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLElBRUEsU0FBZTtBQUNiLFdBQUssTUFBTSxLQUFLLElBQUksT0FBTyxvQkFBb0IsR0FBRyxDQUFDO0FBQ25ELFdBQUssUUFBUSxPQUFPO0FBQ3BCLFdBQUssU0FBUyxPQUFPO0FBQ3JCLGlCQUFXLEtBQUssQ0FBQyxLQUFLLFFBQVEsS0FBSyxRQUFRLEdBQUc7QUFDNUMsVUFBRSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHLENBQUM7QUFDdkQsVUFBRSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHLENBQUM7QUFDekQsVUFBRSxNQUFNLFFBQVEsR0FBRyxLQUFLLEtBQUs7QUFDN0IsVUFBRSxNQUFNLFNBQVMsR0FBRyxLQUFLLE1BQU07QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUVBLGdCQUFnQixHQUFXLEdBQVcsUUFBUSxXQUFXLFFBQVEsSUFBSSxRQUFRLEtBQVc7QUFDdEYsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsY0FBTSxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN0QyxjQUFNLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSSxRQUFRO0FBQzVDLGNBQU0sVUFBVSxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQ3ZDLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUMvQixHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQy9CLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3BCLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxNQUFNO0FBQUEsVUFDMUIsTUFBTSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDNUIsT0FBTyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDN0IsTUFBTTtBQUFBLFVBQ047QUFBQSxVQUNBO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVBLGVBQWUsR0FBVyxHQUFXLFFBQVEsV0FBVyxZQUFZLEtBQVc7QUFDN0UsV0FBSyxNQUFNLEtBQUs7QUFBQSxRQUNkO0FBQUEsUUFDQTtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1I7QUFBQSxRQUNBLE9BQU87QUFBQSxRQUNQO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsYUFBYSxHQUFXLEdBQVcsTUFBYyxRQUFRLFdBQVcsT0FBTyxJQUFVO0FBQ25GLFdBQUssU0FBUyxLQUFLO0FBQUEsUUFDakI7QUFBQSxRQUNBO0FBQUEsUUFDQSxJQUFJO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxRQUNBLE1BQU07QUFBQSxRQUNOLFNBQVM7QUFBQSxRQUNUO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsYUFBYSxZQUFZLEdBQUcsV0FBVyxNQUFZO0FBQ2pELFdBQUssaUJBQWlCLEtBQUssSUFBSSxLQUFLLGdCQUFnQixTQUFTO0FBQzdELFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxXQUFXLFFBQVE7QUFBQSxJQUNwRDtBQUFBLElBRUEsS0FBSyxJQUFrQjtBQUNyQixZQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLEdBQUcsRUFBRSxDQUFDO0FBRTdDLGlCQUFXLEtBQUssS0FBSyxPQUFPO0FBQzFCLFVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLLFVBQVUsS0FBSztBQUNuQyxVQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSyxVQUFVLEtBQUs7QUFBQSxNQUNyQztBQUVBLGVBQVMsSUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ25ELGNBQU0sSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUMxQixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxHQUFHO0FBQ2YsZUFBSyxVQUFVLE9BQU8sR0FBRyxDQUFDO0FBQzFCO0FBQUEsUUFDRjtBQUNBLFVBQUUsTUFBTSxLQUFLLElBQUksTUFBTSxPQUFPO0FBQzlCLFVBQUUsS0FBSyxFQUFFLEtBQUssS0FBSyxJQUFJLE1BQU0sT0FBTyxJQUFJLEtBQUs7QUFDN0MsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFBQSxNQUNoQjtBQUVBLGVBQVMsSUFBSSxLQUFLLE1BQU0sU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQy9DLGNBQU0sSUFBSSxLQUFLLE1BQU0sQ0FBQztBQUN0QixVQUFFLFdBQVcsRUFBRSxZQUFZLEVBQUUsVUFBVSxLQUFLLElBQUksR0FBRyxVQUFVLEdBQUcsSUFBSSxLQUFLO0FBQ3pFLFVBQUUsU0FBUyxVQUFVO0FBQ3JCLFlBQUksRUFBRSxTQUFTLEVBQUcsTUFBSyxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQUEsTUFDMUM7QUFFQSxlQUFTLElBQUksS0FBSyxTQUFTLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNsRCxjQUFNLElBQUksS0FBSyxTQUFTLENBQUM7QUFDekIsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsR0FBRztBQUNmLGVBQUssU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUN6QjtBQUFBLFFBQ0Y7QUFDQSxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNLEtBQUssSUFBSSxNQUFNLE9BQU87QUFBQSxNQUNoQztBQUVBLFVBQUksS0FBSyxZQUFZLEdBQUc7QUFDdEIsYUFBSyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBWSxPQUFPO0FBQ3JELFlBQUksS0FBSyxjQUFjLEVBQUcsTUFBSyxpQkFBaUI7QUFBQSxNQUNsRDtBQUFBLElBQ0Y7QUFBQSxJQUVBLFNBQWU7QUFDYixZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sSUFBSSxLQUFLO0FBRWYsVUFBSSxLQUFLO0FBQ1QsVUFBSSxNQUFNLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFHNUIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRXZCLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGNBQU0sV0FBVyxLQUFLLE1BQU0sUUFBUSxLQUFLLE1BQU07QUFDL0MsY0FBTSxZQUFZLElBQUk7QUFDdEIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxLQUFLO0FBQ1QsWUFBSSxLQUFLO0FBQ1QsWUFBSSxLQUFLO0FBQ1QsWUFBSSxZQUFZLFVBQVU7QUFDeEIsZUFBSztBQUNMLGVBQUssSUFBSTtBQUNULGdCQUFNLElBQUksTUFBTTtBQUFBLFFBQ2xCLE9BQU87QUFDTCxlQUFLO0FBQ0wsZUFBSyxJQUFJO0FBQ1QsZ0JBQU0sSUFBSSxNQUFNO0FBQUEsUUFDbEI7QUFDQSxZQUFJLGNBQWM7QUFDbEIsWUFBSSxVQUFVLEtBQUssT0FBTyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3hDLFlBQUksY0FBYztBQUFBLE1BQ3BCO0FBR0EsVUFBSSxLQUFLO0FBQ1QsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLGlCQUFXLEtBQUssYUFBYTtBQUMzQixZQUFJLEtBQUs7QUFDVCxZQUFJLFVBQVUsRUFBRSxLQUFLLEdBQUcsRUFBRSxLQUFLLENBQUM7QUFDaEMsWUFBSSxPQUFPLEVBQUUsR0FBRztBQUNoQixZQUFJLFlBQVksdUJBQXVCLEVBQUUsS0FBSztBQUM5QyxZQUFJLFNBQVMsRUFBRSxNQUFNLEdBQUcsQ0FBQztBQUN6QixZQUFJLFFBQVE7QUFBQSxNQUNkO0FBQ0EsVUFBSSxRQUFRO0FBR1osaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsWUFBSSxZQUFZLHVCQUF1QixFQUFFLEtBQUs7QUFDOUMsWUFBSSxVQUFVO0FBQ2QsWUFBSSxJQUFJLEVBQUUsSUFBSSxHQUFHLEVBQUUsSUFBSSxHQUFHLEVBQUUsR0FBRyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQzdDLFlBQUksS0FBSztBQUFBLE1BQ1g7QUFDQSxVQUFJLFFBQVE7QUFHWixTQUFHLEtBQUs7QUFDUixTQUFHLGFBQWEsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDaEMsU0FBRyxVQUFVLEdBQUcsR0FBRyxLQUFLLFNBQVMsT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM1RCxTQUFHLE1BQU0sS0FBSyxLQUFLLEtBQUssR0FBRztBQUUzQixVQUFJLEtBQUssWUFBWSxHQUFHO0FBQ3RCLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPLElBQUksS0FBSztBQUM1QyxjQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTyxJQUFJLEtBQUs7QUFDNUMsV0FBRyxVQUFVLElBQUksRUFBRTtBQUFBLE1BQ3JCO0FBR0EsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsV0FBRyxLQUFLO0FBQ1IsV0FBRyxjQUFjLEtBQUssSUFBSSxHQUFHLEVBQUUsS0FBSztBQUNwQyxXQUFHLGNBQWMsRUFBRTtBQUNuQixXQUFHLFlBQVk7QUFDZixXQUFHLFlBQVksQ0FBQyxJQUFJLENBQUMsQ0FBQztBQUN0QixXQUFHLFVBQVU7QUFDYixXQUFHLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFFBQVEsR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6QyxXQUFHLE9BQU87QUFDVixXQUFHLFFBQVE7QUFBQSxNQUNiO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsY0FBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDeEMsV0FBRyxLQUFLO0FBQ1IsV0FBRyxjQUFjLEVBQUUsUUFBUTtBQUMzQixXQUFHLFlBQVksRUFBRTtBQUNqQixXQUFHLFVBQVU7QUFDYixXQUFHLElBQUksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFFBQVEsTUFBTSxNQUFNLElBQUksR0FBRyxLQUFLLEtBQUssQ0FBQztBQUN6RCxXQUFHLEtBQUs7QUFDUixXQUFHLFFBQVE7QUFBQSxNQUNiO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFVBQVU7QUFDN0IsY0FBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDeEMsV0FBRyxLQUFLO0FBQ1IsV0FBRyxjQUFjLEtBQUssSUFBSSxHQUFHLElBQUksR0FBRztBQUNwQyxXQUFHLE9BQU8sT0FBTyxFQUFFLElBQUk7QUFDdkIsV0FBRyxZQUFZO0FBQ2YsV0FBRyxZQUFZO0FBQ2YsV0FBRyxjQUFjO0FBQ2pCLFdBQUcsV0FBVyxFQUFFLE1BQU0sRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUM5QixXQUFHLFlBQVksRUFBRTtBQUNqQixXQUFHLFNBQVMsRUFBRSxNQUFNLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDNUIsV0FBRyxRQUFRO0FBQUEsTUFDYjtBQUVBLFNBQUcsUUFBUTtBQUFBLElBQ2I7QUFBQSxFQUNGOzs7QUM5VE8sTUFBTSxhQUE0QjtBQUFBO0FBQUEsSUFFdkM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxJQUNaO0FBQUEsRUFDRjtBQUVPLE1BQU0sZUFBZ0QsT0FBTztBQUFBLElBQ2xFLFdBQVcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLElBQUksQ0FBQyxDQUFDO0FBQUEsRUFDakM7QUFFQSxXQUFTLGNBQWMsR0FBb0I7QUFDekMsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxFQUFHLFFBQU87QUFDMUMsVUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssQ0FBQyxDQUFDO0FBQ2pDLFdBQU8sSUFBSSxNQUFNO0FBQUEsRUFDbkI7QUFFQSxXQUFTLFNBQVMsR0FBbUI7QUFDbkMsUUFBSSxNQUFNO0FBQ1YsUUFBSSxPQUFPO0FBQ1gsV0FBTyxPQUFPLEdBQUc7QUFDZixhQUFPLE9BQU87QUFDZCxhQUFPLEtBQUssTUFBTSxPQUFPLEVBQUU7QUFBQSxJQUM3QjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBRUEsV0FBUyxrQkFBa0IsR0FBbUI7QUFDNUMsUUFBSSxJQUFJLEVBQUcsUUFBTztBQUNsQixRQUFJLE1BQU07QUFDVixVQUFNLFFBQVEsS0FBSyxNQUFNLEtBQUssS0FBSyxDQUFDLENBQUM7QUFDckMsYUFBUyxJQUFJLEdBQUcsS0FBSyxPQUFPLEtBQUs7QUFDL0IsVUFBSSxJQUFJLE1BQU0sR0FBRztBQUNmLGVBQU87QUFDUCxjQUFNLFFBQVEsSUFBSTtBQUNsQixZQUFJLFVBQVUsRUFBRyxRQUFPO0FBQUEsTUFDMUI7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLFFBQVEsR0FBb0I7QUFDMUMsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxFQUFHLFFBQU87QUFDMUMsUUFBSSxNQUFNLEVBQUcsUUFBTztBQUNwQixRQUFJLElBQUksTUFBTSxFQUFHLFFBQU87QUFDeEIsVUFBTSxRQUFRLEtBQUssTUFBTSxLQUFLLEtBQUssQ0FBQyxDQUFDO0FBQ3JDLGFBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLLEdBQUc7QUFDbEMsVUFBSSxJQUFJLE1BQU0sRUFBRyxRQUFPO0FBQUEsSUFDMUI7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsWUFBWSxHQUFvQjtBQUM5QyxXQUFPLFFBQVEsQ0FBQyxNQUFNLFFBQVEsSUFBSSxDQUFDLEtBQUssUUFBUSxJQUFJLENBQUM7QUFBQSxFQUN2RDtBQUVPLFdBQVMsbUJBQW1CLEdBQW9CO0FBQ3JELFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksRUFBRyxRQUFPO0FBQzFDLFFBQUksT0FBTztBQUNYLFdBQU8sT0FBTyxNQUFNLEVBQUcsU0FBUTtBQUMvQixhQUFTLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxLQUFLLEdBQUc7QUFDckMsVUFBSSxPQUFPLE1BQU0sR0FBRztBQUNsQixZQUFJLElBQUksTUFBTSxFQUFHLFFBQU87QUFDeEIsZUFBTyxPQUFPLE1BQU0sRUFBRyxTQUFRO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQ0EsV0FBTyxPQUFPLEtBQUssT0FBTyxNQUFNO0FBQUEsRUFDbEM7QUFFTyxXQUFTLG1CQUFtQixHQUFvQjtBQUNyRCxXQUFPLFFBQVEsQ0FBQyxLQUFLLElBQUksTUFBTTtBQUFBLEVBQ2pDO0FBRU8sV0FBUyxvQkFBb0IsR0FBb0I7QUFDdEQsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxFQUFHLFFBQU87QUFDMUMsVUFBTSxPQUFPLEtBQUssSUFBSTtBQUN0QixRQUFJLENBQUMsY0FBYyxJQUFJLEVBQUcsUUFBTztBQUNqQyxVQUFNLElBQUksS0FBSyxNQUFNLEtBQUssS0FBSyxJQUFJLENBQUM7QUFDcEMsWUFBUSxJQUFJLEtBQUssTUFBTTtBQUFBLEVBQ3pCO0FBRU8sV0FBUyxhQUFhLEdBQW9CO0FBQy9DLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksRUFBRyxRQUFPO0FBQzFDLFVBQU0sT0FBTyxLQUFLLElBQUk7QUFDdEIsUUFBSSxDQUFDLGNBQWMsSUFBSSxFQUFHLFFBQU87QUFDakMsVUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxDQUFDO0FBQ3BDLFlBQVEsSUFBSSxLQUFLLE1BQU07QUFBQSxFQUN6QjtBQUVPLFdBQVMsWUFBWSxHQUFvQjtBQUM5QyxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEVBQUcsUUFBTztBQUMxQyxVQUFNLE9BQU8sSUFBSSxJQUFJO0FBQ3JCLFFBQUksQ0FBQyxjQUFjLElBQUksRUFBRyxRQUFPO0FBQ2pDLFVBQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksQ0FBQztBQUNwQyxZQUFRLElBQUksS0FBSyxNQUFNO0FBQUEsRUFDekI7QUFFTyxXQUFTLGlCQUFpQixHQUFvQjtBQUNuRCxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEVBQUcsUUFBTztBQUMxQyxXQUFPLGNBQWMsSUFBSSxJQUFJLENBQUM7QUFBQSxFQUNoQztBQUVPLFdBQVMsYUFBYSxHQUFvQjtBQUMvQyxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEdBQUksUUFBTztBQUMzQyxVQUFNLElBQUksT0FBTyxDQUFDO0FBQ2xCLFdBQU8sTUFBTSxFQUFFLE1BQU0sRUFBRSxFQUFFLFFBQVEsRUFBRSxLQUFLLEVBQUU7QUFBQSxFQUM1QztBQUVPLFdBQVMsbUJBQW1CLEdBQW9CO0FBQ3JELFdBQU8sS0FBSyxNQUFNLFFBQVEsQ0FBQyxLQUFLLGFBQWEsQ0FBQztBQUFBLEVBQ2hEO0FBRU8sV0FBUyxRQUFRLEdBQW9CO0FBQzFDLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksTUFBTSxDQUFDLFFBQVEsQ0FBQyxFQUFHLFFBQU87QUFDMUQsVUFBTSxNQUFNLE9BQU8sT0FBTyxDQUFDLEVBQUUsTUFBTSxFQUFFLEVBQUUsUUFBUSxFQUFFLEtBQUssRUFBRSxDQUFDO0FBQ3pELFdBQU8sUUFBUSxLQUFLLFFBQVEsR0FBRztBQUFBLEVBQ2pDO0FBRU8sV0FBUyxlQUFlLEdBQW9CO0FBQ2pELFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksSUFBSyxRQUFPO0FBQzVDLFVBQU0sU0FBUyxPQUFPLENBQUMsRUFBRSxNQUFNLEVBQUUsRUFBRSxJQUFJLE1BQU07QUFDN0MsVUFBTSxJQUFJLE9BQU87QUFDakIsUUFBSSxNQUFNO0FBQ1YsZUFBVyxLQUFLLE9BQVEsUUFBTyxLQUFLLElBQUksR0FBRyxDQUFDO0FBQzVDLFdBQU8sUUFBUTtBQUFBLEVBQ2pCO0FBRU8sV0FBUyxnQkFBZ0IsR0FBb0I7QUFDbEQsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxFQUFHLFFBQU87QUFDMUMsV0FBTyxjQUFjLENBQUM7QUFBQSxFQUN4QjtBQUVPLFdBQVMsY0FBYyxHQUFvQjtBQUNoRCxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEVBQUcsUUFBTztBQUMxQyxVQUFNLElBQUksS0FBSyxNQUFNLEtBQUssS0FBSyxDQUFDLENBQUM7QUFDakMsV0FBTyxJQUFJLElBQUksTUFBTTtBQUFBLEVBQ3ZCO0FBRU8sV0FBUyxhQUFhLEdBQW9CO0FBQy9DLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksRUFBRyxRQUFPO0FBQzFDLFdBQU8sY0FBYyxJQUFJLElBQUksQ0FBQztBQUFBLEVBQ2hDO0FBRU8sV0FBUyxtQkFBbUIsR0FBb0I7QUFDckQsV0FBTyxLQUFLLE1BQU0sZ0JBQWdCLENBQUMsS0FBSyxhQUFhLENBQUM7QUFBQSxFQUN4RDtBQUVPLFdBQVMsWUFBWSxHQUFvQjtBQUM5QyxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEVBQUcsUUFBTztBQUMxQyxVQUFNLE9BQU8sSUFBSSxJQUFJO0FBQ3JCLFdBQU8sY0FBYyxPQUFPLENBQUMsS0FBSyxjQUFjLE9BQU8sQ0FBQztBQUFBLEVBQzFEO0FBRU8sV0FBUyxVQUFVLEdBQW9CO0FBQzVDLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksR0FBSSxRQUFPO0FBQzNDLFVBQU0sTUFBTSxTQUFTLENBQUM7QUFDdEIsV0FBTyxNQUFNLEtBQUssSUFBSSxRQUFRO0FBQUEsRUFDaEM7QUFFTyxXQUFTLFFBQVEsR0FBb0I7QUFDMUMsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxFQUFHLFFBQU87QUFDMUMsVUFBTSxPQUFPLG9CQUFJLElBQVk7QUFDN0IsUUFBSSxNQUFNO0FBQ1YsV0FBTyxRQUFRLEtBQUssQ0FBQyxLQUFLLElBQUksR0FBRyxHQUFHO0FBQ2xDLFdBQUssSUFBSSxHQUFHO0FBQ1osVUFBSSxPQUFPO0FBQ1gsVUFBSSxPQUFPO0FBQ1gsYUFBTyxPQUFPLEdBQUc7QUFDZixjQUFNLElBQUksT0FBTztBQUNqQixnQkFBUSxJQUFJO0FBQ1osZUFBTyxLQUFLLE1BQU0sT0FBTyxFQUFFO0FBQUEsTUFDN0I7QUFDQSxZQUFNO0FBQUEsSUFDUjtBQUNBLFdBQU8sUUFBUTtBQUFBLEVBQ2pCO0FBRU8sV0FBUyxXQUFXLEdBQW9CO0FBQzdDLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksRUFBRyxRQUFPO0FBQzFDLFlBQVEsSUFBSyxJQUFJLE9BQVE7QUFBQSxFQUMzQjtBQUVPLFdBQVMsZ0JBQWdCLEdBQW9CO0FBQ2xELFdBQU8sT0FBTyxVQUFVLENBQUMsS0FBSyxLQUFLLEtBQUssa0JBQWtCLENBQUMsTUFBTTtBQUFBLEVBQ25FO0FBRU8sV0FBUyxpQkFBaUIsR0FBb0I7QUFDbkQsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxJQUFLLFFBQU87QUFDNUMsVUFBTSxVQUFVLGtCQUFrQixDQUFDO0FBQ25DLFdBQU8sWUFBWSxLQUFLLFVBQVUsS0FBSyxrQkFBa0IsT0FBTyxNQUFNO0FBQUEsRUFDeEU7QUFFQSxNQUFNLHVCQUF1QixvQkFBSSxJQUFZO0FBQUEsSUFDM0M7QUFBQSxJQUFHO0FBQUEsSUFBRztBQUFBLElBQUk7QUFBQSxJQUFJO0FBQUEsSUFBSTtBQUFBLElBQUk7QUFBQSxJQUFJO0FBQUEsSUFBSztBQUFBLElBQUs7QUFBQSxJQUFLO0FBQUEsSUFBSztBQUFBLElBQUs7QUFBQSxJQUFLO0FBQUEsSUFBTTtBQUFBLElBQU07QUFBQSxJQUNwRTtBQUFBLElBQU07QUFBQSxJQUFNO0FBQUEsSUFBTztBQUFBLElBQU87QUFBQSxJQUFPO0FBQUEsSUFBTztBQUFBLElBQU87QUFBQSxJQUFPO0FBQUEsSUFBTztBQUFBLElBQU87QUFBQSxJQUNwRTtBQUFBLElBQVE7QUFBQSxJQUFRO0FBQUEsSUFBUTtBQUFBLElBQVE7QUFBQSxJQUFRO0FBQUEsSUFBUTtBQUFBLElBQVE7QUFBQSxJQUFRO0FBQUEsRUFDbEUsQ0FBQztBQUVNLFdBQVMsa0JBQWtCLEdBQW9CO0FBQ3BELFdBQU8scUJBQXFCLElBQUksQ0FBQztBQUFBLEVBQ25DO0FBRU8sV0FBUyxZQUFZLEdBQW9CO0FBQzlDLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksRUFBRyxRQUFPO0FBQzFDLFFBQUksT0FBTztBQUNYLFFBQUksUUFBUTtBQUNaLGFBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLEtBQUs7QUFDbEMsYUFBTyxPQUFPLE1BQU0sR0FBRztBQUNyQjtBQUNBLFlBQUksUUFBUSxFQUFHLFFBQU87QUFDdEIsZ0JBQVE7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUNBLFFBQUksT0FBTyxFQUFHO0FBQ2QsV0FBTyxVQUFVO0FBQUEsRUFDbkI7QUFFTyxXQUFTLGNBQWMsR0FBb0I7QUFDaEQsUUFBSSxDQUFDLE9BQU8sVUFBVSxDQUFDLEtBQUssSUFBSSxFQUFHLFFBQU87QUFDMUMsVUFBTSxNQUFNLEtBQUssSUFBSSxJQUFJLE9BQU8sQ0FBQyxFQUFFLE1BQU07QUFDekMsV0FBUSxJQUFJLElBQUssUUFBUTtBQUFBLEVBQzNCO0FBRU8sV0FBUyxXQUFXLEdBQW9CO0FBQzdDLFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksRUFBRyxRQUFPO0FBQzFDLFVBQU0sS0FBSyxPQUFPLElBQUksQ0FBQztBQUN2QixhQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsUUFBUSxLQUFLO0FBQ2xDLFlBQU0sT0FBTyxPQUFPLEdBQUcsTUFBTSxHQUFHLENBQUMsQ0FBQztBQUNsQyxZQUFNLFFBQVEsT0FBTyxHQUFHLE1BQU0sQ0FBQyxDQUFDO0FBQ2hDLFVBQUksUUFBUSxLQUFLLE9BQU8sVUFBVSxFQUFHLFFBQU87QUFBQSxJQUM5QztBQUNBLFdBQU87QUFBQSxFQUNUO0FBRU8sV0FBUyxjQUFjLEdBQW9CO0FBQ2hELFFBQUksQ0FBQyxPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksS0FBSyxRQUFRLENBQUMsRUFBRyxRQUFPO0FBQ3hELFVBQU0sWUFBWSxTQUFTLENBQUM7QUFDNUIsUUFBSSxpQkFBaUI7QUFDckIsUUFBSSxPQUFPO0FBQ1gsYUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxhQUFPLE9BQU8sTUFBTSxHQUFHO0FBQ3JCLDBCQUFrQixTQUFTLENBQUM7QUFDNUIsZ0JBQVE7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUNBLFFBQUksT0FBTyxFQUFHLG1CQUFrQixTQUFTLElBQUk7QUFDN0MsV0FBTyxtQkFBbUI7QUFBQSxFQUM1QjtBQUVPLFdBQVMsY0FBYyxHQUFvQjtBQUNoRCxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEdBQUksUUFBTztBQUMzQyxVQUFNLE1BQU0sT0FBTyxDQUFDLEVBQUUsTUFBTSxFQUFFLEVBQUUsSUFBSSxNQUFNO0FBQzFDLFVBQU0sSUFBSSxJQUFJO0FBQ2QsV0FBTyxNQUFNO0FBQ1gsVUFBSSxPQUFPO0FBQ1gsZUFBUyxJQUFJLElBQUksU0FBUyxHQUFHLElBQUksSUFBSSxRQUFRLElBQUssU0FBUSxJQUFJLENBQUM7QUFDL0QsVUFBSSxTQUFTLEVBQUcsUUFBTztBQUN2QixVQUFJLE9BQU8sRUFBRyxRQUFPO0FBQ3JCLFVBQUksS0FBSyxJQUFJO0FBQUEsSUFDZjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGdCQUFnQixHQUFvQjtBQUNsRCxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLElBQU0sUUFBTztBQUM3QyxVQUFNLElBQUksT0FBTyxDQUFDO0FBQ2xCLFFBQUksRUFBRSxTQUFTLE1BQU0sRUFBRyxRQUFPO0FBQy9CLFVBQU0sT0FBTyxFQUFFLFNBQVM7QUFDeEIsVUFBTSxLQUFLLEtBQUssSUFBSSxJQUFJLE9BQU8sQ0FBQztBQUNoQyxVQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssQ0FBQyxDQUFDLEdBQUcsS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLENBQUM7QUFDcEUsVUFBTSxlQUFlLEVBQUUsTUFBTSxFQUFFLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRTtBQUMvQyxhQUFTLElBQUksSUFBSSxLQUFLLElBQUksS0FBSztBQUM3QixVQUFJLElBQUksTUFBTSxFQUFHO0FBQ2pCLFlBQU0sSUFBSSxJQUFJO0FBQ2QsVUFBSSxJQUFJLE1BQU0sS0FBSyxLQUFLLElBQUksSUFBSSxJQUFJLEVBQUc7QUFDdkMsVUFBSSxJQUFJLE9BQU8sS0FBSyxJQUFJLE9BQU8sRUFBRztBQUNsQyxZQUFNLFlBQVksT0FBTyxDQUFDLElBQUksT0FBTyxDQUFDLEdBQUcsTUFBTSxFQUFFLEVBQUUsS0FBSyxFQUFFLEtBQUssRUFBRTtBQUNqRSxVQUFJLGFBQWEsYUFBYyxRQUFPO0FBQUEsSUFDeEM7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVBLE1BQU0sZ0JBQWdCLG9CQUFJLElBQVksQ0FBQyxHQUFHLElBQUksS0FBSyxLQUFLLE1BQU0sT0FBTyxNQUFNLENBQUM7QUFDNUUsTUFBTSxjQUFjLG9CQUFJLElBQVksQ0FBQyxHQUFHLEdBQUcsSUFBSSxJQUFJLEtBQUssS0FBSyxNQUFNLE1BQU0sT0FBTyxPQUFPLFFBQVEsTUFBTSxDQUFDO0FBQ3RHLE1BQU0sbUJBQW1CLG9CQUFJLElBQVksQ0FBQyxHQUFHLEdBQUcsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUV4RCxXQUFTLGdCQUFnQixHQUFvQjtBQUNsRCxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEtBQU0sUUFBTztBQUM3QyxRQUFJLE9BQU87QUFDWCxhQUFTLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsS0FBSztBQUN0QyxZQUFNLE1BQU0sSUFBSSxJQUFJLElBQUk7QUFDeEIsWUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssR0FBRyxDQUFDO0FBQ25DLFVBQUksS0FBSyxLQUFLLElBQUksSUFBSSxNQUFNLEtBQUs7QUFDL0I7QUFDQSxZQUFJLFFBQVEsRUFBRyxRQUFPO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLGtCQUFrQixHQUEwQjtBQUMxRCxRQUFJLENBQUMsT0FBTyxVQUFVLENBQUMsS0FBSyxJQUFJLEVBQUcsUUFBTyxDQUFDO0FBQzNDLFVBQU0sVUFBeUIsQ0FBQztBQUVoQyxRQUFJLFFBQVEsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLEtBQUs7QUFDL0MsUUFBSSxZQUFZLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxTQUFTO0FBQ3ZELFFBQUksbUJBQW1CLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxVQUFVO0FBQy9ELFFBQUksbUJBQW1CLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxnQkFBZ0I7QUFDckUsUUFBSSxZQUFZLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxTQUFTO0FBQ3ZELFFBQUksYUFBYSxDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsVUFBVTtBQUN6RCxRQUFJLGdCQUFnQixDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsTUFBTTtBQUN4RCxRQUFJLGNBQWMsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLElBQUk7QUFDcEQsUUFBSSxhQUFhLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxVQUFVO0FBQ3pELFFBQUksWUFBWSxDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsU0FBUztBQUN2RCxRQUFJLGlCQUFpQixDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsY0FBYztBQUNqRSxRQUFJLG9CQUFvQixDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsV0FBVztBQUNqRSxRQUFJLG1CQUFtQixDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsZ0JBQWdCO0FBQ3JFLFFBQUksa0JBQWtCLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxlQUFlO0FBQ25FLFFBQUksZ0JBQWdCLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxPQUFPO0FBQ3pELFFBQUksaUJBQWlCLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxRQUFRO0FBQzNELFFBQUksVUFBVSxDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsT0FBTztBQUNuRCxRQUFJLFFBQVEsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLEtBQUs7QUFDL0MsUUFBSSxhQUFhLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxVQUFVO0FBQ3pELFFBQUksbUJBQW1CLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxnQkFBZ0I7QUFDckUsUUFBSSxRQUFRLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxLQUFLO0FBQy9DLFFBQUksY0FBYyxDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsV0FBVztBQUMzRCxRQUFJLFdBQVcsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLFFBQVE7QUFDckQsUUFBSSxNQUFNLEtBQU0sU0FBUSxLQUFLLGFBQWEsYUFBYTtBQUN2RCxRQUFJLGNBQWMsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLEtBQUs7QUFDckQsUUFBSSxjQUFjLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxLQUFLO0FBQ3JELFFBQUksZUFBZSxDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsWUFBWTtBQUM3RCxRQUFJLGdCQUFnQixDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsT0FBTztBQUN6RCxRQUFJLE1BQU0sT0FBTyxNQUFNLE1BQU8sU0FBUSxLQUFLLGFBQWEsU0FBUztBQUNqRSxRQUFJLE1BQU0sT0FBUSxTQUFRLEtBQUssYUFBYSxNQUFNO0FBQ2xELFFBQUksWUFBWSxDQUFDLEVBQUcsU0FBUSxLQUFLLGFBQWEsU0FBUztBQUN2RCxRQUFJLFdBQVcsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLFFBQVE7QUFDckQsUUFBSSxZQUFZLElBQUksQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLE9BQU87QUFDekQsUUFBSSxjQUFjLElBQUksQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLFNBQVM7QUFDN0QsUUFBSSxLQUFLLEtBQUssUUFBUSxDQUFDLEtBQUssV0FBVyxJQUFJLENBQUMsRUFBRyxTQUFRLEtBQUssYUFBYSxhQUFhO0FBQ3RGLFFBQUksaUJBQWlCLElBQUksQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLFdBQVc7QUFDbEUsUUFBSSxnQkFBZ0IsQ0FBQyxFQUFHLFNBQVEsS0FBSyxhQUFhLE9BQU87QUFFekQsV0FBTztBQUFBLEVBQ1Q7QUFZTyxXQUFTLGtCQUFrQixPQUEyQjtBQUMzRCxRQUFJLE1BQU0sV0FBVyxHQUFHO0FBQ3RCLGFBQU87QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFlBQVk7QUFBQSxRQUNaLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxRQUNiLFdBQVc7QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUVBLFVBQU0sWUFBWSxNQUFNO0FBQUEsTUFBSSxDQUFDLE1BQzNCLEVBQUUsU0FBUyxXQUFXLE9BQU8sRUFBRSxLQUFLLElBQUksRUFBRSxhQUFhLFdBQVcsV0FBTyxFQUFFLFlBQVk7QUFBQSxJQUN6RjtBQUNBLFVBQU0sVUFBVSxVQUFVLEtBQUssR0FBRztBQUVsQyxRQUFJLE1BQU0sQ0FBQyxFQUFFLFNBQVMsWUFBWTtBQUNoQyxhQUFPO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxZQUFZO0FBQUEsUUFDWixZQUFZO0FBQUEsUUFDWixhQUFhO0FBQUEsUUFDYixXQUFXO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFDQSxRQUFJLE1BQU0sTUFBTSxTQUFTLENBQUMsRUFBRSxTQUFTLFlBQVk7QUFDL0MsYUFBTztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsWUFBWTtBQUFBLFFBQ1osWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLFFBQ2IsV0FBVztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBR0EsYUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLFFBQVEsS0FBSztBQUNyQyxVQUFJLE1BQU0sQ0FBQyxFQUFFLFNBQVMsY0FBYyxNQUFNLElBQUksQ0FBQyxFQUFFLFNBQVMsWUFBWTtBQUNwRSxlQUFPO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLE1BQU0sQ0FBQyxFQUFFLFNBQVMsWUFBWSxNQUFNLElBQUksQ0FBQyxFQUFFLFNBQVMsVUFBVTtBQUNoRSxlQUFPO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxZQUFZO0FBQUEsVUFDWixZQUFZO0FBQUEsVUFDWixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBSUEsVUFBTSxTQUFrQixDQUFDO0FBQ3pCLFFBQUksa0JBQWtCO0FBQ3RCLFFBQUksYUFBYTtBQUNqQixRQUFJLGNBQWM7QUFFbEIsYUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLFFBQVEsS0FBSztBQUNyQyxZQUFNLElBQUksTUFBTSxDQUFDO0FBQ2pCLFVBQUksRUFBRSxTQUFTLFVBQVU7QUFDdkIsMkJBQW1CLE9BQU8sRUFBRSxLQUFLO0FBQUEsTUFDbkMsV0FBVyxFQUFFLGFBQWEsVUFBVTtBQUNsQyxZQUFJLG9CQUFvQixLQUFLO0FBQzNCLGlCQUFPO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsWUFDUCxZQUFZO0FBQUEsWUFDWixZQUFZO0FBQUEsWUFDWjtBQUFBLFlBQ0EsV0FBVztBQUFBLFVBQ2I7QUFBQSxRQUNGO0FBQ0EscUJBQWE7QUFDYjtBQUFBLE1BQ0YsV0FBVyxFQUFFLFVBQVU7QUFDckIsZUFBTyxLQUFLLEVBQUUsTUFBTSxPQUFPLEtBQUssT0FBTyxlQUFlLEVBQUUsQ0FBQztBQUN6RCwwQkFBa0I7QUFDbEIsZUFBTyxLQUFLLEVBQUUsTUFBTSxNQUFNLElBQUksRUFBRSxTQUFTLENBQUM7QUFBQSxNQUM1QztBQUFBLElBQ0Y7QUFDQSxRQUFJLGdCQUFnQixTQUFTLEdBQUc7QUFDOUIsYUFBTyxLQUFLLEVBQUUsTUFBTSxPQUFPLEtBQUssT0FBTyxlQUFlLEVBQUUsQ0FBQztBQUFBLElBQzNEO0FBR0EsVUFBTSxZQUFxQixDQUFDO0FBQzVCLFFBQUksTUFBTTtBQUNWLFdBQU8sTUFBTSxPQUFPLFFBQVE7QUFDMUIsWUFBTSxNQUFNLE9BQU8sR0FBRztBQUN0QixVQUFJLElBQUksU0FBUyxRQUFRLElBQUksT0FBTyxRQUFLO0FBQ3ZDLGNBQU0sT0FBTyxVQUFVLElBQUk7QUFDM0IsY0FBTSxPQUFPLE9BQU8sTUFBTSxDQUFDO0FBQzNCLFlBQUksQ0FBQyxRQUFRLEtBQUssU0FBUyxTQUFTLENBQUMsUUFBUSxLQUFLLFNBQVMsT0FBTztBQUNoRSxpQkFBTztBQUFBLFlBQ0wsT0FBTztBQUFBLFlBQ1AsT0FBTztBQUFBLFlBQ1AsWUFBWTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsWUFDQSxXQUFXO0FBQUEsVUFDYjtBQUFBLFFBQ0Y7QUFDQSxrQkFBVSxLQUFLLEVBQUUsTUFBTSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxDQUFDO0FBQ3hELGVBQU87QUFBQSxNQUNULE9BQU87QUFDTCxrQkFBVSxLQUFLLEdBQUc7QUFDbEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUdBLFFBQUksU0FBVSxVQUFVLENBQUMsRUFBbUM7QUFDNUQsYUFBUyxJQUFJLEdBQUcsSUFBSSxVQUFVLFFBQVEsS0FBSyxHQUFHO0FBQzVDLFlBQU0sUUFBUSxVQUFVLENBQUM7QUFDekIsWUFBTSxTQUFTLFVBQVUsSUFBSSxDQUFDO0FBQzlCLFVBQUksTUFBTSxPQUFPLElBQUssV0FBVSxPQUFPO0FBQUEsVUFDbEMsV0FBVSxPQUFPO0FBQUEsSUFDeEI7QUFFQSxRQUFJLENBQUMsT0FBTyxTQUFTLE1BQU0sS0FBSyxDQUFDLE9BQU8sVUFBVSxNQUFNLEdBQUc7QUFDekQsYUFBTztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsWUFBWTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsUUFDQSxXQUFXO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFFQSxRQUFJLFNBQVMsR0FBRztBQUNkLGFBQU87QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFlBQVk7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFFBQ0EsV0FBVztBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBRUEsUUFBSSxTQUFTLFFBQVE7QUFDbkIsYUFBTztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsWUFBWTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsUUFDQSxXQUFXO0FBQUEsTUFDYjtBQUFBLElBQ0Y7QUFFQSxXQUFPO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWjtBQUFBLE1BQ0E7QUFBQSxNQUNBLFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjs7O0FDaDZCTyxXQUFTLGtCQUFrQixPQUErQztBQUMvRSxRQUFJLE9BQU87QUFDWCxRQUFJLE9BQU87QUFDWCxhQUFTLEtBQUssR0FBRyxNQUFNLE9BQU8sTUFBTTtBQUNsQyxVQUFJLE1BQU0sR0FBRztBQUNYLGdCQUFRO0FBQ1IsZ0JBQVE7QUFBQSxNQUNWLFdBQVcsTUFBTSxHQUFHO0FBQ2xCLGdCQUFRO0FBQ1IsZ0JBQVE7QUFBQSxNQUNWLFdBQVcsTUFBTSxJQUFJO0FBQ25CLGdCQUFRO0FBQ1IsZ0JBQVE7QUFBQSxNQUNWLE9BQU87QUFDTCxnQkFBUTtBQUNSLGdCQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0EsTUFBTSxLQUFLLE1BQU0sT0FBTyxHQUFHLElBQUk7QUFBQSxJQUNqQztBQUFBLEVBQ0Y7QUFRTyxXQUFTLGtCQUFrQixPQUF1QjtBQUN2RCxRQUFJLFNBQVMsRUFBRyxRQUFPO0FBQ3ZCLFVBQU0sUUFBUSxLQUFLLElBQUksT0FBTyxDQUFDO0FBQy9CLFVBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksT0FBTyxFQUFFLElBQUksQ0FBQyxJQUFJO0FBQ3JELFVBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxRQUFRLEVBQUUsSUFBSTtBQUN4QyxXQUFPLFFBQVEsUUFBUTtBQUFBLEVBQ3pCO0FBRU8sV0FBUyx1QkFDZCxlQUNBLE9BQ0EsU0FDQSxlQUFlLEdBQ2YsaUJBQWlCLEdBQ087QUFDeEIsVUFBTSxVQUFVLGtCQUFrQixhQUFhO0FBQy9DLFFBQUksQ0FBQyxRQUFRLFNBQVMsUUFBUSxVQUFVLEtBQU0sUUFBTztBQUVyRCxVQUFNLElBQUksUUFBUTtBQUNsQixVQUFNLFNBQVMsQ0FBQyxPQUFlLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLEVBQUU7QUFHOUQsVUFBTSxhQUFhLGtCQUFrQixDQUFDO0FBQ3RDLFFBQUksbUJBQW1CO0FBQ3ZCLFFBQUksb0JBQXVDLENBQUM7QUFDNUMsUUFBSSxrQkFBa0I7QUFHdEIsUUFBSSxJQUFJLE1BQU0sV0FBVyxTQUFTLEdBQUc7QUFDbkMsd0JBQWtCO0FBQ2xCLFlBQU0sU0FBUyxDQUFDLEdBQUcsVUFBVSxFQUFFLEtBQUssQ0FBQyxHQUFHLE1BQU0sRUFBRSxZQUFZLEVBQUUsU0FBUztBQUN2RSx5QkFBbUIsT0FBTyxNQUFNLEdBQUcsQ0FBQztBQUNwQywwQkFBb0IsT0FBTyxNQUFNLENBQUM7QUFBQSxJQUNwQztBQUdBLFFBQUksZ0JBQWdCO0FBQ3BCLFFBQUksaUJBQWlCLFdBQVcsRUFBRyxpQkFBZ0I7QUFBQSxhQUMxQyxpQkFBaUIsV0FBVyxFQUFHLGlCQUFnQjtBQUFBLGFBQy9DLGlCQUFpQixXQUFXLEVBQUcsaUJBQWdCO0FBQUEsYUFDL0MsaUJBQWlCLFdBQVcsRUFBRyxpQkFBZ0I7QUFBQSxhQUMvQyxpQkFBaUIsVUFBVSxFQUFHLGlCQUFnQjtBQUV2RCxRQUFJLElBQUksSUFBSTtBQUNWLHVCQUFpQjtBQUFBLElBQ25CO0FBRUEsVUFBTSxhQUFhLE9BQU8sQ0FBQyxFQUFFO0FBQzdCLFVBQU0sZ0JBQWdCLElBQUksYUFBYSxJQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssQ0FBQyxDQUFDLENBQUM7QUFFaEYsUUFBSSxPQUFPO0FBQ1gsUUFBSSxPQUFPO0FBQ1gsUUFBSSxhQUFhO0FBQ2pCLFVBQU0sUUFBeUIsQ0FBQztBQUVoQyxVQUFNLEtBQUs7QUFBQSxNQUNULE9BQU8sNEJBQVEsQ0FBQztBQUFBLE1BQ2hCLFFBQVEsaUJBQU8sYUFBYTtBQUFBLE1BQzVCLE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxJQUNiLENBQUM7QUFHRCxRQUFJLGNBQWMsVUFBVSxHQUFHO0FBQzdCLFlBQU0sY0FBYyxjQUFjLFNBQVMsS0FBSztBQUNoRCxjQUFRO0FBQ1IsWUFBTSxLQUFLO0FBQUEsUUFDVCxPQUFPLDZCQUFTLGNBQWMsTUFBTTtBQUFBLFFBQ3BDLFFBQVEsaUJBQU8sVUFBVTtBQUFBLFFBQ3pCLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxNQUNiLENBQUM7QUFBQSxJQUNIO0FBR0EsVUFBTSxzQkFBc0IsY0FBYyxPQUFPLENBQUMsTUFBTSxFQUFFLGFBQWEsUUFBUSxFQUFFO0FBQ2pGLFFBQUksc0JBQXNCLEdBQUc7QUFDM0IsWUFBTSxRQUFRLHNCQUFzQjtBQUNwQyxjQUFRO0FBQ1IsWUFBTSxLQUFLO0FBQUEsUUFDVCxPQUFPLGdDQUFTLG1CQUFtQjtBQUFBLFFBQ25DLFFBQVEsaUJBQU8sS0FBSztBQUFBLFFBQ3BCLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxNQUNiLENBQUM7QUFBQSxJQUNIO0FBR0EsUUFBSSxpQkFBaUIsR0FBRztBQUN0QixZQUFNLFFBQVEsa0JBQWtCLGNBQWM7QUFDOUMsWUFBTSxTQUFTLEtBQUssTUFBTSxNQUFNLE9BQU8sYUFBYTtBQUNwRCxZQUFNLFNBQVMsS0FBSyxNQUFNLE1BQU0sT0FBTyxnQkFBZ0IsRUFBRSxJQUFJO0FBQzdELGNBQVE7QUFDUixjQUFRO0FBQ1IsWUFBTSxNQUFNLEtBQUssTUFBTSxnQkFBZ0IsR0FBRztBQUMxQyxZQUFNLEtBQUs7QUFBQSxRQUNULE9BQU8sK0JBQVcsY0FBYztBQUFBLFFBQ2hDLFFBQVEsZ0JBQU0sR0FBRyx3QkFBVyxNQUFNLFVBQU8sT0FBTyxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQzFELE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxNQUNiLENBQUM7QUFBQSxJQUNIO0FBR0EsUUFBSSxlQUFlLEdBQUc7QUFDcEIsWUFBTSxXQUFXLGtCQUFrQixZQUFZO0FBQy9DLFlBQU0sWUFBWSxLQUFLLE1BQU0sV0FBVyxJQUFJLGFBQWE7QUFDekQsWUFBTSxlQUFlLE9BQU8sY0FBYyxJQUFJLElBQU07QUFDcEQsWUFBTSxZQUFZLEtBQUssTUFBTSxXQUFXLGVBQWUsZ0JBQWdCLEVBQUUsSUFBSTtBQUM3RSxjQUFRO0FBQ1IsY0FBUTtBQUNSLFlBQU0sS0FBSztBQUFBLFFBQ1QsT0FBTyxHQUFHLFlBQVk7QUFBQSxRQUN0QixRQUFRLGlCQUFPLFNBQVMsVUFBTyxVQUFVLFFBQVEsQ0FBQyxDQUFDO0FBQUEsUUFDbkQsT0FBTztBQUFBLFFBQ1AsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLE1BQ2IsQ0FBQztBQUFBLElBQ0g7QUFFQSxRQUFJLFFBQVEsY0FBYyxPQUFPLGtCQUFrQixHQUFHO0FBQ3BELGNBQVE7QUFDUixZQUFNLEtBQUs7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxNQUNiLENBQUM7QUFBQSxJQUNIO0FBRUEsUUFBSSxjQUFjLFVBQVUsS0FBSyxPQUFPLGdCQUFnQixHQUFHO0FBQ3pELGNBQVE7QUFDUixjQUFRO0FBQ1IsWUFBTSxLQUFLO0FBQUEsUUFDVCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsTUFDYixDQUFDO0FBQUEsSUFDSDtBQUVBLFFBQUksS0FBSyxPQUFPLEtBQUssT0FBTyxPQUFPLGdCQUFnQixHQUFHO0FBQ3BELGNBQVE7QUFDUixZQUFNLEtBQUs7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLE9BQU87QUFBQSxRQUNQLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxNQUNiLENBQUM7QUFBQSxJQUNIO0FBRUEsUUFBSSxLQUFLLE9BQU8sT0FBTyxrQkFBa0IsR0FBRztBQUMxQyxjQUFRO0FBQ1IsY0FBUTtBQUNSLFlBQU0sS0FBSztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsT0FBTztBQUFBLFFBQ1AsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLE1BQ2IsQ0FBQztBQUFBLElBQ0g7QUFFQSxlQUFXLFFBQVEsa0JBQWtCO0FBQ25DLGNBQVEsS0FBSztBQUNiLGNBQVEsS0FBSztBQUNiLFlBQU0sS0FBSztBQUFBLFFBQ1QsT0FBTyxLQUFLO0FBQUEsUUFDWixRQUFRLElBQUksS0FBSyxTQUFTLFVBQU8sS0FBSyxTQUFTO0FBQUEsUUFDL0MsT0FBTyxLQUFLO0FBQUEsUUFDWixXQUFXLEtBQUs7QUFBQSxRQUNoQixXQUFXLEtBQUs7QUFBQSxNQUNsQixDQUFDO0FBRUQsVUFBSSxLQUFLLE9BQU8sV0FBVyxPQUFPLFdBQVcsR0FBRztBQUM5QyxnQkFBUTtBQUNSLGNBQU0sS0FBSztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsV0FBVztBQUFBLFFBQ2IsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLEtBQUssT0FBTyxnQkFBZ0IsS0FBSyxPQUFPLHVCQUF1QixPQUFPLG1CQUFtQixHQUFHO0FBQy9GLGdCQUFRLEtBQUs7QUFDYixnQkFBUSxLQUFLO0FBQ2IsY0FBTSxLQUFLO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxRQUFRLHVCQUFRLEtBQUssU0FBUyxVQUFPLEtBQUssU0FBUztBQUFBLFVBQ25ELE9BQU87QUFBQSxVQUNQLFdBQVcsS0FBSztBQUFBLFVBQ2hCLFdBQVcsS0FBSztBQUFBLFFBQ2xCLENBQUM7QUFBQSxNQUNIO0FBRUEsVUFBSSxLQUFLLGFBQWEsY0FBYyxPQUFPLG9CQUFvQixHQUFHO0FBQ2hFLGdCQUFRO0FBQ1IsY0FBTSxLQUFLO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxXQUFXO0FBQUEsUUFDYixDQUFDO0FBQUEsTUFDSDtBQUVBLFdBQUssS0FBSyxPQUFPLGdCQUFnQixLQUFLLE9BQU8sdUJBQXVCLE9BQU8saUJBQWlCLEdBQUc7QUFDN0YsZ0JBQVE7QUFDUixnQkFBUTtBQUNSLGNBQU0sS0FBSztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsV0FBVztBQUFBLFFBQ2IsQ0FBQztBQUFBLE1BQ0g7QUFFQSxVQUFJLEtBQUssYUFBYSxhQUFhLE9BQU8sZUFBZSxHQUFHO0FBQzFELGdCQUFRO0FBQ1IsY0FBTSxLQUFLO0FBQUEsVUFDVCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxXQUFXO0FBQUEsUUFDYixDQUFDO0FBQUEsTUFDSDtBQUVBLFVBQUksS0FBSyxXQUFXLGtCQUFRLE9BQU8sZ0JBQWdCLEdBQUc7QUFDcEQsZ0JBQVE7QUFDUixnQkFBUTtBQUNSLGNBQU0sS0FBSztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsV0FBVztBQUFBLFFBQ2IsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLEtBQUssT0FBTyxlQUFlLEtBQUssT0FBTyxlQUFlLE9BQU8sY0FBYyxHQUFHO0FBQ2pGLGdCQUFRO0FBQ1IsZ0JBQVE7QUFDUixjQUFNLEtBQUs7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLFdBQVc7QUFBQSxRQUNiLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSyxLQUFLLE9BQU8sV0FBVyxLQUFLLE9BQU8sY0FBYyxPQUFPLG1CQUFtQixHQUFHO0FBQ2pGLGdCQUFRO0FBQ1Isc0JBQWM7QUFDZCxjQUFNLEtBQUs7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLFdBQVc7QUFBQSxRQUNiLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUVBLFVBQU0sZ0JBQWdCLEtBQUssTUFBTSxPQUFPLEVBQUUsSUFBSTtBQUc5QyxVQUFNLE1BQU0sSUFBSSxNQUFNO0FBQ3RCLFVBQU0sa0JBQWtCLFFBQVEsTUFBTTtBQUN0QyxVQUFNLE9BQU8sS0FBSyxJQUFJLE1BQU0sTUFBTSxTQUFTO0FBQzNDLFVBQU0sZUFBZSxLQUFLLElBQUksTUFBTSxNQUFNLFVBQVUsSUFBSTtBQUN4RCxVQUFNLGlCQUFpQixDQUFDLG1CQUFtQixPQUFPLGdCQUFnQixLQUFLLGlCQUFpQjtBQUV4RixRQUFJLGdCQUFnQjtBQUNwQixRQUFJLE1BQU0sWUFBWTtBQUNwQixZQUFNLEtBQUssTUFBTTtBQUNqQixVQUFJLEdBQUcsU0FBUyxZQUFZO0FBQzFCLHdCQUFnQixNQUFNLEdBQUcsYUFBYTtBQUFBLE1BQ3hDLFdBQVcsR0FBRyxTQUFTLFlBQVk7QUFDakMsd0JBQWdCLGlCQUFpQixXQUFXLEdBQUcsYUFBYTtBQUFBLE1BQzlELFdBQVcsR0FBRyxTQUFTLFVBQVUsR0FBRyxXQUFXLEdBQUcsY0FBYyxRQUFXO0FBQ3pFLHdCQUFnQixJQUFJLEdBQUcsWUFBWSxHQUFHO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBRUEsUUFBSSxlQUFlO0FBQ25CLFFBQUksbUJBQW1CO0FBQ3ZCLFVBQU0sZUFBZSxPQUFPLGVBQWU7QUFFM0MsUUFBSSxDQUFDLE1BQU0sWUFBWTtBQUNyQixVQUFJLGlCQUFpQjtBQUNuQix1QkFBZSxlQUFlLElBQU07QUFDcEMsZ0JBQVE7QUFDUixzQkFBYztBQUNkLGNBQU0sS0FBSztBQUFBLFVBQ1QsT0FBTyxlQUFlLDBDQUFZO0FBQUEsVUFDbEMsUUFBUSwwQkFBUSxZQUFZO0FBQUEsVUFDNUIsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osZUFBZTtBQUFBLFFBQ2pCLENBQUM7QUFBQSxNQUNILFdBQVcsZ0JBQWdCO0FBQ3pCLHVCQUFlO0FBQ2YsZ0JBQVE7QUFDUixjQUFNLEtBQUs7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLFdBQVc7QUFBQSxVQUNYLFlBQVk7QUFBQSxVQUNaLGVBQWU7QUFBQSxRQUNqQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsT0FBTztBQUVMLFVBQUksbUJBQW1CLGVBQWU7QUFDcEMsMkJBQW1CO0FBQ25CLHVCQUFlLGVBQWUsSUFBTTtBQUNwQyxnQkFBUTtBQUNSLHNCQUFjO0FBQ2QsY0FBTSxLQUFLO0FBQUEsVUFDVCxPQUFPLGVBQWUsMENBQVk7QUFBQSxVQUNsQyxRQUFRLDBCQUFRLFlBQVk7QUFBQSxVQUM1QixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxXQUFXO0FBQUEsVUFDWCxZQUFZO0FBQUEsVUFDWixlQUFlO0FBQUEsUUFDakIsQ0FBQztBQUFBLE1BQ0gsV0FBVyxpQkFBaUI7QUFDMUIsdUJBQWUsZUFBZSxJQUFNO0FBQ3BDLGdCQUFRO0FBQ1Isc0JBQWM7QUFDZCxjQUFNLEtBQUs7QUFBQSxVQUNULE9BQU87QUFBQSxVQUNQLFFBQVEsMEJBQVEsWUFBWTtBQUFBLFVBQzVCLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLFdBQVc7QUFBQSxVQUNYLFlBQVk7QUFBQSxVQUNaLGVBQWU7QUFBQSxRQUNqQixDQUFDO0FBQUEsTUFDSCxXQUFXLGdCQUFnQjtBQUN6Qix1QkFBZSxnQkFBZ0IsTUFBTTtBQUNyQyxnQkFBUTtBQUNSLGNBQU0sS0FBSztBQUFBLFVBQ1QsT0FBTztBQUFBLFVBQ1AsUUFBUSwwQkFBUSxZQUFZO0FBQUEsVUFDNUIsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osZUFBZTtBQUFBLFFBQ2pCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUVBLFVBQU0sWUFBWSxLQUFLLE1BQU0sT0FBTyxFQUFFLElBQUk7QUFHMUMsVUFBTSxpQkFBc0MsQ0FBQztBQUM3QyxRQUFJLGdCQUFnQjtBQUNwQixRQUFJLHFCQUFxQjtBQUN6QixRQUFJLHNCQUFzQjtBQUMxQixRQUFJLGlCQUFpQjtBQUNyQixRQUFJLGNBQWM7QUFFbEIsVUFBTSxZQUFZLFFBQVEsQ0FBQztBQUMzQixVQUFNLGdCQUFnQixPQUFPLFVBQVUsQ0FBQyxLQUFLLElBQUksS0FBSyxDQUFDO0FBQ3ZELFVBQU0sa0JBQWtCLG1CQUFtQjtBQUUzQyxlQUFXLE9BQU8sTUFBTSxZQUFZLENBQUMsR0FBRztBQUN0QyxZQUFNLEtBQUssSUFBSSxlQUFlO0FBQzlCLFlBQU0sU0FBUyxLQUFLLE9BQU8sSUFBSSxNQUFNLEdBQUc7QUFFeEMsVUFBSSxJQUFJLFNBQVMscUJBQXFCO0FBQ3BDLFlBQUksV0FBVztBQUNiO0FBQ0EseUJBQWUsS0FBSztBQUFBLFlBQ2xCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLGNBQWM7QUFBQSxZQUNkLFlBQVk7QUFBQSxZQUNaLGVBQWU7QUFBQSxZQUNmLGFBQWE7QUFBQSxVQUNmLENBQUM7QUFDRCxnQkFBTSxLQUFLO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxRQUFRO0FBQUEsWUFDUixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxnQkFBZ0I7QUFBQSxVQUNsQixDQUFDO0FBQUEsUUFDSCxPQUFPO0FBQ0w7QUFDQSwyQkFBaUI7QUFDakIseUJBQWUsS0FBSztBQUFBLFlBQ2xCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLGNBQWM7QUFBQSxZQUNkLFlBQVksNkJBQVMsTUFBTTtBQUFBLFlBQzNCLGVBQWU7QUFBQSxZQUNmLGFBQWE7QUFBQSxVQUNmLENBQUM7QUFDRCxnQkFBTSxLQUFLO0FBQUEsWUFDVCxPQUFPLDZDQUFZLE1BQU07QUFBQSxZQUN6QixRQUFRLDRDQUFhLEVBQUU7QUFBQSxZQUN2QixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxZQUFZO0FBQUEsWUFDWixnQkFBZ0I7QUFBQSxVQUNsQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0YsV0FBVyxJQUFJLFNBQVMsaUJBQWlCO0FBQ3ZDLFlBQUksZUFBZTtBQUNqQjtBQUNBLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZO0FBQUEsWUFDWixlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTztBQUFBLFlBQ1AsUUFBUTtBQUFBLFlBQ1IsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMO0FBQ0EsMkJBQWlCO0FBQ2pCLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZLDZCQUFTLE1BQU07QUFBQSxZQUMzQixlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTyw2Q0FBWSxNQUFNO0FBQUEsWUFDekIsUUFBUSxxREFBaUIsRUFBRTtBQUFBLFlBQzNCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLFdBQVc7QUFBQSxZQUNYLFlBQVk7QUFBQSxZQUNaLGdCQUFnQjtBQUFBLFVBQ2xCLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRixXQUFXLElBQUksU0FBUyxjQUFjO0FBQ3BDLFlBQUksSUFBSSxNQUFNLEdBQUc7QUFDZjtBQUNBLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZO0FBQUEsWUFDWixlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTztBQUFBLFlBQ1AsUUFBUTtBQUFBLFlBQ1IsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMO0FBQ0EsMkJBQWlCO0FBQ2pCLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZLDZCQUFTLE1BQU07QUFBQSxZQUMzQixlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTyw2Q0FBWSxNQUFNO0FBQUEsWUFDekIsUUFBUSxrREFBYyxFQUFFO0FBQUEsWUFDeEIsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsWUFBWTtBQUFBLFlBQ1osZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGLFdBQVcsSUFBSSxTQUFTLGVBQWU7QUFDckMsWUFBSSxJQUFJLE1BQU0sR0FBRztBQUNmO0FBQ0EseUJBQWUsS0FBSztBQUFBLFlBQ2xCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLGNBQWM7QUFBQSxZQUNkLFlBQVk7QUFBQSxZQUNaLGVBQWU7QUFBQSxZQUNmLGFBQWE7QUFBQSxVQUNmLENBQUM7QUFDRCxnQkFBTSxLQUFLO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxRQUFRO0FBQUEsWUFDUixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxnQkFBZ0I7QUFBQSxVQUNsQixDQUFDO0FBQUEsUUFDSCxPQUFPO0FBQ0w7QUFDQSwyQkFBaUI7QUFDakIseUJBQWUsS0FBSztBQUFBLFlBQ2xCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLGNBQWM7QUFBQSxZQUNkLFlBQVksNkJBQVMsTUFBTTtBQUFBLFlBQzNCLGVBQWU7QUFBQSxZQUNmLGFBQWE7QUFBQSxVQUNmLENBQUM7QUFDRCxnQkFBTSxLQUFLO0FBQUEsWUFDVCxPQUFPLDZDQUFZLE1BQU07QUFBQSxZQUN6QixRQUFRLGtEQUFjLEVBQUU7QUFBQSxZQUN4QixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxZQUFZO0FBQUEsWUFDWixnQkFBZ0I7QUFBQSxVQUNsQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0YsV0FBVyxJQUFJLFNBQVMsZUFBZTtBQUNyQyxjQUFNLE1BQU0sSUFBSSxhQUFhO0FBQzdCLFlBQUksaUJBQWlCLFVBQVUsS0FBSztBQUNsQztBQUNBLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZLDZCQUFTLGlCQUFpQixNQUFNLElBQUksR0FBRztBQUFBLFlBQ25ELGVBQWU7QUFBQSxZQUNmLGFBQWE7QUFBQSxVQUNmLENBQUM7QUFDRCxnQkFBTSxLQUFLO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxRQUFRLGdCQUFNLGlCQUFpQixNQUFNO0FBQUEsWUFDckMsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMO0FBQ0EsMkJBQWlCO0FBQ2pCLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZLDZCQUFTLE1BQU0sTUFBTSxpQkFBaUIsTUFBTSxJQUFJLEdBQUc7QUFBQSxZQUMvRCxlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTyw2Q0FBWSxNQUFNO0FBQUEsWUFDekIsUUFBUSxVQUFLLGlCQUFpQixNQUFNLElBQUksR0FBRyxpQ0FBWSxFQUFFO0FBQUEsWUFDekQsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsWUFBWTtBQUFBLFlBQ1osZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGLFdBQVcsSUFBSSxTQUFTLGlCQUFpQjtBQUN2QyxjQUFNLE1BQU0sSUFBSSxhQUFhO0FBQzdCLFlBQUksS0FBSyxLQUFLO0FBQ1o7QUFDQSx5QkFBZSxLQUFLO0FBQUEsWUFDbEIsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsY0FBYztBQUFBLFlBQ2QsWUFBWSw2QkFBUyxDQUFDLFdBQU0sR0FBRztBQUFBLFlBQy9CLGVBQWU7QUFBQSxZQUNmLGFBQWE7QUFBQSxVQUNmLENBQUM7QUFDRCxnQkFBTSxLQUFLO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxRQUFRLEdBQUcsQ0FBQyxXQUFNLEdBQUc7QUFBQSxZQUNyQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxnQkFBZ0I7QUFBQSxVQUNsQixDQUFDO0FBQUEsUUFDSCxPQUFPO0FBQ0w7QUFDQSwyQkFBaUI7QUFDakIseUJBQWUsS0FBSztBQUFBLFlBQ2xCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLGNBQWM7QUFBQSxZQUNkLFlBQVksNkJBQVMsTUFBTSxNQUFNLENBQUMsSUFBSSxHQUFHO0FBQUEsWUFDekMsZUFBZTtBQUFBLFlBQ2YsYUFBYTtBQUFBLFVBQ2YsQ0FBQztBQUNELGdCQUFNLEtBQUs7QUFBQSxZQUNULE9BQU8sNkNBQVksTUFBTTtBQUFBLFlBQ3pCLFFBQVEsR0FBRyxDQUFDLE1BQU0sR0FBRywwQkFBVSxFQUFFO0FBQUEsWUFDakMsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsWUFBWTtBQUFBLFlBQ1osZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGLFdBQVcsSUFBSSxTQUFTLG9CQUFvQjtBQUMxQyxjQUFNLE1BQU0sSUFBSSxZQUFZO0FBQzVCLGNBQU0sT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sTUFBTSxRQUFRLEdBQUcsQ0FBQztBQUN2RCxZQUFJLGlCQUFpQjtBQUNuQjtBQUNBLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZO0FBQUEsWUFDWixlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTztBQUFBLFlBQ1AsUUFBUTtBQUFBLFlBQ1IsT0FBTztBQUFBLFlBQ1AsV0FBVztBQUFBLFlBQ1gsV0FBVztBQUFBLFlBQ1gsZ0JBQWdCO0FBQUEsVUFDbEIsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMLDJCQUFpQjtBQUNqQix5QkFBZTtBQUNmLHlCQUFlLEtBQUs7QUFBQSxZQUNsQixPQUFPO0FBQUEsWUFDUCxXQUFXO0FBQUEsWUFDWCxjQUFjO0FBQUEsWUFDZCxZQUFZLCtDQUFjLElBQUk7QUFBQSxZQUM5QixlQUFlO0FBQUEsWUFDZixhQUFhO0FBQUEsVUFDZixDQUFDO0FBQ0QsZ0JBQU0sS0FBSztBQUFBLFlBQ1QsT0FBTztBQUFBLFlBQ1AsUUFBUSx1RUFBa0IsSUFBSTtBQUFBLFlBQzlCLE9BQU87QUFBQSxZQUNQLFdBQVc7QUFBQSxZQUNYLFdBQVc7QUFBQSxZQUNYLGdCQUFnQjtBQUFBLFVBQ2xCLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxvQkFBZ0IsS0FBSyxNQUFNLGdCQUFnQixHQUFHLElBQUk7QUFDbEQsVUFBTSxjQUFjLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxPQUFPLFlBQVksYUFBYSxDQUFDO0FBRTVFLFdBQU87QUFBQSxNQUNMLGNBQWM7QUFBQSxNQUNkLFlBQVksUUFBUTtBQUFBLE1BQ3BCLFlBQVk7QUFBQSxNQUNaO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxXQUFXO0FBQUEsTUFDWDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDcHVCTyxNQUFNLGtCQUErQjtBQUFBLElBQzFDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixNQUFNO0FBQUEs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QVE7QUFBQSxZQUNSLE9BQU8sS0FBSztBQUFBLFlBQ1osT0FBTyxLQUFLO0FBQUEsWUFDWixPQUFPLEtBQUs7QUFBQSxZQUNaLE9BQU8sS0FBSztBQUFBLFlBQ1osYUFBYTtBQUFBO0FBQUEsWUFDYixJQUFJLEtBQUs7QUFBQSxZQUNULE9BQU8sS0FBSyxNQUFNO0FBQUEsWUFDbEIsT0FBTyxLQUFLO0FBQUEsWUFDWixPQUFPLEtBQUs7QUFBQSxZQUNaLGdCQUFnQixLQUFLLE1BQU0sWUFBWSxDQUFDLEdBQUcsSUFBSSxDQUFDLE1BQU0sRUFBRSxJQUFJO0FBQUEsWUFDNUQsUUFBUTtBQUFBLGNBQ04sV0FBVyxLQUFLLEtBQUs7QUFBQSxjQUNyQixlQUFlLEtBQUssWUFBWTtBQUFBLGNBQ2hDLGNBQWMsUUFBUSxRQUFRLFFBQVEsUUFBUTtBQUFBLGNBQzlDLGFBQWEsS0FBSyxRQUFRO0FBQUEsY0FDMUIsY0FBYyxLQUFLO0FBQUEsY0FDbkIsV0FBVyxLQUFLLEtBQUs7QUFBQSxZQUN2QjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxJQUFJLFNBQWlCO0FBQ25CLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQUssS0FBSyxFQUFFO0FBQUEsVUFDZDtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsU0FBUztBQUNQLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxnQkFBZ0IsT0FBZTtBQUM3QixlQUFLLGdCQUFnQixLQUFLO0FBQUEsUUFDNUI7QUFBQSxRQUNBLGVBQWU7QUFDYixlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLFFBQ0Esa0JBQWtCO0FBQ2hCLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLE9BQU8sSUFBSSxxQkFBcUI7QUFDdEMsTUFBSSxXQUFXLFlBQVksSUFBSTtBQUMvQixXQUFTLEtBQUssS0FBbUI7QUFDL0IsVUFBTSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLE1BQU0sWUFBWSxHQUFJLENBQUM7QUFDN0QsZUFBVztBQUNYLFNBQUssS0FBSyxFQUFFO0FBQ1osMEJBQXNCLElBQUk7QUFBQSxFQUM1QjtBQUNBLHdCQUFzQixJQUFJOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJhdWRpbyIsICJIb3dsIiwgIlNvdW5kIiwgImxvb3AiXQp9Cg==
