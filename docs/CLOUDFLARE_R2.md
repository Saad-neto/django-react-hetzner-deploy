# Configuração do Cloudflare R2

## O que é o Cloudflare R2?

O Cloudflare R2 é um serviço de armazenamento de objetos compatível com S3, sem custos de saída (egress). É ideal para armazenar arquivos estáticos e de mídia de aplicações Django.

## Vantagens do R2

- **Sem custos de egress**: Você paga apenas pelo armazenamento
- **Compatível com S3**: Usa as mesmas APIs do AWS S3
- **CDN integrado**: Pode servir arquivos via Cloudflare CDN
- **Mais barato**: Geralmente mais econômico que o S3

## Passo 1: Criar uma conta no Cloudflare

1. Acesse [cloudflare.com](https://www.cloudflare.com)
2. Crie uma conta ou faça login
3. Vá para o dashboard

## Passo 2: Criar um bucket R2

1. No dashboard, clique em **R2** no menu lateral
2. Clique em **Create bucket**
3. Escolha um nome para o bucket (ex: `meu-projeto-media`)
4. Selecione a região (recomendado: `Automatic`)
5. Clique em **Create bucket**

## Passo 3: Obter credenciais de API

1. No painel R2, clique em **Manage R2 API Tokens**
2. Clique em **Create API Token**
3. Configure as permissões:
   - **Permission**: Object Read & Write
   - **Bucket**: Selecione o bucket criado
4. Clique em **Create API Token**
5. **IMPORTANTE**: Copie e salve:
   - Access Key ID
   - Secret Access Key
   - Endpoint (formato: `https://ACCOUNT_ID.r2.cloudflarestorage.com`)

## Passo 4: Configurar no Django

Edite o arquivo `.env`:

```bash
USE_S3=True
R2_ACCESS_KEY_ID=sua-access-key-aqui
R2_SECRET_ACCESS_KEY=sua-secret-key-aqui
R2_BUCKET_NAME=meu-projeto-media
R2_ENDPOINT_URL=https://ACCOUNT_ID.r2.cloudflarestorage.com
```

## Passo 5: (Opcional) Configurar domínio personalizado

### Opção 1: Usar domínio público do R2

1. No bucket, vá em **Settings**
2. Em **Public URL access**, clique em **Allow Access**
3. Copie a URL pública (ex: `https://pub-xxx.r2.dev`)
4. Configure no `.env`:

```bash
R2_CUSTOM_DOMAIN=https://pub-xxx.r2.dev
```

### Opção 2: Usar domínio próprio

1. No Cloudflare, vá em **R2** > **Settings** do bucket
2. Clique em **Connect Domain**
3. Escolha um subdomínio (ex: `cdn.seudominio.com`)
4. Configure no `.env`:

```bash
R2_CUSTOM_DOMAIN=https://cdn.seudominio.com
```

## Testando a integração

1. Faça upload de uma imagem pelo Django Admin
2. Verifique se o arquivo aparece no bucket R2
3. Teste acessar a URL pública do arquivo

## Custos estimados

- **Armazenamento**: $0.015 por GB/mês
- **Operações Classe A** (write): $4.50 por milhão
- **Operações Classe B** (read): $0.36 por milhão
- **Egress (saída)**: GRATUITO! 🎉

### Exemplo de custo:
- 10 GB de arquivos = $0.15/mês
- 100.000 uploads = $0.45
- 1 milhão de downloads = $0.00 (grátis!)

## Solução de problemas

### Erro: "Access Denied"
- Verifique se as credenciais estão corretas
- Confirme que o token tem permissões de leitura/escrita
- Verifique se o bucket name está correto

### Arquivos não aparecem
- Verifique se `USE_S3=True` no `.env`
- Reinicie o container Django
- Verifique os logs: `docker-compose logs backend`

### Performance lenta
- Considere usar domínio personalizado com CDN
- Verifique a região do bucket

## Links úteis

- [Documentação R2](https://developers.cloudflare.com/r2/)
- [Pricing R2](https://developers.cloudflare.com/r2/pricing/)
- [django-storages docs](https://django-storages.readthedocs.io/)
