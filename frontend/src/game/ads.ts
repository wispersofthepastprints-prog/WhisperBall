import {
  AdEventType,
  InterstitialAd,
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const INTERSTITIAL_UNIT_ID = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-1508365322358813/9162218888';

const REWARDED_UNIT_ID = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-1508365322358813/9457690791';

let interstitial: InterstitialAd | null = null;
let rewarded: RewardedAd | null = null;

export function loadInterstitial() {
  interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_UNIT_ID, {
    requestNonPersonalizedAdsOnly: true,
  });
  interstitial.load();
}

export function showInterstitial(): Promise<boolean> {
  return new Promise((resolve) => {
    const ad = interstitial;
    if (!ad || !ad.loaded) {
      resolve(false);
      return;
    }

    let settled = false;
    let unsubscribeClosed = () => {};
    let unsubscribeError = () => {};

    const cleanup = () => {
      unsubscribeClosed();
      unsubscribeError();
    };
    const finish = (shown: boolean, reload = false) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (reload) loadInterstitial();
      resolve(shown);
    };

    unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      finish(true, true);
    });
    unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, () => {
      finish(false, true);
    });

    ad.show().catch(() => finish(false, true));
  });
}

export function loadRewarded() {
  rewarded = RewardedAd.createForAdRequest(REWARDED_UNIT_ID, {
    requestNonPersonalizedAdsOnly: true,
  });
  rewarded.load();
}

export function showRewarded(): Promise<boolean> {
  return new Promise((resolve) => {
    const ad = rewarded;
    if (!ad || !ad.loaded) {
      resolve(false);
      return;
    }

    let earned = false;
    let settled = false;
    let unsubscribeEarned = () => {};
    let unsubscribeClosed = () => {};
    let unsubscribeError = () => {};

    const cleanup = () => {
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
    };
    const finish = (wasEarned: boolean, reload = false) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (reload) loadRewarded();
      resolve(wasEarned);
    };

    unsubscribeEarned = ad.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        earned = true;
      },
    );
    unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      finish(earned, true);
    });
    unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, () => {
      finish(false, true);
    });

    ad.show().catch(() => finish(false, true));
  });
}
