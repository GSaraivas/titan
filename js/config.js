export const config = {
  name: 'TITAN PERFORMANCE',
  whatsapp: '', // DDI + DDD + número, somente dígitos. Ex.: configure um número autorizado.
  address: 'São Paulo, SP — endereço a configurar',
  hours: ['Seg–Sex: 06h às 23h', 'Sábado: 08h às 16h', 'Domingo: 08h às 13h'],
  socials: { instagram: '', youtube: '' }, // URLs https de perfis autorizados.
  messages: {
    experimental: 'Olá, {academia}! Quero conhecer a estrutura e agendar uma aula experimental. Quais horários estão disponíveis?',
    matricula: 'Olá, {academia}! Tenho interesse em fazer parte da TITAN. Podem me explicar como funciona a matrícula?',
    plano: 'Olá, {academia}! Tenho interesse no plano {plano}, de {valor}/mês. Podem me informar as condições?'
  },
  plans: [
    { id: 'start', name: 'TITAN START', price: 99.90, tagline: 'O primeiro passo para ir além.', recommended: false, benefits: ['Musculação completa', 'Orientação no salão', 'Avaliação física inicial', 'Acesso em horário integral'], features: [true, true, false, false, false] },
    { id: 'pro', name: 'TITAN PRO', price: 149.90, tagline: 'Mais possibilidades. Mais evolução.', recommended: true, benefits: ['Tudo do plano Start', 'Todas as modalidades em grupo', 'Reavaliação a cada 90 dias', 'App com ficha de treino', '1 convite para treinar por mês'], features: [true, true, true, true, false] },
    { id: 'elite', name: 'TITAN ELITE', price: 199.90, tagline: 'Uma experiência no seu ritmo.', recommended: false, benefits: ['Tudo do plano Pro', '2 sessões de personal por mês', 'Avaliação funcional individual', 'Prioridade nas aulas em grupo', 'Acompanhamento de objetivos'], features: [true, true, true, true, true] }
  ],
  testimonials: [
    { quote: 'Pela primeira vez, treinar deixou de ser uma obrigação e virou a melhor parte do meu dia. O ambiente faz toda a diferença.', name: 'Mariana Oliveira', detail: 'ALUNA FICTÍCIA · PLANO PRO', initials: 'MO' },
    { quote: 'Cheguei sem saber por onde começar. Ter alguém por perto para orientar cada movimento me deu confiança para continuar.', name: 'Lucas Ferreira', detail: 'ALUNO FICTÍCIO · PLANO START', initials: 'LF' },
    { quote: 'Gosto de poder escolher o treino de acordo com o meu dia. A estrutura e o cuidado da equipe tornam tudo mais simples.', name: 'Ana Rodrigues', detail: 'ALUNA FICTÍCIA · PLANO ELITE', initials: 'AR' }
  ]
};
export const currency = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
