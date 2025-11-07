FROM nginx:alpine

# Remove configuração padrão
RUN rm /etc/nginx/conf.d/default.conf

# Copia configurações personalizadas
COPY nginx.conf /etc/nginx/nginx.conf
COPY conf.d/ /etc/nginx/conf.d/

# Cria diretórios necessários
RUN mkdir -p /var/www/html

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]
