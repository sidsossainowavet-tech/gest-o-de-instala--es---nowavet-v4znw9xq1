import { GraduationCap, ShieldCheck, Download, Smartphone, SmartphoneNfc } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export default function Tutorial() {
  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b pb-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shrink-0">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Centro de Treinamento
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Bem-vindo ao guia de utilização integrado. Aprenda a operar o sistema, entenda os fluxos
            de trabalho clínicos e domine os controles administrativos.
          </p>
        </div>
      </div>

      <Tabs defaultValue="estudos" className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 h-auto md:h-12 gap-2 bg-transparent p-0">
          <TabsTrigger
            value="estudos"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border bg-card py-2.5"
          >
            Estudos & Aprovação
          </TabsTrigger>
          <TabsTrigger
            value="permissoes"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border bg-card py-2.5"
          >
            Usuários & Permissões
          </TabsTrigger>
          <TabsTrigger
            value="alertas"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border bg-card py-2.5"
          >
            Metas & Comunicação
          </TabsTrigger>
          <TabsTrigger
            value="pwa"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border bg-card py-2.5"
          >
            Mobile & Offline (PWA)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="estudos" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Cadastro e Fluxo de Estudos Clínicos</CardTitle>
              <CardDescription>
                Aprenda as regras fundamentais para o registro e aprovação de novas atividades
                experimentais nas instalações.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="identificacao">
                  <AccordionTrigger className="text-left font-semibold">
                    1. Regra de Identificação Obrigatória
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    <p className="mb-2">
                      Ao acessar a aba <strong>Estudos Clínicos</strong> e clicar em{' '}
                      <strong>Novo Estudo</strong>, você será solicitado a preencher os dados de
                      identificação.
                    </p>
                    <p className="mb-2">
                      <strong>Atenção à regra de ouro:</strong> É estritamente obrigatório preencher{' '}
                      <em>pelo menos um</em> dos seguintes campos para que o estudo seja salvo:
                    </p>
                    <ul className="list-disc pl-6 space-y-1 text-sm text-foreground">
                      <li>Código do Estudo (Ex: EST-2024-001)</li>
                      <li>Código do Contrato (Ex: CTR-999)</li>
                      <li>Código da CEUA (Ex: CEUA-001/24)</li>
                    </ul>
                    <p className="mt-2 text-sm">
                      Se todos os três campos estiverem em branco, o sistema exibirá um erro e
                      impedirá o registro para garantir a rastreabilidade do processo.
                    </p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="capacidade">
                  <AccordionTrigger className="text-left font-semibold">
                    2. Gestão de Capacidade e Alocação Animal
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    <p className="mb-2">
                      Para evitar a superlotação das instalações (Gatis, Canis, Biotérios), o
                      sistema utiliza um controle preciso de capacidade através de dois campos
                      principais no formulário do estudo:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-sm text-foreground">
                      <li>
                        <strong>Vagas disponíveis:</strong> Representa o limite máximo de slots ou
                        espaços físicos reservados para este estudo específico.
                      </li>
                      <li>
                        <strong>Número de animais:</strong> A quantidade exata de animais que serão
                        fisicamente alojados. A soma de <em>Machos + Fêmeas</em> deve bater
                        exatamente com este número.
                      </li>
                    </ul>
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-md mt-4 text-amber-900 text-sm">
                      <strong>Bloqueio de Sistema:</strong> O "Número de animais" alocados nunca
                      pode exceder o valor definido em "Vagas disponíveis". Além disso, ao tentar
                      ativar um estudo, o sistema cruza essa quantidade com a capacidade real da{' '}
                      <em>Instalação Selecionada</em>. Se não houver espaço físico geral, a ativação
                      será barrada.
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="fluxo-aprovacao">
                  <AccordionTrigger className="text-left font-semibold">
                    3. Fluxo de Aprovação (Workflow para Administradores)
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    <p className="mb-3">
                      Estudos não são ativados automaticamente. Eles passam por um fluxo de status
                      que garante a autorização prévia:
                    </p>
                    <div className="space-y-4">
                      <div className="flex gap-4">
                        <div className="w-24 shrink-0 font-medium text-sm text-amber-600">
                          1. Pendente
                        </div>
                        <div className="text-sm">
                          Estado inicial quando criado por um usuário sem privilégios máximos. O
                          estudo fica na "Fila de Aprovação" visível no Dashboard do Gerente. Não
                          ocupa vaga real ainda.
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="w-24 shrink-0 font-medium text-sm text-blue-600">
                          2. Planejado
                        </div>
                        <div className="text-sm">
                          O administrador analisou e aprovou o projeto clicando no botão{' '}
                          <strong>Aprovar</strong> na tabela de listagem. O cronograma já pode ser
                          assinado, mas a alocação física ainda não iniciou.
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="w-24 shrink-0 font-medium text-sm text-emerald-600">
                          3. Ativo
                        </div>
                        <div className="text-sm">
                          O estudo iniciou. A partir deste momento, os animais são contabilizados
                          nos painéis de Ocupação das instalações.
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 text-sm bg-muted p-3 rounded">
                      <strong>Como Aprovar:</strong> Acesse "Estudos Clínicos". Se você for um{' '}
                      <em>Manager</em>, verá botões verdes (Aprovar) e vermelhos (Rejeitar) na
                      última coluna da tabela para os itens "Pendentes".
                    </p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissoes" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Gestão de Usuários e RBAC</CardTitle>
              <CardDescription>
                Controle de acesso baseado em papéis (Role-Based Access Control) e permissões
                granulares.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" /> Painel de Usuários
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Através da tela <strong>/usuarios</strong>, o Administrador possui visão
                    completa da equipe clínica. É possível definir o <em>Papel Principal</em> de
                    cada colaborador:
                  </p>
                  <ul className="text-sm space-y-2">
                    <li>
                      <strong>Manager (Administrador):</strong> Possui passe livre. Tem acesso a
                      todas as abas, relatórios financeiros/capacidade, configurações globais e
                      auditoria. Suas permissões não podem ser removidas.
                    </li>
                    <li>
                      <strong>Researcher (Pesquisador):</strong> Pode criar solicitações de estudo e
                      anexar documentos. Não aprova estudos.
                    </li>
                    <li>
                      <strong>Technician / Intern:</strong> Acessos focados nas operações diárias.
                    </li>
                    <li>
                      <strong>Viewer (Apenas Leitura):</strong> Utilizado por auditores externos
                      para visualizar dados sem modificar o sistema.
                    </li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" /> Permissões Granulares
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Mesmo com os papéis definidos, você pode customizar exatamente o que um usuário
                    não-administrador pode fazer editando o perfil dele e acessando a aba{' '}
                    <strong>"Permissões"</strong>:
                  </p>
                  <div className="bg-slate-50 dark:bg-slate-900 border rounded-md p-4 text-sm space-y-2">
                    <p>
                      <strong className="text-primary">Visualizar Relatórios:</strong> Libera as
                      abas de Relatórios Gerais e Estruturais.
                    </p>
                    <p>
                      <strong className="text-primary">Criar/Editar Estudos:</strong> Sem isto, o
                      usuário não verá o botão de "Novo Estudo".
                    </p>
                    <p>
                      <strong className="text-primary">Analytics e Sazonalidade:</strong> Libera
                      painéis complexos com histórico anual de ocupação.
                    </p>
                    <p>
                      <strong className="text-primary">Compartilhar Relatórios:</strong> Habilita
                      botões nativos para disparo via WhatsApp e E-mail nas telas de relatórios.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alertas" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Comunicação Automática e Metas de Ocupação</CardTitle>
              <CardDescription>
                Como configurar o sistema para atuar de forma proativa notificando os gestores sobre
                cenários críticos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="metas">
                  <AccordionTrigger className="text-left font-semibold">
                    Monitoramento de Metas de Ocupação
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    <p className="mb-2">
                      O sistema não serve apenas para registro, mas para planejamento inteligente.
                      Na aba <strong>Configurações</strong>, você pode estipular uma{' '}
                      <em>Ocupação Alvo (%)</em> para a clínica.
                    </p>
                    <p className="mb-2">
                      O sistema monitora o cenário global em tempo real (capacidade total das
                      instalações versus animais alocados em estudos ativos):
                    </p>
                    <ul className="list-disc pl-6 space-y-1 text-sm text-foreground">
                      <li>
                        <strong>Abaixo da Meta:</strong> Se a ocupação cair 20% abaixo da meta, um
                        aviso informativo sugere que há ociosidade prejudicial à operação.
                      </li>
                      <li>
                        <strong>Acima da Meta:</strong> Se ultrapassar a meta com folga (risco de
                        lotação de 100%), o sistema entra em alerta amarelo/vermelho.
                      </li>
                    </ul>
                    <p className="mt-2 text-sm">
                      Estes dados também refletem visualmente nos gráficos de "Relatório de
                      Estruturas Físicas", apresentando uma linha de corte baseada nesta meta.
                    </p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="sms">
                  <AccordionTrigger className="text-left font-semibold">
                    Configuração de SMS, Email e WhatsApp
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    <p className="mb-3">Comunicação ágil evita interrupções em ensaios clínicos:</p>
                    <div className="space-y-4">
                      <div className="bg-muted/50 p-3 rounded border">
                        <strong className="block text-sm mb-1 text-foreground">
                          Alertas de Extrema Urgência (SMS Simulados)
                        </strong>
                        <span className="text-sm">
                          Ative a opção "Habilitar Envio de SMS" nas Configurações e cadastre o
                          telefone do Diretor. Quando a clínica ultrapassar a capacidade máxima, ou
                          uma vaga crítica da fila de espera for liberada, um alerta de alta
                          prioridade (representando um SMS) será disparado no painel.
                        </span>
                      </div>
                      <div className="bg-muted/50 p-3 rounded border">
                        <strong className="block text-sm mb-1 text-foreground">
                          Compartilhamento de Relatórios (WhatsApp / E-mail)
                        </strong>
                        <span className="text-sm">
                          Se você tiver a permissão <code>shareReports</code>, telas gerenciais
                          (como Dashboard e Relatório de Instalações) exibirão botões no topo para
                          disparo instantâneo. O sistema pegará o PDF da tela corrente e simulará o
                          envio diretamente para o e-mail ou WhatsApp cadastrado no perfil do
                          usuário logado.
                        </span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pwa" className="mt-6 space-y-6">
          <Card>
            <CardHeader className="bg-primary/5 border-b">
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-primary" /> Aplicativo Mobile & Funcionamento
                Offline
              </CardTitle>
              <CardDescription>
                Instruções de instalação PWA (Progressive Web App) para uso em campo (biotérios,
                canis) mesmo sem conexão de internet.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <Download className="h-4 w-4" /> Instalação no Dispositivo
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      O VetClinical Scheduler não requer download nas lojas de aplicativo. Ele pode
                      ser instalado diretamente do navegador:
                    </p>
                    <div className="space-y-3">
                      <div className="border-l-4 border-emerald-500 pl-3">
                        <strong className="text-sm block">Android (Google Chrome)</strong>
                        <p className="text-xs text-muted-foreground">
                          Abra o sistema no Chrome, toque no menu de opções (três pontinhos no canto
                          superior direito) e selecione <strong>"Adicionar à Tela Inicial"</strong>{' '}
                          ou <strong>"Instalar Aplicativo"</strong>.
                        </p>
                      </div>
                      <div className="border-l-4 border-blue-500 pl-3">
                        <strong className="text-sm block">iOS (Safari)</strong>
                        <p className="text-xs text-muted-foreground">
                          Abra no Safari, toque no ícone de Compartilhamento na barra inferior e
                          role as opções até encontrar <strong>"Adicionar à Tela de Início"</strong>
                          .
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      <SmartphoneNfc className="h-4 w-4" /> Operação sem Internet (Offline)
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Pensado para as zonas mais remotas da clínica, o sistema cacheia todas as
                      telas essenciais.
                    </p>
                    <ul className="list-disc pl-5 text-sm space-y-2 text-muted-foreground">
                      <li>
                        <strong>Perda de Sinal:</strong> O sistema detecta automaticamente a queda e
                        exibe um aviso amarelo.
                      </li>
                      <li>
                        <strong>Fila de Sincronização:</strong> Modificações feitas offline (ex:
                        aprovar um estudo, mudar status de instalação) são enfileiradas localmente
                        no dispositivo.
                      </li>
                      <li>
                        <strong>Retorno de Conexão:</strong> Assim que a internet volta, o
                        notificador global envia as atualizações pendentes e avisa que "A
                        sincronização foi concluída".
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-slate-100 dark:bg-slate-900 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium">
                    Recebendo Novas Atualizações: Quando a equipe técnica publicar melhorias, o
                    sistema identificará o <em>Service Worker</em> novo e exibirá um aviso fixo
                    sugerindo o recarregamento. Basta um clique para ter a versão mais recente!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
