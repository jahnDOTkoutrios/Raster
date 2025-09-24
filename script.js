class TextRasterizer {
  constructor() {
    this.canvas = document.getElementById("rasterCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.textInput = document.getElementById("textInput");
    this.textInput2 = document.getElementById("textInput2");
    this.fontUpload = document.getElementById("fontUpload");
    this.fontSizeSlider = document.getElementById("fontSize");
    this.fontSizeValue = document.getElementById("fontSizeValue");
    this.fontSpacingSlider = document.getElementById("fontSpacing");
    this.fontSpacingValue = document.getElementById("fontSpacingValue");
    this.barGapSlider = document.getElementById("barGap");
    this.barGapValue = document.getElementById("barGapValue");
    this.maxWidthSlider = document.getElementById("maxWidth");
    this.maxWidthValue = document.getElementById("maxWidthValue");
    this.minWidthSlider = document.getElementById("minWidth");
    this.minWidthValue = document.getElementById("minWidthValue");
    this.gradientStartSlider = document.getElementById("gradientStart");
    this.gradientEndSlider = document.getElementById("gradientEnd");
    this.gradientSmoothSlider = document.getElementById("gradientSmooth");
    this.baselineShiftSlider = document.getElementById("baselineShift");
    this.textSlantSlider = document.getElementById("textSlant");
    this.roundedCornersToggle = document.getElementById("roundedCorners");
    this.verticalModeToggle = document.getElementById("verticalMode");
    this.reverseModeToggle = document.getElementById("reverseMode");
    this.musicModeToggle = document.getElementById("musicMode");
    this.morphProgressSlider = document.getElementById("morphProgress");

    // Safety check for required elements
    if (!this.musicModeToggle) {
      console.error("Music mode toggle element not found!");
    }
    this.playMorphButton = document.getElementById("playMorph");
    this.pauseMorphButton = document.getElementById("pauseMorph");

    this.barGap = 1;
    this.maxWidth = 80;
    this.minWidth = 1;
    this.gradientStart = -1; // 0-100% (where gradient starts)
    this.gradientEnd = 90; // 0-100% (where gradient ends)
    this.gradientSmooth = 8; // 0.1-10 (how gradual the transition is)
    this.baselineShift = 0; // -500 to 500 (baseline shift in pixels)
    this.textSlant = 0; // -30 to 30 (slant angle in degrees)
    this.showDebugOverlay = false;
    this.fontSize = 400;
    this.fontSpacing = 0;
    this.roundedCorners = true;
    this.verticalMode = false;
    this.reverseMode = false;
    this.comicSansMode = false;
    this.timesNewRomanMode = false;
    this.darkMode = false;
    this.presetMode = false;
    this.hoveringGradientStart = false;
    this.hoveringGradientEnd = false;
    this.noGradientMode = false;
    this.musicMode = false;
    this.playheadX = 0;
    this.playheadSpeed = 2; // pixels per frame (legacy, kept for compatibility)
    this.playheadAnimationId = null;
    this.isPlaying = false;

    // Pendulum properties
    this.pendulumCenter = 0; // Center position of pendulum swing
    this.pendulumAmplitude = 0; // How far the pendulum swings
    this.pendulumFrequency = 0.012; // How fast the pendulum swings (radians per frame) - balanced speed
    this.pendulumPhase = 0; // Current phase of pendulum oscillation
    this.pendulumTime = 0; // Time counter for pendulum

    // Mouse control for delay
    this.mouseX = 0;
    this.mouseY = 0;
    this.isMouseOverCanvas = false;
    this.currentDelayTime = 0.4; // Default delay time
    this.currentDelayFeedback = 0.6; // Default feedback

    this.selectedSynthType = 1; // Default to synth type 1
    this.morphProgress = 0; // 0-100%
    this.isMorphing = false;
    this.morphAnimationId = null;

    // Tone.js setup
    this.synths = new Map(); // Track active synths
    this.reverb = null;
    this.delay = null;
    this.masterGain = null;
    this.lastPixelStates = new Map(); // Track last pixel state for each row
    this.hitBars = new Map(); // Track hit bars with fade timers
    this.textStartX = 0;
    this.textEndX = 0;
    this.midiOutput = null; // MIDI output port
    this.midiEnabled = false; // MIDI output toggle
    this.audioMuted = false; // Audio mute toggle
    this.drumSamples = new Map(); // Store loaded drum samples
    // Pentatonic minor scale: A minor pentatonic (A, C, D, E, G)
    // Extended to cover 12 notes across 3 octaves for better range
    this.pentatonicNotes = [
      880.0, // A5
      659.25, // E5
      587.33, // D5
      523.25, // C5
      392.0, // G4
      440.0, // A4
      329.63, // E4
      293.66, // D4
      261.63, // C4
      196.0, // G3
      220.0, // A3
      164.81, // E3
    ]; // A5, E5, D5, C5, G4, A4, E4, D4, C4, G3, A3, E3 (Hz) - highest to lowest

    // MIDI note numbers corresponding to pentatonic minor scale (row 0 = highest note)
    this.midiNotes = [81, 76, 74, 72, 67, 69, 64, 62, 60, 55, 57, 52]; // A5, E5, D5, C5, G4, A4, E4, D4, C4, G3, A3, E3
    this.morphDirection = 1; // 1 for forward, -1 for backward
    this.morphPaused = false;
    this.fontFamily =
      "Helvetica Neue Condensed Black, Helvetica Neue Condensed, Arial Narrow, Arial, sans-serif";
    this.fontWeight = "900";
    this.customFont = null; // Store custom font data

    // Audio/music/tech related 5-letter words
    this.audioWords = [
      "Radio",
      "Audio",
      "Music",
      "Sound",
      "Beats",
      "Tones",
      "Waves",
      "Pulse",
      "Rhyth",
      "Melod",
      "Ampli",
      "Speaker",
      "Micro",
      "Cable",
      "Midi",
      "Synth",
      "Delay",
      "Reverb",
      "Filter",
      "Boost",
      "Equal",
      "Mixer",
      "Track",
      "Studio",
      "Mixing",
      "Record",
      "Sample",
      "Loop",
      "Chord",
      "Scale",
      "Tempo",
      "Pitch",
      "Volume",
      "Bass",
      "Treble",
      "Harmony",
      "Beat",
      "Drum",
      "Guitar",
      "Piano",
    ];

    this.init();
  }

  getRandomWords() {
    const shuffled = [...this.audioWords].sort(() => 0.5 - Math.random());
    return [shuffled[0], shuffled[1]];
  }

  init() {
    // Set up canvas size
    this.setupCanvas();

    // Set random default words
    const [word1, word2] = this.getRandomWords();
    this.textInput.value = word1;
    this.textInput2.value = word2;

    // Set up event listeners
    this.textInput.addEventListener("input", () => this.rasterizeText());
    this.textInput2.addEventListener("input", () => this.rasterizeText());
    this.fontUpload.addEventListener("change", (e) => this.loadCustomFont(e));
    this.fontSizeSlider.addEventListener("input", () => this.updateFontSize());
    this.fontSpacingSlider.addEventListener("input", () =>
      this.updateFontSpacing()
    );
    this.barGapSlider.addEventListener("input", () => this.updateBarGap());
    this.maxWidthSlider.addEventListener("input", () => this.updateMaxWidth());
    this.minWidthSlider.addEventListener("input", () => this.updateMinWidth());
    this.gradientStartSlider.addEventListener("input", () =>
      this.updateGradientStart()
    );
    this.gradientEndSlider.addEventListener("input", () =>
      this.updateGradientEnd()
    );
    this.gradientSmoothSlider.addEventListener("input", () =>
      this.updateGradientSmooth()
    );
    this.baselineShiftSlider.addEventListener("input", () =>
      this.updateBaselineShift()
    );
    this.textSlantSlider.addEventListener("input", () =>
      this.updateTextSlant()
    );

    // Add hover events for gradient sliders
    this.gradientStartSlider.addEventListener("mouseenter", () => {
      this.hoveringGradientStart = true;
      this.rasterizeText();
    });
    this.gradientStartSlider.addEventListener("mouseleave", () => {
      this.hoveringGradientStart = false;
      this.rasterizeText();
    });
    this.gradientEndSlider.addEventListener("mouseenter", () => {
      this.hoveringGradientEnd = true;
      this.rasterizeText();
    });
    this.gradientEndSlider.addEventListener("mouseleave", () => {
      this.hoveringGradientEnd = false;
      this.rasterizeText();
    });
    this.roundedCornersToggle.addEventListener("change", () =>
      this.updateRoundedCorners()
    );
    this.verticalModeToggle.addEventListener("change", () =>
      this.updateVerticalMode()
    );
    this.reverseModeToggle.addEventListener("change", () =>
      this.updateReverseMode()
    );
    this.musicModeToggle.addEventListener("change", () =>
      this.updateMusicMode()
    );
    this.morphProgressSlider.addEventListener("input", () =>
      this.updateMorphProgress()
    );
    this.playMorphButton.addEventListener("click", () => this.playMorph());
    this.pauseMorphButton.addEventListener("click", () => this.pauseMorph());

    // Handle window resize
    window.addEventListener("resize", () => {
      this.setupCanvas();
      this.rasterizeText();
    });

    // Handle mouse movement for delay control
    this.canvas.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
      this.isMouseOverCanvas = true;
      this.updateDelayFromMouse();
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.isMouseOverCanvas = false;
    });

    this.canvas.addEventListener("mouseenter", () => {
      this.isMouseOverCanvas = true;
    });

    // Handle escape key to blur text inputs
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (
          document.activeElement === this.textInput ||
          document.activeElement === this.textInput2
        ) {
          document.activeElement.blur();
          e.preventDefault();
        }
      }
    });

    // Handle hotkeys (K for dark mode, I for reverse gradient, V for vertical mode, C for Comic Sans, T for Times New Roman)
    document.addEventListener("keydown", (e) => {
      // Only trigger if neither text input is focused
      if (
        document.activeElement !== this.textInput &&
        document.activeElement !== this.textInput2
      ) {
        if (e.key.toLowerCase() === "k") {
          e.preventDefault();
          this.toggleDarkMode();
        } else if (e.key.toLowerCase() === "d") {
          e.preventDefault();
          this.toggleDebugOverlay();
        } else if (e.key.toLowerCase() === "v") {
          e.preventDefault();
          this.toggleVerticalMode();
        } else if (e.key.toLowerCase() === "c") {
          e.preventDefault();
          this.toggleComicSans();
        } else if (e.key.toLowerCase() === "t") {
          e.preventDefault();
          this.toggleTimesNewRoman();
        } else if (e.key.toLowerCase() === "i") {
          e.preventDefault();
          this.setPresetValues();
        } else if (e.key.toLowerCase() === "n") {
          e.preventDefault();
          this.toggleNoGradientMode();
        } else if (e.key.toLowerCase() === "m") {
          e.preventDefault();
          this.toggleMusicMode();
        } else if (e.key >= "1" && e.key <= "9") {
          e.preventDefault();
          const synthNumber = parseInt(e.key);
          this.selectSynthType(synthNumber);
        } else if (e.key === "0") {
          e.preventDefault();
          this.toggleAudioMute();
        } else if (e.key === "o" || e.key === "O") {
          e.preventDefault();
          // Trigger font upload
          this.fontUpload.click();
        }
      }
    });

    // Initial render
    this.rasterizeText();
  }

  setupCanvas() {
    const container = this.canvas.parentElement;
    const containerWidth = container.offsetWidth;
    const containerHeight = container.offsetHeight;

    // Get device pixel ratio for crisp rendering on high-DPI displays
    const devicePixelRatio = window.devicePixelRatio || 1;

    // Set the actual canvas size (in memory)
    this.canvas.width = containerWidth * devicePixelRatio;
    this.canvas.height = containerHeight * devicePixelRatio;

    // Scale the canvas back down using CSS
    this.canvas.style.width = containerWidth + "px";
    this.canvas.style.height = containerHeight + "px";

    // Reset the context scale and apply device pixel ratio
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(devicePixelRatio, devicePixelRatio);
  }

  updateFontSize() {
    this.fontSize = parseInt(this.fontSizeSlider.value);
    this.rasterizeText();
  }

  updateFontSpacing() {
    this.fontSpacing = parseInt(this.fontSpacingSlider.value);
    this.rasterizeText();
  }

  updateBarGap() {
    this.barGap = parseInt(this.barGapSlider.value);
    this.rasterizeText();
  }

  updateMaxWidth() {
    this.maxWidth = parseInt(this.maxWidthSlider.value);
    this.rasterizeText();
  }

  updateMinWidth() {
    this.minWidth = parseInt(this.minWidthSlider.value);
    this.rasterizeText();
  }

  updateGradientStart() {
    this.gradientStart = parseInt(this.gradientStartSlider.value);
    this.rasterizeText();
  }

  updateGradientEnd() {
    this.gradientEnd = parseInt(this.gradientEndSlider.value);
    this.rasterizeText();
  }

  updateGradientSmooth() {
    this.gradientSmooth = parseFloat(this.gradientSmoothSlider.value);
    this.rasterizeText();
  }

  updateBaselineShift() {
    this.baselineShift = parseInt(this.baselineShiftSlider.value);
    this.rasterizeText();
  }

  updateTextSlant() {
    // Map slider value (0-30) to slant angle (0 to -30 degrees)
    this.textSlant = -parseInt(this.textSlantSlider.value);
    this.rasterizeText();
  }

  updateRoundedCorners() {
    this.roundedCorners = this.roundedCornersToggle.checked;
    this.rasterizeText();
  }

  updateVerticalMode() {
    this.verticalMode = this.verticalModeToggle.checked;
    this.rasterizeText();
  }

  updateReverseMode() {
    this.reverseMode = this.reverseModeToggle.checked;
    this.rasterizeText();
  }

  async updateMusicMode() {
    if (this.musicModeToggle) {
      this.musicMode = this.musicModeToggle.checked;

      if (this.musicMode) {
        // Set default values for music mode
        this.barGap = 1;
        this.maxWidth = 17;

        // Update UI sliders to reflect the values
        this.barGapSlider.value = this.barGap;
        this.maxWidthSlider.value = this.maxWidth;

        this.initializeAudio();
        const midiSuccess = await this.initializeMIDI(); // Initialize MIDI when entering music mode
        if (midiSuccess) {
          this.midiEnabled = true;
        }
        this.startPlayhead();
      } else {
        this.stopPlayhead();
        this.stopAllSounds();
        // Disable MIDI when exiting music mode
        this.midiEnabled = false;
      }

      this.rasterizeText();
    }
  }

  updateMorphProgress() {
    this.morphProgress = parseInt(this.morphProgressSlider.value);
    this.rasterizeText();
  }

  playMorph() {
    if (this.isMorphing) return;
    this.isMorphing = true;
    this.morphPaused = false;
    this.animateMorph();
  }

  pauseMorph() {
    this.isMorphing = false;
    this.morphPaused = true;
    if (this.morphAnimationId) {
      cancelAnimationFrame(this.morphAnimationId);
      this.morphAnimationId = null;
    }
  }

  animateMorph() {
    if (!this.isMorphing) return;

    // Move in current direction
    this.morphProgress += this.morphDirection * 0.8; // Increased speed

    // Check boundaries and reverse direction
    if (this.morphProgress >= 100) {
      this.morphProgress = 100;
      this.morphDirection = -1; // Reverse direction
      // Pause briefly at the end
      setTimeout(() => {
        if (this.isMorphing) {
          this.morphAnimationId = requestAnimationFrame(() =>
            this.animateMorph()
          );
        }
      }, 500); // Wait 500ms
      return;
    } else if (this.morphProgress <= 0) {
      this.morphProgress = 0;
      this.morphDirection = 1; // Reverse direction
      // Pause briefly at the start
      setTimeout(() => {
        if (this.isMorphing) {
          this.morphAnimationId = requestAnimationFrame(() =>
            this.animateMorph()
          );
        }
      }, 500); // Wait 500ms
      return;
    }

    this.morphProgressSlider.value = this.morphProgress;
    this.rasterizeText();

    this.morphAnimationId = requestAnimationFrame(() => this.animateMorph());
  }

  toggleDebugOverlay() {
    this.showDebugOverlay = !this.showDebugOverlay;
    this.rasterizeText();
  }

  toggleVerticalMode() {
    this.verticalMode = !this.verticalMode;
    this.verticalModeToggle.checked = this.verticalMode;
    this.rasterizeText();
  }

  toggleComicSans() {
    this.comicSansMode = !this.comicSansMode;
    this.fontFamily = this.comicSansMode
      ? "Comic Sans MS, cursive"
      : "Helvetica Neue Condensed Black, Helvetica Neue Condensed, Arial Narrow, Arial, sans-serif";
    this.rasterizeText();
  }

  toggleTimesNewRoman() {
    this.timesNewRomanMode = !this.timesNewRomanMode;
    this.fontFamily = this.timesNewRomanMode
      ? "Times New Roman, Times, serif"
      : "Helvetica Neue Condensed Black, Helvetica Neue Condensed, Arial Narrow, Arial, sans-serif";
    this.fontWeight = this.timesNewRomanMode ? "bold" : "900";
    this.rasterizeText();
  }

  async loadCustomFont(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      // Create a URL for the font file
      const fontUrl = URL.createObjectURL(file);

      // Load the font using FontFace API
      const fontFace = new FontFace("CustomFont", `url(${fontUrl})`);
      await fontFace.load();

      // Add the font to the document
      document.fonts.add(fontFace);

      // Update the font family to use the custom font
      this.fontFamily =
        "CustomFont, Helvetica Neue Condensed Black, Helvetica Neue Condensed, Arial Narrow, Arial, sans-serif";

      // Rasterize with the new font
      this.rasterizeText();

      console.log(`Custom font loaded: ${file.name}`);
    } catch (error) {
      console.error("Failed to load custom font:", error);
      alert(
        "Failed to load the font file. Please make sure it's a valid font file (.ttf, .otf, .woff, .woff2)"
      );
    }
  }

  setPresetValues() {
    // Toggle between preset values and defaults
    if (!this.presetMode) {
      // Switch to preset values (I mode)
      this.fontSizeSlider.value = 400;
      this.fontSpacingSlider.value = 0;
      this.barGapSlider.value = 1;
      this.minWidthSlider.value = 1;
      this.maxWidthSlider.value = 39;
      this.gradientStartSlider.value = 89;
      this.gradientEndSlider.value = -7;
      this.gradientSmoothSlider.value = 4.8;
      this.baselineShiftSlider.value = 0;
      this.textSlantSlider.value = 0;

      // Update internal values
      this.fontSize = 400;
      this.fontSpacing = 0;
      this.barGap = 1;
      this.minWidth = 1;
      this.maxWidth = 39;
      this.gradientStart = 89;
      this.gradientEnd = -7;
      this.gradientSmooth = 4.8;
      this.baselineShift = 0;
      this.textSlant = 0;

      this.presetMode = true;
    } else {
      // Switch back to normal defaults
      this.fontSizeSlider.value = 400;
      this.fontSpacingSlider.value = 0;
      this.barGapSlider.value = 1;
      this.minWidthSlider.value = 1;
      this.maxWidthSlider.value = 80;
      this.gradientStartSlider.value = -1;
      this.gradientEndSlider.value = 90;
      this.gradientSmoothSlider.value = 8;
      this.baselineShiftSlider.value = 0;
      this.textSlantSlider.value = 0;

      // Update internal values
      this.fontSize = 400;
      this.fontSpacing = 0;
      this.barGap = 1;
      this.minWidth = 1;
      this.maxWidth = 80;
      this.gradientStart = -1;
      this.gradientEnd = 90;
      this.gradientSmooth = 8;
      this.baselineShift = 0;
      this.textSlant = 0;

      this.presetMode = false;
    }

    // Re-rasterize with new values
    this.rasterizeText();
  }

  toggleNoGradientMode() {
    this.noGradientMode = !this.noGradientMode;
    this.rasterizeText();
  }

  async toggleMusicMode() {
    this.musicMode = !this.musicMode;
    if (this.musicModeToggle) {
      this.musicModeToggle.checked = this.musicMode;
    }

    if (this.musicMode) {
      // Set default values for music mode
      this.barGap = 1;
      this.maxWidth = 17;

      // Update UI sliders to reflect the values
      this.barGapSlider.value = this.barGap;
      this.maxWidthSlider.value = this.maxWidth;

      this.initializeAudio();
      const midiSuccess = await this.initializeMIDI(); // Initialize MIDI when entering music mode
      if (midiSuccess) {
        this.midiEnabled = true;
      }
      this.startPlayhead();
    } else {
      this.stopPlayhead();
      this.stopAllSounds();
      // Disable MIDI when exiting music mode
      this.midiEnabled = false;
    }

    this.rasterizeText();
  }

  selectSynthType(synthNumber) {
    this.selectedSynthType = synthNumber;
    console.log(`Selected synth type: ${synthNumber}`);
  }

  toggleAudioMute() {
    this.audioMuted = !this.audioMuted;
  }

  updateDelayFromMouse() {
    if (!this.delay || !this.isMouseOverCanvas) return;

    // Get canvas dimensions
    const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
    const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);

    // Map mouse X to delay time (left = short delay, right = long delay)
    // Range: 0.05 to 0.8 seconds (20ms to 800ms)
    const normalizedX = this.mouseX / canvasWidth;
    const delayTime = 0.05 + normalizedX * 0.75; // 0.05 to 0.8 seconds

    // Map mouse Y to feedback (top = no feedback, bottom = high feedback)
    // Range: 0.1 to 0.9
    const normalizedY = 1 - this.mouseY / canvasHeight; // Invert Y (top = 1, bottom = 0)
    const feedback = 0.1 + normalizedY * 0.8; // 0.1 to 0.9

    // Update delay parameters
    this.delay.delayTime.value = delayTime;
    this.delay.feedback.value = feedback;

    // Store values for display
    this.currentDelayTime = delayTime;
    this.currentDelayFeedback = feedback;
  }

  initializeAudio() {
    if (!Tone.context.state || Tone.context.state !== "running") {
      Tone.start();
    }

    // Load drum samples
    this.loadDrumSamples();

    if (!this.reverb) {
      // Create delay for echo effect
      this.delay = new Tone.PingPongDelay({
        delayTime: this.currentDelayTime,
        feedback: this.currentDelayFeedback,
        wet: 0.4,
      }).toDestination();

      // Create reverb for richer sound
      this.reverb = new Tone.Reverb({
        decay: 3.0,
        wet: 0.5,
      }).connect(this.delay);

      // Create master gain for volume control
      this.masterGain = new Tone.Gain(0.4).connect(this.reverb);
    }
  }

  async initializeMIDI() {
    try {
      // Request MIDI access
      const midiAccess = await navigator.requestMIDIAccess();

      // Find available MIDI outputs
      const outputs = Array.from(midiAccess.outputs.values());

      if (outputs.length === 0) {
        console.log(
          "No MIDI outputs available. Please create a virtual MIDI port."
        );
        return false;
      }

      // Try to find IAC Driver first, then fall back to first available
      let selectedOutput = null;
      const iacDriver = outputs.find(
        (output) =>
          output.name.toLowerCase().includes("iac") ||
          output.name.toLowerCase().includes("loopmidi") ||
          output.name.toLowerCase().includes("virtual")
      );

      if (iacDriver) {
        selectedOutput = iacDriver;
      } else {
        selectedOutput = outputs[0];
      }

      this.midiOutput = selectedOutput;

      return true;
    } catch (error) {
      console.error("MIDI initialization failed:", error);
      return false;
    }
  }

  sendMIDINote(noteNumber, velocity = 100, duration = 200) {
    if (!this.midiEnabled || !this.midiOutput) return;

    try {
      console.log(
        `MIDI: Note On ${noteNumber}, velocity ${velocity}, duration ${duration}ms`
      );
      // Send Note On
      this.midiOutput.send([0x90, noteNumber, velocity]); // Channel 1, Note On

      // Send Note Off after duration
      setTimeout(() => {
        if (this.midiOutput) {
          console.log(`MIDI: Note Off ${noteNumber}`);
          this.midiOutput.send([0x80, noteNumber, 0]); // Channel 1, Note Off
        }
      }, duration);
    } catch (error) {
      console.error("MIDI send failed:", error);
    }
  }

  async loadDrumSamples() {
    // Define drum sample files from all subfolders
    const drumFiles = [
      // Folder 1
      "drums/1/1 bd_uncrt.wav",
      "drums/1/2 sn_clasp.wav",
      "drums/1/2 sn_uncrt.wav",
      "drums/1/3 pr_fmcb_1.wav",
      "drums/1/3 pr_fmcb_2.wav",
      "drums/1/3 pr_seqblip.wav",
      "drums/1/4 ch_grain.wav",
      "drums/1/4 cy_notquite.wav",
      "drums/1/4 oh_grain.wav",
      // Folder 2
      "drums/2/1 bd_uncrt.wav",
      "drums/2/2 sn_clasp.wav",
      "drums/2/2 sn_uncrt.wav",
      "drums/2/3 pr_fmcb_1.wav",
      "drums/2/3 pr_fmcb_2.wav",
      "drums/2/3 pr_seqblip.wav",
      "drums/2/4 ch_grain.wav",
      "drums/2/4 cy_notquite.wav",
      "drums/2/4 oh_grain.wav",
      // Folder 3
      "drums/3/1 bd_tip.wav",
      "drums/3/1 bd_tiptwo.wav",
      "drums/3/2 sn_plush_push.wav",
      "drums/3/2 sn_prick.wav",
      "drums/3/3 hc_slick.wav",
      "drums/3/3 pr_flipblock.wav",
      "drums/3/3 pr_glass_slide.wav",
      "drums/3/3 pr_hp_machine.wav",
      "drums/3/3 pr_phonk.wav",
      "drums/3/3 rm_clean_rubber.wav",
      "drums/3/3 rm_prick.wav",
      "drums/3/4 ch_flip_flip.wav",
      "drums/3/4 ch_split.wav",
      // Folder 4
      "drums/4/1 bd_accentuate.wav",
      "drums/4/1 bd_crude.wav",
      "drums/4/2 sn_solid_mould.wav",
      "drums/4/3 hc_spill_down.wav",
      "drums/4/3 pr_cowbellness.wav",
      "drums/4/3 pr_freqness.wav",
      "drums/4/3 pr_looplike_highs.wav",
      "drums/4/3 pr_resonant_tree.wav",
      "drums/4/3 pr_slight_passer.wav",
      "drums/4/3 pr_thisthing.wav",
      "drums/4/3 pr_woodblk_string.wav",
      "drums/4/3 pr_woodblk.wav",
      "drums/4/3 tm_block_passer.wav",
      "drums/4/4 ch_scart.wav",
      "drums/4/4 ch_scarter.wav",
      "drums/4/4 cy_crush_crash.wav",
      "drums/4/4 oh_barely_there.wav",
      "drums/4/4 oh_pitcher.wav",
      "drums/4/4 oh_scart.wav",
    ];

    // Load each drum sample
    for (let i = 0; i < drumFiles.length; i++) {
      try {
        const buffer = await Tone.Buffer.load(drumFiles[i]);
        this.drumSamples.set(i, buffer);
        console.log(`Loaded drum sample: ${drumFiles[i]}`);
      } catch (error) {
        console.error(`Failed to load drum sample: ${drumFiles[i]}`, error);
      }
    }
  }

  createDrumSample(rowIndex, drumType) {
    // Get the drum sample buffer
    const sampleIndex = rowIndex % this.drumSamples.size;
    const buffer = this.drumSamples.get(sampleIndex);

    if (!buffer) {
      console.warn(`No drum sample found for index ${sampleIndex}`);
      // Fallback to silence
      return new Tone.Gain(0);
    }

    // Create a player for the drum sample
    const player = new Tone.Player(buffer);

    // Create light reverb for drums
    const drumReverb = new Tone.Reverb({
      decay: 1.0,
      wet: 0.2,
    });

    // Connect: player -> light reverb -> output
    player.connect(drumReverb);
    drumReverb.toDestination();

    return player;
  }

  playNote(frequency, duration = 200, rowIndex = null) {
    if (!this.musicMode || !this.masterGain) return;

    // Send MIDI note if enabled and row index is provided
    if (
      this.midiEnabled &&
      rowIndex !== null &&
      this.midiNotes[rowIndex] !== undefined
    ) {
      const midiNote = this.midiNotes[rowIndex];
      const velocity = Math.min(127, Math.max(1, Math.round(duration / 8))); // Map duration to velocity
      this.sendMIDINote(midiNote, velocity, duration);
    }

    // Create different synth types based on selection
    let synth;
    switch (this.selectedSynthType) {
      case 1:
        // Original FM synth
        synth = new Tone.FMSynth({
          harmonicity: 8,
          modulationIndex: 2,
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.5, sustain: 0.3, release: 1.5 },
          modulation: { type: "square" },
          modulationEnvelope: {
            attack: 0.001,
            decay: 0.2,
            sustain: 0,
            release: 0.2,
          },
        });
        break;
      case 2:
        // Bright FM synth
        synth = new Tone.FMSynth({
          harmonicity: 12,
          modulationIndex: 4,
          oscillator: { type: "sawtooth" },
          envelope: { attack: 0.01, decay: 0.3, sustain: 0.4, release: 1.0 },
          modulation: { type: "triangle" },
          modulationEnvelope: {
            attack: 0.01,
            decay: 0.1,
            sustain: 0.2,
            release: 0.3,
          },
        });
        break;
      case 3:
        // Deep bass synth
        synth = new Tone.FMSynth({
          harmonicity: 2,
          modulationIndex: 8,
          oscillator: { type: "triangle" },
          envelope: { attack: 0.01, decay: 0.8, sustain: 0.2, release: 2.0 },
          modulation: { type: "sine" },
          modulationEnvelope: {
            attack: 0.005,
            decay: 0.5,
            sustain: 0.1,
            release: 1.0,
          },
        });
        break;
      case 4:
        // Plucky synth
        synth = new Tone.Synth({
          oscillator: { type: "square" },
          envelope: { attack: 0.001, decay: 0.1, sustain: 0.0, release: 0.2 },
        });
        break;
      case 5:
        // Bright synth
        synth = new Tone.Synth({
          oscillator: { type: "sawtooth" },
          envelope: { attack: 0.001, decay: 0.1, sustain: 0.0, release: 0.2 },
        });
        break;
      case 6:
        // Pluck synth
        synth = new Tone.Synth({
          oscillator: { type: "triangle" },
          envelope: { attack: 0.001, decay: 0.1, sustain: 0.0, release: 0.2 },
        });
        break;
      case 7:
        // Square wave synth
        synth = new Tone.Synth({
          oscillator: { type: "square" },
          envelope: { attack: 0.001, decay: 0.1, sustain: 0.0, release: 0.2 },
        });
        break;
      case 8:
        // Sine wave synth
        synth = new Tone.Synth({
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.1, sustain: 0.0, release: 0.2 },
        });
        break;
      case 9:
        // Drum kit - frequency is now the drum sample index
        synth = this.createDrumSample(frequency, "drumkit");
        break;
      case 10:
        // Ambient synth
        synth = new Tone.Synth({
          oscillator: { type: "sawtooth" },
          envelope: { attack: 1.0, decay: 2.0, sustain: 0.9, release: 3.0 },
        });
        break;
      default:
        // Fallback to original
        synth = new Tone.FMSynth({
          harmonicity: 8,
          modulationIndex: 2,
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.5, sustain: 0.3, release: 1.5 },
          modulation: { type: "square" },
          modulationEnvelope: {
            attack: 0.001,
            decay: 0.2,
            sustain: 0,
            release: 0.2,
          },
        });
    }

    // For drum kit preset (9), don't connect to masterGain as it's already connected in createDrumSample
    if (this.selectedSynthType !== 9) {
      synth.connect(this.masterGain);
    }

    // Play the note only if audio is not muted
    if (!this.audioMuted) {
      // For drum kit preset (9), trigger the sample player
      if (this.selectedSynthType === 9) {
        synth.start(); // Start playing the drum sample
      } else {
        synth.triggerAttackRelease(frequency, duration / 1000);
      }
    }

    // Track synth for cleanup
    const id = Date.now() + Math.random();
    this.synths.set(id, synth);

    // Clean up after note finishes
    setTimeout(() => {
      if (this.synths.has(id)) {
        this.synths.get(id).dispose();
        this.synths.delete(id);
      }
    }, duration + 100);
  }

  stopAllSounds() {
    this.synths.forEach((synth) => {
      try {
        synth.dispose();
      } catch (e) {
        // Synth might already be disposed
      }
    });
    this.synths.clear();
  }

  startPlayhead() {
    if (this.playheadAnimationId) return;

    this.isPlaying = true;
    // Calculate text bounds and setup pendulum
    this.calculateTextBounds();

    // Setup pendulum properties
    this.pendulumCenter = (this.textStartX + this.textEndX) / 2; // Center between start and end

    // Calculate minimum amplitude needed to cover full text + padding
    const textWidth = this.textEndX - this.textStartX;
    const padding = 100; // Padding before and after text
    const minAmplitude = textWidth / 2 + padding;

    // Use the larger of: fixed amplitude (400px) or minimum needed for coverage
    this.pendulumAmplitude = Math.max(400, minAmplitude);

    this.pendulumTime = 0; // Reset time
    this.pendulumPhase = -Math.PI / 2; // Start at left (sin(-π/2) = -1, so leftmost position)

    const animate = () => {
      if (!this.isPlaying || !this.musicMode) {
        this.playheadAnimationId = null;
        return;
      }

      // Update pendulum time
      this.pendulumTime += this.pendulumFrequency;

      // Calculate pendulum position using sine wave
      // Using sine gives smooth oscillation, cos(0) starts at center
      this.playheadX =
        this.pendulumCenter +
        this.pendulumAmplitude *
          Math.sin(this.pendulumTime + this.pendulumPhase);

      this.rasterizeText();

      // Check for collisions with bars and play notes AFTER drawing
      this.checkBarCollisions();
      this.playheadAnimationId = requestAnimationFrame(animate);
    };

    this.playheadAnimationId = requestAnimationFrame(animate);
  }

  stopPlayhead() {
    this.isPlaying = false;
    if (this.playheadAnimationId) {
      cancelAnimationFrame(this.playheadAnimationId);
      this.playheadAnimationId = null;
    }
  }

  calculateTextBounds() {
    if (!this.musicMode) return;

    const currentBars = this.currentBars || [];
    if (currentBars.length === 0) {
      // Fallback to canvas center if no bars
      const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
      this.textStartX = canvasWidth / 2 - 100;
      this.textEndX = canvasWidth / 2 + 100;
      return;
    }

    // Find the leftmost and rightmost bars
    let minX = Infinity;
    let maxX = -Infinity;

    currentBars.forEach((bar) => {
      minX = Math.min(minX, bar.x);
      maxX = Math.max(maxX, bar.x + bar.width);
    });

    this.textStartX = minX;
    this.textEndX = maxX;
  }

  checkBarCollisions() {
    if (!this.musicMode) return;

    const currentBars = this.currentBars || [];

    // Group bars by their row (0-11) based on Y position
    const barsByRow = new Map();

    // Calculate text area bounds for row mapping
    const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);
    const centerY = canvasHeight / 2 + this.baselineShift;
    const textAreaHeight = this.fontSize * 1.2;
    const textTop = centerY - textAreaHeight / 2;

    // Find the actual range of bars to map them dynamically
    let minY = Infinity;
    let maxY = -Infinity;
    currentBars.forEach((bar) => {
      minY = Math.min(minY, bar.y);
      maxY = Math.max(maxY, bar.y + bar.height);
    });

    // Use actual bar range instead of fixed 12 rows
    const actualTextHeight = maxY - minY;
    const maxRows = Math.min(
      12,
      Math.max(1, Math.floor(actualTextHeight / 10))
    ); // At least 10px per row
    const rowHeight = actualTextHeight / maxRows;

    // Group bars by row
    currentBars.forEach((bar) => {
      const relativeY = bar.y - minY;
      const rowIndex = Math.floor(relativeY / rowHeight);
      const clampedRowIndex = Math.min(maxRows - 1, Math.max(0, rowIndex));

      if (!barsByRow.has(clampedRowIndex)) {
        barsByRow.set(clampedRowIndex, []);
      }
      barsByRow.get(clampedRowIndex).push(bar);
    });

    // Check each row for playhead collision
    barsByRow.forEach((bars, rowIndex) => {
      // For drum presets (5-9), use direct row mapping without quantization
      let frequency, midiNoteIndex;

      if (this.selectedSynthType === 9) {
        // For drum kit preset, use direct row index (0-11) to access all 12 samples
        // Map rowIndex to a drum sample index (0-11) using modulo to cycle through samples
        const drumSampleIndex = rowIndex % 12;
        frequency = drumSampleIndex; // Pass the sample index instead of frequency
        midiNoteIndex = drumSampleIndex; // Use sample index for MIDI too
      } else {
        // For melodic presets, use the original pentatonic quantization
        const noteIndex = Math.floor(
          (rowIndex / (maxRows - 1)) * (this.pentatonicNotes.length - 1)
        );

        // Apply baseline shift as pitch transposition
        // Map baseline shift (-500 to 500) to semitone transposition (+12 to -12)
        // Negative baseline (text lower) = higher pitch, positive baseline (text higher) = lower pitch
        const semitoneTransposition = -(this.baselineShift / 500) * 12;

        // Calculate transposed frequency using 12-tone equal temperament
        // Each semitone multiplies frequency by 2^(1/12)
        const baseFrequency = this.pentatonicNotes[noteIndex];
        frequency = baseFrequency * Math.pow(2, semitoneTransposition / 12);

        // For MIDI, transpose the note index
        const midiTransposition = Math.round(semitoneTransposition);
        midiNoteIndex = Math.max(
          0,
          Math.min(this.midiNotes.length - 1, noteIndex + midiTransposition)
        );
      }

      // Find the specific bar being hit by playhead
      const hitBar = bars.find(
        (bar) => this.playheadX >= bar.x && this.playheadX <= bar.x + bar.width
      );

      const wasHit = this.lastPixelStates.get(rowIndex) || false;

      // Trigger note when entering a bar (transition from not hit to hit)
      if (hitBar && !wasHit) {
        // Calculate duration based on bar width (minimum 50ms, maximum 1000ms)
        const barDuration = Math.max(50, Math.min(1000, hitBar.width * 2));

        this.playNote(frequency, barDuration, midiNoteIndex);
      }

      // Update state for next frame
      this.lastPixelStates.set(rowIndex, !!hitBar);
    });
  }

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    document.body.classList.toggle("dark-mode", this.darkMode);
    // Re-render the canvas with new colors
    this.rasterizeText();
  }

  getTextBars(text) {
    // Get all bar positions for a given text
    const bars = [];

    // Set up text properties
    this.ctx.font = `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";

    // Get text metrics
    const textMetrics = this.ctx.measureText(text);
    const textWidth = textMetrics.width;
    const textHeight = this.fontSize;

    // Center the text area
    const devicePixelRatio = window.devicePixelRatio || 1;
    const centerX = this.canvas.width / devicePixelRatio / 2;
    const centerY =
      this.canvas.height / devicePixelRatio / 2 + this.baselineShift;

    // Music mode: calculate exact bar size to fit exactly 12 bars vertically
    let originalMaxWidth,
      originalMinWidth,
      originalNoGradientMode,
      originalBarGap;
    if (this.musicMode) {
      // Store original values to restore later
      originalMaxWidth = this.maxWidth;
      originalMinWidth = this.minWidth;
      originalNoGradientMode = this.noGradientMode;
      originalBarGap = this.barGap;

      // Calculate available vertical space
      const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);
      const centerY = canvasHeight / 2 + this.baselineShift;
      const textAreaHeight = this.fontSize * 1.2;

      // Calculate max bar height that can fit 12 bars
      const numBars = 12;
      const totalGaps = numBars - 1;
      const availableHeight = textAreaHeight - totalGaps * this.barGap;
      const maxBarHeight = Math.floor(availableHeight / numBars);

      // Use max slider value but clamp it to fit exactly 12 bars
      const clampedMaxWidth = Math.min(this.maxWidth, maxBarHeight);
      this.minWidth = clampedMaxWidth; // Make all bars same size
      this.noGradientMode = true;
    }

    // Create a temporary canvas to draw the text
    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d");

    // Calculate extra padding needed for slant transformation
    const slantRadians = Math.abs((this.textSlant * Math.PI) / 180);
    const slantPadding = Math.ceil(textHeight * Math.tan(slantRadians));

    tempCanvas.width = textWidth + 20 + slantPadding;
    tempCanvas.height = textHeight + 20;

    // Draw text on temporary canvas with manual letter spacing
    tempCtx.font = `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
    tempCtx.textAlign = "left";
    tempCtx.textBaseline = "middle";
    tempCtx.fillStyle = "#000";

    // Apply slant transformation if needed
    let textStartX = 0;
    if (this.textSlant !== 0) {
      const slantRadians = (this.textSlant * Math.PI) / 180;
      tempCtx.setTransform(1, 0, Math.tan(slantRadians), 1, 0, 0);

      // Adjust starting position to prevent clipping
      // For positive slant (right), shift right; for negative slant (left), shift right more
      textStartX = this.textSlant > 0 ? slantPadding / 2 : slantPadding;
    }

    // Draw each character with spacing
    let charX = textStartX;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const charWidth = tempCtx.measureText(char).width;
      tempCtx.fillText(char, charX, tempCanvas.height / 2);
      charX += charWidth + this.fontSpacing;
    }

    // Reset transformation
    if (this.textSlant !== 0) {
      tempCtx.setTransform(1, 0, 0, 1, 0, 0);
    }

    // Get image data from temporary canvas
    const imageData = tempCtx.getImageData(
      0,
      0,
      tempCanvas.width,
      tempCanvas.height
    );
    const data = imageData.data;

    // Calculate starting position for bars
    const startX = centerX - textWidth / 2;
    const startY = centerY - textHeight / 2;

    if (this.verticalMode) {
      // Vertical bars mode
      let x = 0;
      let barIndex = 0;

      while (x < tempCanvas.width) {
        // Calculate bar width using gradient
        const position = barIndex / 100;
        const gradientValue = this.calculateGradientValue(position);

        const barWidth = Math.max(
          1,
          Math.round(
            this.minWidth + (this.maxWidth - this.minWidth) * gradientValue
          )
        );
        const effectiveGap = this.musicMode
          ? Math.max(this.barGap * 3, 5)
          : this.barGap;
        const barSpacing = effectiveGap + barWidth;

        let hasText = false;
        let barHeight = 0;
        let barStartY = 0;

        // Check if this vertical bar contains any text pixels
        for (let y = 0; y < tempCanvas.height; y++) {
          const pixelIndex = (y * tempCanvas.width + x) * 4;
          const alpha = data[pixelIndex + 3];

          if (alpha > 128) {
            if (!hasText) {
              hasText = true;
              barStartY = y;
              barHeight = 1;
            } else {
              barHeight++;
            }
          } else if (hasText) {
            bars.push({
              x: startX + x,
              y: startY + barStartY,
              width: barWidth,
              height: barHeight,
              type: "vertical",
            });
            hasText = false;
            barHeight = 0;
          }
        }

        if (hasText) {
          bars.push({
            x: startX + x,
            y: startY + barStartY,
            width: barWidth,
            height: barHeight,
            type: "vertical",
          });
        }

        x += barSpacing;
        barIndex++;
      }
    } else {
      // Horizontal bars mode
      let y = 0;
      let barIndex = 0;

      while (y < tempCanvas.height) {
        // Calculate bar height using gradient
        const position = barIndex / 100;
        const gradientValue = this.calculateGradientValue(position);

        const barHeight = Math.max(
          1,
          Math.round(
            this.minWidth + (this.maxWidth - this.minWidth) * gradientValue
          )
        );
        const effectiveGap = this.musicMode
          ? Math.max(this.barGap * 3, 5)
          : this.barGap;
        const barSpacing = effectiveGap + barHeight;

        let hasText = false;
        let barWidth = 0;
        let barStartX = 0;

        // Check if this horizontal bar contains any text pixels
        for (let x = 0; x < tempCanvas.width; x++) {
          const pixelIndex = (y * tempCanvas.width + x) * 4;
          const alpha = data[pixelIndex + 3];

          if (alpha > 128) {
            if (!hasText) {
              hasText = true;
              barStartX = x;
              barWidth = 1;
            } else {
              barWidth++;
            }
          } else if (hasText) {
            bars.push({
              x: startX + barStartX,
              y: startY + y,
              width: barWidth,
              height: barHeight,
              type: "horizontal",
            });
            hasText = false;
            barWidth = 0;
          }
        }

        if (hasText) {
          bars.push({
            x: startX + barStartX,
            y: startY + y,
            width: barWidth,
            height: barHeight,
            type: "horizontal",
          });
        }

        y += barSpacing;
        barIndex++;
      }
    }

    // Restore original values if in music mode
    if (this.musicMode && typeof originalMaxWidth !== "undefined") {
      this.maxWidth = originalMaxWidth;
      this.minWidth = originalMinWidth;
      this.noGradientMode = originalNoGradientMode;
      this.barGap = originalBarGap;
    }

    return bars;
  }

  morphBars(bars1, bars2, progress) {
    const morphedBars = [];

    // Calculate shrink factor for bars1 (starts at 1, goes to 0)
    // Apply strong easing so the old word disappears much faster toward the end
    const linearShrink = Math.max(0, 1 - progress); // 1 to 0
    const easedShrink = Math.pow(linearShrink, 3); // Cubic ease-out (much faster toward end)
    const shrinkFactor = easedShrink;

    // Calculate grow factor for bars2 (starts at 0, goes to 1)
    // Delay the start of new word by 40% - it only starts growing at 40% progress
    const delayedProgress = Math.max(0, (progress - 0.4) / 0.6); // Map 40-100% to 0-1
    // Apply extremely gentle easing to compensate for staggering
    const easedProgress =
      delayedProgress < 0.5
        ? 4 * delayedProgress * delayedProgress * delayedProgress
        : 1 -
          4 *
            (1 - delayedProgress) *
            (1 - delayedProgress) *
            (1 - delayedProgress); // Custom cubic curve
    const growFactor = Math.min(1, easedProgress); // 0 to 1

    // Add shrinking bars1 (no staggering)
    for (const bar1 of bars1) {
      let newWidth, newHeight, newX, newY;

      if (bar1.type === "vertical") {
        // Vertical bars: shrink height (length), keep width (thickness)
        newWidth = bar1.width;
        newHeight = bar1.height * shrinkFactor;
        newX = bar1.x;
        newY = bar1.y + (bar1.height - newHeight) / 2;
      } else {
        // Horizontal bars: shrink width (length), keep height (thickness)
        newWidth = bar1.width * shrinkFactor;
        newHeight = bar1.height;
        newX = bar1.x + (bar1.width - newWidth) / 2;
        newY = bar1.y;
      }

      if (newWidth > 0.1 || newHeight > 0.1) {
        morphedBars.push({
          x: newX,
          y: newY,
          width: newWidth,
          height: newHeight,
          type: bar1.type,
          opacity: 1,
        });
      }
    }

    // Add growing bars2 (no staggering)
    for (const bar2 of bars2) {
      let newWidth, newHeight, newX, newY;

      if (bar2.type === "vertical") {
        // Vertical bars: grow height (length), keep width (thickness)
        newWidth = bar2.width;
        newHeight = bar2.height * growFactor;
        newX = bar2.x;
        newY = bar2.y + (bar2.height - newHeight) / 2;
      } else {
        // Horizontal bars: grow width (length), keep height (thickness)
        newWidth = bar2.width * growFactor;
        newHeight = bar2.height;
        newX = bar2.x + (bar2.width - newWidth) / 2;
        newY = bar2.y;
      }

      if (newWidth > 0.1 || newHeight > 0.1) {
        morphedBars.push({
          x: newX,
          y: newY,
          width: newWidth,
          height: newHeight,
          type: bar2.type,
          opacity: 1,
        });
      }
    }

    return morphedBars;
  }

  matchBars(bars1, bars2) {
    // Match bars based on spatial proximity and characteristics
    const matchedPairs = [];
    const usedBars2 = new Set();

    for (const bar1 of bars1) {
      let bestMatch = null;
      let bestScore = -1;

      for (let i = 0; i < bars2.length; i++) {
        if (usedBars2.has(i)) continue;

        const bar2 = bars2[i];

        // Calculate match score based on:
        // 1. Type compatibility (same type gets higher score)
        // 2. Size similarity
        // 3. Spatial proximity
        // 4. Orientation similarity

        let score = 0;

        // Type compatibility (40% weight)
        if (bar1.type === bar2.type) {
          score += 0.4;
        }

        // Size similarity (30% weight)
        const sizeSimilarity =
          1 -
          Math.abs(bar1.width - bar2.width) /
            Math.max(bar1.width, bar2.width, 1);
        const heightSimilarity =
          1 -
          Math.abs(bar1.height - bar2.height) /
            Math.max(bar1.height, bar2.height, 1);
        score += (sizeSimilarity + heightSimilarity) * 0.15;

        // Spatial proximity (20% weight)
        const distance = Math.sqrt(
          Math.pow(bar1.x - bar2.x, 2) + Math.pow(bar1.y - bar2.y, 2)
        );
        const maxDistance = Math.sqrt(
          Math.pow(this.canvas.width, 2) + Math.pow(this.canvas.height, 2)
        );
        const proximityScore = 1 - distance / maxDistance;
        score += proximityScore * 0.2;

        // Orientation similarity (10% weight)
        const orientation1 = bar1.type === "vertical" ? 1 : 0;
        const orientation2 = bar2.type === "vertical" ? 1 : 0;
        const orientationSimilarity = 1 - Math.abs(orientation1 - orientation2);
        score += orientationSimilarity * 0.1;

        if (score > bestScore) {
          bestScore = score;
          bestMatch = { bar1, bar2, quality: score, index: i };
        }
      }

      if (bestMatch && bestScore > 0.1) {
        matchedPairs.push(bestMatch);
        usedBars2.add(bestMatch.index);
      } else {
        // No good match found - bar will fade out
        matchedPairs.push({ bar1, bar2: bar1, quality: 0 });
      }
    }

    // Add unmatched bars from bars2
    for (let i = 0; i < bars2.length; i++) {
      if (!usedBars2.has(i)) {
        matchedPairs.push({ bar1: bars2[i], bar2: bars2[i], quality: 0 });
      }
    }

    return matchedPairs;
  }

  rasterizeText() {
    const text1 = this.textInput.value || "Radio";
    const text2 = this.textInput2.value || "Morph";

    // If progress is very close to 0, just show the first text directly
    if (this.morphProgress <= 2) {
      const bars1 = this.getTextBars(text1);
      this.drawBars(bars1);
      return;
    }

    // If progress is very close to 100, just show the second text directly
    if (this.morphProgress >= 98) {
      const bars2 = this.getTextBars(text2);
      this.drawBars(bars2);
      return;
    }

    // Get bar positions for both texts
    const bars1 = this.getTextBars(text1);
    const bars2 = this.getTextBars(text2);

    // Morph the bars based on progress (adjusted for buffer zones)
    const adjustedProgress = (this.morphProgress - 2) / 96; // Map 2-98% to 0-1

    const morphedBars = this.morphBars(bars1, bars2, adjustedProgress);
    this.drawBars(morphedBars);
  }

  drawBars(bars) {
    // Store current bars for collision detection
    this.currentBars = bars;

    // Clear canvas with appropriate background color
    this.ctx.fillStyle = this.darkMode ? "#000" : "#fff";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.reverseMode) {
      // In reverse mode, draw background bars that stop at text
      this.drawReverseBars(bars);
    } else {
      // Normal mode: draw text bars
      for (const bar of bars) {
        // Set opacity for this bar
        this.ctx.globalAlpha = bar.opacity || 1;

        // Check if this bar is being hit by the playhead in music mode
        const isBeingHit =
          this.musicMode &&
          this.isPlaying &&
          this.playheadX >= bar.x &&
          this.playheadX <= bar.x + bar.width;

        // Use the bar's original height (music mode bars are already sized correctly)
        let barHeight = bar.height;

        // Create a unique key for this bar
        const barKey = `${bar.x}-${bar.y}-${bar.width}-${bar.height}`;

        if (isBeingHit) {
          // Mark this bar as hit and start fade timer
          this.hitBars.set(barKey, {
            startTime: Date.now(),
            duration: 300, // 300ms fade duration
          });
        }

        // Check if this bar should be highlighted (recently hit)
        const hitInfo = this.hitBars.get(barKey);
        const isRecentlyHit =
          hitInfo && Date.now() - hitInfo.startTime < hitInfo.duration;

        if (isRecentlyHit) {
          // Calculate fade progress (1.0 to 0.0)
          const fadeProgress =
            (Date.now() - hitInfo.startTime) / hitInfo.duration;
          const fadeAlpha = Math.max(0, 1 - fadeProgress);

          // Set stroke color based on mode
          if (this.darkMode) {
            this.ctx.strokeStyle = "#FFFFFF"; // White stroke in dark mode
          } else {
            this.ctx.strokeStyle = "#000000"; // Black stroke in light mode
          }
          this.ctx.lineWidth = 2;

          // Fade fill from hit color back to normal color
          if (this.darkMode) {
            // In dark mode: fade from black (hit) back to white (normal)
            const gray = Math.round(255 * (1 - fadeAlpha)); // 0 to 255 (black to white)
            this.ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
          } else {
            // In light mode: fade from white (hit) back to black (normal)
            const gray = Math.round(255 * fadeAlpha); // 255 to 0 (white to black)
            this.ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
          }
        } else {
          this.ctx.fillStyle = this.darkMode ? "#fff" : "#000";
          this.ctx.strokeStyle = "transparent";
          this.ctx.lineWidth = 0;
        }

        if (bar.type === "vertical") {
          this.drawVerticalBar(bar.x, bar.y, bar.width, barHeight);
        } else {
          this.drawHorizontalBar(bar.x, bar.y, bar.width, barHeight);
        }
      }
    }

    // Reset global alpha
    this.ctx.globalAlpha = 1;

    // Draw playhead in music mode
    if (this.musicMode && this.isPlaying) {
      // Draw a thin, crisp playhead with difference blend mode
      this.ctx.save();
      this.ctx.globalAlpha = 1;
      this.ctx.globalCompositeOperation = "difference";
      this.ctx.strokeStyle = "transparent";
      this.ctx.lineWidth = 0;
      this.ctx.imageSmoothingEnabled = false;

      // Draw playhead in white for difference blend effect
      this.ctx.fillStyle = "#FFFFFF";
      // Use Math.floor to ensure pixel-perfect positioning
      const pixelX = Math.floor(this.playheadX);
      this.ctx.fillRect(pixelX, 0, 2, this.canvas.height);

      this.ctx.restore();
    }

    // Draw debug overlay if enabled
    if (this.showDebugOverlay) {
      this.drawDebugOverlay();
    } else {
      // Draw hover overlay when not in debug mode
      this.drawHoverOverlay();

      // Draw delay values when in music mode and mouse is over canvas
      if (this.musicMode && this.isMouseOverCanvas) {
        this.drawDelayValues();
      }
    }
  }

  drawReverseBars(textBars) {
    // Calculate canvas dimensions
    const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
    const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);

    // Use a text area that moves with the baseline shift for the background bars
    // But keep the text counter shapes in their original position
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2 + this.baselineShift;

    // Calculate actual text dimensions for the current text
    this.ctx.font = `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
    const text1 = this.textInput.value || "Radio";
    const text2 = this.textInput2.value || "Morph";
    const textMetrics1 = this.ctx.measureText(text1);
    const textMetrics2 = this.ctx.measureText(text2);

    // Use the wider text for area calculation
    const textWidth = Math.max(textMetrics1.width, textMetrics2.width);
    const textHeight = this.fontSize;

    // Add padding around the text area
    const padding = 50;
    const textArea = {
      minX: Math.max(0, centerX - textWidth / 2 - padding),
      minY: Math.max(0, centerY - textHeight / 2 - padding),
      maxX: Math.min(canvasWidth, centerX + textWidth / 2 + padding),
      maxY: Math.min(canvasHeight, centerY + textHeight / 2 + padding),
    };

    // Set bar color
    this.ctx.fillStyle = this.darkMode ? "#fff" : "#000";

    if (this.verticalMode) {
      // Vertical bars
      let x = textArea.minX;

      while (x < textArea.maxX) {
        // Calculate bar width based on gradient
        const position = (x - textArea.minX) / (textArea.maxX - textArea.minX);
        const gradientValue = this.calculateGradientValue(position);
        const barWidth =
          this.minWidth + (this.maxWidth - this.minWidth) * gradientValue;

        if (x + barWidth <= textArea.maxX) {
          // Draw vertical bar segments, avoiding text areas
          this.drawVerticalBarSegmentsAroundText(
            x,
            textArea.minY,
            barWidth,
            textArea.maxY - textArea.minY,
            textBars
          );
        }

        x +=
          barWidth +
          (this.musicMode ? Math.max(this.barGap * 3, 5) : this.barGap);
      }
    } else {
      // Horizontal bars
      let y = textArea.minY;

      while (y < textArea.maxY) {
        // Calculate bar height based on gradient
        const position = (y - textArea.minY) / (textArea.maxY - textArea.minY);
        const gradientValue = this.calculateGradientValue(position);
        const barHeight =
          this.minWidth + (this.maxWidth - this.minWidth) * gradientValue;

        if (y + barHeight <= textArea.maxY) {
          // Draw horizontal bar segments, avoiding text areas
          this.drawHorizontalBarSegmentsAroundText(
            textArea.minX,
            y,
            textArea.maxX - textArea.minX,
            barHeight,
            textBars
          );
        }

        y +=
          barHeight +
          (this.musicMode ? Math.max(this.barGap * 3, 5) : this.barGap);
      }
    }
  }

  drawBarsAroundText(textBars, textArea) {
    // Set bar color
    this.ctx.fillStyle = this.darkMode ? "#fff" : "#000";

    if (this.verticalMode) {
      // Vertical bars
      let x = textArea.minX;

      while (x < textArea.maxX) {
        // Calculate bar width based on gradient
        const position = (x - textArea.minX) / (textArea.maxX - textArea.minX);
        const gradientValue = this.calculateGradientValue(position);
        const barWidth =
          this.minWidth + (this.maxWidth - this.minWidth) * gradientValue;

        if (x + barWidth <= textArea.maxX) {
          // Draw vertical bar segments, avoiding text areas
          this.drawVerticalBarSegmentsAroundText(
            x,
            textArea.minY,
            barWidth,
            textArea.maxY - textArea.minY,
            textBars
          );
        }

        x +=
          barWidth +
          (this.musicMode ? Math.max(this.barGap * 3, 5) : this.barGap);
      }
    } else {
      // Horizontal bars
      let y = textArea.minY;

      while (y < textArea.maxY) {
        // Calculate bar height based on gradient
        const position = (y - textArea.minY) / (textArea.maxY - textArea.minY);
        const gradientValue = this.calculateGradientValue(position);
        const barHeight =
          this.minWidth + (this.maxWidth - this.minWidth) * gradientValue;

        if (y + barHeight <= textArea.maxY) {
          // Draw horizontal bar segments, avoiding text areas
          this.drawHorizontalBarSegmentsAroundText(
            textArea.minX,
            y,
            textArea.maxX - textArea.minX,
            barHeight,
            textBars
          );
        }

        y +=
          barHeight +
          (this.musicMode ? Math.max(this.barGap * 3, 5) : this.barGap);
      }
    }
  }

  barIntersectsWithText(barX, barY, barWidth, barHeight, textBars) {
    // Check if the bar area intersects with any text bars
    for (const textBar of textBars) {
      if (
        this.rectanglesIntersect(
          barX,
          barY,
          barWidth,
          barHeight,
          textBar.x,
          textBar.y,
          textBar.width,
          textBar.height
        )
      ) {
        return true;
      }
    }
    return false;
  }

  rectanglesIntersect(x1, y1, w1, h1, x2, y2, w2, h2) {
    return !(x1 + w1 < x2 || x2 + w2 < x1 || y1 + h1 < y2 || y2 + h2 < y1);
  }

  calculateGradientValue(position) {
    // In no-gradient mode, return a fixed value for consistent bar thickness
    if (this.noGradientMode) {
      // Use 0.5 to get bars with thickness halfway between min and max
      return 0.5;
    }

    // Map position (0-1) to gradient range
    // Start = where bars are thinnest (0), End = where bars are thickest (1)
    const start = this.gradientStart / 100;
    const end = this.gradientEnd / 100;

    // If start == end, return a constant value
    if (Math.abs(start - end) < 0.01) {
      return 0.5; // Middle value
    }

    // Calculate the range size and determine if we have extreme values
    const rangeSize = Math.abs(end - start);
    const minMaxRatio = this.maxWidth / Math.max(this.minWidth, 1);
    const isExtremeRange = minMaxRatio > 50; // Flag for very different min/max values

    // For extreme ranges, use a more stable calculation method
    if (isExtremeRange) {
      // Use a logarithmic approach for extreme ranges
      const logMin = Math.log(Math.max(this.minWidth, 1));
      const logMax = Math.log(this.maxWidth);
      const logRange = logMax - logMin;

      // Calculate position within the gradient range
      let gradientPos;
      if (start < end) {
        // Normal gradient: start to end
        gradientPos = Math.max(
          0,
          Math.min(1, (position - start) / (end - start))
        );
      } else {
        // Reversed gradient: end to start
        gradientPos = Math.max(
          0,
          Math.min(1, (position - end) / (start - end))
        );
      }

      // Apply smoothness curve
      const smoothness = this.gradientSmooth;
      let result;

      if (smoothness < 1) {
        const sharpness = 1 / smoothness;
        result = Math.pow(gradientPos, sharpness);
      } else if (smoothness === 1) {
        result = gradientPos;
      } else {
        result = Math.pow(gradientPos, smoothness);
      }

      // Convert back to linear scale for extreme ranges
      const logValue = logMin + result * logRange;
      const linearValue = Math.exp(logValue);

      // Normalize to 0-1 range based on actual min/max values
      const normalizedValue =
        (linearValue - this.minWidth) / (this.maxWidth - this.minWidth);
      return Math.max(0, Math.min(1, normalizedValue));
    }

    // Standard calculation for normal ranges
    const distFromStart = Math.abs(position - start);
    const distFromEnd = Math.abs(position - end);
    const totalDist = Math.abs(end - start);

    // Use a more conservative minimum distance for extreme ranges
    const minTotalDist = isExtremeRange ? 0.1 : 0.05;
    const clampedTotalDist = Math.max(totalDist, minTotalDist);

    // Calculate gradient value: closer to start = thinner (0), closer to end = thicker (1)
    let gradientPos = distFromStart / clampedTotalDist;

    // Clamp gradientPos to prevent values outside 0-1 range
    gradientPos = Math.max(0, Math.min(1, gradientPos));

    // Apply smoothness curve
    const smoothness = this.gradientSmooth;
    let result;

    // Handle values below 1 (sharper transitions)
    if (smoothness < 1) {
      // For values < 1, use inverse curves for sharper transitions
      const sharpness = 1 / smoothness; // Convert 0.1-0.9 to 1.1-10
      result = Math.pow(gradientPos, sharpness);
    } else if (smoothness === 1) {
      // Linear
      result = gradientPos;
    } else {
      // Higher order curves for smoother transitions
      result = Math.pow(gradientPos, smoothness);
    }

    // Apply reverse gradient toggle if enabled
    if (this.reverseGradient) {
      result = 1 - result;
    }

    // For extreme ranges, use more conservative range expansion
    const rangeExpansion = isExtremeRange ? 1.05 : 1.2;
    result = result * rangeExpansion - (rangeExpansion - 1) / 2;

    // Clamp back to 0-1 range
    result = Math.max(0, Math.min(1, result));

    return result;
  }

  drawDebugOverlay() {
    const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
    const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);

    // Calculate positions based on current text area
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2 + this.baselineShift;

    // Estimate text dimensions
    this.ctx.font = `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
    const text1 = this.textInput.value || "Radio";
    const text2 = this.textInput2.value || "Morph";
    const textMetrics1 = this.ctx.measureText(text1);
    const textMetrics2 = this.ctx.measureText(text2);
    const textWidth = Math.max(textMetrics1.width, textMetrics2.width);
    const textHeight = this.fontSize;

    // Calculate gradient positions
    let startPos, endPos;

    if (this.verticalMode) {
      // Vertical bars - show horizontal lines
      const textStartX = centerX - textWidth / 2;
      const textEndX = centerX + textWidth / 2;
      const totalWidth = textEndX - textStartX;

      startPos = textStartX + (this.gradientStart / 100) * totalWidth;
      endPos = textStartX + (this.gradientEnd / 100) * totalWidth;

      // Draw start line (thin bars)
      this.ctx.strokeStyle = this.darkMode ? "#ffffff" : "#000000";
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([5, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(startPos, centerY - textHeight / 2 - 50);
      this.ctx.lineTo(startPos, centerY + textHeight / 2 + 50);
      this.ctx.stroke();

      // Draw end line (thick bars)
      this.ctx.strokeStyle = this.darkMode ? "#ffffff" : "#000000";
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([5, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(endPos, centerY - textHeight / 2 - 50);
      this.ctx.lineTo(endPos, centerY + textHeight / 2 + 50);
      this.ctx.stroke();
    } else {
      // Horizontal bars - show vertical lines
      const textStartY = centerY - textHeight / 2;
      const textEndY = centerY + textHeight / 2;
      const totalHeight = textEndY - textStartY;

      startPos = textStartY + (this.gradientStart / 100) * totalHeight;
      endPos = textStartY + (this.gradientEnd / 100) * totalHeight;

      // Draw start line (thin bars)
      this.ctx.strokeStyle = this.darkMode ? "#ffffff" : "#000000";
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([5, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(centerX - textWidth / 2 - 50, startPos);
      this.ctx.lineTo(centerX + textWidth / 2 + 50, startPos);
      this.ctx.stroke();

      // Draw end line (thick bars)
      this.ctx.strokeStyle = this.darkMode ? "#ffffff" : "#000000";
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([5, 3]);
      this.ctx.beginPath();
      this.ctx.moveTo(centerX - textWidth / 2 - 50, endPos);
      this.ctx.lineTo(centerX + textWidth / 2 + 50, endPos);
      this.ctx.stroke();
    }

    // Reset line dash
    this.ctx.setLineDash([]);

    // Draw labels
    this.ctx.fillStyle = this.darkMode ? "#ffffff" : "#000000";
    this.ctx.font =
      "14px 'Helvetica Neue Condensed Black', 'Helvetica Neue Condensed', 'Arial Narrow', Arial, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";

    if (this.verticalMode) {
      // Labels for vertical mode
      this.ctx.fillText("Start", startPos, centerY - textHeight / 2 - 70);
      this.ctx.fillText("End", endPos, centerY - textHeight / 2 - 70);
    } else {
      // Labels for horizontal mode
      this.ctx.fillText("Start", centerX - textWidth / 2 - 70, startPos);
      this.ctx.fillText("End", centerX - textWidth / 2 - 70, endPos);
    }

    // Draw slider values
    this.ctx.fillStyle = this.darkMode ? "#ffffff" : "#000000";
    this.ctx.font =
      "16px 'Helvetica Neue Condensed Black', 'Helvetica Neue Condensed', 'Arial Narrow', Arial, sans-serif";
    this.ctx.textAlign = "left";

    // Position values in top-left corner
    let valueText = `Size: ${this.fontSize}\nSpace: ${this.fontSpacing}\nGap: ${this.barGap}\nMin: ${this.minWidth}\nMax: ${this.maxWidth}\nStart: ${this.gradientStart}\nEnd: ${this.gradientEnd}\nSmooth: ${this.gradientSmooth}\nBase: ${this.baselineShift}`;

    // Add delay values if in music mode and mouse is over canvas
    if (this.musicMode && this.isMouseOverCanvas) {
      valueText += `\n\n${(this.currentDelayTime * 1000).toFixed(0)} ms`;
    }

    const lines = valueText.split("\n");

    for (let i = 0; i < lines.length; i++) {
      this.ctx.fillText(lines[i], 20, 30 + i * 20);
    }
  }

  drawDelayValues() {
    // Draw delay values near the mouse position
    const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
    const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);

    // Position the text near the mouse but offset to avoid covering the cursor
    let textX = this.mouseX + 20;
    let textY = this.mouseY - 10;

    // Adjust position if too close to edges
    if (textX > canvasWidth - 100) {
      textX = this.mouseX - 120;
    }
    if (textY < 20) {
      textY = this.mouseY + 25;
    }

    // Ensure text stays within canvas bounds
    textX = Math.max(10, Math.min(canvasWidth - 110, textX));
    textY = Math.max(10, Math.min(canvasHeight - 40, textY));

    // Set up text styling with difference blend mode
    this.ctx.save();
    this.ctx.globalCompositeOperation = "difference";
    this.ctx.fillStyle = "#ffffff"; // Always white for difference blend
    this.ctx.font =
      "12px 'Helvetica Neue Condensed Black', 'Helvetica Neue Condensed', 'Arial Narrow', Arial, sans-serif";
    this.ctx.textAlign = "left";
    this.ctx.textBaseline = "top";

    // Draw text without background or labels - only delay time
    this.ctx.fillText(
      `${(this.currentDelayTime * 1000).toFixed(0)} ms`,
      textX,
      textY
    );

    this.ctx.restore();
  }

  drawHoverOverlay() {
    const canvasWidth = this.canvas.width / (window.devicePixelRatio || 1);
    const canvasHeight = this.canvas.height / (window.devicePixelRatio || 1);

    // Calculate positions based on current text area
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2 + this.baselineShift;

    // Estimate text dimensions
    this.ctx.font = `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
    const text1 = this.textInput.value || "Radio";
    const text2 = this.textInput2.value || "Morph";
    const textMetrics1 = this.ctx.measureText(text1);
    const textMetrics2 = this.ctx.measureText(text2);
    const textWidth = Math.max(textMetrics1.width, textMetrics2.width);
    const textHeight = this.fontSize;

    // Calculate gradient positions
    let startPos, endPos;

    if (this.verticalMode) {
      // Vertical bars - show horizontal lines
      const textStartX = centerX - textWidth / 2;
      const textEndX = centerX + textWidth / 2;
      const totalWidth = textEndX - textStartX;

      startPos = textStartX + (this.gradientStart / 100) * totalWidth;
      endPos = textStartX + (this.gradientEnd / 100) * totalWidth;

      // Draw both lines when hovering either slider
      if (this.hoveringGradientStart || this.hoveringGradientEnd) {
        // Draw start line
        this.ctx.strokeStyle = this.hoveringGradientStart
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 3]);
        this.ctx.beginPath();
        this.ctx.moveTo(startPos, centerY - textHeight / 2 - 50);
        this.ctx.lineTo(startPos, centerY + textHeight / 2 + 50);
        this.ctx.stroke();

        // Draw end line
        this.ctx.strokeStyle = this.hoveringGradientEnd
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 3]);
        this.ctx.beginPath();
        this.ctx.moveTo(endPos, centerY - textHeight / 2 - 50);
        this.ctx.lineTo(endPos, centerY + textHeight / 2 + 50);
        this.ctx.stroke();
      }
    } else {
      // Horizontal bars - show vertical lines
      const textStartY = centerY - textHeight / 2;
      const textEndY = centerY + textHeight / 2;
      const totalHeight = textEndY - textStartY;

      startPos = textStartY + (this.gradientStart / 100) * totalHeight;
      endPos = textStartY + (this.gradientEnd / 100) * totalHeight;

      // Draw both lines when hovering either slider
      if (this.hoveringGradientStart || this.hoveringGradientEnd) {
        // Draw start line
        this.ctx.strokeStyle = this.hoveringGradientStart
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 3]);
        this.ctx.beginPath();
        this.ctx.moveTo(centerX - textWidth / 2 - 50, startPos);
        this.ctx.lineTo(centerX + textWidth / 2 + 50, startPos);
        this.ctx.stroke();

        // Draw end line
        this.ctx.strokeStyle = this.hoveringGradientEnd
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 3]);
        this.ctx.beginPath();
        this.ctx.moveTo(centerX - textWidth / 2 - 50, endPos);
        this.ctx.lineTo(centerX + textWidth / 2 + 50, endPos);
        this.ctx.stroke();
      }
    }

    // Reset line dash
    this.ctx.setLineDash([]);

    // Draw labels when hovering
    this.ctx.fillStyle = this.darkMode ? "#ffffff" : "#000000";
    this.ctx.font =
      "14px 'Helvetica Neue Condensed Black', 'Helvetica Neue Condensed', 'Arial Narrow', Arial, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";

    if (this.verticalMode) {
      // Labels for vertical mode
      if (this.hoveringGradientStart || this.hoveringGradientEnd) {
        // Start label - theme color if hovering start, grey if hovering end
        this.ctx.fillStyle = this.hoveringGradientStart
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.fillText("Start", startPos, centerY - textHeight / 2 - 70);

        // End label - theme color if hovering end, grey if hovering start
        this.ctx.fillStyle = this.hoveringGradientEnd
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.fillText("End", endPos, centerY - textHeight / 2 - 70);
      }
    } else {
      // Labels for horizontal mode
      if (this.hoveringGradientStart || this.hoveringGradientEnd) {
        // Start label - theme color if hovering start, grey if hovering end
        this.ctx.fillStyle = this.hoveringGradientStart
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.fillText("Start", centerX - textWidth / 2 - 70, startPos);

        // End label - theme color if hovering end, grey if hovering start
        this.ctx.fillStyle = this.hoveringGradientEnd
          ? this.darkMode
            ? "#ffffff"
            : "#000000"
          : "#888888";
        this.ctx.fillText("End", centerX - textWidth / 2 - 70, endPos);
      }
    }
  }

  drawVerticalBarSegmentsAroundText(x, y, width, height, textBars) {
    let currentY = y;
    let segmentStart = y;
    let inText = false;

    for (let checkY = y; checkY < y + height; checkY++) {
      const hasText = this.checkVerticalTextCollisionAt(
        x,
        checkY,
        width,
        textBars
      );

      if (hasText && !inText) {
        // Start of text area - draw previous segment
        if (currentY > segmentStart) {
          this.drawVerticalBar(x, segmentStart, width, currentY - segmentStart);
        }
        inText = true;
      } else if (!hasText && inText) {
        // End of text area - start new segment
        segmentStart = checkY;
        inText = false;
      }

      currentY = checkY + 1;
    }

    // Draw final segment if there is one
    if (currentY > segmentStart && !inText) {
      this.drawVerticalBar(x, segmentStart, width, currentY - segmentStart);
    }
  }

  drawHorizontalBarSegmentsAroundText(x, y, width, height, textBars) {
    let currentX = x;
    let segmentStart = x;
    let inText = false;

    for (let checkX = x; checkX < x + width; checkX++) {
      const hasText = this.checkHorizontalTextCollisionAt(
        checkX,
        y,
        height,
        textBars
      );

      if (hasText && !inText) {
        // Start of text area - draw previous segment
        if (currentX > segmentStart) {
          this.drawHorizontalBar(
            segmentStart,
            y,
            currentX - segmentStart,
            height
          );
        }
        inText = true;
      } else if (!hasText && inText) {
        // End of text area - start new segment
        segmentStart = checkX;
        inText = false;
      }

      currentX = checkX + 1;
    }

    // Draw final segment if there is one
    if (currentX > segmentStart && !inText) {
      this.drawHorizontalBar(segmentStart, y, currentX - segmentStart, height);
    }
  }

  checkVerticalTextCollisionAt(x, y, width, textBars) {
    for (const textBar of textBars) {
      // Adjust text bar position back to original position (without baseline shift)
      // for collision detection with background bars
      const adjustedTextBar = {
        x: textBar.x,
        y: textBar.y - this.baselineShift,
        width: textBar.width,
        height: textBar.height,
        type: textBar.type,
      };

      if (adjustedTextBar.type === "vertical") {
        if (
          x < adjustedTextBar.x + adjustedTextBar.width &&
          x + width > adjustedTextBar.x &&
          y >= adjustedTextBar.y &&
          y < adjustedTextBar.y + adjustedTextBar.height
        ) {
          return true;
        }
      } else {
        if (
          x < adjustedTextBar.x + adjustedTextBar.width &&
          x + width > adjustedTextBar.x &&
          y >= adjustedTextBar.y &&
          y < adjustedTextBar.y + adjustedTextBar.height
        ) {
          return true;
        }
      }
    }
    return false;
  }

  checkHorizontalTextCollisionAt(x, y, height, textBars) {
    for (const textBar of textBars) {
      // Adjust text bar position back to original position (without baseline shift)
      // for collision detection with background bars
      const adjustedTextBar = {
        x: textBar.x,
        y: textBar.y - this.baselineShift,
        width: textBar.width,
        height: textBar.height,
        type: textBar.type,
      };

      if (adjustedTextBar.type === "vertical") {
        if (
          x >= adjustedTextBar.x &&
          x < adjustedTextBar.x + adjustedTextBar.width &&
          y < adjustedTextBar.y + adjustedTextBar.height &&
          y + height > adjustedTextBar.y
        ) {
          return true;
        }
      } else {
        if (
          x >= adjustedTextBar.x &&
          x < adjustedTextBar.x + adjustedTextBar.width &&
          y < adjustedTextBar.y + adjustedTextBar.height &&
          y + height > adjustedTextBar.y
        ) {
          return true;
        }
      }
    }
    return false;
  }

  createTextMask(textBars, textArea) {
    // Create a temporary canvas for the text mask
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = textArea.maxX - textArea.minX;
    maskCanvas.height = textArea.maxY - textArea.minY;
    const maskCtx = maskCanvas.getContext("2d");

    // Fill the entire area with black (text areas)
    maskCtx.fillStyle = "#000";
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

    // Draw text bars in white (to create holes)
    maskCtx.fillStyle = "#fff";
    for (const bar of textBars) {
      const x = bar.x - textArea.minX;
      const y = bar.y - textArea.minY;

      if (bar.type === "vertical") {
        this.drawVerticalBarOnContext(maskCtx, x, y, bar.width, bar.height);
      } else {
        this.drawHorizontalBarOnContext(maskCtx, x, y, bar.width, bar.height);
      }
    }

    return maskCanvas;
  }

  createNegativeSpace(textMask, textArea) {
    // Create a canvas for the negative space
    const negativeCanvas = document.createElement("canvas");
    negativeCanvas.width = textArea.maxX - textArea.minX;
    negativeCanvas.height = textArea.maxY - textArea.minY;
    const negativeCtx = negativeCanvas.getContext("2d");

    // Get the image data from the text mask
    const maskImageData = textMask
      .getContext("2d")
      .getImageData(0, 0, textMask.width, textMask.height);
    const maskData = maskImageData.data;

    // Create the negative space by inverting the mask
    const imageData = negativeCtx.createImageData(
      negativeCanvas.width,
      negativeCanvas.height
    );
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      // Invert the mask: black (text) becomes white (empty), white (holes) becomes black (negative space)
      data[i] = 255 - maskData[i]; // R
      data[i + 1] = 255 - maskData[i + 1]; // G
      data[i + 2] = 255 - maskData[i + 2]; // B
      data[i + 3] = 255; // Alpha
    }

    negativeCtx.putImageData(imageData, 0, 0);

    return negativeCanvas;
  }

  rasterizeNegativeSpace(negativeSpace, textArea) {
    // Get the image data from the negative space
    const imageData = negativeSpace
      .getContext("2d")
      .getImageData(0, 0, negativeSpace.width, negativeSpace.height);
    const data = imageData.data;

    // Set bar color
    this.ctx.fillStyle = this.darkMode ? "#fff" : "#000";

    if (this.verticalMode) {
      // Vertical bars
      let x = textArea.minX;

      while (x < textArea.maxX) {
        // Calculate bar width based on gradient
        const position = (x - textArea.minX) / (textArea.maxX - textArea.minX);
        const gradientValue = this.calculateGradientValue(position);
        const barWidth =
          this.minWidth + (this.maxWidth - this.minWidth) * gradientValue;

        if (x + barWidth <= textArea.maxX) {
          // Check if this bar area has negative space
          if (
            this.hasNegativeSpaceAt(
              x - textArea.minX,
              0,
              barWidth,
              textArea.maxY - textArea.minY,
              data,
              negativeSpace.width
            )
          ) {
            this.drawVerticalBar(
              x,
              textArea.minY,
              barWidth,
              textArea.maxY - textArea.minY
            );
          }
        }

        x +=
          barWidth +
          (this.musicMode ? Math.max(this.barGap * 3, 5) : this.barGap);
      }
    } else {
      // Horizontal bars
      let y = textArea.minY;

      while (y < textArea.maxY) {
        // Calculate bar height based on gradient
        const position = (y - textArea.minY) / (textArea.maxY - textArea.minY);
        const gradientValue = this.calculateGradientValue(position);
        const barHeight =
          this.minWidth + (this.maxWidth - this.minWidth) * gradientValue;

        if (y + barHeight <= textArea.maxY) {
          // Check if this bar area has negative space
          if (
            this.hasNegativeSpaceAt(
              0,
              y - textArea.minY,
              textArea.maxX - textArea.minX,
              barHeight,
              data,
              negativeSpace.width
            )
          ) {
            this.drawHorizontalBar(
              textArea.minX,
              y,
              textArea.maxX - textArea.minX,
              barHeight
            );
          }
        }

        y +=
          barHeight +
          (this.musicMode ? Math.max(this.barGap * 3, 5) : this.barGap);
      }
    }
  }

  hasNegativeSpaceAt(x, y, width, height, data, canvasWidth) {
    // Check if there's any negative space (black pixels) in the given area
    for (let checkY = y; checkY < y + height; checkY++) {
      for (let checkX = x; checkX < x + width; checkX++) {
        // Make sure we're within bounds
        if (
          checkX >= 0 &&
          checkX < canvasWidth &&
          checkY >= 0 &&
          checkY < data.length / (canvasWidth * 4)
        ) {
          const pixelIndex = (checkY * canvasWidth + checkX) * 4;
          if (data[pixelIndex] < 128) {
            // Black pixel (negative space)
            return true;
          }
        }
      }
    }
    return false;
  }

  drawVerticalBarOnContext(ctx, x, y, width, height) {
    if (this.roundedCorners && height > 2) {
      const radius = Math.min(height / 2, width / 2);
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      ctx.fill();
    } else {
      ctx.fillRect(x, y, width, height);
    }
  }

  drawHorizontalBarOnContext(ctx, x, y, width, height) {
    if (this.roundedCorners && height > 2) {
      const radius = Math.min(height / 2, width / 2);
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, radius);
      ctx.fill();
    } else {
      ctx.fillRect(x, y, width, height);
    }
  }

  drawVerticalCounterShapeBars(x, y, width, height, textAreas) {
    let currentY = y;
    let segmentStart = y;
    let inText = false;

    for (let checkY = y; checkY < y + height; checkY++) {
      const hasText = this.checkVerticalTextCollision(
        x,
        checkY,
        width,
        textAreas
      );

      if (hasText && !inText) {
        // Start of text area - draw previous segment (counter shape)
        if (currentY > segmentStart) {
          this.drawVerticalBar(x, segmentStart, width, currentY - segmentStart);
        }
        inText = true;
      } else if (!hasText && inText) {
        // End of text area - start new segment (counter shape)
        segmentStart = checkY;
        inText = false;
      }

      currentY = checkY + 1;
    }

    // Draw final segment if there is one (counter shape)
    if (currentY > segmentStart && !inText) {
      this.drawVerticalBar(x, segmentStart, width, currentY - segmentStart);
    }
  }

  drawVerticalBarSegments(x, y, width, height, textAreas) {
    let currentY = y;
    let segmentStart = y;
    let inText = false;

    for (let checkY = y; checkY < y + height; checkY++) {
      const hasText = this.checkVerticalTextCollision(
        x,
        checkY,
        width,
        textAreas
      );

      if (hasText && !inText) {
        // Start of text area - draw previous segment
        if (currentY > segmentStart) {
          this.drawVerticalBar(x, segmentStart, width, currentY - segmentStart);
        }
        inText = true;
      } else if (!hasText && inText) {
        // End of text area - start new segment
        segmentStart = checkY;
        inText = false;
      }

      currentY = checkY + 1;
    }

    // Draw final segment if there is one
    if (currentY > segmentStart) {
      this.drawVerticalBar(x, segmentStart, width, currentY - segmentStart);
    }
  }

  drawHorizontalBarSegments(x, y, width, height, textAreas) {
    let currentX = x;
    let segmentStart = x;
    let inText = false;

    for (let checkX = x; checkX < x + width; checkX++) {
      const hasText = this.checkHorizontalTextCollision(
        checkX,
        y,
        height,
        textAreas
      );

      if (hasText && !inText) {
        // Start of text area - draw previous segment
        if (currentX > segmentStart) {
          this.drawHorizontalBar(
            segmentStart,
            y,
            currentX - segmentStart,
            height
          );
        }
        inText = true;
      } else if (!hasText && inText) {
        // End of text area - start new segment
        segmentStart = checkX;
        inText = false;
      }

      currentX = checkX + 1;
    }

    // Draw final segment if there is one
    if (currentX > segmentStart) {
      this.drawHorizontalBar(segmentStart, y, currentX - segmentStart, height);
    }
  }

  drawHorizontalCounterShapeBars(x, y, width, height, textAreas) {
    let currentX = x;
    let segmentStart = x;
    let inText = false;

    for (let checkX = x; checkX < x + width; checkX++) {
      const hasText = this.checkHorizontalTextCollision(
        checkX,
        y,
        height,
        textAreas
      );

      if (hasText && !inText) {
        // Start of text area - draw previous segment (counter shape)
        if (currentX > segmentStart) {
          this.drawHorizontalBar(
            segmentStart,
            y,
            currentX - segmentStart,
            height
          );
        }
        inText = true;
      } else if (!hasText && inText) {
        // End of text area - start new segment (counter shape)
        segmentStart = checkX;
        inText = false;
      }

      currentX = checkX + 1;
    }

    // Draw final segment if there is one (counter shape)
    if (currentX > segmentStart && !inText) {
      this.drawHorizontalBar(segmentStart, y, currentX - segmentStart, height);
    }
  }

  checkVerticalTextCollision(x, y, width, textAreas) {
    for (let checkX = x; checkX < x + width; checkX++) {
      if (textAreas.has(`${checkX},${y}`)) {
        return true;
      }
    }
    return false;
  }

  checkHorizontalTextCollision(x, y, height, textAreas) {
    for (let checkY = y; checkY < y + height; checkY++) {
      if (textAreas.has(`${x},${checkY}`)) {
        return true;
      }
    }
    return false;
  }

  drawHorizontalBar(x, y, width, barHeight) {
    if (this.roundedCorners && barHeight > 2) {
      // Draw rounded rectangle
      const radius = Math.min(barHeight / 2, width / 2);
      this.ctx.beginPath();
      this.ctx.roundRect(x, y, width, barHeight, radius);
      this.ctx.fill();
      if (this.ctx.lineWidth > 0) {
        // Draw inside stroke
        this.ctx.beginPath();
        const strokeWidth = this.ctx.lineWidth;
        this.ctx.roundRect(
          x + strokeWidth / 2,
          y + strokeWidth / 2,
          width - strokeWidth,
          barHeight - strokeWidth,
          radius
        );
        this.ctx.stroke();
      }
    } else {
      // Draw regular rectangle
      this.ctx.fillRect(x, y, width, barHeight);
      if (this.ctx.lineWidth > 0) {
        // Draw inside stroke
        const strokeWidth = this.ctx.lineWidth;
        this.ctx.strokeRect(
          x + strokeWidth / 2,
          y + strokeWidth / 2,
          width - strokeWidth,
          barHeight - strokeWidth
        );
      }
    }
  }

  drawVerticalBar(x, y, width, height) {
    if (this.roundedCorners && width > 2) {
      // Draw rounded rectangle
      const radius = Math.min(width / 2, height / 2);
      this.ctx.beginPath();
      this.ctx.roundRect(x, y, width, height, radius);
      this.ctx.fill();
      if (this.ctx.lineWidth > 0) {
        // Draw inside stroke
        this.ctx.beginPath();
        const strokeWidth = this.ctx.lineWidth;
        this.ctx.roundRect(
          x + strokeWidth / 2,
          y + strokeWidth / 2,
          width - strokeWidth,
          height - strokeWidth,
          radius
        );
        this.ctx.stroke();
      }
    } else {
      // Draw regular rectangle
      this.ctx.fillRect(x, y, width, height);
      if (this.ctx.lineWidth > 0) {
        // Draw inside stroke
        const strokeWidth = this.ctx.lineWidth;
        this.ctx.strokeRect(
          x + strokeWidth / 2,
          y + strokeWidth / 2,
          width - strokeWidth,
          height - strokeWidth
        );
      }
    }
  }
}

// Wait for font to load before initializing
document.addEventListener("DOMContentLoaded", () => {
  // Check if the font is already loaded
  if (
    document.fonts &&
    document.fonts.check('1em "Helvetica Neue Condensed Black"')
  ) {
    new TextRasterizer();
  } else {
    // Wait for the font to load
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        new TextRasterizer();
      });
    } else {
      // Fallback for browsers without Font Loading API
      setTimeout(() => {
        new TextRasterizer();
      }, 100);
    }
  }
});
