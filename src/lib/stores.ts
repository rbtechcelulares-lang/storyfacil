import type { Palette } from "./colors";
import type { ProductData, StoreTypeId } from "./types";

export type Field = {
  key: string;
  label: string;
  placeholder: string;
  type?: "text" | "money" | "number" | "toggle";
};

export type StoreType = {
  id: StoreTypeId;
  name: string;
  emoji: string;
  tagline: string;
  fields: Field[];
  /** campo usado como título principal ({titulo}) */
  titleKey: string;
  /** linha de apoio ({sub}) */
  subKey: string;
  /** itens de detalhe ({detalhes}, um por linha) */
  detailKeys: string[];
  sample: ProductData;
  phrases: {
    headlines: string[];
    badges: string[];
    ribbons: string[];
    ctas: string[];
    lists: string[];
  };
  emojis: string[];
  hashtags: string[];
  /** como a IA deve entender a loja */
  aiContext: string;
  palette: Palette;
  /** modelos em destaque para esse tipo de loja */
  featured: string[];
};

/** Campos comerciais presentes em todos os tipos de loja. */
export const COMMERCIAL_FIELDS: Field[] = [
  { key: "preco", label: "Preço", placeholder: "Ex: 3.999", type: "money" },
  { key: "precoAntigo", label: "Preço antigo (De:)", placeholder: "Ex: 4.599 (opcional)", type: "money" },
  { key: "parcelas", label: "Parcelas", placeholder: "Ex: 12", type: "number" },
  { key: "semJuros", label: "Sem juros", placeholder: "", type: "toggle" },
];

const COMMON_CTAS = ["CHAMA NO DIRECT", "PEÇA PELO WHATSAPP", "LINK NA BIO", "ARRASTA PRA CIMA", "RESERVE O SEU"];

