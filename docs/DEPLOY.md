# Guia de Deploy - CI/CD com GitHub Actions

Este guia explica como configurar deploy automático via GitHub Actions.

## Visão Geral

O deploy automático permite que você:
- Faça push para o branch `main` no GitHub
- GitHub Actions automaticamente faz deploy no servidor Hetzner
- Zero downtime (ou mínimo possível)
- Rollback fácil se algo der errado

## 1. Pré-requisitos

- Aplicação já instalada no servidor (veja [INSTALACAO.md](INSTALACAO.md))
- Repositório no GitHub
- Acesso SSH ao servidor

## 2. Configurar SSH para GitHub Actions

### 2.1 Gerar chave SSH (no seu computador local)

```bash
# Gerar nova chave SSH
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_actions_key

# Isso cria dois arquivos:
# - github_actions_key (privada)
# - github_actions_key.pub (pública)
```

### 2.2 Adicionar chave pública no servidor

```bash
# Copiar conteúdo da chave pública
cat ~/.ssh/github_actions_key.pub

# Conectar no servidor
ssh root@SEU_IP

# Adicionar a chave no authorized_keys
nano ~/.ssh/authorized_keys
# Cole a chave pública no final do arquivo
# Salve e saia (Ctrl+X, Y, Enter)
```

### 2.3 Testar conexão

```bash
# No seu computador local
ssh -i ~/.ssh/github_actions_key root@SEU_IP

# Se conectar com sucesso, está correto!
```

## 3. Configurar Secrets no GitHub

### 3.1 Acessar configurações do repositório

1. Vá para seu repositório no GitHub
2. Clique em **Settings**
3. No menu lateral, clique em **Secrets and variables** > **Actions**
4. Clique em **New repository secret**

### 3.2 Adicionar secrets necessários

#### SSH_PRIVATE_KEY

```bash
# Copiar conteúdo da chave privada
cat ~/.ssh/github_actions_key
```

- Name: `SSH_PRIVATE_KEY`
- Value: Cole todo o conteúdo (incluindo BEGIN e END)

#### SERVER_IP

- Name: `SERVER_IP`
- Value: `IP_DO_SEU_SERVIDOR` (ex: `123.45.67.89`)

#### SERVER_USER

- Name: `SERVER_USER`
- Value: `root` (ou outro usuário SSH)

#### PROJECT_PATH

- Name: `PROJECT_PATH`
- Value: `/root/apps/django-react-app` (caminho no servidor)

### 3.3 Verificar secrets configurados

Você deve ter 4 secrets:
- ✓ SSH_PRIVATE_KEY
- ✓ SERVER_IP
- ✓ SERVER_USER
- ✓ PROJECT_PATH

## 4. Workflow do GitHub Actions

O arquivo `.github/workflows/deploy.yml` já está configurado e faz:

1. Checkout do código
2. Conecta via SSH no servidor
3. Pull das alterações
4. Rebuild dos containers
5. Executa migrations
6. Coleta arquivos estáticos
7. Verifica saúde da aplicação

## 5. Fazer Deploy

### 5.1 Deploy automático

```bash
# No seu computador local
git add .
git commit -m "Deploy: nova funcionalidade"
git push origin main
```

### 5.2 Acompanhar deploy

1. Vá para GitHub > **Actions**
2. Veja o workflow em execução
3. Clique no workflow para ver logs detalhados

### 5.3 Deploy manual

Você também pode executar o deploy manualmente:

1. Vá para **Actions** no GitHub
2. Selecione **Deploy to Hetzner**
3. Clique em **Run workflow**
4. Escolha o branch
5. Clique em **Run workflow**

## 6. Deploy Manual (sem GitHub Actions)

Se preferir fazer deploy manual via SSH:

```bash
# Conectar no servidor
ssh root@SEU_IP

# Navegar para o projeto
cd /root/apps/django-react-app

# Pull das alterações
git pull origin main

# Rebuild e restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Migrations e static
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py collectstatic --noinput

# Verificar status
docker-compose ps
docker-compose logs -f
```

## 7. Estratégias de Deploy

### 7.1 Deploy Simples (atual)

- Para containers
- Rebuild
- Inicia novamente
- **Downtime**: 30-60 segundos

### 7.2 Deploy Blue-Green (avançado)

Para zero downtime, considere:

```yaml
# docker-compose.prod.yml
services:
  backend_blue:
    # ...
  backend_green:
    # ...
  nginx:
    # alterna entre blue e green
```

### 7.3 Deploy com health checks

O workflow atual já faz health check após deploy:

```bash
curl -f http://SEU_IP/api/health/ || exit 1
```

## 8. Rollback

Se algo der errado após deploy:

### 8.1 Rollback via Git

