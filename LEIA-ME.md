# Aqui no Camping • Brumadinho, MG

## Abrir no computador

Extraia todo o ZIP e abra index.html no navegador. Para editar e testar a navegação, abra a pasta no VS Code e inicie o Live Server em index.html. As seis páginas são estáticas e usam arquivos locais. Não é necessário instalar bibliotecas ou configurar um banco de dados.

## Estrutura do projeto

- index.html contém a capa, a pesquisa, os destaques, a galeria, as informações sobre o camping e a localização.
- camping.html, cabana-glamping.html, suite.html, chale-suico.html e chale-madeira.html trazem os detalhes de cada opção.
- estilo.css controla cores, tipografia, composição e ajustes para celular e tablet.
- site.js contém as hospedagens, tarifas, fotos dos álbuns, calendário, simulação e mensagem de WhatsApp.
- img reúne a marca fornecida e 25 fotografias da propriedade.
- fontes reúne as famílias Manrope e Playfair Display com as licenças.
- fontes-das-fotos.csv relaciona as fotografias e suas páginas de origem.

## Alterar preços e horários

Cada hospedagem na lista stays, no início de site.js, possui um campo rates. Os três números são os totais dos pacotes de uma, duas e três diárias, em reais. No camping, o cálculo multiplica o pacote pelo número de pessoas. Nas outras quatro opções, a tarifa de casal se aplica a dois hóspedes. Para mudar os horários, atualize os textos nas páginas HTML.

Em feriados, estadias maiores que três diárias ou grupos fora das condições anunciadas, o visitante consulta a equipe. A função specialPeriod identifica datas fixas e períodos móveis. A caixa de seleção permite informar outros feriados, inclusive locais. Confira o calendário e os períodos especiais com a equipe antes de divulgar.

## Contato e privacidade

O telefone de consulta fica em whatsapp, no início de site.js. Para trocar o contato, atualize também o número visível e os links diretos nas páginas HTML. A rota usa a ficha da Pousada Aqui No Camping e Chalés no Google Maps. O endereço escrito segue o link enviado para o projeto.

Datas, quantidade de hóspedes, indicação de feriado e hospedagem ficam na sessão do navegador para acompanhar a navegação entre as páginas. Alguns navegadores restringem essa função ao abrir arquivos locais diretamente. Nesse caso, use o Live Server. O botão de WhatsApp abre a conversa com o texto preenchido para revisão e envio pelo visitante. A equipe confirma vagas, preços e reservas. O site não realiza cobranças nem consulta um sistema de disponibilidade em tempo real.

## Antes de publicar

Confirme com os responsáveis as tarifas, as comodidades por acomodação, as regras e os direitos de uso das fotos. As fontes estão registradas no CSV e no rodapé. Para hospedar, copie os arquivos HTML, o CSS, o JavaScript e as pastas img e fontes para o mesmo diretório público. Guarde o CSV e este guia fora do diretório público.

## Personalizar a abertura

Na página inicial, a marca em branco e dourado foi desenhada em SVG com base na logo fornecida. O desenho horizontal se reorganiza acima do nome em telas pequenas. A versão original permanece na pasta img.

Para mudar a frase de abertura, edite o conteúdo dos dois elementos span dentro do parágrafo de classe lead em index.html. A função animarFrase em site.js controla a velocidade da digitação. Em setupHero, o intervalo de 8500 milissegundos controla as fotos da capa. Os efeitos da marca ficam na seção de assinatura vetorial em estilo.css.

A abertura se repete ao carregar a página inicial. Pausar ou avançar a foto exibe imediatamente a frase completa. O site respeita a preferência do dispositivo por redução de movimento.
