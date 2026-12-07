(() => {
  const C = window.Capacitor;
  if (!C || typeof C.isNativePlatform !== "function" || !C.isNativePlatform()) return;
  const PLATFORM = C.getPlatform();
  if (PLATFORM !== "ios" && PLATFORM !== "android") return;
  const R0 = window.__REKLAM__ || {};
  const R = PLATFORM === "android" ? R0.android || {} : R0;
  const admob = () => (window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) || null;
  let hazir = null;

  async function baslat() {
    const AdMob = admob();
    if (!AdMob) return false;
    if (hazir) return hazir;
    hazir = (async () => {
      try {
        let onay = await AdMob.requestConsentInfo();
        if (onay.isConsentFormAvailable && onay.status === "REQUIRED") {
          onay = await AdMob.showConsentForm();
        }
        const izin =
          PLATFORM === "ios" ? await AdMob.trackingAuthorizationStatus().catch(() => null) : null;
        if (izin && izin.status === "notDetermined") {
          await AdMob.requestTrackingAuthorization().catch(() => {});
        }
        if (!onay.canRequestAds) return false;
        await AdMob.initialize();
        return true;
      } catch (e) {
        console.warn("[reklam] baslatilamadi:", e);
        return false;
      }
    })();
    return hazir;
  }

  async function odullu() {
    if (!(await baslat())) return { rewarded: false, reason: "hazir-degil" };
    const AdMob = admob();
    try {
      await AdMob.prepareRewardVideoAd({ adId: R.odullu });
      await AdMob.showRewardVideoAd();
      return { rewarded: true };
    } catch (e) {
      return { rewarded: false, reason: String((e && e.message) || e) };
    }
  }

  async function olayBekle(AdMob, olaylar, ms) {
    let bitir = () => {};
    const p = new Promise((r) => (bitir = r));
    const kayitlar = await Promise.all(
      olaylar.map((o) => AdMob.addListener(o, () => bitir())),
    );
    const zaman = setTimeout(bitir, ms);
    return {
      p,
      temizle: () => {
        clearTimeout(zaman);
        for (const k of kayitlar) {
          try {
            k.remove();
          } catch (e) {}
        }
      },
    };
  }

  async function arareklam() {
    if (!(await baslat())) return;
    const AdMob = admob();
    try {
      await AdMob.prepareInterstitial({ adId: R.arareklam });
    } catch (e) {
      return;
    }
    const olay = await olayBekle(
      AdMob,
      ["interstitialAdDismissed", "interstitialAdFailedToShow"],
      120000,
    );
    try {
      await AdMob.showInterstitial();
    } catch (e) {
      olay.temizle();
      return;
    }
    await olay.p;
    olay.temizle();
  }

  const ysdk = {
    environment: {
      i18n: { lang: navigator.language || "en" },
      app: { id: PLATFORM },
      payload: "",
    },
    deviceInfo: {
      type: "mobile",
      isMobile: () => true,
      isDesktop: () => false,
      isTablet: () => false,
      isTV: () => false,
    },
    features: {
      LoadingAPI: { ready() {} },
      GameplayAPI: { start() {}, stop() {} },
    },
    on() {},
    off() {},
    adv: {
      showRewardedVideo({ callbacks = {} } = {}) {
        odullu().then(
          (r) => {
            if (r.rewarded && callbacks.onRewarded) callbacks.onRewarded();
            if (callbacks.onClose) callbacks.onClose(r.rewarded);
          },
          (e) => {
            if (callbacks.onError) callbacks.onError(e);
          },
        );
      },
      showFullscreenAdv({ callbacks = {} } = {}) {
        arareklam().then(
          () => {
            if (callbacks.onClose) callbacks.onClose(true);
          },
          (e) => {
            if (callbacks.onError) callbacks.onError(e);
          },
        );
      },
      showBannerAdv: async () => ({}),
      hideBannerAdv: async () => {},
      getBannerAdvStatus: async () => ({ stickyAdvIsShowing: false }),
    },
    getPlayer: async () => ({
      getData: async () => ({}),
      setData: async () => {},
      getStats: async () => ({}),
      setStats: async () => {},
      isAuthorized: () => false,
      getName: () => "",
      getUniqueID: () => "",
    }),
    getStorage: async () => localStorage,
    getFlags: async () => ({}),
    getPayments: async () => {
      throw new Error("odeme yok");
    },
    serverTime: () => Date.now(),
    leaderboards: {
      setScore: async () => {},
      getEntries: async () => ({ entries: [] }),
      getPlayerEntry: async () => {
        throw new Error("kayit yok");
      },
    },
    feedback: {
      canReview: async () => ({ value: false }),
      requestReview: async () => ({ feedbackSent: false }),
    },
    screen: {
      fullscreen: { status: "off", request: async () => {}, exit: async () => {} },
    },
  };

  window.YaGames = {
    init: () => {
      baslat();
      return Promise.resolve(ysdk);
    },
  };
  window.FadeAds = { showRewarded: () => odullu() };

  const legalGoster = () => {
    const el = document.getElementById("legalinks");
    if (!el) return;
    el.hidden = false;
    new MutationObserver(() => {
      if (el.hidden) el.hidden = false;
    }).observe(el, { attributes: true, attributeFilter: ["hidden"] });
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", legalGoster);
  } else {
    legalGoster();
  }
})();