```bash
# No servidor
cd /root/apps/django-react-app

# Ver commits recentes
git log --oneline -5

# Voltar para commit anterior
git reset --hard COMMIT_HASH

# Rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### 8.2 Rollback de database

Se fez migration problemática:

```bash
# Ver migrations aplicadas
docker-compose exec backend python manage.py showmigrations

# Reverter migration
docker-compose exec backend python manage.py migrate app_name migration_anterior
```

### 8.3 Restaurar backup

```bash
# Parar containers
docker-compose down

# Restaurar banco
docker-compose up -d db
docker-compose exec -T db psql -U django_user django_db < backup.sql

# Iniciar tudo
docker-compose up -d
```

## 9. Monitoramento Pós-Deploy

### 9.1 Verificar logs

```bash
# Logs em tempo real
docker-compose logs -f

# Logs de um serviço
docker-compose logs -f backend

# Últimas 100 linhas
docker-compose logs --tail=100 backend
```

### 9.2 Verificar containers

```bash
# Status dos containers
docker-compose ps

# Recursos utilizados
docker stats

# Health dos containers
docker inspect CONTAINER_ID | grep -i health
```

### 9.3 Verificar aplicação

```bash
# Health check
curl http://seudominio.com/api/health/

# Testar API
curl http://seudominio.com/api/tasks/

# Ver headers de segurança
curl -I https://seudominio.com
```

## 10. Boas Práticas

### 10.1 Antes de fazer deploy

- [ ] Testar localmente com `docker-compose`
- [ ] Executar testes automatizados
- [ ] Verificar migrations
- [ ] Revisar código
- [ ] Atualizar documentação se necessário

### 10.2 Durante deploy

- [ ] Acompanhar logs do GitHub Actions
- [ ] Verificar se todos os steps passaram
- [ ] Fazer health check manual
- [ ] Testar funcionalidades críticas

### 10.3 Após deploy

- [ ] Verificar logs no servidor
- [ ] Testar a aplicação no navegador
- [ ] Verificar métricas (se tiver)
- [ ] Comunicar time sobre deploy

### 10.4 Em caso de problema

- [ ] Verificar logs imediatamente
- [ ] Fazer rollback se necessário
- [ ] Documentar o problema
- [ ] Corrigir e testar antes de novo deploy

## 11. Deploys Específicos

### 11.1 Deploy apenas do Frontend

```bash
# No servidor
docker-compose build frontend
docker-compose up -d frontend
docker-compose restart nginx
```

### 11.2 Deploy apenas do Backend

```bash
# No servidor
docker-compose build backend
docker-compose up -d backend
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py collectstatic --noinput
```

### 11.3 Deploy de hotfix

```bash
# Branch de hotfix
git checkout -b hotfix/critical-bug
# Fazer correção
git commit -m "Hotfix: corrige bug crítico"
git push origin hotfix/critical-bug

# No servidor (deploy manual imediato)
ssh root@SEU_IP
cd /root/apps/django-react-app
git fetch
git checkout hotfix/critical-bug
git pull
docker-compose restart backend
```

## 12. Troubleshooting

### Deploy falha no health check

```bash
# Verificar se API está respondendo
curl -v http://SEU_IP/api/health/

# Ver logs do backend
docker-compose logs backend

# Reiniciar se necessário
docker-compose restart backend
```

### Erro de permissão SSH

```bash
# Verificar chave SSH no servidor
cat ~/.ssh/authorized_keys

# Verificar permissões
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

### Migrations falham

```bash
# Ver qual migration está falhando
docker-compose exec backend python manage.py showmigrations

# Forçar migration
docker-compose exec backend python manage.py migrate --fake app_name migration_name
```

### Container não inicia após deploy

```bash
# Ver logs detalhados
docker-compose logs --tail=100 backend

# Verificar se .env está correto
cat .env

# Rebuild completo
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

## 13. Configurações Avançadas

### 13.1 Deploy em múltiplos ambientes

```yaml
# .github/workflows/deploy.yml
on:
  push:
    branches:
      - main      # produção
      - staging   # homologação
      - develop   # desenvolvimento
```

### 13.2 Notificações de deploy

Adicione notificações no workflow:

```yaml
- name: Notify Slack
  if: always()
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    text: Deploy ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

### 13.3 Deploy com testes

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Run tests
        run: docker-compose run backend python manage.py test

  deploy:
    needs: test  # Só faz deploy se testes passarem
    runs-on: ubuntu-latest
    # ...
```

## Checklist de Deploy

- [ ] Secrets do GitHub configurados
- [ ] SSH funcionando
- [ ] Workflow testado
- [ ] Health check configurado
- [ ] Estratégia de rollback definida
- [ ] Monitoramento configurado
- [ ] Documentação atualizada

Pronto! Agora você tem deploy automático! 🚀
