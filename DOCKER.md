# Docker commands 

Ele mostra se o Docker conseguiu iniciar os contêineres

``` 
docker ps
```

---
### Show logs
```
docker compose logs (Nome do container)
docker compose logs -f (acompanha em tempo real) rabbitmq

```

### Verify redis
```
docker-compose exec redis redis-cli
```
- Isso te dará um prompt. Dentro dele, digite PING.
O que esperar: O servidor Redis deve responder com PONG.


### Verify Mongodb
- Ação: Abra o MongoDB Compass e crie uma nova conexão. Use a seguinte string de conexão:
```
mongodb://admin:admin@localhost:27017/
```

### Delete volume
- Este comando remove todos os volumes que não estão sendo usados por nenhum contêiner (volumes "órfãos" ou "dangling"). É a forma mais segura porque não vai apagar dados de projetos que estão rodando ou volumes que você usa ativamente.

```
- docker volume rm $(docker volume ls -q)
```




