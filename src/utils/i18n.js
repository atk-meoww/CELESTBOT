const fs = require('fs');
const path = require('path');

class I18n {
  constructor() {
    this.locales = {};
    this.defaultLocale = 'vi';
    this.supportedLocales = ['vi', 'en', 'ja'];
    this.loadLocales();
  }

  loadLocales() {
    const localesPath = path.join(__dirname, '..', 'locales');
    for (const locale of this.supportedLocales) {
      try {
        const fileContent = fs.readFileSync(path.join(localesPath, `${locale}.json`), 'utf8');
        this.locales[locale] = JSON.parse(fileContent);
      } catch (err) {
        console.error(`Failed to load locale: ${locale}`, err);
        this.locales[locale] = {};
      }
    }
  }

  get(locale, key, params = {}) {
    if (!this.supportedLocales.includes(locale)) {
      locale = this.defaultLocale;
    }

    const keys = key.split('.');
    let value = this.locales[locale];

    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        value = undefined;
        break;
      }
    }

    if (value === undefined && locale !== this.defaultLocale) {
      value = this.locales[this.defaultLocale];
      for (const k of keys) {
        if (value && value[k]) {
          value = value[k];
        } else {
          value = key;
          break;
        }
      }
    } else if (value === undefined) {
      return key;
    }

    if (typeof value === 'string') {
      for (const [k, v] of Object.entries(params)) {
        value = value.replace(new RegExp(`{${k}}`, 'g'), v);
      }
    }

    return value;
  }
}

module.exports = new I18n();
