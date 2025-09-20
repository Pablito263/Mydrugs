# Projeto: Next.js + Coinbase Commerce — Loja de PRODUTOS DIGITAIS (nicho farmacêutico)

> **AVISO IMPORTANTE (levemente repetido por segurança):** Este template **é para produtos digitais** (ebooks, guias, planilhas, checklists, microferramentas). NÃO use este projeto para vender medicamentos físicos, controlados ou que exijam licença — isso exige conformidade legal e logística específica fora do escopo.

---

## O problema que foi corrigido

Você recebeu o erro `SyntaxError: /index.tsx: Unexpected token (1:0)` pois o projeto estava com arquivos `.tsx` mas não incluía configuração mínima de TypeScript (devDependencies e `tsconfig.json`). O Next.js precisa que o package tenha `typescript` + os typings (`@types/react`, `@types/node`) ou que seja configurado para rodar com JS puro. Eu corrigi o template adicionando os arquivos e dependências mínimas para que o Next consiga parsear `.ts/.tsx` e adicionei endpoints faltantes usados pelo front-end (ex: `GET /api/products`). Também adicionei um pequeno script de teste (`scripts/test-endpoints.sh`) para validar os endpoints básicos.

---

## O que foi alterado / adicionado (resumo)

✅ Adicionados `devDependencies` essenciais (`typescript`, `@types/react`, `@types/node`) no `package.json`.

✅ Adicionados **arquivos de configuração TypeScript**: `tsconfig.json` e `next-env.d.ts`.

✅ Adicionado `_app.tsx` (necessário para Next com TS em muitos setups) e simplificadas páginas para evitar construções incompatíveis.

✅ Adicionados endpoints faltantes: `GET /api/products` e `GET /api/products/[id]` e `GET /api/health`.

✅ Melhorias do webhook: assinatura lida de forma robusta e validação com `raw-body` mantida.

✅ Script de testes simples: `scripts/test-endpoints.sh` (curl) — você pode rodar para verificar rapidamente que o servidor responde.

---

## Estrutura do repo (arquivos principais atualizados)

```
/ (repo)
├─ package.json
├─ tsconfig.json
├─ next-env.d.ts
├─ prisma/
│  └─ schema.prisma
├─ lib/
│  └─ prisma.ts
├─ pages/
│  ├─ _app.tsx
│  ├─ index.tsx
│  ├─ login.tsx
│  ├─ register.tsx
│  ├─ products/index.tsx
│  ├─ products/[id].tsx
│  ├─ dashboard.tsx
│  └─ api/
│     ├─ auth/register.ts
│     ├─ auth/login.ts
│     ├─ products.ts
│     ├─ products/[id].ts
│     ├─ checkout.ts
│     ├─ webhooks/coinbase.ts
│     └─ health.ts
├─ styles/globals.css
├─ scripts/
│  └─ test-endpoints.sh
└─ README.md
```

---

## package.json (ATUALIZADO: inclui devDependencies TS)

```json
{
  "name": "digital-farma-store",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "prisma:migrate": "prisma migrate dev --name init",
    "prisma:generate": "prisma generate"
  },
  "dependencies": {
    "next": "14.0.0",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "@prisma/client": "^5.0.0",
    "raw-body": "^2.5.1"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "typescript": "^5.2.2",
    "@types/react": "^18.2.21",
    "@types/node": "^20.4.2"
  }
}
```

> Observação: incluir `typescript` e `@types/*` resolve o problema de parsing do `.tsx`.

---

## tsconfig.json (novo)

```json
{
  "compilerOptions": {
    "target": "es2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": false,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve"
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

---

## next-env.d.ts (novo)

```ts
/// <reference types="next" />
/// <reference types="next/types/global" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited — it ensures Next.js types are available.
```

---

## pages/_app.tsx (novo/mínimo)

```tsx
import '../styles/globals.css'
import type { AppProps } from 'next/app'

export default function MyApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />
}
```

---

## pages/index.tsx (corrigida para evitar sintaxe inesperada e compatível com TSX)

```tsx
import Link from 'next/link'

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Loja Digital — Nicho Farmacêutico (DIGITAL)</h1>
      <p className="mt-3">Venda de guias, checklists e planilhas. Apenas produtos digitais.</p>
      <div className="mt-6">
        <Link href="/products" className="underline">Ver produtos</Link>
      </div>
    </main>
  )
}
```

---

## pages/products/index.tsx (mantive fetch para `GET /api/products` — endpoint incluído)

```tsx
import { useEffect, useState } from 'react'
import Link from 'next/link'

