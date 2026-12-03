# Lumina mobile

Aplicativo Android e iOS com Expo SDK 57, React Native e Expo Router. Usa a API NestJS de `C:\Users\micka\project-name` e compartilha contas, catálogo, matrículas e progresso com a plataforma web.

## Executar

Na pasta da API, execute `npm run db:generate`, `npm run db:migrate` e `npm run start:dev`. O Swagger está em `http://localhost:3000/api`.

Nesta pasta, instale com `npm install`, copie `.env.example` para `.env.local` e ajuste `EXPO_PUBLIC_API_URL`. Em um celular físico, informe o endereço da máquina acessível pelo celular, como `http://192.168.1.10:3000`. O túnel do Metro encaminha o aplicativo, e a API precisa de um endereço acessível separadamente.

Execute `npm start` para abrir o Metro. `npm run web` permite conferir as telas no navegador. No Android Emulator, o endereço da máquina costuma ser `http://10.0.2.2:3000`. Para produção, configure uma API HTTPS.

O Expo Go permite conferir conta, catálogo e conteúdo. Compras e push usam módulos nativos e credenciais próprias. Crie uma build de desenvolvimento com `npx eas-cli@latest build --profile development --platform android` ou `--platform ios`, instale-a e execute `npx expo start --dev-client`. Configure os identificadores Android/iOS e associe o projeto à conta Expo durante a configuração do EAS. O `projectId` real precisa estar em `expo.extra.eas.projectId` para gerar tokens push.

## Funcionalidades

- Cadastro público de aluno, login, sessão segura no dispositivo e saída da conta.
- Catálogo com busca, trilhas ordenadas, cursos, módulos e aulas.
- Meus cursos e conclusão de aulas, com progresso compartilhado com a web.
- Vídeo com controles nativos, texto e abertura dos conteúdos externos cadastrados. Quizzes usam a URL de atividade já existente no catálogo.
- Matrícula mediante assinatura, compra pelas lojas, restauração de compras e gerenciamento da assinatura.
- Evento de cadastro persistido para Kafka e notificação push de boas-vindas após o aluno autorizar notificações. A permissão é solicitada após o cadastro e também pode ser ativada em Minha conta.

As matrículas anteriores à migração mantêm o acesso. Novas matrículas de alunos exigem uma assinatura ativa. A assinatura mobile libera a matrícula nos cursos do catálogo e é controlada pelo entitlement `lumina` do RevenueCat. Assinaturas web com pagamentos efetivos também são reconhecidas. Registros com transação `SIM-` continuam identificados como simulações.

## Configurar compras

Cadastre os aplicativos e produtos de assinatura na App Store Connect e no Google Play Console. Conecte as lojas ao RevenueCat e associe os produtos ao entitlement `lumina` e à oferta atual. Use produtos de assinatura com prazo definido.

Preencha as chaves públicas `EXPO_PUBLIC_REVENUECAT_IOS_KEY` e `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` no ambiente do app. Configure no servidor `REVENUECAT_SECRET_KEY`, `REVENUECAT_ENTITLEMENT=lumina` e `REVENUECAT_WEBHOOK_AUTH` com um segredo aleatório. A chave secreta pertence exclusivamente ao servidor.

No RevenueCat, configure o webhook HTTPS `POST /webhooks/revenuecat` com o valor de Authorization idêntico a `REVENUECAT_WEBHOOK_AUTH`. Inclua eventos de renovação, expiração, reembolso e transferência. Configure restauração para manter a compra vinculada à conta original. O aplicativo identifica clientes como `lumina-<userId>`.

Após compra ou restauração, a API consulta o RevenueCat e persiste o acesso verificado em `StoreAccess`. Os webhooks consultam o estado atual novamente, inclusive quando chegam repetidos ou fora de ordem. O app nunca define preço ou aprovação da cobrança no banco. Preços e períodos exibidos vêm das lojas.

Para testes de sandbox, use um ambiente de homologação com `REVENUECAT_ALLOW_SANDBOX=true`. Em produção, mantenha `false`. As integrações exigem contas e credenciais reais dos serviços para validar uma transação completa em aparelho.

## Kafka e boas-vindas

Na pasta da API, execute `docker compose -f docker-compose.kafka.yml up -d` e configure `KAFKA_BROKERS=localhost:9092`. Há um arquivo `.env.mobile.example` com todas as variáveis do servidor. Para um broker remoto, configure também `KAFKA_SSL`, `KAFKA_USERNAME` e `KAFKA_PASSWORD` conforme o ambiente. O mesmo comando sobe o Kafka UI em http://localhost:8090 para ver tópicos, mensagens e consumer groups.

O cadastro grava usuário e `OutboxEvent` na mesma transação. O worker publica em `user.registered`, e o consumidor cria `WelcomeNotification` com chave única por usuário. O envio espera um dispositivo autorizado e usa o Expo Push Service. Credenciais FCM/APNs e o projeto Expo devem estar configurados na build. Se a proteção de acesso do Expo Push estiver ativada, configure `EXPO_ACCESS_TOKEN` no servidor.

Publicação e envio têm novas tentativas com espera progressiva. Eventos inválidos vão para `user.registered.dlq`. Envios com dez falhas ficam disponíveis para inspeção em `WelcomeNotification`. Após corrigir a causa, redefina `attempts` para zero e `nextAttemptAt` para o horário atual. Tickets e receipts do Expo são acompanhados pelo worker. A entrega é pelo menos uma vez, com deduplicação dos eventos no banco. Uma interrupção depois de o serviço externo aceitar o push pode resultar em repetição.

Sem broker configurado, o cadastro continua gravando os eventos para publicação posterior. `KAFKA_WELCOME_TOPIC` e `KAFKA_WELCOME_GROUP` permitem isolar ambientes.

## Validar

Execute `npm run lint` e `npm run typecheck`. `npx expo export --platform ios --platform android` verifica os bundles das duas plataformas.

Na API, `npm run test:integration` executa os testes HTTP em um schema temporário, que é removido ao terminar. Para incluir o teste com Kafka real no PowerShell, defina `$env:KAFKA_TEST_BROKERS='localhost:9092'` antes do comando. Esse teste usa tópico e grupo temporários próprios e simula o provedor de push para verificar tentativas sem enviar notificações reais.

As rotas novas ficam em `/mobile`. As consultas de matrículas, progresso, certificados, assinaturas e pagamentos de alunos são restritas à própria conta. O conteúdo de aulas exige matrícula e, para as novas matrículas, assinatura ativa.
