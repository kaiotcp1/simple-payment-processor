# Microserviço de Pagamentos Assíncrono

## 📖 Sobre o Projeto

Este projeto é uma implementação de um sistema de processamento de pagamentos baseado em uma arquitetura de microserviços assíncrona. O objetivo é demonstrar como lidar com tarefas de longa duração de forma eficiente, sem bloquear a API principal e garantindo a resiliência e escalabilidade do sistema.

A aplicação utiliza um **Producer** (API) que recebe as requisições, as persiste com status inicial e as enfileira no RabbitMQ. Um **Consumer** (Worker) escuta a fila, processa as transações em segundo plano e atualiza o status final no banco de dados. Uma camada de cache com Redis é utilizada para otimizar as consultas de status.

## 🏛️ Arquitetura

O fluxo de dados segue o seguinte padrão:

```
1. Submissão de Pagamento:
   [Cliente] --- (POST /payments) ---> [API Producer] --+--> [MongoDB (Cria Doc c/ PENDING)]
                                                        |
                                                        +--> [RabbitMQ (Enfileira Msg)]

2. Processamento Assíncrono:
   [RabbitMQ] --- (Entrega Msg) ---> [Payment Worker] ---> [MongoDB (Atualiza Doc p/ APPROVED/DECLINED)]

3. Consulta de Status:
   [Cliente] --- (GET /status/:id) ---> [API Producer] --+--> [Redis (Cache HIT)] ---> [Cliente]
                                                         |
                                                        +--> [Redis (Cache MISS)] -> [MongoDB] -> [Redis (Salva)] -> [Cliente]
```

## ✨ Tecnologias Utilizadas

  - **Node.js 22.x** - Ambiente de execução
  - **TypeScript** - Para um código mais robusto e seguro
  - **Express.js** - Framework para a construção da API
  - **MongoDB** - Banco de dados NoSQL para persistência dos dados das transações
  - **RabbitMQ** - Message broker para a comunicação assíncrona entre os serviços
  - **Redis** - Banco de dados em memória para caching das consultas de status
  - **Docker & Docker Compose** - Para orquestração e gerenciamento da infraestrutura (bancos e message broker)
  - **Dotenv** - Para gerenciamento de variáveis de ambiente

## 🚀 Como Rodar o Projeto

### Pré-requisitos

  - [Node.js](https://nodejs.org/en/) (v18 ou superior)
  - [Docker](https://www.docker.com/products/docker-desktop/) e Docker Compose

### Passo a Passo

1.  **Clone o repositório:**

    ```bash
    git clone https://github.com/kaiotcp1/simple-payment-processor
    cd PAYMENT
    ```

2.  **Configure as Variáveis de Ambiente:**
    Crie um arquivo `.env` dentro de `packages/api-producer` e outro dentro de `packages/payment-worker`.

    **`packages/api-producer/.env`**

    ```env
    RABBITMQ_URL=amqp://guest:guest@localhost:5672
    MONGODB_URI=mongodb://admin:admin@localhost:27017/payments_db
    API_PORT=5001
    REDIS_URI=redis://localhost:6379
    ```

    **`packages/payment-worker/.env`**

    ```env
    RABBITMQ_URL=amqp://guest:guest@localhost:5672
    MONGODB_URI=mongodb://admin:admin@localhost:27017/payments_db
    ```

3.  **Instale as Dependências:**

    ```bash
    # Instale para a API
    cd packages/api-producer
    npm install

    # Instale para o Worker
    cd ../payment-worker
    npm install
    ```

4.  **Inicie a Infraestrutura com Docker:**
    Volte para a raiz do projeto e suba os contêineres do MongoDB, RabbitMQ e Redis.

    ```bash
    cd ../..
    docker-compose up -d
    ```

5.  **Execute os Serviços:**
    Você precisará de **dois terminais** abertos.

    **Terminal 1 - Rodar a API:**

    ```bash
    cd packages/api-producer
    npm run dev
    ```

    **Terminal 2 - Rodar o Worker:**

    ```bash
    cd packages/payment-worker
    npm run dev
    ```

Ao final, sua API estará rodando em `http://localhost:5001`.

## ⚙️ Uso da API

### 1\. Submeter um Pagamento

  - **Endpoint:** `POST /payments`
  - **Descrição:** Envia uma nova transação para a fila de processamento.
  - **Body (Exemplo):**
    ```json
    {
      "amount": 299.99,
      "user": {
        "id": "usr_a1b2c3d4",
        "name": "Kaio HP",
        "email": "kaio.hp@example.com"
      },
      "creditCard": {
        "holderName": "Kaio H P",
        "number": "4111111111111111",
        "expiryMonth": 12,
        "expiryYear": 2028,
        "cvv": "123"
      }
    }
    ```
  - **Resposta de Sucesso (202 Accepted):**
    ```json
    {
      "success": true,
      "error": false,
      "message": "Pagamento recebido e está sendo processado.",
      "data": {
        "transactionId": "f3631577-3085-416d-ba04-c363bf18cac0",
        "amount": 299.99,
        "user": { "...etc" },
        "status": "PENDING",
        "createdAt": "2025-09-05T18:39:23.446Z"
      }
    }
    ```

### 2\. Consultar Status de um Pagamento

  - **Endpoint:** `GET /payments/status/:transactionId`

  - **Descrição:** Consulta o status final de uma transação.

  - **URL (Exemplo):**
    `http://localhost:5001/payments/status/f3631577-3085-416d-ba04-c363bf18cac0`

  - **Resposta de Sucesso (Cache Miss - Primeira Consulta):**

    ```json
    {
      "success": true,
      "source": "database",
      "data": {
        "_id": "...",
        "transactionId": "f3631577-3085-416d-ba04-c363bf18cac0",
        "amount": 299.99,
        "status": "APPROVED",
        "createdAt": "...",
        "processedAt": "..."
      }
    }
    ```

  - **Resposta de Sucesso (Cache Hit - Consultas Seguintes):**

    ```json
    {
      "success": true,
      "source": "cache",
      "data": {
        "_id": "...",
        "transactionId": "f3631577-3085-416d-ba04-c363bf18cac0",
        "amount": 299.99,
        "status": "APPROVED",
        "createdAt": "...",
        "processedAt": "..."
      }
    }
    ```

-----

### Plano futuro

- [ ] Refotarar a arquitetura e melhorar o desacoplamento
- [ ] Deploy para teste
- [ ] Adicionar nginx como servidor web, proxy reverso e load-balancer

Feito com ❤️ por Kaiohp