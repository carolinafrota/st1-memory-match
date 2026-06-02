export const DEFAULT_EMOJIS = ["⚡", "🏆", "🚀", "🔥", "🎯", "💨"];

export const DEFAULT_MSGS = {
  attractSubtitle: "Corrida FITSTORE 2026",
  attractTitle: "Jogo da\nMemória",
  ctaText: "👆 TOQUE PARA JOGAR",
  ctaSub: "Concorra a prêmios exclusivos!",
  cadastroTitle: "Cadastre-se para jogar!",
  lgpdText:
    "Ao participar, você autoriza a ST1 Internet a coletar e armazenar seu nome e número de WhatsApp para fins de contato comercial, envio de promoções, novidades e participação nesta ação promocional. Seus dados serão tratados com segurança, conforme a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018). Você pode solicitar a exclusão dos seus dados a qualquer momento entrando em contato com a ST1 Internet. Não compartilharemos suas informações com terceiros sem o seu consentimento. Ao marcar esta caixa e prosseguir, você declara ter mais de 18 anos e concorda com os termos acima.",
  winTitle: "Parabéns!",
  winMessage: "Você ganhou um brinde! 🎁\nMostre esta tela ao promotor do evento.",
  loseTitle: "Quase lá!",
  loseMessage: "O tempo esgotou.\nTente novamente!",
  timerSeconds: 30,
  footer: "Copiar Tecnologia © 2026",
};

export type GameMsgs = typeof DEFAULT_MSGS;

export const VALID_DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35,
  36, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63,
  64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87,
  88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export function maskWhatsapp(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function validateWhatsapp(masked: string): string | null {
  const digits = masked.replace(/\D/g, "");
  if (digits.length !== 11) return "WhatsApp deve ter 11 dígitos.";
  const ddd = parseInt(digits.slice(0, 2), 10);
  if (!VALID_DDDS.has(ddd)) return "DDD inválido.";
  if (digits[2] !== "9") return "Número de celular deve começar com 9.";
  return null;
}
