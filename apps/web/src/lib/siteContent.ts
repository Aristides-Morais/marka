export type Sector = "beauty" | "food" | "retail" | "health" | "education" | "realestate" | "services" | "general";

export type SiteContent = {
  seo?: { title?: string; description?: string };
  heroTitle?: string;
  heroSubtitle?: string;
  buttonText?: string;
  heroImage?: string;
  description?: string;
  aboutTitle?: string;
  aboutText?: string;
  aboutMission?: string;
  aboutVision?: string;
  aboutValues?: string[];
  stats?: { label: string; value: string }[];
  servicesTitle?: string;
  services?: { id?: string; name: string; desc: string; price: string }[];
  galleryTitle?: string;
  gallery?: string[];
  testimonialsTitle?: string;
  testimonials?: { name: string; text: string; role: string }[];
  faq?: { q: string; a: string }[];
  blog?: { title: string; excerpt: string; date: string; content: string }[];
  contactTitle?: string;
  visualIdentity?: Record<string, string>;
  animations?: Record<string, unknown>;
  sections?: Record<string, unknown>;
  theme?: Record<string, string>;
};

export function detectSector(type?: string | null, template?: string | null): Sector {
  const value = `${type || ""} ${template || ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/beleza|beauty|salao|barbearia|estetica|spa|cabeleireiro|unhas/.test(value)) return "beauty";
  if (/restaurante|restaurant|cafe|cafeteria|bar|food|comida|hotel/.test(value)) return "food";
  if (/saude|health|clinica|medico|dentista|farmacia|hospital/.test(value)) return "health";
  if (/educacao|education|escola|colegio|universidade|formacao|curso/.test(value)) return "education";
  if (/imobiliaria|realestate|imoveis|construcao|arquitetura/.test(value)) return "realestate";
  if (/loja|retail|comercio|shopping|supermercado|fashion|moda/.test(value)) return "retail";
  if (/servicos|services|consultoria|agencia|tecnologia|oficina/.test(value)) return "services";
  return "general";
}

// Conteúdo Premium Padrão para cada setor
const DEFAULT_CONTENT: Record<Sector, SiteContent> = {
  food: {
    seo: { title: "Alive Restaurante & Lounge | Alta Cozinha em Luanda", description: "Viva uma experiência gastronómica inesquecível no Alive. Pratos de autor, ambiente sofisticado e reservas online." },
    heroTitle: "Onde Cada Prato Conta Uma História",
    heroSubtitle: "Ingredientes frescos, sabores intensos e uma experiência desenhada para despertar os seus sentidos. Venha viver a alta cozinha em Luanda.",
    buttonText: "Reservar Mesa",
    aboutTitle: "A Nossa Paixão pela Alta Cozinha",
    aboutText: "Fundado em 2018, o Restaurante Alive nasceu do sonho de trazer para Luanda uma fusão perfeita entre a tradição angolana e as técnicas culinárias mais modernas do mundo. A nossa cozinha é liderada pelo Chef João Silva, que combina ingredientes locais frescos com um toque de sofisticação internacional.",
    aboutMission: "Proporcionar momentos inesquecíveis através da gastronomia, oferecendo um serviço impecável e pratos que celebram a cultura e o sabor.",
    aboutVision: "Ser reconhecido como o destino gastronómico número um de Luanda, elevando a experiência culinária angolana a padrões internacionais.",
    aboutValues: ["Excelência no Serviço", "Ingredientes Frescos", "Paixão pela Cozinha", "Ambiente Acolhedor"],
    stats: [
      { label: "Anos de Experiência", value: "10+" },
      { label: "Clientes Satisfeitos", value: "5k+" },
      { label: "Pratos no Menu", value: "45" },
    ],
    servicesTitle: "O Nosso Menu de Autor",
    services: [
      { name: "Mufete de Cacusso", desc: "Peixe fresco grelhado na brasa, acompanhado de feijão de óleo de palma, banana pão e farofa.", price: "12.500 Kz" },
      { name: "Calulu de Carne Seca", desc: "Cozido lentamente com quiabos, jimboa e óleo de palma, servido com funge de bombó.", price: "10.000 Kz" },
      { name: "Cocktail Signature", desc: "Gin, maracujá fresco, hortelã e um toque secreto de especiarias.", price: "4.500 Kz" },
      { name: "Bife à Casa com Batata Trufada", desc: "Corte nobre de novilho, molho de cogumelos, batata rústica com azeite de trufa.", price: "18.000 Kz" },
      { name: "Risoto de Marisco", desc: "Arroz arbóreo cremoso com camarão, lulas e mexilhões frescos.", price: "15.000 Kz" },
      { name: "Cheesecake de Frutos Vermelhos", desc: "Base crocante, queijo creme suave e coulis de frutos vermelhos frescos.", price: "3.500 Kz" },
    ],
    testimonialsTitle: "O Que Dizem os Nossos Clientes",
    testimonials: [
      { name: "Maria Fernandes", text: "O melhor Mufete de Luanda! O ambiente é super elegante e o atendimento é de outro mundo.", role: "Cliente Fiel" },
      { name: "Carlos Andrade", text: "Festejei o meu aniversário aqui e superou todas as expectativas. O cocktail de maracujá é divinal.", role: "Cliente" },
      { name: "Ana Rita", text: "Atenção aos detalhes no prato e no serviço. Voltarei com certeza!", role: "Food Blogger" },
    ],
    faq: [
      { q: "É necessário fazer reserva?", a: "Recomendamos vivamente a reserva, especialmente aos fins de semana, para garantir o seu lugar." },
      { q: "Têm opções vegetarianas?", a: "Sim, o nosso chef prepara opções vegetarianas deliciosas mediante pedido prévio." },
      { q: "Qual é o horário de funcionamento?", a: "Abrimos de terça a domingo, das 12h às 23h." },
      { q: "Fazem eventos privados?", a: "Sim, temos um espaço lounge dedicado para eventos privados. Contacte-nos para mais informações." },
    ],
    blog: [
      { title: "A Arte de Preparar um Mufete Perfeito", excerpt: "Descubra os segredos do nosso chef para grelhar o peixe na perfeição e o equilíbrio do óleo de palma.", date: "15 Nov 2026", content: "O segredo do mufete perfeito começa na frescura do peixe. No Alive, recebemos o cacusso diariamente diretamente do mercado. A arte está em não sobrecarregar o peixe com temperos fortes, deixando o sabor natural brilhar..." },
      { title: "Harmonização de Vinhos com Pratos Angolanos", excerpt: "Saiba qual vinho escolher para acompanhar o Calulu ou a Muamba de Galinha.", date: "02 Nov 2026", content: "Muitos pensam que a comida angolana não combina com vinho. Neste artigo, o nosso sommelier explica como os vinhos brancos mais ácidos cortam a gordura do óleo de palma..." },
    ],
  },
  // ... (Os outros setores mantêm os fallbacks simples)
  beauty: { heroTitle: "Realce a Sua Beleza Natural", heroSubtitle: "Tratamentos exclusivos e um ambiente feito para relaxar.", aboutTitle: "O Seu Momento de Cuidado", aboutText: "No nosso salão, cada cliente é única. Oferecemos tratamentos de cabelo, unhas e estética com profissionais experientes.", servicesTitle: "Tratamentos", services: [{ name: "Corte e Escova", desc: "Corte personalizado e escova modelada.", price: "Sob consulta" }] },
  retail: { heroTitle: "Elegância Que Define Você", heroSubtitle: "A nova coleção chegou.", aboutTitle: "Curadoria de Estilo", aboutText: "Selecionamos as melhores peças.", servicesTitle: "Destaques" },
  health: { heroTitle: "A Sua Saúde em Boas Mãos", heroSubtitle: "Cuidados médicos de excelência.", aboutTitle: "Sobre a Clínica", aboutText: "Profissionais dedicados ao seu bem-estar.", servicesTitle: "Especialidades" },
  realestate: { heroTitle: "Encontre o Seu Novo Lar", heroSubtitle: "Os melhores imóveis de Luanda.", aboutTitle: "Sobre Nós", aboutText: "Ajudamos a realizar o seu sonho.", servicesTitle: "Imóveis" },
  education: { heroTitle: "Construa o Seu Futuro", heroSubtitle: "Formação de excelência.", aboutTitle: "Sobre a Escola", aboutText: "Educação focada no sucesso.", servicesTitle: "Cursos" },
  services: { heroTitle: "Soluções para o Seu Negócio", heroSubtitle: "Consultoria e serviços profissionais.", aboutTitle: "Sobre Nós", aboutText: "Experiência ao seu serviço.", servicesTitle: "Serviços" },
  general: { heroTitle: "Bem-vindo", heroSubtitle: "Conheça a nossa oferta.", aboutTitle: "Sobre Nós", aboutText: "Feito a pensar em si.", servicesTitle: "Oferta" }
};

// Conteúdo padrão por TIPO de negócio (sobrepõe o do setor)
const TYPE_DEFAULTS: Record<string, SiteContent> = {
  tatuador: {
    heroTitle: "Arte Que Fica Na Pele",
    heroSubtitle: "Tatuagens autorais, feitas com técnica, higiene e respeito pela sua ideia. Peça o seu orçamento.",
    buttonText: "Pedir Orçamento",
    aboutTitle: "O Nosso Estúdio",
    aboutText: "Somos um estúdio dedicado à tatuagem autoral. Ouvimos a sua ideia, desenhamos consigo e executamos com material descartável e esterilizado, num ambiente seguro e confortável.",
    servicesTitle: "Estilos",
    services: [
      { name: "Realismo", desc: "Retratos e imagens com detalhe e profundidade.", price: "Sob consulta" },
      { name: "Blackwork", desc: "Preto sólido, contraste forte e desenhos gráficos.", price: "Sob consulta" },
      { name: "Fine Line", desc: "Traço fino e delicado, ideal para peças minimalistas.", price: "Sob consulta" },
      { name: "Old School", desc: "Linhas grossas, cores vivas e motivos clássicos.", price: "Sob consulta" },
      { name: "Tribal", desc: "Formas e padrões inspirados em tradições ancestrais.", price: "Sob consulta" },
      { name: "Lettering", desc: "Frases e nomes com caligrafia desenhada à medida.", price: "Sob consulta" },
      { name: "Cobertura", desc: "Renovação e cobertura de tatuagens antigas.", price: "Sob consulta" },
    ],
    faq: [
      { q: "Como cuidar da tatuagem nas primeiras 24 horas?", a: "Mantenha a película ou o penso durante o tempo que o tatuador indicar. Depois lave com água e sabão neutro e seque com papel limpo, sem esfregar." },
      { q: "Que creme devo usar?", a: "Aplique uma camada fina do creme cicatrizante recomendado pelo estúdio, 2 a 3 vezes ao dia. Sem exagerar na quantidade." },
      { q: "Posso ir à praia, à piscina ou apanhar sol?", a: "Evite sol direto, mar e piscina nas primeiras 2 a 3 semanas. Depois use sempre protetor solar na tatuagem." },
      { q: "É normal descascar e ter comichão?", a: "Sim, é normal nos primeiros dias. Não arranque as crostas e não coce." },
      { q: "Quando devo procurar ajuda?", a: "Se a vermelhidão aumentar, ou se houver inchaço, pus, calor intenso ou febre, procure um médico e avise o estúdio." },
      { q: "Como funciona o depósito?", a: "Para reservar a sessão pedimos um depósito, que é descontado do valor final. Combinamos o valor e a forma de pagamento pelo WhatsApp." },
      { q: "Quanto custa uma tatuagem?", a: "Depende do tamanho, da zona do corpo e do detalhe. O preço pode ser por tamanho, por hora ou sob consulta. Peça o seu orçamento." },
    ],
  },
  salao: {
    heroTitle: "Realce a Sua Beleza",
    heroSubtitle: "Cabelo, unhas, maquilhagem e muito mais, num espaço elegante e acolhedor. Marque o seu atendimento.",
    buttonText: "Marcar Atendimento",
    aboutTitle: "O Seu Momento de Cuidado",
    aboutText: "No nosso salão, cada cliente é única. Ouvimos o que deseja e trabalhamos com profissionais experientes para que saia a sentir-se ainda mais bonita.",
    servicesTitle: "Serviços & Preços",
    services: [
      { name: "Corte e Penteado", desc: "Corte personalizado, escova e penteados para o dia a dia ou ocasiões especiais.", price: "Sob consulta" },
      { name: "Coloração", desc: "Cor, madeixas e tratamentos para manter o cabelo saudável e com brilho.", price: "Sob consulta" },
      { name: "Tranças", desc: "Tranças e penteados de proteção, feitos com cuidado e criatividade.", price: "Sob consulta" },
      { name: "Unhas", desc: "Manicure, pedicure e unhas decoradas.", price: "Sob consulta" },
      { name: "Maquilhagem", desc: "Maquilhagem para eventos, noivas e fotografias.", price: "Sob consulta" },
      { name: "Sobrancelhas e Cílios", desc: "Design de sobrancelhas e extensão de cílios.", price: "Sob consulta" },
    ],
  },
  clinica: {
    heroTitle: "A Sua Saúde em Boas Mãos",
    heroSubtitle: "Atendimento com cuidado, profissionalismo e respeito. Marque a sua consulta de forma simples.",
    buttonText: "Marcar Consulta",
    aboutTitle: "Sobre a Clínica",
    aboutText: "Somos uma equipa de profissionais dedicada ao seu bem-estar, num ambiente limpo, seguro e acolhedor.",
    servicesTitle: "Especialidades",
    services: [
      { name: "Clínica Geral", desc: "Consultas de rotina, acompanhamento e encaminhamento.", price: "Sob consulta" },
      { name: "Pediatria", desc: "Cuidados de saúde para bebés, crianças e adolescentes.", price: "Sob consulta" },
      { name: "Ginecologia", desc: "Consultas e acompanhamento da saúde da mulher.", price: "Sob consulta" },
      { name: "Cardiologia", desc: "Avaliação e acompanhamento da saúde do coração.", price: "Sob consulta" },
      { name: "Dermatologia", desc: "Cuidados com a pele, o cabelo e as unhas.", price: "Sob consulta" },
    ],
    faq: [
      { q: "Como marco uma consulta?", a: "Pelo formulário Marcar Consulta ou pelo WhatsApp. Confirmamos consigo a data e a hora." },
      { q: "O que devo levar à consulta?", a: "Um documento de identificação e, se tiver, exames, receitas ou relatórios anteriores." },
      { q: "Posso remarcar ou cancelar?", a: "Sim. Avise com a maior antecedência possível pelo WhatsApp." },
      { q: "Quais são os horários?", a: "Os horários estão na página Localização. Pode também confirmá-los pelo WhatsApp." },
      { q: "O que faço numa emergência?", a: "Ligue diretamente para a clínica ou dirija-se ao serviço de urgência mais próximo." },
    ],
  },
  ortodontia: {
    heroTitle: "Um Sorriso Alinhado, Com Confiança",
    heroSubtitle: "Aparelhos, alinhadores e placas dentárias com acompanhamento de perto. Peça a sua avaliação.",
    buttonText: "Pedir Avaliação",
    aboutTitle: "Sobre a Clínica",
    aboutText: "Cuidamos do seu sorriso com tratamentos modernos, explicações claras em cada etapa e acompanhamento próximo do início ao fim.",
    servicesTitle: "Tratamentos",
    services: [
      { name: "Aparelho Fixo", desc: "Indicado para alinhar os dentes e corrigir a mordida. A duração depende de cada caso.", price: "Sob consulta" },
      { name: "Aparelho Invisível", desc: "Alternativa discreta e estética ao aparelho fixo, com avaliação prévia.", price: "Sob consulta" },
      { name: "Placas Dentárias", desc: "Protegem os dentes e ajudam a manter o resultado do tratamento.", price: "Sob consulta" },
      { name: "Alinhadores", desc: "Séries de alinhadores removíveis, trocados ao longo do tratamento.", price: "Sob consulta" },
      { name: "Clareamento", desc: "Tratamento para aclarar o tom dos dentes, depois da avaliação.", price: "Sob consulta" },
      { name: "Acompanhamento Ortodôntico", desc: "Consultas de manutenção e controlo para garantir bons resultados.", price: "Sob consulta" },
    ],
    faq: [
      { q: "O tratamento dói?", a: "É comum sentir algum desconforto nos primeiros dias e depois de cada ajuste. Normalmente passa em pouco tempo, e a equipa orienta-o em cada fase." },
      { q: "Quanto tempo dura o tratamento?", a: "Depende de cada caso. Na avaliação indicamos uma estimativa para a sua situação." },
      { q: "Quanto custa?", a: "O preço depende do tratamento e da complexidade do caso. Depois da avaliação apresentamos o orçamento." },
      { q: "Com que frequência tenho de vir?", a: "Há consultas de manutenção periódicas, que combinamos consigo conforme o tratamento." },
      { q: "Como devo cuidar dos dentes durante o tratamento?", a: "Higiene cuidada depois de cada refeição e as indicações da equipa. Mostramos-lhe como na consulta." },
      { q: "Como é a primeira avaliação?", a: "Observamos os seus dentes, ouvimos o que deseja e explicamos as opções de tratamento." },
    ],
  },
  boutique: {
    heroTitle: "Estilo Que Fala por Si",
    heroSubtitle: "Peças escolhidas com cuidado, para todos os momentos. Encomende pelo WhatsApp.",
    buttonText: "Encomendar",
    aboutTitle: "A Nossa Loja",
    aboutText: "Selecionamos peças de qualidade para quem gosta de se vestir com personalidade. Atendemos por WhatsApp e entregamos em Luanda.",
    servicesTitle: "Em Destaque",
    services: [],
  },
};

export function mergeWithDefaults(raw: SiteContent | null, sector: Sector, businessName: string, typeKey?: string): SiteContent {
  // Força o setor food para o Alive para garantir o design correto
  const isAlive = businessName.toLowerCase().includes("alive");
  const finalSector = isAlive ? "food" : sector;

  const defaults = DEFAULT_CONTENT[finalSector] || DEFAULT_CONTENT.general;
  const byType = !isAlive && typeKey ? TYPE_DEFAULTS[typeKey] : undefined;
  const finalContent: SiteContent = { ...defaults, ...(byType || {}) };

  // Textos que o sistema cria sozinho quando o negócio é criado (não foram escritos pelo dono)
  const isSeed = (k: string, v: unknown) => {
    if (typeof v !== "string") return false;
    if (k === "heroTitle") return v === businessName;
    if (k === "heroSubtitle") return v === `Bem-vindo à ${businessName}.`;
    if (k === "aboutTitle") return v === `Sobre ${businessName}`;
    if (k === "buttonText") return v === "Conhecer a loja";
    if (k === "description") return v.startsWith("Conheça a ");
    if (k === "aboutText") return v.startsWith("Conheça melhor a ");
    return false;
  };

  // Nos tipos com textos próprios, ignora os textos criados pelo sistema
  let src: SiteContent | null = raw;
  if (byType && raw) {
    const copy: any = { ...raw };
    for (const k of Object.keys(copy)) {
      if (isSeed(k, copy[k])) delete copy[k];
    }
    src = copy as SiteContent;
  }

  // Só aceita texto do Super Admin se for válido
  if (src?.heroTitle && src.heroTitle.length > 10 && src.heroTitle !== "ESTAMOS VIVOS" && src.heroTitle !== "Elegância Que Define Você") {
    finalContent.heroTitle = src.heroTitle;
  }
  if (src?.heroSubtitle && src.heroSubtitle.length > 10 && src.heroSubtitle !== "A nova coleção chegou.") {
    finalContent.heroSubtitle = src.heroSubtitle;
  }

  if (src?.aboutTitle && src.aboutTitle !== "Curadoria de Estilo") finalContent.aboutTitle = src.aboutTitle;
  if (src?.aboutText && src.aboutText !== "Selecionamos as melhores peças.") finalContent.aboutText = src.aboutText;

  if (src?.services && src.services.length > 0) finalContent.services = src.services;

  // Negócios que não são o Alive: tudo o que o Super Admin guardou passa a valer
  if (!isAlive && src) {
    for (const [k, v] of Object.entries(src)) {
      if (v === undefined || v === null || v === "") continue;
      if (Array.isArray(v) && v.length === 0) continue;
      (finalContent as any)[k] = v;
    }
  }

  // Novidades, localização e redes sociais valem para todos os negócios (incluindo o Alive)
  if (raw) {
    const r = raw as any;
    if (Array.isArray(r.events) && r.events.length > 0) (finalContent as any).events = r.events;
    if (r.location && typeof r.location === "object") (finalContent as any).location = r.location;
    if (r.social && typeof r.social === "object") (finalContent as any).social = r.social;
  }

  // GALERIA: Super Admin manda sempre. Só usa default se o Admin não tiver fotos.
  if (src?.gallery && src.gallery.length > 0) {
    finalContent.gallery = src.gallery;
  } else if ((!finalContent.gallery || finalContent.gallery.length === 0) && finalSector === "food") {
    finalContent.gallery = [
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80", // Mesa posta
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",  // Prato de carne
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",  // Prato gourmet
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80", // Restaurante interior
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",  // Bife
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80", // Salmão
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80",  // Massa
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80", // Salada
    ];
  }

  return finalContent;
}

export function socialUrl(kind: "instagram" | "facebook", value?: string): string {
  const v = String(value || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, "").replace(/^(www\.)?(instagram|facebook)\.com\//i, "");
  return `https://${kind}.com/${encodeURI(handle)}`;
}