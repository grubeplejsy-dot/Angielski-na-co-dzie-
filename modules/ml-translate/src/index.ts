import { requireOptionalNativeModule } from 'expo';

type Native = {
  prepare(from: string, to: string): Promise<boolean>;
  isReady(lang: string): Promise<boolean>;
  translate(text: string, from: string, to: string): Promise<string>;
};

/** null na iPhonie i w Expo Go: tam tłumacz jest niedostępny. */
const M = requireOptionalNativeModule<Native>('MlTranslate');

export const translatorAvailable = () => !!M;
export const prepareTranslator = (from: string, to: string) => (M ? M.prepare(from, to) : Promise.resolve(false));
export const translatorReady = (lang: string) => (M ? M.isReady(lang) : Promise.resolve(false));
export function translate(text: string, from: string, to: string): Promise<string> {
  if (!M) return Promise.reject(new Error('Tłumacz niedostępny'));
  return M.translate(text, from, to);
}
