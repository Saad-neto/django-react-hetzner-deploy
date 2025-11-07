# Como Testar Este Projeto Localmente

Se você quiser testar este boilerplate no seu computador antes de contratar:

## Pré-requisitos

- Docker instalado
- Docker Compose instalado

## Passos Rápidos

```bash
# 1. Clone o repositório
git clone <url-do-repositorio>
cd django-react-hetzner

# 2. Configure variáveis de ambiente
cp .env.example .env

# 3. Edite o .env (mínimo necessário para testar)
nano .env
# Altere apenas estas linhas:
# DEBUG=True
# SECRET_KEY=chave-qualquer-para-teste
# ALLOWED_HOSTS=localhost,127.0.0.1
# USE_S3=False  (para testar sem R2)

# 4. Inicie os containers
docker-compose up -d

# 5. Execute migrations
docker-compose exec backend python manage.py migrate

# 6. Crie um superusuário
docker-compose exec backend python manage.py createsuperuser

# 7. Acesse no navegador
# Frontend: http://localhost
# API: http://localhost/api/
# Admin: http://localhost/admin/
```

## Verificar se está funcionando

```bash
# Ver logs
docker-compose logs -f

# Ver containers rodando
docker-compose ps

# Testar API
curl http://localhost/api/health/
```

## Parar o projeto

```bash
docker-compose down
```

## Isso é apenas uma demonstração

Esta é uma versão funcional para demonstrar:
- Arquitetura do projeto
- Qualidade do código
- Estrutura da documentação
- Capacidade técnica

O deploy real na Hetzner seguirá os guias em `docs/`.

---

**Dúvidas?** Estou à disposição para explicar qualquer parte do código!
