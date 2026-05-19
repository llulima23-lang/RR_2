const groups = [
  {
    name: "Energia",
    profiles: [
      { id: "patricia-equatorial-go", owner: "Patricia", operation: "Equatorial GO" },
      { id: "tatiana-enel-ce", owner: "Tatiana", operation: "Enel CE" },
      { id: "vanessa-copel", owner: "Vanessa", operation: "Copel" },
      { id: "raiza-enel-rj", owner: "Raiza", operation: "Enel RJ" },
      { id: "adrienne-enel-sp", owner: "Adrienne", operation: "Enel SP" }
    ]
  },
  {
    name: "Tim",
    profiles: ["Juliana", "Vanessa", "Jorge", "Paula", "Adriana", "Miriam", "Karyane", "Debora"].map((owner) => ({
      id: `tim-${owner.toLowerCase()}`,
      owner,
      operation: "TIM"
    }))
  },
  {
    name: "Operações Variadas",
    profiles: [
      { id: "sabesp-patricia", owner: "Patricia", operation: "Sabesp" },
      { id: "digital-luciana", owner: "Luciana", operation: "Digital" },
      { id: "varejo-luciana", owner: "Luciana", operation: "Varejo" }
    ]
  }
];

const sample = {
  kpis: [
    { label: "Capacity", value: "22", target: "Plano do mês", ok: true },
    { label: "Absenteismo", value: "1,8%", target: "<= 2%", ok: true },
    { label: "Qualidade", value: "96,4%", target: ">= 95%", ok: true },
    { label: "Pausa", value: "15,2%", target: "<= 16%", ok: true },
    { label: "Turnover", value: "1,1%", target: "Monitorar", ok: true },
    { label: "Tempo logado", value: "98,7%", target: "100%", ok: false },
    { label: "Media de contribuicao", value: "42,6%", target: ">= 40%", ok: true }
  ],
  history: [
    ["Jan", 72],
    ["Fev", 76],
    ["Mar", 81],
    ["Abr", 88],
    ["Mai", 41]
  ],
  funnel: [
    { label: "Discagem", previous: 260960, current: 112340, rate: "100%" },
    { label: "Alo", previous: 8346, current: 3710, rate: "3,3%" },
    { label: "CPC", previous: 1353, current: 611, rate: "16,5%" },
    { label: "Promessas", previous: 274, current: 132, rate: "21,6%" }
  ],
  billing: { target: 180000, actual: 126900 },
  quartiles: [
    { shift: "Manha", q1: 100, q2: 76, q3: 61, q4: 43 },
    { shift: "Tarde", q1: 100, q2: 71, q3: 58, q4: 39 },
    { shift: "Noite", q1: 100, q2: 82, q3: 66, q4: 49 },
    { shift: "Geral", q1: 100, q2: 75, q3: 62, q4: 44 }
  ],
  digital: [
    { channel: "WhatsApp", production: 12840, operations: "TIM, Sabesp, Enel" },
    { channel: "SMS", production: 9320, operations: "Energia, Varejo" },
    { channel: "Email", production: 4110, operations: "Digital, TIM" },
    { channel: "URA", production: 2860, operations: "Sabesp, Copel" },
    { channel: "Chatbot", production: 1750, operations: "Enel RJ, Enel SP" },
    { channel: "Portal", production: 640, operations: "Digital" }
  ],
  insights: [
    "Tempo logado abaixo de 100% exige plano de rotina por turno e acompanhamento diario.",
    "Maio parcial esta em 41% dos dias uteis; funil deve ser analisado por ritmo, nao por volume absoluto.",
    "Quartil 4 esta distante do quartil 1; acionar escuta, coaching e replicacao de boas praticas.",
    "Toda apresentacao deve conter observacao do supervisor e pelo menos uma acao com responsavel e prazo."
  ]
};

const allProfiles = groups.flatMap((group) =>
  group.profiles.map((profile) => ({ ...profile, group: group.name }))
);
const adminProfile = { id: "admin-allan", owner: "Allan", operation: "Administrador", group: "Admin" };
const loginProfiles = [adminProfile, ...allProfiles];
const credentials = {
  "patricia-equatorial-go": ["60866"],
  "tatiana-enel-ce": ["36507"],
  "vanessa-copel": ["73841", "60747"],
  "raiza-enel-rj": ["26038"],
  "adrienne-enel-sp": ["65783"],
  "tim-juliana": ["17900"],
  "tim-vanessa": ["73841", "60747"],
  "tim-jorge": ["42684"],
  "tim-paula": ["67005"],
  "tim-adriana": ["29560"],
  "tim-miriam": ["43906"],
  "tim-karyane": ["28530"],
  "tim-debora": ["70747"],
  "sabesp-patricia": ["60866"],
  "digital-luciana": ["36570"],
  "varejo-luciana": ["36570"]
};

let selectedProfile = allProfiles[0];
let authenticatedProfileId = null;
let isAdmin = false;

