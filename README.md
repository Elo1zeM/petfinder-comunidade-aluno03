# PetFinder Comunidade 🐾

**Projeto Final Mobile II — Aluno 03 | 4º Semestre | PPDM2**

O PetFinder Comunidade é um aplicativo mobile-first que busca ajudar moradores de uma região a divulgar animais domésticos perdidos. A proposta é reunir em um só lugar informações importantes, fotos e localização para que mais pessoas possam ajudar no reencontro dos pets com suas famílias.

## 1. Situação-problema

Quando um animal doméstico se perde no bairro, cartazes de papel não alcançam os vizinhos em tempo real com a localização exata.

## 2. Objetivo

Criar uma comunidade digital para publicar, consultar e compartilhar alertas de animais perdidos, utilizando recursos nativos do celular.

## 3. Escopo do MVP

- **Autenticação:** cadastro e login com Supabase Auth.
- **Banco de dados:** operações de leitura e cadastro de alertas no PostgreSQL (Supabase).
- **Câmera:** captura de foto do animal com `@capacitor/camera`.
- **GPS:** obtenção da localização com `@capacitor/geolocation`.
- **Mural:** listagem e busca de alertas por nome, bairro, cidade ou espécie.

## 4. Jornada de telas

1. **Login/Cadastro:** entrada do usuário na comunidade.
2. **Mural de Pets Perdidos:** visualização e busca dos alertas cadastrados.
3. **Publicar Alerta:** formulário para informar os dados do animal, adicionar foto e localização.

## 5. Tecnologias utilizadas

- React
- Vite
- Tailwind CSS
- Capacitor
- Supabase Auth
- Supabase PostgreSQL
- `@capacitor/camera`
- `@capacitor/geolocation`

## 6. Modelagem inicial

A tabela principal é `petfinder_alertas`. O SQL está no arquivo `supabase/schema.sql`. Além dos campos do briefing, foram incluídos campos complementares para espécie, descrição, bairro, cidade e data de publicação, necessários para apresentar melhor os alertas no mural.

## 7. Como executar

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env`.
3. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os dados do projeto Supabase.
4. Execute o SQL de `supabase/schema.sql` no SQL Editor do Supabase.
5. Inicie o projeto com `npm run dev`.

A aplicação também apresenta um mural demonstrativo sem as credenciais do Supabase. Para usar login, cadastro e publicação reais, é necessário configurar o Supabase.

## 8. Capacitor / Android

Depois de instalar as dependências e gerar a versão web:

```bash
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Se a pasta `android` já existir, não execute novamente `npx cap add android`; utilize `npx cap sync android`.

## 9. Repositório

Nome solicitado no briefing: `mvp-aluno03-petfinder`

## 10. Observações

Este repositório contém a base inicial e o protótipo navegável do MVP. As funções que dependem do Supabase exigem as credenciais e a tabela configuradas. A captura de câmera e o GPS solicitam permissões do dispositivo.


<img width="720" height="1600" alt="WhatsApp Image 2026-11-27 at 15 43 39 (1)" src="https://github.com/user-attachments/assets/5e435f8c-0511-415b-8e8c-5e5102952317" />
<img width="720" height="1600" alt="WhatsApp Image 2026-11-27 at 15 43 39 (2)" src="https://github.com/user-attachments/assets/4476919a-644e-46a6-ba2f-7c3cdc22eb64" />
<img width="720" height="1600" alt="WhatsApp Image 2026-11-27 at 15 43 39 (3)" src="https://github.com/user-attachments/assets/bbd10369-3f85-46f7-a397-04ef5840ab92" />
<img width="720" height="1600" alt="WhatsApp Image 2026-11-27 at 15 43 39" src="https://github.com/user-attachments/assets/db59c1db-26f4-423b-8845-564565ef142e" />
<img width="720" height="1600" alt="WhatsApp Image 2026-11-27 at 15 43 38 (1)" src="https://github.com/user-attachments/assets/733324c3-4bb7-4c6b-b780-5111fdf57c68" />
<img width="720" height="1600" alt="WhatsApp Image 2026-11-27 at 15 43 38" src="https://github.com/user-attachments/assets/3443888d-2cdb-4aaa-b5a9-3fd5fbaf09e4" />

