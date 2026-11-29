# Planeta Reabilitar Saúde

Aplicativo desenvolvido como projeto acadêmico do curso de Análise e Desenvolvimento de Sistemas da Estácio, em parceria com a clínica **Planeta Reabilitar Saúde**.

O objetivo é facilitar o acesso dos responsáveis aos serviços da clínica, permitindo o cadastro de pacientes, a solicitação e o acompanhamento de agendamentos e a consulta de informações institucionais.

## Tecnologias utilizadas

- React Native
- Expo
- JavaScript
- Supabase
- PostgreSQL
- AsyncStorage

## Funcionalidades

### Área do responsável

- Cadastro e login de usuários.
- Visualização e edição do perfil.
- Alteração da foto de perfil pela câmera ou galeria.
- Cadastro e edição de pacientes, incluindo nome, data de nascimento e foto.
- Consulta aos serviços disponíveis.
- Solicitação de agendamentos na clínica ou em domicílio.
- Consulta aos detalhes e status dos agendamentos.
- Cancelamento de agendamentos.
- Acompanhamento das atualizações de status realizadas pelo administrador.

### Página inicial

- Exibição de notícias e eventos.
- Acesso ao conteúdo completo de cada notícia ou evento.
- Atalhos para serviços e agendamentos.

### Serviços

- Consulta às modalidades de atendimento disponíveis.
- Visualização dos detalhes dos serviços.
- Acesso à agenda para solicitar atendimentos.

### Página Sobre

- Apresentação da clínica e de sua profissional.
- Informações sobre os atendimentos.
- Endereço e acesso à localização pelo Google Maps.
- Telefone e Instagram para contato.
- Atalhos para serviços e agendamentos.

### Acessibilidade

O aplicativo possui uma tela própria de configurações de acessibilidade, com:

- Aumento do tamanho do texto.
- Alto contraste.
- Leitura em voz alta.
- Armazenamento das preferências por usuário.

### Painel administrativo

- Visualização e gerenciamento de agendamentos.
- Confirmação e recusa de solicitações.
- Bloqueio de dias inteiros, horários específicos e intervalos de datas na agenda.
- Consulta aos dados dos responsáveis cadastrados.
- Visualização dos pacientes vinculados aos responsáveis.
- Consulta ao histórico de agendamentos dos pacientes.
- Acesso aos documentos associados aos pacientes.
- Gerenciamento de notícias e eventos, permitindo criar, editar, excluir, ativar e desativar cards.

## Pré-requisitos

Antes de executar o projeto, é necessário ter instalado:

- [Node.js](https://nodejs.org/)
- npm (instalado junto com o Node.js)
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)

Para executar no celular, também é necessário instalar o aplicativo [Expo Go](https://expo.dev/go).

Para utilizar o emulador Android, é necessário ter um emulador configurado no computador.

## Como obter o projeto

Clone o repositório:

```bash
git clone https://github.com/Gelpke75/PlanetaReabilitar.git
```

Entre na pasta do projeto:

```bash
cd PlanetaReabilitar
```

Instale as dependências:

```bash
npm install
```

## Configuração do Supabase

O projeto utiliza o Supabase para banco de dados, autenticação e armazenamento de arquivos.

Na raiz do projeto, existe o arquivo `.env.example`, que contém as configurações públicas necessárias para conectar ao projeto Supabase.

Crie uma cópia desse arquivo com o nome `.env`.

No Windows, pelo terminal CMD:

```bash
copy .env.example .env
```

O arquivo `.env` será utilizado localmente pelo aplicativo.

**Importante:** não envie o arquivo `.env` para o GitHub. Ele já está configurado no `.gitignore`. O arquivo `.env.example` é disponibilizado no repositório para facilitar a configuração dos integrantes do grupo.

## Como executar o projeto

Inicie o Expo:

```bash
npx expo start
```

Após iniciar, existem duas possibilidades de execução:

### Pelo celular (Expo Go)

1. Instale o Expo Go no celular.
2. Conecte o celular e o computador à mesma rede Wi-Fi.
3. Execute o projeto com `npx expo start`.
4. Escaneie o QR Code exibido no terminal ou no navegador.

### Pelo emulador Android

1. Abra e inicie um emulador Android configurado no computador.
2. Execute o projeto com `npx expo start`.
3. Pressione a tecla `a` no terminal para abrir o aplicativo no emulador.

## Acesso administrativo

O projeto possui uma conta administrativa cadastrada no Supabase para testes e utilização do painel administrativo.

As credenciais de acesso serão compartilhadas entre os integrantes do grupo pelo WhatsApp.

## Observações

- O projeto utiliza Expo para execução e desenvolvimento.
- As dependências são instaladas localmente por meio do npm.
- A pasta `.expo` contém arquivos gerados localmente e não precisa ser compartilhada no repositório.
- O catálogo apresentado na página Serviços utiliza dados locais do projeto.
- A agenda utiliza os serviços cadastrados no Supabase para o processo de agendamento.
- A conta administrativa deve ser utilizada conforme as orientações compartilhadas pelo grupo.

## Repositório

[GitHub — PlanetaReabilitar](https://github.com/Gelpke75/PlanetaReabilitar.git)