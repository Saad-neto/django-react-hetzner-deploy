# Guia de Manutenção

Este guia cobre as operações do dia a dia para manter a aplicação rodando.

## Comandos Básicos

### Verificar status dos containers

```bash
# Ver todos os containers
docker-compose ps

# Ver recursos utilizados
docker stats

# Ver logs em tempo real
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
```

### Reiniciar serviços

```bash
# Reiniciar todos os serviços
docker-compose restart

# Reiniciar um serviço específico
docker-compose restart backend
docker-compose restart nginx

# Parar todos os serviços
docker-compose down

# Iniciar todos os serviços
docker-compose up -d
```

### Executar comandos Django

```bash
# Shell Django
docker-compose exec backend python manage.py shell

# Criar superusuário
docker-compose exec backend python manage.py createsuperuser

# Executar migrations
docker-compose exec backend python manage.py migrate

# Criar migrations
docker-compose exec backend python manage.py makemigrations

# Coletar arquivos estáticos
docker-compose exec backend python manage.py collectstatic --noinput

# Limpar sessões expiradas
docker-compose exec backend python manage.py clearsessions
```

## Backups

### Backup do banco de dados

#### Backup manual

```bash
# Criar diretório de backups
mkdir -p ~/backups

# Fazer backup
docker-compose exec db pg_dump -U django_user django_db > ~/backups/backup_$(date +%Y%m%d_%H%M%S).sql

# Compactar backup
gzip ~/backups/backup_$(date +%Y%m%d_%H%M%S).sql
```

#### Backup automático

Criar script de backup:

```bash
# Criar arquivo
nano ~/backup.sh
```

Adicionar conteúdo:

```bash
#!/bin/bash

# Configurações
BACKUP_DIR="/root/backups"
PROJECT_DIR="/root/apps/django-react-app"
DATE=$(date +%Y%m%d_%H%M%S)
KEEP_DAYS=7

# Criar diretório se não existir
mkdir -p $BACKUP_DIR

# Backup do banco
cd $PROJECT_DIR
docker-compose exec -T db pg_dump -U django_user django_db | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup dos arquivos de mídia (se não usar R2)
# tar -czf $BACKUP_DIR/media_$DATE.tar.gz backend/mediafiles/

# Remover backups antigos
find $BACKUP_DIR -name "*.sql.gz" -mtime +$KEEP_DAYS -delete

echo "Backup concluído: $DATE"
```

Dar permissão e testar:

```bash
chmod +x ~/backup.sh
~/backup.sh
```

Agendar backup automático:

```bash
# Editar crontab
crontab -e

# Adicionar linha (backup diário às 2h da manhã)
0 2 * * * /root/backup.sh >> /root/backup.log 2>&1
```

### Restaurar backup

```bash
# Parar o backend
docker-compose stop backend

# Restaurar banco
gunzip < ~/backups/backup_20240101_020000.sql.gz | docker-compose exec -T db psql -U django_user django_db

# Reiniciar serviços
docker-compose start backend
```

## Logs e Monitoramento

### Visualizar logs

```bash
# Logs de todos os serviços
docker-compose logs -f

# Logs do backend
docker-compose logs -f backend

# Logs do nginx
docker-compose logs -f nginx

# Últimas 100 linhas
docker-compose logs --tail=100 backend

# Logs desde um horário específico
docker-compose logs --since 2024-01-01T10:00:00 backend
```

### Rotação de logs

Docker gerencia logs automaticamente, mas você pode configurar:

```bash
# Editar docker-compose.yml
nano docker-compose.yml
```

Adicionar em cada serviço:

```yaml
services:
  backend:
    # ...
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

### Limpar logs antigos

```bash
# Limpar logs de todos os containers
docker-compose down
docker system prune -a --volumes

# Limpar logs de um container específico
truncate -s 0 $(docker inspect --format='{{.LogPath}}' CONTAINER_ID)
```

## Atualizações

### Atualizar dependências Python

```bash
# Editar requirements.txt
nano backend/requirements.txt

# Rebuild
docker-compose build backend
docker-compose up -d backend
```

### Atualizar dependências Node

```bash
# Editar package.json
nano frontend/package.json

# Rebuild
docker-compose build frontend
docker-compose up -d frontend
```

### Atualizar Django

```bash
# Atualizar no requirements.txt
Django==5.1  # nova versão

# Rebuild e testar
docker-compose build backend
docker-compose up -d backend

# Verificar logs
docker-compose logs -f backend
```

### Atualizar React

```bash
# No diretório frontend (local)
npm update react react-dom

# Commit e push
git add frontend/package.json frontend/package-lock.json
git commit -m "Update React"
git push

# Deploy automático via GitHub Actions
```

## Segurança

### Atualizar sistema operacional

```bash
# Atualizar pacotes
apt update && apt upgrade -y

# Reiniciar se necessário
reboot
```

### Verificar portas abertas

```bash
# Ver portas em uso
netstat -tulpn

# Ver regras do firewall
ufw status verbose
```

### Atualizar certificado SSL

```bash
# Renovar certificado manualmente
docker-compose run --rm certbot renew

# Reiniciar nginx
docker-compose restart nginx

# Verificar renovação automática
crontab -l
```

### Verificar vulnerabilidades

```bash
# Verificar imagens Docker
docker scan django-react-app_backend

# Verificar dependências Python
docker-compose exec backend pip list --outdated

