# EasyPost

Web app para lojistas criarem **stories e posts de oferta** em segundos: carrega a foto do produto e o app adiciona título, faixa de preço, selo de oferta exclusiva e botão de chamada. Tudo editável (posição, tamanho, texto, cores), com modelos prontos por tipo de loja, skins das 8 principais datas do varejo e legenda com IA.

## O que tem

- **Tipos de loja** (painel muda conforme a escolha): Loja de iPhones, Xiaomi, Celulares, Assistência técnica, Roupas, Ótica/Óculos e Perfumaria — cada um com campos de produto, frases, selos, botões e hashtags próprios.
- **Até 40 modelos prontos por loja** (gerais + exclusivos por nicho). Os textos se preenchem com os dados do produto (preço, “DE/POR”, parcelamento calculado, desconto).
- **Editor**: arrastar, redimensionar, girar, editar texto, cores, fontes, camadas, duplicar, desfazer/refazer. Elementos: título, texto, preço (bloco, etiqueta, pílula, círculo), selo, faixa/fita, botão, lista, emoji, logo e PNGs próprios.
- **Formatos**: Story 9:16, Post 4:5 e 1:1 — salva em 1080px (JPG/PNG), um ou Story+Post de uma vez. No celular abre o compartilhar (Instagram / salvar na galeria).
- **Skins**: Black Friday, Natal, Dia das Mães, Namorados, Pais, Consumidor, Páscoa e Crianças (+ “Dia a dia”), cada uma com várias gamas de cor, enfeites e selo da data. Opção de usar a **paleta extraída da logo**.
- **Marca d’água** com a logo enviada em Configurações (centro esmaecida, canto ou mosaico).
- **Legenda com IA + hashtags** usando os dados do produto e os textos da arte. Funciona sem chave (IA gratuita) e melhora com a chave grátis do Google Gemini.
- **Login por e-mail** (Supabase) com acesso liberado automaticamente pela **compra aprovada na Kiwify** (webhook) e bloqueado em reembolso/chargeback.

## Página de vendas

A página inicial (`/`) é a página de vendas, com um **teste grátis embutido**: o visitante escolhe o tipo de loja, coloca a foto dele, digita nome e preço, escolhe um dos modelos em alta e baixa o story de teste (com a marquinha "feito com EasyPost"). Preço padrão: **R$ 17,90 vitalício** (mude com `NEXT_PUBLIC_PRECO`). Os botões de compra usam `NEXT_PUBLIC_KIWIFY_CHECKOUT_URL`.

## Gerador de Artes (IA do Claude)

Em `/gerador` (ou no subdomínio `gerador.seudominio.com.br`) o lojista descreve a arte, anexa fotos do produto se quiser, e o Claude desenha o story/post inteiro (fundo, tipografia, selos, preço) como SVG. Depois é só pedir ajustes ("muda o fundo para vermelho"). A arte é salva em PNG 1080px.

- **Acesso:** o gerador é exclusivo da conta da RB Tech; os outros clientes veem só o editor com modelos e presets (o botão "Gerador IA" nem aparece, e `/gerador` manda para `/app`). Para trocar ou liberar mais contas: `ART_ALLOWED_EMAILS=email1,email2`. Precisa do login real (Supabase) configurado; sem ele o gerador só abre rodando localmente.
- Variáveis: `ANTHROPIC_API_KEY` (obrigatória, em console.anthropic.com → API Keys), `ART_MODEL` (padrão `claude-opus-5-5`), `ART_EFFORT` (padrão `medium`), `ART_DAILY_LIMIT` (padrão 15 artes por pessoa por dia).
- Custo medido com Claude Opus 5.5 (esforço `medium`): cerca de US$ 0,40 e 3 minutos por arte (o SVG é longo). Com `ART_EFFORT=low` fica mais rápido e barato; com `ART_MODEL=claude-sonnet-5-5` cai mais ou menos pela metade.
- Rode o trecho `art_usage` de `supabase/schema.sql` para o limite diário valer entre servidores.
- **Subdomínio:** na Vercel, Settings → Domains → adicione `gerador.seudominio.com.br` e crie no seu DNS um registro CNAME `gerador` → `cname.vercel-dns.com`. O app abre o gerador direto nesse endereço (subdomínios aceitos: `ART_SUBDOMAINS`, padrão `gerador,artes,ia`).

## Rodar localmente

```bash
npm install
npm run dev
```

Sem variáveis de ambiente o app roda em **modo demonstração** (login só com e-mail, sem senha).

## Publicar na Vercel

1. Em [vercel.com/new](https://vercel.com/new) importe este repositório (nome do projeto: `easypost`). Framework: Next.js — não precisa mudar nada.
2. Deploy. Já funciona em modo demonstração.
3. Para vender, configure as variáveis (Settings → Environment Variables) conforme `.env.example` e faça **Redeploy**.

### Supabase (login)

1. Crie um projeto em [supabase.com](https://supabase.com) (grátis).
2. SQL Editor → cole e rode `supabase/schema.sql`.
3. Authentication → Sign In / Providers → Email: **desative “Allow new users to sign up”** (as contas são criadas pelo app só para quem comprou) e desative “Confirm email”.
4. Authentication → URL Configuration: Site URL = sua URL da Vercel; adicione `https://SEU-DOMINIO/auth/callback` em Redirect URLs.
5. Copie `Project URL`, `anon key` e `service_role key` para as variáveis da Vercel.
6. (Recomendado) Authentication → SMTP: configure um SMTP próprio (ex.: Resend) para o “Esqueci minha senha” funcionar para todos os clientes.

### Kiwify (liberar acesso automático)

1. Na Kiwify: Apps → Webhooks → Criar webhook → URL `https://SEU-DOMINIO/api/kiwify/webhook`, eventos: compra aprovada, reembolso, chargeback, assinatura cancelada.
2. Copie o token do webhook para `KIWIFY_WEBHOOK_TOKEN`.
3. Na área de entrega do produto, mande o cliente para `https://SEU-DOMINIO/login` → “Primeiro acesso” com o mesmo e-mail da compra.

### IA da legenda

- Sem configurar nada: usa uma IA gratuita (texto).
- Melhor: crie uma chave grátis em [aistudio.google.com](https://aistudio.google.com/apikey) e coloque em `GEMINI_API_KEY` (a IA passa a ver a arte também).
- Alternativa: `GROQ_API_KEY` ([console.groq.com](https://console.groq.com)).

## Estrutura

- `src/lib/stores.ts` — tipos de loja (campos, frases, hashtags, cores)
- `src/lib/templates.ts` — modelos prontos
- `src/lib/skins.ts` — skins das datas comemorativas e calendário
- `src/components/editor/` — editor (canvas Konva, renderizadores, painéis)
- `src/app/api/caption` — legenda com IA
- `src/app/api/kiwify/webhook` — liberação de acesso
- `src/proxy.ts` — protege `/app` (login + compra ativa)
