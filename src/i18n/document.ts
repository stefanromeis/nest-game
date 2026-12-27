import { getLang, onLangChange, t } from './i18n';

interface DocLike {
  title: string;
  documentElement: { lang: string };
}

/** Keeps the browser tab title and <html lang> in step with the game language. Returns an unsubscribe. */
export function bindDocumentLang(doc: DocLike): () => void {
  const apply = () => {
    doc.title = t('game.title');
    doc.documentElement.lang = getLang();
  };
  apply();
  return onLangChange(apply);
}
