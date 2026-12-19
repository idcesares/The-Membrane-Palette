const builder = document.querySelector(".request-builder");
const brief = builder.querySelector("#brief");
const copy = builder.querySelector("#copy");
const feedback = builder.querySelector("#feedback");
const checks = {
  feed: "Feed do Instagram. Confira a leitura da publicação e o recorte na grade.",
  story: "Stories. Dê a cada quadro uma função e reserve espaço para os controles reais.",
  carousel: "Carrossel do Instagram. Mantenha a proporção e faça cada passagem acrescentar algo.",
  cover: "Capa de perfil pessoal do LinkedIn. Teste a sobreposição do retrato em telas diferentes.",
  card: "Cartão de visita. Use os dados confirmados e o gabarito da gráfica. Sem gabarito, entregue uma prova identificada.",
};

const time = {
  open: "Escolha o ritmo de cada peça. A imobilidade pode ser a melhor solução.",
  still: "Entregue imagens estáticas. Sugira a passagem do tempo com espaço, tensão ou sequência, se fizer sentido.",
  motion: "Para os formatos que aceitam vídeo, crie uma animação. Defina a duração, o que provoca a mudança e a pausa final. Exporte o filme e um quadro estático. Confira a leitura sem som e inclua legendas para o áudio relevante.",
  reader: "Deixe a passagem nas mãos de quem lê. Use quadros no carrossel ou uma interação acessível na web. Ofereça o mesmo sentido com movimento reduzido.",
};

function updateBrief() {
  const idea = builder.querySelector("#idea").value.trim();
  const preserve = builder.querySelector("#preserve").value.trim();
  const formats = [...builder.querySelectorAll("input:checked")].map(input => checks[input.value]);
  copy.disabled = !idea;
  feedback.textContent = "";
  brief.value = idea ? [
    idea,
    preserve && "Preserve o seguinte detalhe. " + preserve,
    formats.join("\n") || "Escolha o formato que melhor atende a essa intenção.",
    "Use The Membrane Palette. Consulte https://membrane-palette.dcesares.dev/docs/composition/art-direction.md e as fontes da marca. Respeite as palavras fornecidas e confirme os fatos.",
    time[builder.querySelector("#tempo").value],
    "Consulte https://membrane-palette.dcesares.dev/docs/composition/living.md. O que permanece reconhecível? O que pode mudar, por quê e quando a peça repousa? Para impressão e capas fixas, componha o instante em que a ideia fica mais clara.",
    "Se a direção estiver aberta, considere alternativas de composição e escolha a que melhor serve ao público. Crie uma solução própria quando os exemplos não servirem.",
    formats.length > 1 && "Mantenha um vínculo entre as peças e dê a cada uma um papel diferente.",
    "Produza a arte solicitada e uma descrição acessível. Revise o resultado no tamanho de uso e sinalize o que ainda depende de confirmação.",
  ].filter(Boolean).join("\n\n") : "Escreva uma frase sobre a intenção da peça.";
}

builder.addEventListener("input", updateBrief);
copy.addEventListener("click", async () => {
  const text = brief.value;
  try {
    await navigator.clipboard.writeText(text);
    if (brief.value === text) feedback.textContent = "Pedido copiado.";
  } catch {
    brief.focus();
    brief.select();
    feedback.textContent = "Use a opção Copiar do dispositivo.";
  }
});
updateBrief();
builder.hidden = false;

const avatar = document.querySelector("#avatar");
const preview = () => document.querySelector(".covers").classList.toggle("preview-avatar", avatar.checked);
avatar.addEventListener("change", preview);
preview();
document.querySelector(".overlay-check").hidden = false;
