# Guia de Instalação - Hetzner Cloud

Este guia detalha o processo completo de instalação da aplicação Django + React em um servidor Hetzner Cloud.

## 1. Criar Servidor na Hetzner

### 1.1 Acessar Hetzner Cloud Console

1. Acesse [console.hetzner.cloud](https://console.hetzner.cloud)
2. Faça login ou crie uma conta
3. Clique em **New Project** ou selecione um projeto existente

### 1.2 Criar um novo servidor

1. Clique em **Add Server**
2. Configurações recomendadas:
   - **Location**: Nuremberg ou Helsinki (mais próximo do Brasil)
   - **Image**: Ubuntu 22.04
   - **Type**: CX21 (2 vCPU, 4GB RAM) - adequado para começar
   - **Networking**: IPv4 + IPv6
   - **SSH Keys**: Adicione sua chave SSH pública
   - **Name**: django-react-app (ou outro nome)

3. Clique em **Create & Buy now**

4. Aguarde a criação (1-2 minutos)

5. Anote o **IP do servidor** mostrado no painel

## 2. Configuração Inicial do Servidor

### 2.1 Conectar via SSH

```bash
ssh root@SEU_IP_DO_SERVIDOR
```

### 2.2 Atualizar o sistema

```bash
apt update && apt upgrade -y
```

### 2.3 Configurar firewall

```bash
# Instalar UFW
apt install ufw -y

# Permitir SSH (IMPORTANTE: faça isso antes de habilitar o firewall)
ufw allow 22/tcp

# Permitir HTTP e HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Habilitar firewall
ufw --force enable

# Verificar status
ufw status
```

### 2.4 Instalar Docker

```bash
# Remover versões antigas (se existirem)
apt remove docker docker-engine docker.io containerd runc

# Instalar dependências
apt install -y apt-transport-https ca-certificates curl software-properties-common

# Adicionar chave GPG do Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Adicionar repositório
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

# Atualizar e instalar Docker
apt update
apt install -y docker-ce docker-ce-cli containerd.io

# Verificar instalação
docker --version
```

### 2.5 Instalar Docker Compose

```bash
# Baixar Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Dar permissão de execução
chmod +x /usr/local/bin/docker-compose

# Verificar instalação
docker-compose --version
```

### 2.6 Instalar Git

```bash
apt install git -y
git --version
```

## 3. Configurar Domínio

### 3.1 Apontar domínio para o servidor

No seu provedor de domínio (Registro.br, GoDaddy, etc):

1. Adicione um registro **A**:
   - Nome: `@` (ou deixe vazio)
   - Tipo: `A`
   - Valor: `IP_DO_SEU_SERVIDOR`
   - TTL: `3600`

2. Adicione um registro **A** para www:
   - Nome: `www`
   - Tipo: `A`
   - Valor: `IP_DO_SEU_SERVIDOR`
   - TTL: `3600`

3. Aguarde a propagação DNS (pode levar até 48h, geralmente 15-30 min)

### 3.2 Verificar propagação DNS

```bash
# No seu computador local
nslookup seudominio.com
# ou
dig seudominio.com
```

## 4. Clonar o Projeto

```bash
# Criar diretório para aplicações
mkdir -p /root/apps
cd /root/apps

# Clonar repositório
git clone https://github.com/seu-usuario/seu-repositorio.git django-react-app
cd django-react-app
```

## 5. Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar variáveis
nano .env
```

Configure as seguintes variáveis:

```bash
# Django
DEBUG=False
SECRET_KEY=gere-uma-chave-secreta-forte-aqui
ALLOWED_HOSTS=seudominio.com,www.seudominio.com

# Database
POSTGRES_DB=django_db
POSTGRES_USER=django_user
POSTGRES_PASSWORD=senha-forte-postgres

# Cloudflare R2 (veja docs/CLOUDFLARE_R2.md)
USE_S3=True
R2_ACCESS_KEY_ID=sua-key-id
R2_SECRET_ACCESS_KEY=sua-secret-key
R2_BUCKET_NAME=seu-bucket
R2_ENDPOINT_URL=https://account-id.r2.cloudflarestorage.com

# SSL
CERTBOT_EMAIL=seu-email@dominio.com
DOMAIN_NAME=seudominio.com

# CORS
CORS_ALLOWED_ORIGINS=https://seudominio.com
```

**Dica**: Para gerar uma SECRET_KEY forte:
```bash
python3 -c "import secrets; print(secrets.token_urlsafe(50))"
```

## 6. Configurar Cloudflare R2

Siga o guia completo em [docs/CLOUDFLARE_R2.md](CLOUDFLARE_R2.md)

Resumo:
1. Criar bucket no Cloudflare R2
2. Gerar API token
3. Configurar credenciais no `.env`

## 7. Build e Start dos Containers

```bash
# Build das imagens
docker-compose build

# Iniciar containers
docker-compose up -d

# Verificar se estão rodando
docker-compose ps
```

## 8. Inicializar Django

```bash
# Executar migrations
docker-compose exec backend python manage.py migrate

# Coletar arquivos estáticos
docker-compose exec backend python manage.py collectstatic --noinput

# Criar superusuário
docker-compose exec backend python manage.py createsuperuser
```

## 9. Configurar SSL/HTTPS

### 9.1 Primeira execução do Certbot

```bash
# Parar o nginx temporariamente
docker-compose stop nginx

# Executar certbot
docker-compose run --rm certbot certonly --standalone \
  --email seu-email@dominio.com \
  --agree-tos \
  --no-eff-email \
  -d seudominio.com \
  -d www.seudominio.com

# Reiniciar nginx
docker-compose start nginx
```

### 9.2 Configurar renovação automática

```bash
# Adicionar cron job
crontab -e

# Adicionar esta linha (renova todo dia às 3h da manhã)
0 3 * * * cd /root/apps/django-react-app && docker-compose run --rm certbot renew && docker-compose restart nginx
```

### 9.3 Habilitar HTTPS no Nginx

Edite `nginx/conf.d/default.conf` e descomente a seção HTTPS.

```bash
# Reiniciar nginx
docker-compose restart nginx
```

## 10. Verificação Final

### 10.1 Testar a aplicação

```bash
# Verificar logs
docker-compose logs -f

# Testar API
curl http://seudominio.com/api/health/
```

### 10.2 Acessar no navegador

- Frontend: https://seudominio.com
- Admin: https://seudominio.com/admin
- API: https://seudominio.com/api/

### 10.3 Verificar SSL

```bash
# Verificar certificado
echo | openssl s_client -servername seudominio.com -connect seudominio.com:443 2>/dev/null | openssl x509 -noout -dates
```

## 11. Monitoramento

```bash
# Ver logs em tempo real
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend

# Ver uso de recursos
docker stats
```

## Solução de Problemas

### Containers não iniciam

```bash
# Ver erros
docker-compose logs

# Rebuild forçado
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Erro de permissão

```bash
# Dar permissão aos diretórios
chmod -R 755 /root/apps/django-react-app
```

### Não consegue acessar pelo domínio

```bash
# Verificar firewall
ufw status

# Verificar DNS
nslookup seudominio.com

# Verificar nginx
docker-compose logs nginx
```

### Erro 502 Bad Gateway

```bash
# Verificar se backend está rodando
docker-compose ps

# Verificar logs do backend
docker-compose logs backend

# Reiniciar serviços
docker-compose restart
```

## Próximos Passos

- [Configurar CI/CD](DEPLOY.md)
- [Aprender comandos de manutenção](MANUTENCAO.md)
- [Configurar backups automáticos](MANUTENCAO.md#backups)

## Checklist de Instalação

- [ ] Servidor Hetzner criado
- [ ] SSH configurado
- [ ] Firewall configurado
- [ ] Docker instalado
- [ ] Docker Compose instalado
- [ ] Git instalado
- [ ] Domínio apontando para servidor
- [ ] Projeto clonado
- [ ] Variáveis de ambiente configuradas
- [ ] Cloudflare R2 configurado
- [ ] Containers rodando
- [ ] Migrations executadas
- [ ] Superusuário criado
- [ ] SSL configurado
- [ ] Aplicação acessível via HTTPS

Parabéns! Sua aplicação está no ar! 🚀