const menuTree = document.querySelector("#menuTree");
const profileSelect = document.querySelector("#profileSelect");
const passwordInput = document.querySelector("#passwordInput");
const loginButton = document.querySelector("#loginButton");
const logoutButton = document.querySelector("#logoutButton");
const loginMessage = document.querySelector("#loginMessage");
const dashboard = document.querySelector("#dashboard");
const lockedState = document.querySelector("#lockedState");

function formatNumber(value) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function renderMenus() {
  profileSelect.innerHTML = loginProfiles
    .map((profile) => `<option value="${profile.id}">${profile.owner} - ${profile.operation}</option>`)
    .join("");

  menuTree.innerHTML = groups
    .map(
      (group) => `
        <details class="menu-group" open>
          <summary>${group.name}</summary>
          ${group.profiles
            .map(
              (profile) => `
                <button class="operator-button" data-profile="${profile.id}">
                  ${profile.owner} - ${profile.operation}
                </button>`
            )
            .join("")}
        </details>`
    )
    .join("");

  menuTree.querySelectorAll("[data-profile]").forEach((button) => {
    button.addEventListener("click", () => {
      selectProfile(button.dataset.profile);
    });
  });
}

function selectProfile(profileId) {
  if (profileId === adminProfile.id) {
    selectedProfile = adminProfile;
    profileSelect.value = adminProfile.id;
    document.querySelectorAll(".operator-button").forEach((button) => button.classList.remove("active"));
    if (isAdmin) {
      unlock();
    } else {
      lock("Informe a senha de administrador para liberar todas as operacoes.");
    }
    return;
  }

  selectedProfile = allProfiles.find((profile) => profile.id === profileId) || allProfiles[0];
  profileSelect.value = selectedProfile.id;
  document.querySelectorAll(".operator-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.profile === selectedProfile.id);
  });
  if (isAdmin || authenticatedProfileId === selectedProfile.id) {
    unlock();
  } else {
    const hasLoggedUser = Boolean(authenticatedProfileId);
    lock(
      hasLoggedUser
        ? "Acesso bloqueado. Este usuario so pode visualizar o proprio perfil."
        : "Informe a senha para liberar esta visao."
    );
  }
}

function lock(message) {
  dashboard.classList.add("hidden");
  lockedState.classList.remove("hidden");
  document.querySelector("#profileTitle").textContent = `${selectedProfile.owner} - ${selectedProfile.operation}`;
  document.querySelector("#profileSubtitle").textContent =
    selectedProfile.id === adminProfile.id
      ? "Informe a senha de administrador para liberar todas as operacoes."
      : message || "Informe a senha para liberar esta visao.";
  document.querySelector("#sectionLabel").textContent = selectedProfile.group;
  lockedState.querySelector("h2").textContent = authenticatedProfileId && !isAdmin ? "Acesso bloqueado" : "Acesso restrito por supervisor";
  lockedState.querySelector("p").textContent =
    authenticatedProfileId && !isAdmin
      ? "Para ver outra operacao, encerre a sessao atual e entre com o usuario e senha correspondentes. O usuario Allan administrador pode consultar todas."
      : "Escolha o perfil no menu lateral e informe a senha cadastrada. Cada pessoa acessa somente a propria operacao.";
}

function unlock() {
  dashboard.classList.remove("hidden");
  lockedState.classList.add("hidden");
  if (selectedProfile.id === adminProfile.id) {
    document.querySelector("#profileTitle").textContent = "Allan - Administrador";
    document.querySelector("#profileSubtitle").textContent = "Acesso liberado para todas as operacoes. Escolha uma operacao no menu lateral.";
    document.querySelector("#sectionLabel").textContent = "Admin";
  } else {
    document.querySelector("#profileTitle").textContent = `${selectedProfile.owner} - ${selectedProfile.operation}`;
    document.querySelector("#profileSubtitle").textContent = isAdmin
      ? "Visao aberta pelo administrador."
      : "Indicadores do ano e mes atual parcial.";
    document.querySelector("#sectionLabel").textContent = selectedProfile.group;
  }
  renderDashboard();
}

