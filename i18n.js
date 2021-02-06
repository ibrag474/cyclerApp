import I18n from "i18n-js";
import * as RNLocalize from "expo-localization";

import en from "./locales/en";
import lt from "./locales/lt";

const locales = RNLocalize.locales;

if (Array.isArray(locales)) {
  I18n.locale = RNLocalize.locale;
}

I18n.fallbacks = true;
I18n.translations = {
  en,
  lt
};

console.log(I18n.locale)

export default I18n;