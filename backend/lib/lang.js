/** The languages the API serves. Curriculum English comes from curriculum/en. */
const LANGS = ['uz', 'ru', 'en'];

/** A supported language from a query value (or a query object), else Uzbek. */
const pickLang = q => {
  const v = q !== null && typeof q === 'object' ? q.lang : q;
  return LANGS.includes(v) ? v : 'uz';
};

module.exports = { LANGS, pickLang };
