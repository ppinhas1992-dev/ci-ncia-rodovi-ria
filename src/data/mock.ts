// All data here is fictional, for demonstration only. Replace via src/services when an API exists.
import type { AccessRight, CatalogItem, Competency, Content, DiscountCode, Evaluation, InstructorLink, Lesson, PlatformSettings, QuizQuestion, Sale, School, User } from "@/domain/types";

export const schools: School[] = [
  { id: "e1", name: "Escola de Condução Exemplo Norte", city: "Cidade Fictícia A" },
  { id: "e2", name: "Escola de Condução Demo Centro", city: "Cidade Fictícia B" },
  { id: "e3", name: "Escola de Condução Teste Sul", city: "Cidade Fictícia C" },
];

export const users: User[] = [
  { id: "s1", name: "Inês Exemplo", role: "aluno", schoolId: "e1", email: "aluna.demo@exemplo.invalid", category: "B" },
  { id: "s2", name: "Tiago Demo", role: "aluno", schoolId: "e1", email: "aluno2@exemplo.invalid", category: "B" },
  { id: "s3", name: "Beatriz Fictícia", role: "aluno", schoolId: "e1", email: "aluno3@exemplo.invalid", category: "A" },
  { id: "s4", name: "Duarte Teste", role: "aluno", schoolId: "e1", email: "aluno4@exemplo.invalid", category: "B" },
  { id: "s5", name: "Carolina Amostra", role: "aluno", schoolId: "e2", email: "aluno5@exemplo.invalid", category: "C" },
  { id: "s6", name: "Miguel Protótipo", role: "aluno", schoolId: "e2", email: "aluno6@exemplo.invalid", category: "B" },
  { id: "s7", name: "Leonor Simulada", role: "aluno", schoolId: "e3", email: "aluno7@exemplo.invalid", category: "B" },
  { id: "i1", name: "Rui Exemplo", role: "instrutor", schoolId: "e1", email: "instrutor1@exemplo.invalid" },
  { id: "i2", name: "Ana Demo", role: "instrutor", schoolId: "e1", email: "instrutor2@exemplo.invalid" },
  { id: "i3", name: "Carlos Fictício", role: "instrutor", schoolId: "e2", email: "instrutor3@exemplo.invalid" },
  { id: "i4", name: "Sofia Teste", role: "instrutor", schoolId: "e3", email: "instrutor4@exemplo.invalid" },
  { id: "d1", name: "Direção Escola Exemplo", role: "escola", schoolId: "e1", email: "direcao@exemplo.invalid" },
  { id: "a1", name: "Administração Demo", role: "admin", email: "admin@exemplo.invalid" },
];

/** Demo identities used by the profile selector. */
export const demoUserByRole = { aluno: "s1", instrutor: "i1", escola: "d1", admin: "a1" } as const;

export const instructorLinks: InstructorLink[] = [
  { id: "l1", studentId: "s1", instructorId: "i2", from: "2026-03-02", to: "2026-06-15", reason: "Mudança de horário (exemplo)" },
  { id: "l2", studentId: "s1", instructorId: "i1", from: "2026-06-16" },
  { id: "l3", studentId: "s2", instructorId: "i1", from: "2026-05-10" },
  { id: "l4", studentId: "s3", instructorId: "i1", from: "2026-07-01" },
  { id: "l5", studentId: "s4", instructorId: "i2", from: "2026-04-20" },
  { id: "l6", studentId: "s5", instructorId: "i3", from: "2026-02-11" },
  { id: "l7", studentId: "s6", instructorId: "i3", from: "2026-08-03" },
  { id: "l8", studentId: "s7", instructorId: "i4", from: "2026-09-01" },
];

export const contents: Content[] = [
  { id: "m-b", type: "manual", category: "B", title: "Manual de Condução — Categoria B", description: "Manual de estudo para ligeiros (amostra demonstrativa).", pages: 4 },
  { id: "m-b-ex", type: "manual", category: "B", title: "Caderno de Exercícios — Categoria B", description: "Exercícios de revisão (amostra demonstrativa).", pages: 3 },
  { id: "m-a", type: "manual", category: "A", title: "Manual de Condução — Categoria A", description: "Manual para motociclos (amostra demonstrativa).", pages: 3 },
  { id: "m-c", type: "manual", category: "C", title: "Manual de Condução — Categoria C", description: "Manual para pesados de mercadorias (amostra demonstrativa).", pages: 3 },
  { id: "v-b1", type: "video", category: "B", title: "Rotundas: posicionamento e sinalização", description: "Vídeo pedagógico (placeholder).", durationMin: 12 },
  { id: "v-b2", type: "video", category: "B", title: "Estacionamento em paralelo", description: "Vídeo pedagógico (placeholder).", durationMin: 9 },
  { id: "v-b3", type: "video", category: "B", title: "Perceção do risco em meio urbano", description: "Vídeo pedagógico (placeholder).", durationMin: 15 },
  { id: "v-a1", type: "video", category: "A", title: "Equilíbrio e travagem em motociclo", description: "Vídeo pedagógico (placeholder).", durationMin: 11 },
  { id: "v-c1", type: "video", category: "C", title: "Ângulos mortos em veículos pesados", description: "Vídeo pedagógico (placeholder).", durationMin: 14 },
];

