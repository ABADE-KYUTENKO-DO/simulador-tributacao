# Simulador de Tributação Mínima (PL 1.087/2025)

Aplicação web para simular o impacto dos Artigos 16-A e 16-B da Lei nº 9.250/95 sobre a tributação de altas rendas.

## 🚀 Deploy no Render (Gratuito)

### Pré-requisitos
- Conta no [Render](https://render.com) (gratuita)
- Repositório GitHub com este código

### Passo a Passo

1. **Fazer Push do Código para GitHub**
   ```bash
   git add .
   git commit -m "Initial commit: Simulador Tributação Mínima"
   git branch -M main
   git remote add origin https://github.com/seu-usuario/simulador-tributacao.git
   git push -u origin main
   ```

2. **Acessar o Render Dashboard**
   - Acesse https://dashboard.render.com
   - Clique em "New +" → "Web Service"

3. **Conectar Repositório GitHub**
   - Selecione "Connect a repository"
   - Autorize o Render a acessar sua conta GitHub
   - Selecione o repositório `simulador-tributacao`

4. **Configurar o Deploy**
   - **Name:** `simulador-tributacao` (ou outro nome desejado)
   - **Environment:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run preview`
   - **Plan:** Free (gratuito)

5. **Variáveis de Ambiente (Opcional)**
   - Se você tiver uma chave Gemini API, adicione em "Environment":
     - **Key:** `GEMINI_API_KEY`
     - **Value:** Sua chave API

6. **Deploy**
   - Clique em "Create Web Service"
   - Aguarde o build completar (~2-3 minutos)
   - Seu app estará disponível em: `https://seu-app-nome.onrender.com`

### ✅ Link Permanente e Gratuito
- O domínio `seu-app-nome.onrender.com` é **permanente**
- **Sem custo** (tier gratuito do Render)
- Sem necessidade de billing
- Compartilhe o link com qualquer pessoa!

## 🏃 Rodar Localmente

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### Instalação e Execução
```bash
npm install
npm run dev
```

A aplicação abrirá em `http://localhost:3000`

## 📋 Funcionalidades

- ✅ Cálculo do Imposto Mínimo Bruto (Art. 16-A)
- ✅ Cálculo do Redutor Art. 16-B para PJs
- ✅ Suporte a múltiplas Pessoas Jurídicas
- ✅ Diferentes setores (Geral, Financeiro I, Financeiro II)
- ✅ Cálculo de deduções e retenções
- ✅ Interface responsiva e intuitiva

## ⚠️ Disclaimer

Esta simulação é meramente ilustrativa e não substitui a apuração oficial nem consultoria profissional. Baseado no PL 1.087/2025.

## 📝 Licença

Livre para uso pessoal e profissional.
