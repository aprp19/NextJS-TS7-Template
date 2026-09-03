export type Locale = "id" | "en";

export type LocaleDictionary = Record<string, string>;

export type LocaleCopy<T extends LocaleDictionary = LocaleDictionary> = {
  id: T;
  en: { [K in keyof T]: string };
};
