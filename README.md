# Paraguai Price — Extensão Chrome (v5.1 — widget flutuante)

## O que mudou nessa versão

Antes: painel lateral (side panel), abria só quando clicava no ícone.
Agora: **widget flutuante estilo Cuponomia**, injetado em cima de qualquer
página que você visita.

- **Recolhido:** uma bolinha roxa 🛍️ flutuando no canto superior direito.
- **Expandido:** clica na bolinha → abre o card completo com todas as abas
  (Início, Produtos, Lojas, Relatório, Conversão), header roxo com botão de
  **recolher (−)** que volta pra bolinha sem perder nada.
- **Fechar de vez:** botão **×** no canto do card some com o widget até você
  clicar no ícone da extensão na barra do Chrome de novo.

## Instalar pra testar

1. `chrome://extensions` → ativa "Modo desenvolvedor" → "Carregar sem compactação" → escolhe a pasta `ext_pkg`
2. Abre qualquer site (ex: kabum.com.br) — a bolinha aparece sozinha no canto
3. Clica nela pra expandir

**Importante:** o content script só injeta em abas abertas *depois* de instalar/recarregar a extensão. Se já tinha uma aba aberta, dá F5 nela.

**Ícone na barra do Chrome** (clicar nele) = mostrar/ocultar o widget na aba atual. Não abre popup — ele manda uma mensagem pro widget que já tá na página.

## Testar sem abrir um site de verdade (preview isolado)

Cola isso na barra de endereço, trocando `<ID>` pelo ID que aparece no card
da extensão em `chrome://extensions`:
```
chrome-extension://<ID>/popup.html
```
Abre o app centralizado numa aba, sem precisar injetar em site nenhum — bom
pra iterar rápido no visual.

## Editar e recompilar

Fonte de verdade é `src/app.jsx` (o app em si), `src/content.jsx` (a lógica
da bolinha/card flutuante + shadow DOM) e `src/preview.jsx` (só pro preview
acima). Nunca edite os arquivos em `dist/` direto, eles são gerados.

```
npm install          # só na primeira vez
npm run build         # gera dist/content.js e dist/preview.js de novo
```

Depois recarrega a extensão em `chrome://extensions` (refresh no card) e dá F5 nas abas abertas.

### Por que Shadow DOM?

O widget é injetado dentro da página de terceiros (kabum, amazon, etc). Sem
isolamento, o CSS do app vazaria pro site e o CSS do site vazaria pro app.
Por isso ele monta tudo dentro de uma Shadow DOM (`attachShadow`) — o app
fica com sua própria "bolha" de estilos, imune ao que tem na página.

## Limite do plano grátis

Em `src/app.jsx`, procure:
```js
const FREE_LIMITS = { products:5, stores:5, links:5 };
```
Muda os números aí se quiser outro limite.

## Monetização

### 1. Links de afiliado
Cada preço já tem um campo "Link de compra". É aí que entra o link de afiliado
(Amazon Associates, parceiro Mercado Livre, etc.) — só colar o link com seu
ID de afiliado no lugar do link normal.

### 2. Ativar Premium (chave de licença)
Aba **Conversão → Plano** já tem os botões (vitalício / assinatura, ainda
placeholders) e o campo pra colar a chave.

Hoje a validação de chave tá em **modo demo**: qualquer texto no formato
`PP-XXXXXX` libera o Premium local. Isso é só pra testar a interface — não
segura contra ninguém, é só pra você ver o fluxo funcionando.

Pra vender de verdade:

1. Cria uma conta em [gumroad.com](https://gumroad.com) (ou Stripe Payment Links / Paddle — Gumroad é o mais simples pra pagamento único + licença).
2. Cria dois produtos: um "Vitalício" (pagamento único) e um "Mensal" (assinatura). Ativa "Generate a unique license key per sale" nas configurações do produto.
3. Copia o **permalink** do produto e cola em `src/app.jsx`:
   ```js
   const GUMROAD_PRODUCT_PERMALINK = "seu-permalink-aqui";
   ```
4. Troca os dois links placeholder (`href="#"`) no `PlanSection` pelos links reais de checkout do Gumroad.
5. Roda `npm run build` de novo.

A partir daí, quando o usuário colar a chave que recebeu por e-mail do Gumroad,
a extensão chama a API de verificação (`api.gumroad.com/v2/licenses/verify`)
de verdade e só libera o Premium se a chave for válida.

**Sobre os dois planos (vitalício vs. mensal):** hoje o código trata os dois
tipos de chave exatamente igual (qualquer chave válida vira `isPro:true`, sem
distinção de recursos extras). Se quiser diferenciar features "premium
mensal" vs "vitalício simples", dá pra guardar o tipo de plano junto com a
chave e condicionar features específicas no `TierContext` — isso fica pro
próximo refinamento, como combinamos.

## O que foi removido do v4.0

- Login Google / sincronização com Google Drive — tirado pra simplificar
  (extensão não tem esse tipo de OAuth fácil, e ia contra o pedido de "sem
  manutenção constante"). Dados agora ficam só no `chrome.storage.local`
  daquele navegador/perfil.
- Painel lateral (side panel) — trocado pelo widget flutuante nessa versão.
