/**
 * PerformanceOptimizer — dynamic quality scaling based on device capabilities.
 * Reads/writes a "graphicsQuality" setting in localStorage (0=low, 1=medium, 2=high).
 * Auto-detects a sensible default from hardware concurrency, device memory, and pixel ratio.
 */
class PerformanceOptimizer {
  constructor() {
    this._qualityKey = 'webdash_graphicsQuality';
    this._cachedSettings = null;
    this._lastQuality = null;
    this._autoDetect();
  }

  _autoDetect() {
    const stored = parseInt(localStorage.getItem(this._qualityKey), 10);
    if (!isNaN(stored) && stored >= 0 && stored <= 2) {
      this._qualityLevel = stored;
      return;
    }
    // Auto-detect based on device capabilities
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const pixelRatio = window.devicePixelRatio || 1;
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    if (isMobile || cores <= 2 || memory <= 2) {
      this._qualityLevel = 0; // low
    } else if (cores >= 8 && memory >= 8 && pixelRatio <= 2) {
      this._qualityLevel = 2; // high
    } else {
      this._qualityLevel = 1; // medium
    }
    localStorage.setItem(this._qualityKey, String(this._qualityLevel));
  }

  getQualityLevel() {
    return this._qualityLevel;
  }

  setQualityLevel(level) {
    this._qualityLevel = Math.max(0, Math.min(2, level));
    localStorage.setItem(this._qualityKey, String(this._qualityLevel));
    this._cachedSettings = null; // force recompute
  }

  getGraphicsSettings() {
    if (this._cachedSettings && this._lastQuality === this._qualityLevel) {
      return this._cachedSettings;
    }
    this._lastQuality = this._qualityLevel;
    const S = (typeof Phaser !== 'undefined') ? Phaser.BlendModes.ADD : 'add';
    const E = (typeof Phaser !== 'undefined') ? Phaser.BlendModes.NORMAL : 'normal';

    switch (this._qualityLevel) {
      case 0: // Low quality
        this._cachedSettings = {
          enableGlow: false,
          blendMode: E,
          enableParticles: false,
          enableTrailGlow: false,
          maxTrailSegments: 15,
          enableAnimatedBackground: false
        };
        break;
      case 1: // Medium quality
        this._cachedSettings = {
          enableGlow: true,
          blendMode: S,
          enableParticles: true,
          enableTrailGlow: false,
          maxTrailSegments: 30,
          enableAnimatedBackground: false
        };
        break;
      case 2: // High quality
      default:
        this._cachedSettings = {
          enableGlow: true,
          blendMode: S,
          enableParticles: true,
          enableTrailGlow: true,
          maxTrailSegments: 60,
          enableAnimatedBackground: true
        };
        break;
    }
    return this._cachedSettings;
  }
}

window.performanceOptimizer = new PerformanceOptimizer();
