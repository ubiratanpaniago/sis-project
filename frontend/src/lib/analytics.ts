import posthog from "posthog-js";

// Configuração por variáveis de ambiente (arquivo frontend/.env.local).
// Sem as duas variáveis, o analytics fica desligado e nada é enviado.
const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST as string | undefined;

let enabled = false;

// Identifica o usuário logado a partir do que o Login salvou no localStorage.
// Usa só o id e o perfil (role): nada de nome, e-mail ou CPF.
function identifyFromStorage() {
  try {
    const raw = localStorage.getItem("@sukatech:user");
    if (!raw) return;
    const user = JSON.parse(raw);
    if (user?.id === undefined || user?.id === null) return;
    posthog.identify(String(user.id), { role: user.role });
  } catch {
    // localStorage indisponível ou JSON inválido: segue como anônimo
  }
}

export function initAnalytics() {
  if (enabled || !POSTHOG_KEY || !POSTHOG_HOST) return;

  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    // Só cria perfil de pessoa para quem foi identificado (usuários logados)
    person_profiles: "identified_only",
    // O app é uma SPA: registra um pageview a cada troca de rota
    capture_pageview: "history_change",
    // Campos de formulário ficam mascarados nas gravações de sessão
    session_recording: { maskAllInputs: true },
  });

  enabled = true;
  identifyFromStorage();
}

// Registra um evento de negócio. Não faz nada se o analytics estiver desligado.
export function track(event: string, properties?: Record<string, unknown>) {
  if (!enabled) return;
  posthog.capture(event, properties);
}

// Chamar no logout: desassocia os próximos eventos do usuário.
export function resetAnalytics() {
  if (!enabled) return;
  posthog.reset();
}