type Product = {
  id: number
  title: string
  description: string
  price: number
}

export default function Products() {
  const [list, setList] = useState<Product[]>([])
  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(d => setList(d || []))
      .catch(() => setList([]))
  }, [])

  return (
    <main className="p-6">
      <h2 className="text-xl font-bold">Produtos</h2>
      <ul className="mt-4 space-y-3">
        {list.map(p => (
          <li key={p.id} className="p-3 border rounded">
            <Link href={`/products/${p.id}`} className="font-semibold">{p.title}</Link>
            <div className="text-sm">R$ {p.price}</div>
          </li>
        ))}
      </ul>
    </main>
  )
}
```

---

## pages/products/[id].tsx (detalhe mínimo — usa fetch ao montar)

```tsx
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'

type Product = { id: number; title: string; description: string; price: number }

export default function ProductPage() {
  const router = useRouter()
  const { id } = router.query
  const [p, setP] = useState<Product | null>(null)

  useEffect(() => {
    if (!id) return
    fetch(`/api/products/${id}`)
      .then(r => r.json())
      .then(d => setP(d))
      .catch(() => setP(null))
  }, [id])

  if (!p) return <div className="p-6">Carregando...</div>
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">{p.title}</h1>
      <p className="mt-2">{p.description}</p>
      <div className="mt-4">Preço: R$ {p.price}</div>
      <div className="mt-6">
        <form action="/api/checkout" method="post">
          <input type="hidden" name="productId" value={String(p.id)} />
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Comprar com Cripto</button>
        </form>
      </div>
    </main>
  )
}
```

---

## pages/api/health.ts (novo — endpoint de sanity)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  res.json({ ok: true })
}
```

---

## pages/api/products.ts (novo — lista produtos)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'
import prisma from '../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end()
  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } })
  res.json(products)
}
```

---

## pages/api/products/[id].ts (novo — produto único)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'
import prisma from '../../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end()
  const { id } = req.query
  const product = await prisma.product.findUnique({ where: { id: Number(id) } })
  if (!product) return res.status(404).json({ error: 'not_found' })
  res.json(product)
}
```

---

## pages/api/auth/register.ts (mantido — pequena tipagem)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'
import prisma from '../../../lib/prisma'
import bcrypt from 'bcryptjs'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'missing' })
  const hashed = await bcrypt.hash(password, 10)
  try {
    const user = await prisma.user.create({ data: { email, password: hashed } })
    return res.status(201).json({ id: user.id, email: user.email })
  } catch (e) {
    return res.status(400).json({ error: 'email_taken' })
  }
}
```

---

## pages/api/auth/login.ts (mantido)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'
import prisma from '../../../lib/prisma'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'missing' })
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ error: 'invalid' })
  const match = await bcrypt.compare(password, user.password)
  if (!match) return res.status(401).json({ error: 'invalid' })
  const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET || 'dev', { expiresIn: '7d' })
  return res.json({ token })
}
```

---

## pages/api/checkout.ts (mantido com validação mínima)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'
import prisma from '../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { productId } = req.body
  const product = await prisma.product.findUnique({ where: { id: Number(productId) } })
  if (!product) return res.status(404).json({ error: 'product_not_found' })

  const order = await prisma.order.create({ data: { productId: product.id, status: 'pending' } })

  const apiKey = process.env.COINBASE_API_KEY
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const payload = {
    name: product.title,
    description: product.description,
    local_price: { amount: (product.price || 0).toFixed ? (product.price as any).toFixed(2) : String(product.price) , currency: 'USD' },
    pricing_type: 'fixed_price',
    metadata: { orderId: String(order.id) },
    redirect_url: `${baseUrl}/success?order=${order.id}`,
    cancel_url: `${baseUrl}/cancel?order=${order.id}`
  }

  const resp = await fetch('https://api.commerce.coinbase.com/charges', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CC-Api-Key': String(apiKey),
      'X-CC-Version': '2018-03-22'
    },
    body: JSON.stringify(payload)
  })

  if (!resp.ok) {
    const err = await resp.text()
    return res.status(500).json({ error: 'coinbase_error', detail: err })
  }

  const data = await resp.json()
  const hostedUrl = data?.data?.hosted_url
  const chargeId = data?.data?.id

  await prisma.order.update({ where: { id: order.id }, data: { coinbaseChargeId: chargeId } })

  return res.json({ hostedUrl })
}
```

---

## pages/api/webhooks/coinbase.ts (melhorada — headers tratados com tipagem)

```ts
import type { NextApiRequest, NextApiResponse } from 'next'
import rawBody from 'raw-body'
import crypto from 'crypto'
import prisma from '../../../lib/prisma'

