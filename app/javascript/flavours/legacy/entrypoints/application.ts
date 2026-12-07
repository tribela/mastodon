import { loadLocale } from '@/flavours/legacy/locales';
import main from '@/flavours/legacy/main';
import { loadPolyfills } from '@/flavours/legacy/polyfills';

loadPolyfills()
  .then(loadLocale)
  .then(main)
  .catch((e: unknown) => {
    console.error(e);
  });
