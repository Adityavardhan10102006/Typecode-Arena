/**
 * TypeCode Arena - Typewriter Animation
 * Animates text into a textarea and triggers a callback when done.
 */

class Typewriter {
  constructor(editorElem, speedSliderElem) {
    this.editor = editorElem;
    this.speedSlider = speedSliderElem;
    this.isTyping = false;
    this.abortController = null;
  }

  getSpeed() {
    // Return ms per char. Slider maps higher value to faster speed.
    // Slider min: 5, max: 150.
    const val = parseInt(this.speedSlider.value) || 30;
    // Map slider: lower slider value = slower (higher ms threshold)
    // Actually, typical slider: Right = faster (lower ms delay), Left = slower (higher ms delay)
    // Let's assume max=150 (fast) -> 5ms delay. min=5 (slow) -> 100ms delay.
    return 155 - val;
  }

  async type(targetText, onComplete) {
    if (this.isTyping) {
      this.stop();
    }

    this.isTyping = true;
    this.editor.value = '';
    this.editor.classList.add('editor-typing-cursor');
    this.editor.disabled = true; // prevent user input while typing

    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    try {
      for (let i = 0; i < targetText.length; i++) {
        if (signal.aborted) break;

        this.editor.value += targetText[i];
        this.editor.scrollTop = this.editor.scrollHeight; // auto-scroll

        // Vary speed slightly for natural feel, plus base speed
        const baseSpeed = this.getSpeed();
        const jitter = Math.random() * 20 - 10; 
        const delay = Math.max(5, baseSpeed + jitter);

        await new Promise(resolve => setTimeout(resolve, delay));
      }

      if (!signal.aborted && onComplete) {
        // Small pause before triggering complete (like a human pausing before hitting run)
        await new Promise(resolve => setTimeout(resolve, 600));
        onComplete();
      }
    } catch (e) {
      console.log('Typewriter interrupted');
    } finally {
      this.isTyping = false;
      this.editor.classList.remove('editor-typing-cursor');
      this.editor.disabled = false;
    }
  }

  stop() {
    if (this.abortController) {
      this.abortController.abort();
    }
    this.isTyping = false;
    this.editor.classList.remove('editor-typing-cursor');
    this.editor.disabled = false;
  }
}

window.Typewriter = Typewriter;