export const catalog: CatalogItem[] = [
  { contentId: "m-b", priceCents: 2490, active: true },
  { contentId: "m-b-ex", priceCents: 990, active: true },
  { contentId: "m-a", priceCents: 2290, active: true },
  { contentId: "m-c", priceCents: 2990, active: true },
  { contentId: "v-b1", priceCents: 490, active: true },
  { contentId: "v-b2", priceCents: 490, active: true },
  { contentId: "v-b3", priceCents: 590, active: true },
  { contentId: "v-a1", priceCents: 490, active: true },
  { contentId: "v-c1", priceCents: 590, active: false },
];

export const accessRights: AccessRight[] = [
  { studentId: "s1", contentId: "m-b", grantedAt: "2026-03-05", source: "compra" },
  { studentId: "s1", contentId: "v-b1", grantedAt: "2026-03-05", source: "escola" },
  { studentId: "s2", contentId: "m-b", grantedAt: "2026-05-12", source: "compra" },
];

export const competencies: Competency[] = [
  { id: "c1", name: "Preparação e posição de condução" },
  { id: "c2", name: "Manobras e controlo do veículo" },
  { id: "c3", name: "Circulação em meio urbano" },
  { id: "c4", name: "Rotundas e cruzamentos" },
  { id: "c5", name: "Estacionamento" },
  { id: "c6", name: "Condução defensiva e perceção do risco" },
];

export const lessons: Lesson[] = [
  { id: "a1", studentId: "s1", instructorId: "i2", date: "2026-05-20T10:00", durationMin: 50, topic: "Arranque e paragem", status: "realizada" },
  { id: "a2", studentId: "s1", instructorId: "i1", date: "2026-07-03T14:00", durationMin: 50, topic: "Circulação urbana", status: "realizada" },
  { id: "a3", studentId: "s1", instructorId: "i1", date: "2026-10-14T09:00", durationMin: 50, topic: "Rotundas", status: "realizada" },
  { id: "a4", studentId: "s1", instructorId: "i1", date: "2026-12-11T15:30", durationMin: 50, topic: "Estacionamento em paralelo", status: "agendada" },
  { id: "a5", studentId: "s2", instructorId: "i1", date: "2026-12-10T11:00", durationMin: 50, topic: "Manobras", status: "agendada" },
  { id: "a6", studentId: "s3", instructorId: "i1", date: "2026-12-12T10:00", durationMin: 50, topic: "Equilíbrio (cat. A)", status: "agendada" },
  { id: "a7", studentId: "s2", instructorId: "i1", date: "2026-11-02T11:00", durationMin: 50, topic: "Circulação urbana", status: "realizada" },
];

const s = (c1: number, c2: number, c3: number, c4: number, c5: number, c6: number) => ({ c1, c2, c3, c4, c5, c6 });
export const evaluations: Evaluation[] = [
  { id: "av1", lessonId: "a1", studentId: "s1", instructorId: "i2", date: "2026-05-20", scores: s(3, 2, 2, 1, 1, 2), overall: 2, notes: "Boa atitude; rever controlo da embraiagem.", nextPlan: "Arranques em subida." },
  { id: "av2", lessonId: "a2", studentId: "s1", instructorId: "i1", date: "2026-07-03", scores: s(4, 3, 3, 2, 2, 3), overall: 3, notes: "Melhorias na leitura do trânsito.", nextPlan: "Rotundas de duas vias." },
  { id: "av3", lessonId: "a3", studentId: "s1", instructorId: "i1", date: "2026-10-14", scores: s(4, 4, 4, 3, 2, 3), overall: 4, notes: "Sinalização correta nas saídas.", nextPlan: "Estacionamento em paralelo." },
  { id: "av4", lessonId: "a7", studentId: "s2", instructorId: "i1", date: "2026-11-02", scores: s(3, 3, 2, 2, 2, 2), overall: 2, notes: "Rever prioridades.", nextPlan: "Cruzamentos sem sinalização." },
];

export const discountCodes: DiscountCode[] = [
  { code: "RUI-DEMO10", instructorId: "i1", discountPct: 10, active: true },
  { code: "ANA-DEMO10", instructorId: "i2", discountPct: 10, active: true },
  { code: "CARLOS-DEMO", instructorId: "i3", discountPct: 5, active: true },
];