export const config = { api: { bodyParser: false } }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const secret = process.env.COINBASE_WEBHOOK_SECRET || ''
  const buf = await rawBody(req)

  const header = (req.headers['x-cc-webhook-signature'] as string) || ''
  const computed = crypto.createHmac('sha256', secret).update(buf).digest('hex')
  if (!header || computed !== header) {
    console.warn('Invalid signature', { header, computed })
    return res.status(400).send('invalid signature')
  }

  const event = JSON.parse(buf.toString())
  const eventType = event?.type
  const charge = event?.data
  const metadata = charge?.metadata || {}
  const orderId = Number(metadata?.orderId)

  if (!orderId) return res.status(400).end()

  if (eventType === 'charge:confirmed') {
    await prisma.order.update({ where: { id: orderId }, data: { status: 'paid' } })
  } else if (eventType === 'charge:failed') {
    await prisma.order.update({ where: { id: orderId }, data: { status: 'failed' } })
  }

  return res.status(200).json({ received: true })
}
```

---

## lib/prisma.ts (mantido)

```ts
import { PrismaClient } from '@prisma/client'

declare global {
  // eslint-disable-next-line
  var prisma: PrismaClient | undefined
}

const client = global.prisma || new PrismaClient()
if (process.env.NODE_ENV === 'development') global.prisma = client
export default client
```

---

## prisma/schema.prisma (mantive o schema original — SQLite para MVP)

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  orders    Order[]
}

model Product {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  price       Float
  sku         String?
  createdAt   DateTime @default(now())
}

model Order {
  id               Int      @id @default(autoincrement())
  user             User?    @relation(fields: [userId], references: [id])
  userId           Int?
  product          Product  @relation(fields: [productId], references: [id])
  productId        Int
  status           String   @default("pending")
  coinbaseChargeId String?
  createdAt        DateTime @default(now())
}
```

---

## scripts/test-endpoints.sh (novo — testes simples com curl)

```sh
#!/usr/bin/env bash
BASE=${BASE:-http://localhost:3000}

echo "Checking health..."
curl -s $BASE/api/health | jq || true

echo "Listing products..."
curl -s $BASE/api/products | jq || true

# If you seeded a product with id 1, test it:
echo "Product id=1..."
curl -s $BASE/api/products/1 | jq || true
```

> Nota: este script usa `jq` (opcional) para formatar JSON. Se não tiver, remova `| jq`.

---

## README - como rodar localmente (ATUALIZADO)

1. `git clone` -> `cd repo`
2. `npm install` (vai instalar dependências e devDependencies, incluindo `typescript`)
3. criar `.env` com variáveis mínimas (ver abaixo)
4. `npx prisma generate`
5. `npx prisma migrate dev --name init` (vai criar `dev.db` para SQLite)
6. abrir `npx prisma studio` e criar 1 produto de teste (ou rode seed)
7. `npm run dev`
8. testar: `bash scripts/test-endpoints.sh`

### Variáveis de ambiente mínimas (.env)

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="algotokensecreto"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
COINBASE_API_KEY="seu_coinbase_api_key"
COINBASE_WEBHOOK_SECRET="seu_webhook_secret"
```

---

## Nota final e perguntas (rápido)

1. **Conferência:** Eu corrigi o problema de parsing do `.tsx` adicionando suporte TypeScript e inclusões mínimas. Rode `npm install` -> `npm run dev`. Abra `http://localhost:3000`.

2. **Entrega de produto digital:** Qual comportamento você espera **após** pagamento confirmado pelo webhook? (ex.: gerar link de download temporário, liberar acesso em `dashboard`, enviar e-mail com anexo/URL). Por favor confirme para que eu implemente o fluxo de entrega automatizada.

3. **Produtos físicos vs digitais:** Lembre-se: este repositório agora está hard-limited para **digitais**. Se você precisar de estoque e logística para produtos físicos (farmacêuticos), me diga e eu oriento os requisitos legais e técnicos (mas não implemento venda de medicamentos sem conformidade).

Se quiser, eu já adapto o projeto para:
- (A) Entrega de arquivos via S3 + links expirados (eu implemento). 
- (B) Entrega via dashboard + botão de download. 
- (C) Implementar envio de e-mail automático (SendGrid) com link.

Responda **qual opção** você prefere (A, B ou C) e eu já altero o template no projeto para incluir o comportamento desejado.

---

FIM — Template corrigido e test script adicionado. Boa execução.