export const STORE_TYPES: Record<StoreTypeId, StoreType> = {
  iphone: {
    id: "iphone",
    name: "Loja de iPhones",
    emoji: "📱",
    tagline: "Novos e seminovos, ficha técnica e parcelamento",
    fields: [
      { key: "modelo", label: "Modelo", placeholder: "Ex: iPhone 15 Pro Max" },
      { key: "armazenamento", label: "Armazenamento", placeholder: "Ex: 256GB" },
      { key: "condicao", label: "Condição", placeholder: "Ex: Seminovo impecável" },
      { key: "bateria", label: "Bateria", placeholder: "Ex: Bateria 100%" },
      { key: "cor", label: "Cor", placeholder: "Ex: Titânio Natural" },
      { key: "garantia", label: "Garantia", placeholder: "Ex: Garantia de 1 ano" },
    ],
    titleKey: "modelo",
    subKey: "armazenamento",
    detailKeys: ["condicao", "bateria", "garantia"],
    sample: {
      modelo: "iPhone 15 Pro Max",
      armazenamento: "256GB",
      condicao: "Seminovo impecável",
      bateria: "Bateria 100%",
      cor: "Titânio Natural",
      garantia: "Garantia de 1 ano",
      preco: "5.999",
      precoAntigo: "6.799",
      parcelas: "12",
      semJuros: "",
    },
    phrases: {
      headlines: ["IPHONE COM\nGARANTIA", "SEMINOVO\nDE VITRINE", "CHEGOU!", "PRONTA\nENTREGA", "O SEU PRÓXIMO\nIPHONE"],
      badges: ["GARANTIA\n1 ANO", "BATERIA\n100%", "ACEITAMOS\nSEU USADO", "OFERTA\nEXCLUSIVA", "NOTA\nFISCAL"],
      ribbons: ["PRONTA ENTREGA", "ÚLTIMAS UNIDADES", "SÓ HOJE", "OFERTA RELÂMPAGO", "PEGAMOS SEU IPHONE NA TROCA"],
      ctas: COMMON_CTAS,
      lists: ["Bateria 100%\nGarantia de 1 ano\nNota fiscal", "Lacrado\nGarantia Apple\nEnvio para todo Brasil", "128GB\n256GB\n512GB"],
    },
    emojis: ["📱", "🍎", "🔋", "✅", "🔥", "⚡"],
    hashtags: ["iphone", "iphoneseminovo", "iphonenovo", "iphonebarato", "lojadeiphone", "apple", "iphonecomgarantia", "seminovos", "celular", "smartphone"],
    aiContext: "loja especializada em iPhones novos e seminovos, com garantia e parcelamento",
    palette: { primary: "#111114", secondary: "#2C2C30", accent: "#2F8CFF", dark: "#0B0B0F", light: "#FFFFFF" },
    featured: ["tech", "notificacao", "ficha", "seminovo", "conversa", "contagem"],
  },
  xiaomi: {
    id: "xiaomi",
    name: "Loja de Xiaomi",
    emoji: "🟧",
    tagline: "Redmi, Poco e Xiaomi com versão global",
    fields: [
      { key: "modelo", label: "Modelo", placeholder: "Ex: Redmi Note 14 Pro" },
      { key: "armazenamento", label: "Memória", placeholder: "Ex: 256GB • 8GB RAM" },
      { key: "versao", label: "Versão", placeholder: "Ex: Versão Global" },
      { key: "garantia", label: "Garantia", placeholder: "Ex: Garantia de 1 ano" },
      { key: "cor", label: "Cor", placeholder: "Ex: Midnight Black" },
    ],
    titleKey: "modelo",
    subKey: "armazenamento",
    detailKeys: ["versao", "garantia", "cor"],
    sample: {
      modelo: "Redmi Note 14 Pro",
      armazenamento: "256GB • 8GB RAM",
      versao: "Versão Global",
      garantia: "Garantia de 1 ano",
      cor: "Midnight Black",
      preco: "1.899",
      precoAntigo: "2.299",
      parcelas: "10",
      semJuros: "1",
    },
    phrases: {
      headlines: ["VERSÃO\nGLOBAL", "CUSTO-BENEFÍCIO\nIMBATÍVEL", "CHEGOU!", "PRONTA\nENTREGA", "XIAOMI COM\nGARANTIA"],
      badges: ["VERSÃO\nGLOBAL", "GARANTIA\n1 ANO", "OFERTA\nEXCLUSIVA", "LACRADO", "NFC"],
      ribbons: ["PRONTA ENTREGA", "ÚLTIMAS UNIDADES", "SÓ HOJE", "OFERTA RELÂMPAGO", "ENVIAMOS PARA TODO BRASIL"],
      ctas: COMMON_CTAS,
      lists: ["Versão Global\nGarantia de 1 ano\nNota fiscal", "Câmera 200MP\nCarregamento turbo\nTela AMOLED"],
    },
    emojis: ["📱", "⚡", "🔥", "✅", "📸", "🔋"],
    hashtags: ["xiaomi", "redmi", "poco", "redminote", "xiaomibrasil", "celularxiaomi", "versaoglobal", "smartphone", "celular", "ofertas"],
    aiContext: "loja especializada em celulares Xiaomi, Redmi e Poco, versão global com garantia",
    palette: { primary: "#FF6900", secondary: "#1A1A1A", accent: "#FFD000", dark: "#111111", light: "#FFFFFF" },
    featured: ["tech", "global", "notificacao", "ficha", "conversa"],
  },
  celulares: {
    id: "celulares",
    name: "Loja de Celulares",
    emoji: "📲",
    tagline: "Todas as marcas, acessórios e ofertas",
    fields: [
      { key: "modelo", label: "Modelo", placeholder: "Ex: Galaxy S24 Ultra" },
      { key: "armazenamento", label: "Armazenamento", placeholder: "Ex: 256GB" },
      { key: "condicao", label: "Condição", placeholder: "Ex: Novo lacrado" },
      { key: "garantia", label: "Garantia", placeholder: "Ex: 1 ano de garantia" },
      { key: "cor", label: "Cor", placeholder: "Ex: Titanium Black" },
    ],
    titleKey: "modelo",
    subKey: "armazenamento",
    detailKeys: ["condicao", "garantia", "cor"],
    sample: {
      modelo: "Galaxy S24 Ultra",
      armazenamento: "256GB",
      condicao: "Novo lacrado",
      garantia: "1 ano de garantia",
      cor: "Titanium Black",
      preco: "5.499",
      precoAntigo: "6.299",
      parcelas: "12",
      semJuros: "",
    },
    phrases: {
      headlines: ["CHEGOU!", "PRONTA\nENTREGA", "SMARTPHONE\nCOM GARANTIA", "OFERTA DA\nSEMANA", "TROQUE DE\nCELULAR HOJE"],
      badges: ["OFERTA\nEXCLUSIVA", "GARANTIA\n1 ANO", "ACEITAMOS\nSEU USADO", "LACRADO", "FRETE\nGRÁTIS"],
      ribbons: ["PRONTA ENTREGA", "ÚLTIMAS UNIDADES", "SÓ HOJE", "OFERTA RELÂMPAGO", "PARCELAMOS NO CARTÃO"],
      ctas: COMMON_CTAS,
      lists: ["Novo lacrado\nGarantia de 1 ano\nNota fiscal", "Capinha + película\nde brinde"],
    },
    emojis: ["📱", "🔥", "⚡", "✅", "🎁", "💥"],
    hashtags: ["celular", "smartphone", "celularbarato", "lojadecelular", "samsung", "motorola", "iphone", "xiaomi", "ofertas", "promocao"],
    aiContext: "loja de celulares e smartphones de várias marcas, novos e seminovos",
    palette: { primary: "#2563EB", secondary: "#0B1220", accent: "#FACC15", dark: "#0B1220", light: "#FFFFFF" },
    featured: ["tech", "notificacao", "ficha", "conversa", "contagem"],
  },
  assistencia: {
    id: "assistencia",
    name: "Assistência Técnica",
    emoji: "🛠️",
    tagline: "Serviços, orçamentos e garantia de reparo",
    fields: [
      { key: "servico", label: "Serviço", placeholder: "Ex: Troca de tela" },
      { key: "aparelho", label: "Aparelho", placeholder: "Ex: iPhone 13" },
      { key: "prazo", label: "Prazo", placeholder: "Ex: Pronto em 1 hora" },
      { key: "garantia", label: "Garantia", placeholder: "Ex: 90 dias de garantia" },
      { key: "detalhe", label: "Diferencial", placeholder: "Ex: Peça de qualidade premium" },
    ],
    titleKey: "servico",
    subKey: "aparelho",
    detailKeys: ["prazo", "garantia", "detalhe"],
    sample: {
      servico: "Troca de tela",
      aparelho: "iPhone 13",
      prazo: "Pronto em 1 hora",
      garantia: "90 dias de garantia",
      detalhe: "Peça de qualidade premium",
      preco: "449",
      precoAntigo: "",
      parcelas: "6",
      semJuros: "1",
    },
    phrases: {
      headlines: ["SEU CELULAR\nNOVO DE NOVO", "TELA\nQUEBRADA?", "BATERIA\nVICIADA?", "CONSERTO\nNA HORA", "ORÇAMENTO\nSEM COMPROMISSO"],
      badges: ["ORÇAMENTO\nGRÁTIS", "GARANTIA\n90 DIAS", "PRONTO\nEM 1H", "PEÇAS\nPREMIUM", "LEVA E\nTRAZ"],
      ribbons: ["CONSERTO NA HORA", "ORÇAMENTO GRÁTIS", "TROCA DE TELA • BATERIA • CONECTOR", "ATENDEMOS TODAS AS MARCAS", "SÓ ESSA SEMANA"],
      ctas: ["ORÇAMENTO NO WHATSAPP", "CHAMA NO DIRECT", "AGENDE SEU REPARO", "LINK NA BIO"],
      lists: ["Troca de tela\nTroca de bateria\nConector de carga", "Pronto em 1 hora\n90 dias de garantia\nPeças premium"],
    },
    emojis: ["🛠️", "🔧", "📱", "🔋", "✅", "⚡"],
    hashtags: ["assistenciatecnica", "conserto", "consertodecelular", "trocadetela", "trocadebateria", "celularquebrado", "assistenciatecnicacelular", "manutencao", "iphone", "reparo"],
    aiContext: "assistência técnica de celulares (troca de tela, bateria, conector, reparos em geral)",
    palette: { primary: "#1D4ED8", secondary: "#0F172A", accent: "#22D3EE", dark: "#0B1220", light: "#FFFFFF" },
    featured: ["servico", "orcamento", "conversa", "tech", "notificacao"],
  },
  roupas: {
    id: "roupas",
    name: "Loja de Roupas",
    emoji: "👗",
    tagline: "Looks, coleções, tamanhos e provador",
    fields: [
      { key: "produto", label: "Peça / look", placeholder: "Ex: Vestido Midi Linho" },
      { key: "tamanhos", label: "Tamanhos", placeholder: "Ex: P ao GG" },
      { key: "cores", label: "Cores", placeholder: "Ex: 3 cores disponíveis" },
      { key: "detalhe", label: "Detalhe", placeholder: "Ex: Tecido leve e fresquinho" },
    ],
    titleKey: "produto",
    subKey: "cores",
    detailKeys: ["tamanhos", "cores", "detalhe"],
    sample: {
      produto: "Vestido Midi Linho",
      tamanhos: "P ao GG",
      cores: "3 cores disponíveis",
      detalhe: "Tecido leve e fresquinho",
      preco: "189,90",
      precoAntigo: "249,90",
      parcelas: "3",
      semJuros: "1",
    },
    phrases: {
      headlines: ["Look do dia", "NOVA\nCOLEÇÃO", "ACABOU DE\nCHEGAR", "PEÇA\nCORINGA", "ESTOQUE\nLIMITADO"],
      badges: ["NOVA\nCOLEÇÃO", "P AO GG", "FRETE\nGRÁTIS", "OFERTA\nEXCLUSIVA", "PEÇA\nÚNICA"],
      ribbons: ["NOVA COLEÇÃO", "ÚLTIMAS PEÇAS", "SÓ HOJE", "PROVA EM CASA", "ENVIAMOS PARA TODO BRASIL"],
      ctas: ["CHAMA NO DIRECT", "RESERVE A SUA", "PEÇA PELO WHATSAPP", "LINK NA BIO"],
      lists: ["P • M • G • GG", "Tecido leve\nNão amassa\nVeste bem", "Cores: preto, off-white e verde"],
    },
    emojis: ["👗", "✨", "🛍️", "💖", "🔥", "🌸"],
    hashtags: ["moda", "modafeminina", "lookdodia", "lojaderoupas", "estilo", "tendencia", "novacolecao", "lookinspiration", "fashion", "modaparatodas"],
    aiContext: "loja de roupas e moda (looks, peças, coleções)",
    palette: { primary: "#D6336C", secondary: "#2A1A24", accent: "#FFD6E3", dark: "#1F1A24", light: "#FFFFFF" },
    featured: ["look", "tech", "conversa", "colecao", "card", "minimal"],
  },
  oculos: {
    id: "oculos",
    name: "Ótica / Óculos",
    emoji: "🕶️",
    tagline: "Armações, lentes e óculos de sol",
    fields: [
      { key: "produto", label: "Modelo", placeholder: "Ex: Óculos Aviador Classic" },
      { key: "marca", label: "Marca", placeholder: "Ex: Ray-Ban" },
      { key: "lente", label: "Lentes", placeholder: "Ex: Lentes polarizadas UV400" },
      { key: "detalhe", label: "Diferencial", placeholder: "Ex: Estojo + flanela de brinde" },
    ],
    titleKey: "produto",
    subKey: "marca",
    detailKeys: ["lente", "detalhe", "marca"],
    sample: {
      produto: "Aviador Classic",
      marca: "Ray-Ban",
      lente: "Lentes polarizadas UV400",
      detalhe: "Estojo + flanela de brinde",
      preco: "459",
      precoAntigo: "599",
      parcelas: "6",
      semJuros: "1",
    },
    phrases: {
      headlines: ["NOVA\nCOLEÇÃO", "ÓCULOS\nNOVO?", "PROTEÇÃO\nCOM ESTILO", "ARMAÇÃO\n+ LENTES", "ENXERGUE\nMELHOR"],
      badges: ["EXAME DE\nVISTA GRÁTIS", "LENTES\nUV400", "ARMAÇÃO\n+ LENTES", "OFERTA\nEXCLUSIVA", "100%\nORIGINAL"],
      ribbons: ["LANÇAMENTO", "ÚLTIMAS UNIDADES", "SÓ HOJE", "LENTES PRONTAS EM 24H", "PARCELE SEM JUROS"],
      ctas: ["AGENDE SEU EXAME", "CHAMA NO DIRECT", "PEÇA PELO WHATSAPP", "LINK NA BIO"],
      lists: ["Lentes polarizadas\nProteção UV400\nEstojo de brinde", "Antirreflexo\nFiltro de luz azul\nPronto em 24h"],
    },
    emojis: ["🕶️", "👓", "✨", "☀️", "👀", "🔥"],
    hashtags: ["otica", "oculos", "oculosdesol", "oculosdegrau", "armacao", "lentes", "estilo", "rayban", "oculosfeminino", "oculosmasculino"],
    aiContext: "ótica / loja de óculos de grau e de sol, armações e lentes",
    palette: { primary: "#0F766E", secondary: "#111827", accent: "#FBBF24", dark: "#0B1215", light: "#FFFFFF" },
    featured: ["oculos", "tech", "colecao", "conversa", "minimal"],
  },
  perfumes: {
    id: "perfumes",
    name: "Perfumaria",
    emoji: "🌸",
    tagline: "Importados, decants e notas olfativas",
    fields: [
      { key: "produto", label: "Perfume", placeholder: "Ex: Sauvage" },
      { key: "marca", label: "Marca", placeholder: "Ex: Dior" },
      { key: "volume", label: "Volume", placeholder: "Ex: 100ml" },
      { key: "tipo", label: "Concentração", placeholder: "Ex: Eau de Parfum" },
      { key: "notas", label: "Notas olfativas", placeholder: "Ex: Bergamota, pimenta e âmbar" },
      { key: "original", label: "Selo", placeholder: "Ex: 100% original" },
    ],
    titleKey: "produto",
    subKey: "marca",
    detailKeys: ["volume", "tipo", "original"],
    sample: {
      produto: "Sauvage",
      marca: "Dior",
      volume: "100ml",
      tipo: "Eau de Parfum",
      notas: "Bergamota, pimenta e âmbar",
      original: "100% original",
      preco: "899",
      precoAntigo: "1.090",
      parcelas: "10",
      semJuros: "1",
    },
    phrases: {
      headlines: ["FRAGRÂNCIA\nDO MÊS", "IMPORTADO\nORIGINAL", "PRESENTE\nPERFEITO", "CHEIRO DE\nSUCESSO", "Seu perfume\nassinatura"],
      badges: ["100%\nORIGINAL", "IMPORTADO", "DECANT\n10ML", "OFERTA\nEXCLUSIVA", "LACRADO"],
      ribbons: ["100% ORIGINAL", "ÚLTIMAS UNIDADES", "SÓ HOJE", "PRESENTE PERFEITO", "ENVIAMOS PARA TODO BRASIL"],
      ctas: ["CHAMA NO DIRECT", "PEÇA PELO WHATSAPP", "GARANTA O SEU", "LINK NA BIO"],
      lists: ["100ml\nEau de Parfum\nLacrado", "Saída: bergamota\nCorpo: pimenta\nFundo: âmbar"],
    },
    emojis: ["🌸", "✨", "💐", "🖤", "🎁", "💫"],
    hashtags: ["perfume", "perfumes", "perfumesimportados", "perfumaria", "perfumeoriginal", "fragrancia", "perfumemasculino", "perfumefeminino", "decant", "cheirinho"],
    aiContext: "perfumaria de perfumes importados e originais (também decants)",
    palette: { primary: "#B08D57", secondary: "#141414", accent: "#F3E5C3", dark: "#141414", light: "#FFFFFF" },
    featured: ["perfume", "tech", "colecao", "notificacao", "minimal"],
  },
};

export const STORE_LIST: StoreType[] = [
  STORE_TYPES.iphone,
  STORE_TYPES.xiaomi,
  STORE_TYPES.celulares,
  STORE_TYPES.assistencia,
  STORE_TYPES.roupas,
  STORE_TYPES.oculos,
  STORE_TYPES.perfumes,
];

export function getStore(id: StoreTypeId | null | undefined): StoreType {
  return (id && STORE_TYPES[id]) || STORE_TYPES.celulares;
}
