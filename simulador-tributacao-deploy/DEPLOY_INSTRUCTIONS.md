# 📋 Instruções de Deploy no Render

Siga estes passos para colocar seu simulador de tributação online com um link permanente e gratuito.

## ✅ Pré-requisitos

1. **Conta no GitHub** (gratuita em https://github.com)
2. **Conta no Render** (gratuita em https://render.com)
3. **Este código** já preparado para deploy

## 🔧 Passo 1: Criar Repositório no GitHub

### 1.1 Criar novo repositório
- Acesse https://github.com/new
- **Repository name:** `simulador-tributacao` (ou outro nome)
- **Description:** Simulador de Tributação Mínima (PL 1.087/2025)
- Escolha **Public** (para que o Render possa acessar)
- Clique em "Create repository"

### 1.2 Fazer Push do Código
No seu terminal/cmd, execute:

```bash
cd /caminho/para/simulador-tributacao-deploy

# Configurar o repositório remoto
git remote add origin https://github.com/SEU_USUARIO/simulador-tributacao.git
git branch -M main
git push -u origin main
```

Substitua `SEU_USUARIO` pelo seu usuário do GitHub.

**Resultado esperado:** Seu código aparecerá em https://github.com/SEU_USUARIO/simulador-tributacao

---

## 🚀 Passo 2: Deploy no Render

### 2.1 Conectar Render ao GitHub
1. Acesse https://dashboard.render.com
2. Clique em "New +" (canto superior direito)
3. Selecione "Web Service"
4. Clique em "Connect a repository"
5. Autorize o Render a acessar sua conta GitHub
6. Selecione o repositório `simulador-tributacao`

### 2.2 Configurar o Deploy
Preencha os campos conforme abaixo:

| Campo | Valor |
|-------|-------|
| **Name** | `simulador-tributacao` |
| **Environment** | `Node` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm run preview` |
| **Plan** | `Free` ✅ |

### 2.3 Variáveis de Ambiente (Opcional)
Se você tiver uma chave Gemini API:
- Clique em "Add Environment Variable"
- **Key:** `GEMINI_API_KEY`
- **Value:** Sua chave API

Se não tiver, deixe em branco (a app funcionará normalmente).

### 2.4 Iniciar Deploy
1. Clique em "Create Web Service"
2. Aguarde o build completar (leva ~2-3 minutos)
3. Você verá uma mensagem: "Your service is live!"

---

## 🎉 Seu Link Permanente

Após o deploy, você receberá um link como:

```
https://simulador-tributacao.onrender.com
```

**Características:**
- ✅ **Permanente** - O link nunca expira
- ✅ **Gratuito** - Sem custo algum
- ✅ **Sem Billing** - Não requer cartão de crédito
- ✅ **Público** - Compartilhe com qualquer pessoa

---

## 📱 Compartilhar com Usuários

Envie este link para seus usuários:

```
https://simulador-tributacao.onrender.com
```

Eles podem:
- Abrir no navegador (desktop, tablet ou celular)
- Usar imediatamente, sem download
- Fazer simulações de tributação mínima
- Compartilhar o resultado (copiar/colar)

---

## 🔄 Atualizar o App

Se você fizer alterações no código:

1. Faça as mudanças localmente
2. Commit e push para GitHub:
   ```bash
   git add .
   git commit -m "Descrição da mudança"
   git push
   ```
3. O Render detectará automaticamente e fará o deploy
4. Seu app será atualizado em ~2-3 minutos

---

## ❓ Troubleshooting

### "Build failed"
- Verifique se o `package.json` está correto
- Certifique-se de que o repositório é público

### "Service is not responding"
- Aguarde 5 minutos (primeiro deploy pode ser lento)
- Recarregue a página

### "Cannot find module"
- Verifique se todos os arquivos foram commitados
- Execute `npm install` localmente para testar

---

## 📞 Suporte

Para dúvidas sobre o Render, visite: https://render.com/docs

Para dúvidas sobre o app, verifique o `README.md`

---

**Pronto! Seu simulador está online! 🎉**
