import { getLocales } from "expo-localization";
import { I18n } from "i18n-js";

const en = {
    homePage: {
        welcome: "Welcome to Peony",
        explanation: "Peony let's you manage your todos the way you want to.",
        createTodoFirst: "Let's create your first todo list",
        createTodo: "Create a new todo list",
    }
}

const fr = {
    homePage: {
        welcome: "Bienvenue dans Peony",
        createTodo: "Créer une nouvelle tâche",
    }
}

const translations = {
	en,
	fr,
};
const i18n = new I18n(translations);

i18n.locale = getLocales()[0].languageCode ?? "en";
i18n.enableFallback = true;
const t = i18n.t.bind(i18n);
export { t };