export const sales: Sale[] = [
  { id: "v1", date: "2026-03-05", studentId: "s1", contentId: "m-b", amountCents: 2241, code: "ANA-DEMO10", attributedInstructorId: "i2", commissionCents: 500, commissionStatus: "paga (exemplo)" },
  { id: "v2", date: "2026-05-12", studentId: "s2", contentId: "m-b", amountCents: 2241, code: "RUI-DEMO10", attributedInstructorId: "i1", commissionCents: 500, commissionStatus: "validada" },
  { id: "v3", date: "2026-07-08", studentId: "s3", contentId: "m-a", amountCents: 2061, code: "RUI-DEMO10", attributedInstructorId: "i1", commissionCents: 500, commissionStatus: "pendente" },
  { id: "v4", date: "2026-09-21", studentId: "s2", contentId: "v-b2", amountCents: 441, code: "RUI-DEMO10", attributedInstructorId: "i1", commissionCents: 500, commissionStatus: "pendente" },
  { id: "v5", date: "2026-08-15", studentId: "s5", contentId: "m-c", amountCents: 2841, code: "CARLOS-DEMO", attributedInstructorId: "i3", commissionCents: 500, commissionStatus: "validada" },
  { id: "v6", date: "2026-10-02", studentId: "s7", contentId: "m-b", amountCents: 2490, commissionCents: 0, commissionStatus: "validada" },
];

export const quizQuestions: QuizQuestion[] = [
  { id: "q1", category: "B", question: "Ao aproximar-se de uma passagem de peões com peões a atravessar, o condutor deve:", options: ["Buzinar para avisar", "Abrandar e parar se necessário para os deixar passar", "Manter a velocidade se houver espaço"], correct: 1, explanation: "Os peões que já atravessam têm prioridade; o condutor deve moderar a velocidade e parar se necessário." },
  { id: "q2", category: "B", question: "Numa rotunda, qual a forma correta de sinalizar a saída?", options: ["Ligar o pisca direito antes da saída pretendida", "Não é necessário sinalizar", "Ligar os quatro piscas"], correct: 0, explanation: "Deve sinalizar a intenção de sair atempadamente com o indicador do lado direito." },
  { id: "q3", category: "B", question: "Com chuva intensa, a distância de segurança deve:", options: ["Manter-se igual", "Diminuir para não perder o veículo da frente", "Aumentar"], correct: 2, explanation: "A aderência diminui e a distância de travagem aumenta; deve aumentar a distância." },
  { id: "q4", category: "B", question: "Antes de iniciar a marcha, o condutor deve em primeiro lugar:", options: ["Verificar espelhos e ângulo morto", "Acelerar para ganhar balanço", "Desligar as luzes"], correct: 0, explanation: "Observar o espaço envolvente é essencial antes de qualquer manobra." },
  { id: "q5", category: "B", question: "A fadiga ao volante é melhor prevenida:", options: ["Abrindo a janela", "Fazendo pausas regulares", "Ouvindo música alta"], correct: 1, explanation: "Pausas regulares são a forma eficaz de prevenir a fadiga." },
  { id: "q6", category: "A", question: "Exemplo genérico: antes de iniciar a marcha num motociclo, deve verificar:", options: ["Apenas o combustível", "Travões, luzes, pneus e equipamento de proteção", "Só o espelho esquerdo"], correct: 1, explanation: "Uma verificação breve do veículo e do equipamento faz parte de uma condução preventiva." },
  { id: "q7", category: "C", question: "Exemplo genérico: num veículo pesado, o ângulo morto é tipicamente:", options: ["Inexistente", "Menor do que num ligeiro", "Maior do que num ligeiro, sobretudo junto à cabina e lateral direita"], correct: 2, explanation: "Veículos pesados têm zonas sem visibilidade maiores; atenção redobrada a peões e velocípedes." },
  { id: "q8", category: "B", question: "Exemplo genérico: ao usar o telemóvel enquanto conduz, o risco de acidente:", options: ["Aumenta", "Mantém-se", "Diminui se for em mãos-livres sempre"], correct: 0, explanation: "A distração cognitiva e manual aumenta o tempo de reação." },
];

export const initialSettings: PlatformSettings = { commissionCents: 500, defaultDiscountPct: 10, currency: "EUR" };

/** Original sample text pages for the demo reader (not real manual content). */
export const samplePages: string[] = [
  "Página de amostra 1 — Introdução. Este texto é um exemplo criado para demonstrar o leitor da plataforma. Não corresponde a conteúdos reais de qualquer manual. Aqui seria apresentado o enquadramento do capítulo, os objetivos de aprendizagem e um resumo das competências a desenvolver.",
  "Página de amostra 2 — Observação e antecipação. Texto ilustrativo: um condutor atento procura constantemente informação no ambiente rodoviário, antecipa comportamentos de outros utilizadores e mantém margens de segurança adequadas.",
  "Página de amostra 3 — Exercício de reflexão. Exemplo de atividade: descreva três situações do seu percurso diário em que a antecipação poderia reduzir o risco. Discuta-as com o seu instrutor na próxima aula.",
  "Página de amostra 4 — Síntese. Texto ilustrativo de fecho de capítulo, com pontos-chave e ligação a testes de revisão na plataforma.",
];
