(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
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
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // math/chalk_number/src/vendor/howler.js
  var require_howler = __commonJS({
    "math/chalk_number/src/vendor/howler.js"(exports) {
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

  // math/chalk_number/src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    constructor() {
      __publicField(this, "bgm", null);
      __publicField(this, "sfx", {});
      __publicField(this, "muted", false);
      __publicField(this, "unlocked", false);
    }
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

  // math/chalk_number/src/chalkCanvas.ts
  var BG_FORMULAS = [
    { text: "1\xB3 + 5\xB3 + 3\xB3 = 153", rx: 0.09, ry: 0.22, rot: -0.06, alpha: 0.055 },
    { text: "a \u2261 b (mod m)", rx: 0.84, ry: 0.19, rot: 0.05, alpha: 0.055 },
    { text: "F\u2099 = F\u2099\u208B\u2081 + F\u2099\u208B\u2082", rx: 0.12, ry: 0.72, rot: 0.04, alpha: 0.045 },
    { text: "T\u2099 = n(n+1)/2", rx: 0.86, ry: 0.68, rot: -0.05, alpha: 0.045 },
    { text: "p \u2208 \u2119 : p > 1", rx: 0.5, ry: 0.14, rot: 0.02, alpha: 0.04 }
  ];
  var ChalkCanvas = class {
    constructor(bgCanvas, fxCanvas) {
      __publicField(this, "canvas");
      __publicField(this, "ctx");
      __publicField(this, "fxCanvas");
      __publicField(this, "fxCtx");
      __publicField(this, "bgImg");
      __publicField(this, "bgReady", false);
      __publicField(this, "width", 1280);
      __publicField(this, "height", 720);
      __publicField(this, "dpr", 1);
      __publicField(this, "particles", []);
      __publicField(this, "rings", []);
      __publicField(this, "callouts", []);
      __publicField(this, "motes", []);
      __publicField(this, "shakeTime", 0);
      __publicField(this, "shakeIntensity", 0);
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

  // math/chalk_number/src/numberTheory.ts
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
        errorHint: "\u8BF7\u70B9\u9009\u6570\u5B57\u724C\u4E0E\u8FD0\u7B97\u7B26\u7EC4\u6210\u7B97\u5F0F"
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
          errorHint: "\u6570\u5B57\u4E4B\u95F4\u5FC5\u987B\u653E\u5165\u8FD0\u7B97\u7B26\uFF08+\u3001\u2212\u3001\xD7\u3001\xF7 \u6216 \u62FC\u63A5\u2016\uFF09"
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
      if (tok.type === "op" && (tok.op === "\xD7" || tok.op === "\xF7")) {
        const prev = addTokens.pop();
        const next = tokens[idx + 1];
        if (!prev || prev.type !== "num" || !next || next.type !== "num") {
          return {
            valid: false,
            value: null,
            expression: rawExpr,
            usedConcat,
            concatCount,
            errorHint: tok.op === "\xF7" ? "\u9664\u6CD5\u7B97\u5F0F\u683C\u5F0F\u65E0\u6548" : "\u4E58\u6CD5\u7B97\u5F0F\u683C\u5F0F\u65E0\u6548"
          };
        }
        if (tok.op === "\xF7") {
          if (next.val === 0) {
            return {
              valid: false,
              value: null,
              expression: rawExpr,
              usedConcat,
              concatCount,
              errorHint: "\u9664\u6570\u4E0D\u80FD\u4E3A 0"
            };
          }
          if (prev.val % next.val !== 0) {
            return {
              valid: false,
              value: null,
              expression: rawExpr,
              usedConcat,
              concatCount,
              errorHint: `${prev.val} \xF7 ${next.val} \u65E0\u6CD5\u6574\u9664`
            };
          }
          addTokens.push({ type: "num", val: Math.trunc(prev.val / next.val) });
        } else {
          addTokens.push({ type: "num", val: prev.val * next.val });
        }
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

  // math/chalk_number/src/combat.ts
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

  // math/chalk_number/src/data.ts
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
    return {
      id: nextId(),
      kind: "number",
      value,
      label: String(value),
      subLabel: value >= 10 ? "\u4E24\u4F4D\u6570" : "\u4E2A\u4F4D\u6570"
    };
  }
  function createRandomNumberCard() {
    const value = Math.floor(Math.random() * 99) + 1;
    return createNumberCard(value);
  }
  function drawRandomHand(count = 5) {
    const hand = [];
    for (let i = 0; i < count; i++) {
      hand.push(createRandomNumberCard());
    }
    return hand;
  }
  function createOperatorCard(op) {
    const labels = {
      "+": "+",
      "-": "\u2212",
      "\xD7": "\xD7",
      "\xF7": "\xF7",
      concat: "\u62FC\u63A5"
    };
    const subs = {
      "+": "\u52A0\u6CD5",
      "-": "\u51CF\u6CD5",
      "\xD7": "\u4E58\u6CD5",
      "\xF7": "\u6574\u9664",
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
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // math/chalk_number/src/platform.ts
  var memFallback = /* @__PURE__ */ new Map();
  var RUN_PROGRESS_KEY = "run_progress";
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
  function isValidSavedProgress(data) {
    if (!data || typeof data !== "object") return false;
    const p = data;
    return p.version === 2 && (p.phase === "playing" || p.phase === "shop") && typeof p.round === "number" && Number.isFinite(p.round) && p.round >= 1 && typeof p.score === "number" && typeof p.coins === "number" && typeof p.enemyHp === "number" && Boolean(p.enemy && typeof p.enemy === "object" && typeof p.enemy.maxHp === "number") && Array.isArray(p.hand) && Array.isArray(p.modules);
  }
  async function loadRunProgress() {
    const raw = await storageGet(RUN_PROGRESS_KEY, null);
    return isValidSavedProgress(raw) ? raw : null;
  }
  async function saveRunProgress(progress) {
    await storageSet(RUN_PROGRESS_KEY, progress);
  }
  async function clearRunProgress() {
    memFallback.delete(RUN_PROGRESS_KEY);
    try {
      const pf = window.pillowfort?.storage;
      if (pf?.delete) {
        await pf.delete(RUN_PROGRESS_KEY);
      }
    } catch {
    }
    try {
      window.localStorage.removeItem(`cc_${RUN_PROGRESS_KEY}`);
    } catch {
    }
  }

  // math/chalk_number/src/main.ts
  var HAND_SIZE = 5;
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
    constructor() {
      __publicField(this, "fx");
      __publicField(this, "phase", "title");
      __publicField(this, "paused", false);
      __publicField(this, "round", 1);
      __publicField(this, "score", 0);
      __publicField(this, "coins", 3);
      __publicField(this, "combo", 0);
      __publicField(this, "overclockLevel", 0);
      __publicField(this, "bestSingleHit", 0);
      __publicField(this, "enemy", createEnemyForRound(1));
      __publicField(this, "enemyHp", this.enemy.maxHp);
      __publicField(this, "deck", []);
      __publicField(this, "discardPile", []);
      __publicField(this, "hand", []);
      __publicField(this, "formulaCards", []);
      __publicField(this, "playsLeft", BASE_PLAYS);
      __publicField(this, "discardsLeft", BASE_DISCARDS);
      __publicField(this, "modules", []);
      __publicField(this, "shopOffers", []);
      __publicField(this, "activeGuideCat", "all");
      __publicField(this, "records", {
        highScore: 0,
        bestRound: 1,
        discoveredProps: []
      });
      __publicField(this, "runDiscoveredProps", /* @__PURE__ */ new Set());
      __publicField(this, "savedProgress", null);
      // Resolving cascade state (driven by game time for deterministic sim())
      __publicField(this, "resolveTimer", 0);
      __publicField(this, "resolveIndex", 0);
      __publicField(this, "attackApplied", false);
      __publicField(this, "activeBreakdown", null);
      __publicField(this, "pendingRoundClear", false);
      __publicField(this, "pendingDefeat", false);
      // DOM references
      __publicField(this, "el", {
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
        operatorBar: document.getElementById("operator-bar"),
        handCards: document.getElementById("hand-cards"),
        btnClear: document.getElementById("btn-clear"),
        btnDiscard: document.getElementById("btn-discard"),
        btnPlay: document.getElementById("btn-play"),
        btnRules: document.getElementById("btn-rules"),
        btnGuide: document.getElementById("btn-guide"),
        btnMute: document.getElementById("btn-mute"),
        btnRestart: document.getElementById("btn-restart"),
        overlayTitle: document.getElementById("overlay-title"),
        btnContinue: document.getElementById("btn-continue"),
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
      });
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
      this.savedProgress = await loadRunProgress();
      if (this.savedProgress) {
        this.el.btnContinue.hidden = false;
        this.el.btnContinue.textContent = `\u7EE7\u7EED\u7B2C ${this.savedProgress.round} \u5173 (${this.savedProgress.score}\u5206)`;
        this.el.btnStart.textContent = "\u91CD\u65B0\u5F00\u59CB";
        this.el.btnStart.classList.remove("btn-primary");
        this.el.btnStart.classList.add("btn-secondary");
      }
      this.renderGuide();
    }
    setupInitialPreviewBoard() {
      this.round = 1;
      this.enemy = createEnemyForRound(1);
      this.enemyHp = this.enemy.maxHp;
      this.deck = [];
      this.hand = drawRandomHand(HAND_SIZE);
      this.renderAll();
    }
    bindEvents() {
      window.addEventListener("resize", () => this.fx.resize());
      const unlockAudio = () => audio.unlock();
      window.addEventListener("pointerdown", unlockAudio, { once: true });
      window.addEventListener("keydown", unlockAudio, { once: true });
      this.el.btnContinue.addEventListener("click", () => {
        audio.unlock();
        audio.play("tap");
        this.resumeSavedRun();
      });
      this.el.btnStart.addEventListener("click", () => {
        audio.unlock();
        audio.play("tap");
        this.startNewRun();
      });
      window.addEventListener("pagehide", () => this.persistProgress());
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          this.persistProgress();
        }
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
      this.el.operatorBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".op-btn");
        if (!btn) return;
        const op = btn.dataset.op;
        if (op) this.addOperator(op);
      });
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
        if (e.key >= "1" && e.key <= "5") {
          const idx = Number(e.key) - 1;
          this.selectCardIndex(idx);
        } else if (e.key === "+") {
          e.preventDefault();
          this.addOperator("+");
        } else if (e.key === "-") {
          e.preventDefault();
          this.addOperator("-");
        } else if (e.key === "*") {
          e.preventDefault();
          this.addOperator("\xD7");
        } else if (e.key === "/") {
          e.preventDefault();
          this.addOperator("\xF7");
        } else if (e.key === "|") {
          e.preventDefault();
          this.addOperator("concat");
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.playSelected();
        } else if (e.key === "Backspace") {
          e.preventDefault();
          if (this.formulaCards.length > 0) {
            this.removeFormulaItem(this.formulaCards.length - 1);
          }
        } else if (e.key.toLowerCase() === "d") {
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
      this.formulaCards = [];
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
      this.deck = [];
      this.discardPile = [];
      this.hand = [];
      this.formulaCards = [];
      this.activeBreakdown = null;
      this.phase = "playing";
      this.drawUpToHandSize();
      this.resetScannerIdle();
      this.renderAll();
      this.persistProgress();
    }
    persistProgress() {
      if (this.phase !== "playing" && this.phase !== "shop") return;
      const progress = {
        version: 2,
        savedAt: Date.now(),
        phase: this.phase,
        round: this.round,
        score: this.score,
        coins: this.coins,
        combo: this.combo,
        overclockLevel: this.overclockLevel,
        bestSingleHit: this.bestSingleHit,
        enemy: this.enemy,
        enemyHp: this.enemyHp,
        deck: this.deck,
        discardPile: this.discardPile,
        hand: this.hand,
        playsLeft: this.playsLeft,
        discardsLeft: this.discardsLeft,
        modules: this.modules,
        shopOffers: this.shopOffers
      };
      this.savedProgress = progress;
      void saveRunProgress(progress);
    }
    resumeSavedRun() {
      const saved = this.savedProgress;
      if (!saved) {
        this.startNewRun();
        return;
      }
      this.el.overlayTitle.classList.remove("active");
      this.el.overlayEnd.classList.remove("active");
      this.el.overlayGuide.classList.remove("active");
      this.el.overlayRules.classList.remove("active");
      this.round = saved.round;
      this.score = saved.score;
      this.coins = saved.coins;
      this.combo = saved.combo;
      this.overclockLevel = saved.overclockLevel;
      this.bestSingleHit = saved.bestSingleHit;
      this.enemy = saved.enemy;
      this.enemyHp = saved.enemyHp;
      this.deck = saved.deck;
      this.discardPile = saved.discardPile;
      this.hand = saved.hand;
      this.playsLeft = saved.playsLeft;
      this.discardsLeft = saved.discardsLeft;
      this.modules = saved.modules;
      this.shopOffers = Array.isArray(saved.shopOffers) ? saved.shopOffers : [];
      this.formulaCards = [];
      this.activeBreakdown = null;
      this.pendingRoundClear = false;
      this.pendingDefeat = false;
      this.resetScannerIdle();
      if (saved.phase === "shop") {
        this.phase = "shop";
        this.renderAll();
        this.el.shopSubtitle.textContent = `\u5DF2\u6062\u590D\u7B2C ${this.round} \u5173\u540E\u5546\u5E97\u8FDB\u5EA6`;
        this.renderShop();
        this.el.overlayShop.classList.add("active");
      } else {
        this.phase = "playing";
        this.el.overlayShop.classList.remove("active");
        this.renderAll();
      }
    }
    drawUpToHandSize() {
      while (this.hand.length < HAND_SIZE) {
        this.hand.push(createRandomNumberCard());
      }
    }
    selectCardIndex(idx) {
      if (this.phase !== "playing") return;
      if (idx < 0 || idx >= this.hand.length) return;
      const card = this.hand[idx];
      this.toggleCard(card.id);
    }
    getSelectedNumberIds() {
      return this.formulaCards.filter((c) => c.kind === "number").map((c) => c.id);
    }
    toggleCard(cardId) {
      if (this.phase !== "playing") return;
      const existingIdx = this.formulaCards.findIndex((c) => c.kind === "number" && c.id === cardId);
      if (existingIdx >= 0) {
        this.formulaCards.splice(existingIdx, 1);
        audio.play("tap", 0.9);
        this.renderSelectionAndHand();
        return;
      }
      const card = this.hand.find((c) => c.id === cardId);
      if (!card) return;
      const last = this.formulaCards[this.formulaCards.length - 1];
      if (last && last.kind === "number") {
        audio.play("error");
        this.el.previewMod.textContent = "\u8BF7\u5148\u70B9\u51FB\u4E0A\u65B9\u8FD0\u7B97\u7B26 (+ \u2212 \xD7 \xF7 \u2016)\uFF0C\u518D\u9009\u62E9\u4E0B\u4E00\u4E2A\u6570\u5B57";
        return;
      }
      if (this.getSelectedNumberIds().length >= MAX_SELECT) {
        audio.play("error");
        return;
      }
      this.formulaCards.push(card);
      audio.play("tap", 1.05 + this.formulaCards.length * 0.04);
      this.renderSelectionAndHand();
    }
    addOperator(op) {
      if (this.phase !== "playing") return;
      if (this.formulaCards.length === 0) {
        audio.play("error");
        this.el.previewMod.textContent = "\u8BF7\u5148\u70B9\u9009\u4E00\u4E2A\u6570\u5B57\uFF0C\u518D\u52A0\u5165\u8FD0\u7B97\u7B26";
        return;
      }
      const last = this.formulaCards[this.formulaCards.length - 1];
      const opCard = createOperatorCard(op);
      if (last.kind === "operator") {
        this.formulaCards[this.formulaCards.length - 1] = opCard;
        audio.play("tap", 1);
      } else {
        this.formulaCards.push(opCard);
        audio.play("tap", 1.1);
      }
      this.renderSelectionAndHand();
    }
    removeFormulaItem(index) {
      if (this.phase !== "playing") return;
      if (index < 0 || index >= this.formulaCards.length) return;
      this.formulaCards.splice(index, 1);
      audio.play("tap", 0.9);
      this.renderSelectionAndHand();
    }
    clearSelection() {
      if (this.phase !== "playing" || this.formulaCards.length === 0) return;
      this.formulaCards = [];
      audio.play("erase");
      this.renderSelectionAndHand();
    }
    discardSelected() {
      if (this.phase !== "playing") return;
      const selectedIds = this.getSelectedNumberIds();
      if (this.discardsLeft <= 0 || selectedIds.length === 0) {
        audio.play("error");
        return;
      }
      this.discardsLeft--;
      const selectedSet = new Set(selectedIds);
      this.hand = this.hand.map((c) => selectedSet.has(c.id) ? createRandomNumberCard() : c);
      this.formulaCards = [];
      audio.play("erase");
      const rect = this.el.handCards.getBoundingClientRect();
      this.fx.spawnChalkBurst(rect.left + rect.width / 2, rect.top + 30, "#fb7185", 16, 130);
      this.renderAll();
      this.persistProgress();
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
      const usedIds = new Set(this.getSelectedNumberIds());
      this.hand = this.hand.filter((c) => !usedIds.has(c.id));
      this.formulaCards = [];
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
      this.persistProgress();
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
      this.savedProgress = null;
      void clearRunProgress();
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
      this.persistProgress();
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
      this.persistProgress();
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
      this.persistProgress();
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
      this.persistProgress();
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
      this.persistProgress();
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
      return this.formulaCards;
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
      this.el.discardsChip.textContent = `\u91CD\u968F: ${this.discardsLeft}`;
      this.el.deckChip.textContent = `\u968F\u673A\u6C60: 1~99`;
    }
    renderSelectionAndHand() {
      const selected = this.getSelectedCards();
      const evalRes = evaluateSelection(selected);
      const usedNumCount = this.getSelectedNumberIds().length;
      this.el.selectionCount.textContent = `\u5DF2\u7528 ${usedNumCount}/${MAX_SELECT} \u6570\u5B57`;
      this.el.selectionCount.classList.toggle("full", usedNumCount >= MAX_SELECT);
      this.el.formulaSlots.innerHTML = "";
      if (selected.length === 0) {
        const ph = document.createElement("div");
        ph.className = "formula-placeholder";
        ph.textContent = "\u70B9\u9009\u4E0B\u65B9\u6570\u5B57\u4E0E\u8FD0\u7B97\u7B26\u7EC4\u6210\u7B97\u5F0F\u2026";
        this.el.formulaSlots.appendChild(ph);
      } else {
        selected.forEach((card, idx) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = card.kind === "operator" ? "formula-chip op" : "formula-chip";
          chip.textContent = card.label;
          chip.title = "\u70B9\u51FB\u79FB\u51FA\u7B97\u5F0F";
          chip.addEventListener("click", () => this.removeFormulaItem(idx));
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
        this.el.previewCalc.textContent = selected.length === 0 ? "\u70B9\u9009\u4E0B\u65B9 1~99 \u6570\u5B57\u4E0E\u5E38\u9A7B\u8FD0\u7B97\u7B26\uFF08+ \u2212 \xD7 \xF7 \u2016\uFF09\u7EC4\u6210\u7B97\u5F0F" : "\u5B8C\u6210\u6709\u6548\u7B97\u5F0F\u540E\uFF0C\u6B64\u5904\u5C06\u5C55\u5F00\u57FA\u7840\u5206\u4E0E\u500D\u7387\u516C\u5F0F\uFF08\u603B\u4F24\u5BB3\u51FA\u724C\u540E\u7ED3\u7B97\uFF09";
      }
      this.renderEnemyDefenses(previewBd);
      this.renderButtons(evalRes.valid);
      this.renderHand();
    }
    renderButtons(isEvalValid) {
      const valid = isEvalValid !== void 0 ? isEvalValid : evaluateSelection(this.getSelectedCards()).valid;
      const isPlaying = this.phase === "playing";
      const selectedNumCount = this.getSelectedNumberIds().length;
      this.el.btnClear.disabled = !isPlaying || this.formulaCards.length === 0;
      this.el.btnDiscard.disabled = !isPlaying || selectedNumCount === 0 || this.discardsLeft <= 0;
      this.el.btnPlay.disabled = !isPlaying || !valid || this.playsLeft <= 0;
      const opButtons = this.el.operatorBar.querySelectorAll(".op-btn");
      opButtons.forEach((btn) => {
        btn.disabled = !isPlaying;
      });
    }
    renderHand() {
      this.el.handCards.innerHTML = "";
      const selectedNumIds = this.getSelectedNumberIds();
      this.hand.forEach((card, index) => {
        const selOrder = selectedNumIds.indexOf(card.id);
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
              selectedCount: self.getSelectedNumberIds().length,
              craftedValue: evalRes.valid ? evalRes.value : null,
              moduleCount: self.modules.length,
              discardsLeft: self.discardsLeft,
              deckCount: 99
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