function renderDashboard() {
  document.querySelector("#kpiGrid").innerHTML = sample.kpis
    .map(
      (kpi) => `
        <article class="kpi-card">
          <span>${kpi.label}</span>
          <strong>${kpi.value}</strong>
          <small class="${kpi.ok ? "status-ok" : "status-risk"}">${kpi.target}</small>
        </article>`
    )
    .join("");

  document.querySelector("#historyBars").innerHTML = sample.history
    .map(
      ([month, value]) => `
        <div class="bar-row">
          <strong>${month}</strong>
          <div class="bar-track"><span style="width:${value}%"></span></div>
          <span>${value}%</span>
        </div>`
    )
    .join("");

  document.querySelector("#insightList").innerHTML = sample.insights.map((item) => `<li>${item}</li>`).join("");

  const maxPrevious = sample.funnel[0].previous;
  document.querySelector("#funnelChart").innerHTML = sample.funnel
    .map((step) => {
      const width = Math.max(8, Math.round((step.current / maxPrevious) * 100));
      return `
        <div class="funnel-step">
          <strong>${step.label}</strong>
          <div class="bar-track"><span style="width:${width}%"></span></div>
          <span>${formatNumber(step.current)} · ${step.rate}</span>
        </div>`;
    })
    .join("");

  const billingPct = Math.round((sample.billing.actual / sample.billing.target) * 100);
  document.querySelector("#billingPercent").textContent = `${billingPct}%`;
  document.querySelector("#billingBar").style.width = `${Math.min(100, billingPct)}%`;
  document.querySelector("#billingText").textContent = `${formatMoney(sample.billing.actual)} realizado de ${formatMoney(
    sample.billing.target
  )} de meta.`;

  document.querySelector("#quartileGrid").innerHTML = sample.quartiles
    .map((item) => {
      const dispersion = item.q1 - item.q4;
      return `
        <article class="quartile-card">
          <h3>${item.shift}</h3>
          <p>Q1 ${item.q1}% · Q2 ${item.q2}% · Q3 ${item.q3}% · Q4 ${item.q4}%</p>
          <strong>Dispersao: ${dispersion} p.p.</strong>
        </article>`;
    })
    .join("");

  document.querySelector("#digitalMap").innerHTML = sample.digital
    .map(
      (item) => `
        <article class="digital-card">
          <span>${item.channel}</span>
          <strong>${formatNumber(item.production)}</strong>
          <small>${item.operations}</small>
        </article>`
    )
    .join("");

  const analysisKey = `analysis:${selectedProfile.id}`;
  document.querySelector("#freeAnalysis").value = localStorage.getItem(analysisKey) || "";
}

function authenticate() {
  if (profileSelect.value !== selectedProfile.id) {
    selectProfile(profileSelect.value);
  }

  if (selectedProfile.id === adminProfile.id) {
    if (passwordInput.value.trim() !== "1234") {
      loginMessage.textContent = "Senha de administrador invalida.";
      return;
    }

    isAdmin = true;
    authenticatedProfileId = adminProfile.id;
    loginMessage.textContent = "Administrador Allan liberado para todas as operacoes.";
    logoutButton.classList.remove("hidden");
    unlock();
    return;
  }

  // Prototipo: usa a senha de teste importada da planilha anexa.
  // Producao: validar no Apps Script/backend com hash e escopo por perfil.
  if (!passwordInput.value.trim()) {
    loginMessage.textContent = "Informe a senha para continuar.";
    return;
  }

  const allowedPasswords = credentials[selectedProfile.id] || [];
  if (!allowedPasswords.includes(passwordInput.value.trim())) {
    loginMessage.textContent = "Senha invalida para este perfil.";
    return;
  }

  isAdmin = false;
  authenticatedProfileId = selectedProfile.id;
  loginMessage.textContent = "Acesso liberado para este perfil.";
  logoutButton.classList.remove("hidden");
  unlock();
}

function logout() {
  isAdmin = false;
  authenticatedProfileId = null;
  passwordInput.value = "";
  loginMessage.textContent = "Sessao encerrada.";
  logoutButton.classList.add("hidden");
  lock("Informe a senha para liberar esta visao.");
}

function handleProfileLoginChange() {
  const nextProfileId = profileSelect.value;
  const switchingAwayFromAdmin = isAdmin && authenticatedProfileId === adminProfile.id && nextProfileId !== adminProfile.id;

  if (switchingAwayFromAdmin) {
    isAdmin = false;
    authenticatedProfileId = null;
    passwordInput.value = "";
    loginMessage.textContent = "Sessao admin encerrada. Informe a senha do supervisor selecionado.";
    logoutButton.classList.add("hidden");
  }

  selectProfile(nextProfileId);
}

function bindTabs() {
  document.querySelectorAll(".tabs button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tabs button").forEach((tab) => tab.classList.remove("active"));
      document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
      button.classList.add("active");
      document.querySelector(`[data-panel="${button.dataset.view}"]`).classList.add("active");
    });
  });
}

document.querySelector("#syncButton").addEventListener("click", async () => {
  const endpoint = document.querySelector("#sheetEndpoint").value.trim();
  if (!endpoint) {
    alert("Informe a URL publicada pelo Apps Script.");
    return;
  }
  alert("Contrato pronto: o endpoint deve retornar JSON com kpis, funnel, billing, quartiles, digital e insights.");
});

document.querySelector("#saveAnalysis").addEventListener("click", () => {
  localStorage.setItem(`analysis:${selectedProfile.id}`, document.querySelector("#freeAnalysis").value);
  alert("Analise salva neste navegador.");
});

document.querySelector("#presentationButton").addEventListener("click", () => {
  document.body.classList.toggle("presentation-mode");
  const enabled = document.body.classList.contains("presentation-mode");
  document.querySelector("#presentationButton").textContent = enabled ? "Sair do Datashow" : "Modo Datashow";
});

profileSelect.addEventListener("change", handleProfileLoginChange);
loginButton.addEventListener("click", authenticate);
logoutButton.addEventListener("click", logout);

renderMenus();
bindTabs();
selectProfile(selectedProfile.id);
