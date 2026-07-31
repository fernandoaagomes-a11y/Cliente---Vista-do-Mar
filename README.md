# Guia do Hospede

Pagina de boas-vindas para hospedes de uma unidade de temporada: Wi-Fi, regras
da casa, contatos de emergencia, informacoes do predio, hospitais proximos e
recomendacoes de lugares por perto. Disponivel em Portugues, Ingles e Espanhol.
Inclui um painel `/admin` protegido por senha para editar tudo sem mexer em codigo.

## Rodando localmente

1. Instale as dependencias:
   ```
   npm install
   ```
2. Copie o arquivo `.env.example` para `.env` e defina sua senha de admin:
   ```
   cp .env.example .env
   ```
3. Inicie o servidor:
   ```
   npm start
   ```
4. Acesse:
   - Pagina do hospede: http://localhost:3000
   - Painel de admin: http://localhost:3000/admin

Na primeira execucao, o arquivo de dados (`data/site.json`) e criado automaticamente
com um conteudo de exemplo, que voce deve editar pelo painel de admin.

## Publicando no GitHub

```
git init
git add .
git commit -m "Primeira versao do Guia do Hospede"
git branch -M main
git remote add origin <URL_DO_SEU_REPOSITORIO>
git push -u origin main
```

O arquivo `.gitignore` ja garante que `node_modules/`, `.env` e o banco de
dados local nao sejam enviados ao GitHub.

## Deploy (Render ou Railway)

Ambos se conectam direto ao seu repositorio GitHub e fazem deploy automatico
a cada push.

1. Crie uma conta e um novo servico "Web Service" (Render) ou "Project"
   (Railway), apontando para o seu repositorio no GitHub.
2. Configure:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
3. Defina as variaveis de ambiente no painel do servico:
   - `ADMIN_PASSWORD` = sua senha de administrador
   - `SESSION_SECRET` = um texto aleatorio longo
4. Depois do deploy, acesse a URL publica gerada pelo servico. O painel fica
   em `/admin`.

### Sobre a persistencia dos dados

Nos planos gratuitos do Render e do Railway, o sistema de arquivos e
temporario: a cada novo deploy (por exemplo, apos um `git push` com alteracoes
de codigo), o arquivo `data/site.json` pode ser recriado do zero, apagando o
conteudo que voce cadastrou pelo admin. Editar o conteudo pelo `/admin` no dia
a dia (sem fazer novos deploys de codigo) nao tem esse problema.

Se isso for um problema para o seu uso, a solucao e habilitar um **disco
persistente** para o servico (geralmente disponivel em planos pagos de baixo
custo), apontando a pasta `data/` para esse disco.

## Estrutura do projeto

```
guia-do-hospede/
├── package.json       # dependencias e scripts
├── .env.example         # modelo de variaveis de ambiente
├── server.js             # servidor Express e rotas da API
├── db.js                  # leitura/escrita do arquivo de dados e dados de exemplo
├── data/site.json            # dados do site em JSON (criado automaticamente)
└── public/
    ├── index.html            # pagina publica do hospede
    ├── admin.html              # painel de administracao
    ├── style.css                # estilos compartilhados
    ├── script.js                 # logica da pagina publica (idiomas)
    └── admin.js                    # logica do painel de admin (login e formularios)
```
