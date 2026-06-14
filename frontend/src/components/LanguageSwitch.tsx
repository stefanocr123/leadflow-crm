import { Languages } from "lucide-react";

import type { Language } from "../api/client";

type LanguageSwitchProps = {
  language: Language;
  onChange: (language: Language) => void;
};

function LanguageSwitch({ language, onChange }: LanguageSwitchProps) {
  return (
    <div className="language-switch" aria-label="Language">
      <Languages size={16} />
      <button type="button" className={language === "es" ? "active" : ""} onClick={() => onChange("es")}>
        ES
      </button>
      <button type="button" className={language === "en" ? "active" : ""} onClick={() => onChange("en")}>
        EN
      </button>
    </div>
  );
}

export default LanguageSwitch;
