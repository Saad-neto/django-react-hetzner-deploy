# Django + React + Hetzner Cloud

Boilerplate profissional para deploy de aplicações Django + React na Hetzner Cloud com Cloudflare R2.

## Stack Tecnológica

- **Backend**: Django 5.0 + Django REST Framework
- **Frontend**: React 18
- **Database**: PostgreSQL 16
- **Web Server**: Nginx + Gunicorn
- **Storage**: Cloudflare R2 (compatível S3)
- **Containers**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **SSL**: Let's Encrypt (Certbot)
- **Cloud**: Hetzner Cloud

## Características

✅ Configuração completa de produção
✅ HTTPS com Let's Encrypt
✅ Cloudflare R2 para arquivos estáticos e mídia
✅ CI/CD automatizado com GitHub Actions
✅ PostgreSQL com health checks
✅ Nginx como reverse proxy
✅ Segurança configurada (headers, CORS, etc)
✅ Documentação completa

## Estrutura do Projeto

```
.
├── backend/              # Django application
│   ├── config/          # Django settings
│   ├── apps/            # Django apps
│   ├── Dockerfile       # Backend container
│   └── requirements.txt # Python dependencies
├── frontend/            # React application
│   ├── src/            # React source code
│   ├── public/         # Static files
│   ├── Dockerfile      # Frontend container
│   └── package.json    # Node dependencies
├── nginx/              # Nginx configuration
│   ├── nginx.conf     # Main config
│   └── conf.d/        # Server configs
├── docs/              # Documentation
│   ├── INSTALACAO.md
│   ├── DEPLOY.md
│   ├── MANUTENCAO.md
│   └── CLOUDFLARE_R2.md
├── .github/
│   └── workflows/
│       └── deploy.yml  # CI/CD pipeline
├── docker-compose.yml  # Container orchestration
└── .env.example       # Environment variables template
```

## Início Rápido

### Pré-requisitos

- Docker e Docker Compose instalados
- Servidor Hetzner Cloud (Ubuntu 22.04 recomendado)
- Domínio apontando para o servidor
- Conta Cloudflare (para R2)

### Instalação Local

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd django-react-hetzner
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
# Edite o .env com suas configurações
```

3. Inicie os containers:
```bash
docker-compose up -d
```

4. Execute as migrations:
```bash
docker-compose exec backend python manage.py migrate
```

5. Crie um superusuário:
```bash
docker-compose exec backend python manage.py createsuperuser
```

6. Acesse a aplicação:
- Frontend: http://localhost
- Backend API: http://localhost/api/
- Django Admin: http://localhost/admin/

## Deploy em Produção

Consulte a documentação detalhada:

1. **[Instalação](docs/INSTALACAO.md)** - Configuração inicial do servidor
2. **[Deploy](docs/DEPLOY.md)** - Processo de deploy
3. **[Cloudflare R2](docs/CLOUDFLARE_R2.md)** - Configuração do storage
4. **[Manutenção](docs/MANUTENCAO.md)** - Operações do dia a dia

## Comandos Úteis

### Docker

```bash
# Iniciar containers
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar containers
docker-compose down

# Rebuild
docker-compose build --no-cache

# Executar comandos no backend
docker-compose exec backend python manage.py <comando>
```

### Django

```bash
# Migrations
docker-compose exec backend python manage.py makemigrations
docker-compose exec backend python manage.py migrate

# Collect static
docker-compose exec backend python manage.py collectstatic --noinput

# Shell
docker-compose exec backend python manage.py shell
```

### Backup

```bash
# Backup do banco
docker-compose exec db pg_dump -U django_user django_db > backup.sql

# Restaurar backup
docker-compose exec -T db psql -U django_user django_db < backup.sql
```

## Configuração do GitHub Actions

Para habilitar deploy automático:

1. Vá em **Settings** > **Secrets** do repositório
2. Adicione os secrets:
   - `SSH_PRIVATE_KEY`: Chave SSH privada para acesso ao servidor
   - `SERVER_IP`: IP do servidor Hetzner
   - `SERVER_USER`: Usuário SSH (geralmente `root`)
   - `PROJECT_PATH`: Caminho do projeto no servidor (ex: `/root/app`)

## Segurança

- Nunca commite o arquivo `.env`
- Use secrets do GitHub para informações sensíveis
- Configure firewall no servidor (portas 80, 443, 22)
- Mantenha as dependências atualizadas
- Use senhas fortes para PostgreSQL
- Habilite 2FA no Cloudflare

## Custos Estimados (Hetzner + Cloudflare R2)

- **Servidor Hetzner CX21**: ~€5/mês (2 vCPU, 4GB RAM)
- **Cloudflare R2**: ~$0.15/mês (10GB storage)
- **Total**: ~R$ 30/mês

## Suporte

Para dúvidas ou problemas:
- Consulte a [documentação](docs/)
- Verifique os logs: `docker-compose logs`
- Abra uma issue no repositório

## Licença

MIT License

## Autor

Desenvolvido para deploy profissional de aplicações Django + React na Hetzner Cloud.
