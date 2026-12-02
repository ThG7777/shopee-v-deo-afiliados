# Shopee Vídeo Afiliados

A ideia é criar uma ferramenta que, diariamente, crie vídeos curtos de 20 produtos por dia (um vídeo por produto), dos produtos mais vendidos da Shopee, para postar na Shopee Vídeo e faturar como afiliado. Não vendo com estoque próprio, é só anúncio como afiliado. A ideia é preencher os dados necessários, criar um pequeno vídeo do produto com algumas fotos na sequência (12 segundos acho que seria o ideal), colocar as hashtags no campo necessário e vincular o produto ao vídeo. Tem que marcar a opção de conteúdo criado por IA. Não precisa curtir nem favoritar o produto.

Decisões já tomadas:
- Fonte dos produtos: Shopee Brasil, pela API de Afiliados da Shopee (já tenho AppID e Secret; peça a senha pelo formulário seguro de segredos, nunca no chat). Os produtos mais vendidos em geral, não só da minha loja.
- Seleção: foco no que dá mais resultado. 16 produtos por dia por uma pontuação que combina receita estimada por venda (preço × comissão), volume de vendas e avaliação mínima de 4,7. Mais 4 produtos "em alta": guardar snapshots diários das vendas e detectar os produtos com vendas acelerando, para pegar possíveis hypes.
- Categorias diferentes, mix inicial por dia: 5 Casa/Decoração, 3 Eletrodomésticos, 3 Beleza, 3 Moda Feminina, 2 Pet, 2 Auto/Moto, 2 Saúde. Faixa de preço R$ 30–150. Não repetir produto por 14 dias. Essas regras são hipóteses iniciais, ajustáveis.
- Vídeo: só fotos com certo nível de edição (nada de vídeo de IA, para economizar): zoom/deslize nas fotos, cortes frequentes, preço e benefícios em texto animado, fundo desfocado e música, alternando 3–4 modelos para não ficar repetitivo. Vertical, cerca de 12 segundos.
- Custo mínimo: renderizar os vídeos no próprio navegador durante a revisão, sem serviço pago de renderização.
- Publicação: não tenho CNPJ, então não há acesso à Shopee Open Platform e não haverá publicação automática. A ferramenta prepara tudo e eu posto manualmente. Fila de aprovação que funcione bem no celular e no notebook (quero poder postar pelos dois), com cada item tendo: baixar vídeo, copiar legenda + hashtags, produto/link de afiliado para vincular e horário sugerido (distribuir as postagens entre manhã, almoço e noite).
- Acompanhar resultados: links de afiliado com sub-IDs para medir as conversões por produto, categoria, modelo de vídeo e horário, e usar isso para ajustar a seleção.

Construa um app real e funcional, não um protótipo clicável.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/38825497-5cbe-4935-a12b-10b0e13333a9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