# Verificar dependências Node
docker-compose run --rm frontend npm audit
```

## Performance

### Monitorar recursos

```bash
# Ver uso de CPU e memória
docker stats

# Ver uso de disco
df -h

# Ver processos
docker-compose top
```

### Otimizar banco de dados

```bash
# Vacuum do PostgreSQL
docker-compose exec db vacuumdb -U django_user -d django_db -z

# Ver tamanho do banco
docker-compose exec db psql -U django_user -d django_db -c "SELECT pg_size_pretty(pg_database_size('django_db'));"

# Ver tamanho das tabelas
docker-compose exec db psql -U django_user -d django_db -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) FROM pg_tables WHERE schemaname = 'public' ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;"
```

### Limpar arquivos temporários

```bash
# Limpar cache do Django
docker-compose exec backend python manage.py clear_cache

# Limpar sessões expiradas
docker-compose exec backend python manage.py clearsessions

# Limpar containers parados
docker container prune -f

# Limpar imagens não utilizadas
docker image prune -a -f
```

## Troubleshooting Comum

### Container não inicia

```bash
# Ver erro
docker-compose logs CONTAINER_NAME

# Rebuild forçado
docker-compose build --no-cache CONTAINER_NAME
docker-compose up -d CONTAINER_NAME
```

### Erro 502 Bad Gateway

```bash
# Verificar backend
docker-compose ps backend
docker-compose logs backend

# Reiniciar backend
docker-compose restart backend

# Verificar conexão
docker-compose exec nginx curl http://backend:8000/api/health/
```

### Banco de dados não conecta

```bash
# Verificar se está rodando
docker-compose ps db

# Ver logs
docker-compose logs db

# Testar conexão
docker-compose exec backend python manage.py dbshell

# Reiniciar
docker-compose restart db
```

### Disco cheio

```bash
# Ver uso
df -h

# Limpar logs Docker
docker system prune -a --volumes

# Limpar backups antigos
find ~/backups -mtime +30 -delete

# Limpar arquivos temporários
apt clean
apt autoremove
```

### Lentidão

```bash
# Ver recursos
docker stats

# Ver processos
top

# Ver conexões de rede
netstat -an | grep ESTABLISHED | wc -l

# Ver logs de erro
docker-compose logs --tail=100 backend | grep ERROR
```

## Manutenção Preventiva

### Checklist semanal

- [ ] Verificar logs de erro
- [ ] Verificar uso de disco
- [ ] Verificar containers em execução
- [ ] Testar aplicação no navegador
- [ ] Verificar backups

### Checklist mensal

- [ ] Atualizar sistema operacional
- [ ] Atualizar dependências (se necessário)
- [ ] Verificar certificado SSL (expira em 90 dias)
- [ ] Revisar logs de segurança
- [ ] Testar restauração de backup
- [ ] Limpar arquivos temporários
- [ ] Otimizar banco de dados

### Checklist trimestral

- [ ] Revisar configurações de segurança
- [ ] Atualizar documentação
- [ ] Revisar custos de infraestrutura
- [ ] Testar plano de disaster recovery
- [ ] Atualizar dependências principais

## Scripts Úteis

### Script de health check

```bash
#!/bin/bash
# ~/healthcheck.sh

echo "=== Health Check $(date) ==="

# Verificar containers
echo "Containers:"
docker-compose ps

# Verificar API
echo -e "\nAPI Status:"
curl -s http://localhost/api/health/ | jq

# Verificar disco
echo -e "\nDisk Usage:"
df -h | grep -v tmpfs

# Verificar memória
echo -e "\nMemory Usage:"
free -h

echo "=== End Health Check ==="
```

### Script de limpeza

```bash
#!/bin/bash
# ~/cleanup.sh

echo "Limpando sistema..."

# Docker
docker system prune -f
docker volume prune -f

# Apt
apt autoremove -y
apt clean

# Logs antigos
find /var/log -name "*.log" -mtime +30 -delete

# Backups antigos
find ~/backups -mtime +30 -delete

echo "Limpeza concluída!"
```

## Comandos de Emergência

### Reiniciar tudo

```bash
cd /root/apps/django-react-app
docker-compose down
docker-compose up -d
```

### Rollback completo

```bash
cd /root/apps/django-react-app
git log --oneline -5  # ver commits
git reset --hard COMMIT_HASH
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Modo manutenção

```bash
# Criar página de manutenção
echo "Site em manutenção" > /var/www/maintenance.html

# Parar aplicação
docker-compose stop backend frontend

# Configurar nginx para mostrar página
# (editar nginx conf)

# Quando terminar
docker-compose start backend frontend
```

## Contatos e Recursos

### Logs importantes

- Docker: `/var/lib/docker/`
- Nginx: `docker-compose logs nginx`
- Django: `docker-compose logs backend`
- PostgreSQL: `docker-compose logs db`

### Comandos rápidos

```bash
# Alias úteis (adicionar no ~/.bashrc)
alias dc='docker-compose'
alias dcl='docker-compose logs -f'
alias dcp='docker-compose ps'
alias dcr='docker-compose restart'
```

### Documentação

- [Django Docs](https://docs.djangoproject.com/)
- [React Docs](https://react.dev/)
- [Docker Docs](https://docs.docker.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Nginx Docs](https://nginx.org/en/docs/)

Mantenha este guia sempre atualizado conforme a aplicação evolui!
