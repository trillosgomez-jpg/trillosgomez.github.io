
const PAGE_ORDER = ["index.html","concepto.html","elementos.html","modelos.html","simulacion.html","laboratorio.html","quiz.html","etica.html","logros.html"];

const MAX_COURSE_POINTS = 1300;

const defaultState = {
  points: 0,
  badges: [],
  completed: [],
  quizBest: 0
};

function getState(){
  try{
    const raw = localStorage.getItem("promptcraftStateV2");
    return raw ? {...defaultState, ...JSON.parse(raw)} : {...defaultState};
  }catch(e){
    return {...defaultState};
  }
}

function saveState(state){
  localStorage.setItem("promptcraftStateV2", JSON.stringify(state));
}

function levelFromPoints(points){
  if(points >= 1000) return "Nivel 4 · Arquitecto";
  if(points >= 600) return "Nivel 3 · Explorador";
  if(points >= 300) return "Nivel 2 · Diseñador";
  return "Nivel 1 · Aprendiz";
}

function reward(key, points, badge){
  const state = getState();
  if(!state.completed.includes(key)){
    state.completed.push(key);
    state.points += points;
    if(badge && !state.badges.includes(badge)) state.badges.push(badge);
    saveState(state);
    renderChrome();
  }
}

function renderChrome(){
  const state = getState();
  const level = levelFromPoints(state.points);
  const pct = Math.min(100, Math.round((state.points / MAX_COURSE_POINTS) * 100));

  document.querySelectorAll("[data-points]").forEach(el => el.textContent = state.points);
  document.querySelectorAll("[data-level]").forEach(el => el.textContent = level);
  document.querySelectorAll("[data-global-progress]").forEach(el => el.textContent = pct + "%");
  document.querySelectorAll("[data-progress-fill]").forEach(el => el.style.width = pct + "%");
  document.querySelectorAll("[data-progress-ring]").forEach(el => el.style.setProperty("--progress", pct + "%"));
  document.querySelectorAll("[data-badges-count]").forEach(el => el.textContent = state.badges.length);

  const badgeHost = document.querySelector("[data-badges-list]");
  if(badgeHost){
    badgeHost.innerHTML = state.badges.length
      ? state.badges.map(b => `<span class="pill">${b}</span>`).join("")
      : '<span class="pill">Aún no hay insignias</span>';
  }

  const file = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".menu a").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === file);
  });

  const idx = PAGE_ORDER.indexOf(file);
  const prevBtn = document.querySelector("[data-prev]");
  const nextBtn = document.querySelector("[data-next]");
  if(prevBtn){
    prevBtn.disabled = idx <= 0;
    prevBtn.dataset.href = idx > 0 ? PAGE_ORDER[idx - 1] : "";
  }
  if(nextBtn){
    nextBtn.disabled = idx >= PAGE_ORDER.length - 1;
    nextBtn.dataset.href = idx >= 0 && idx < PAGE_ORDER.length - 1 ? PAGE_ORDER[idx + 1] : "";
  }
}

function bindNav(){
  document.querySelectorAll("[data-prev],[data-next],[data-goto]").forEach(btn => {
    btn.addEventListener("click", () => {
      const href = btn.dataset.href || btn.dataset.goto;
      if(href) location.href = href;
    });
  });
}

function bindRewards(){
  document.querySelectorAll("[data-reward]").forEach(btn => {
    btn.addEventListener("click", () => reward(btn.dataset.reward, Number(btn.dataset.rewardPts || 80), btn.dataset.rewardBadge || ""));
  });
}

function bindAccordion(){
  document.querySelectorAll(".accordion__header").forEach(header => {
    header.addEventListener("click", () => {
      const item = header.closest(".accordion__item");
      const willOpen = !item.classList.contains("open");
      document.querySelectorAll(".accordion__item").forEach(i => i.classList.remove("open"));
      if(willOpen) item.classList.add("open");
    });
  });
}

function bindPromptBuilder(){
  const form = document.getElementById("promptForm");
  const output = document.getElementById("promptOutput");
  const copyBtn = document.getElementById("copyPromptBtn");
  if(!form || !output) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const clean = (v) => String(v || "").replace(/[<>]/g, "").trim();

    const role = clean(fd.get("role"));
    const area = clean(fd.get("area"));
    const task = clean(fd.get("task"));
    const context = clean(fd.get("context"));
    const tone = clean(fd.get("tone"));
    const format = clean(fd.get("format"));
    const criteria = clean(fd.get("criteria"));

    output.textContent = `Actúa como ${role}.

Trabaja en el área de ${area}.

Tu tarea principal es:
${task}

Considera el siguiente contexto:
${context}

Utiliza un tono ${tone}.
Presenta la respuesta en formato de ${format}.
Asegura estos criterios:
${criteria}

Al final, incluye una recomendación para mejorar el prompt mediante iteración.`;

    reward("lab-generated-v2", 120, "Constructor de prompts");
  });

  if(copyBtn){
    copyBtn.addEventListener("click", async () => {
      const text = output.textContent.trim();
      if(!text || text.includes("Completa")) return;
      try{
        await navigator.clipboard.writeText(text);
      }catch(e){}
    });
  }
}

const quizQuestions = [
  {q:"¿Qué elemento indica desde qué perspectiva debe responder la IA?", options:["El rol","El color","La longitud","El número de ejemplos"], answer:0, feedback:"El rol orienta el enfoque de la respuesta."},
  {q:"¿Para qué sirve el contexto en un prompt?", options:["Para hacerlo más largo","Para volver la respuesta más pertinente","Para evitar cualquier error","Solo para creatividad"], answer:1, feedback:"El contexto ajusta la respuesta a la necesidad real."},
  {q:"¿Qué formato conviene pedir para valorar un producto?", options:["Rúbrica analítica","Poema","Historia libre","Titular"], answer:0, feedback:"La rúbrica ordena criterios y niveles de desempeño."},
  {q:"¿Qué opción muestra mejor ingeniería de prompts?", options:["Explica algo","Haz una actividad","Actúa como diseñador instruccional y crea una actividad para docentes de diplomado, con objetivo, pasos y rúbrica","Escribe mucho"], answer:2, feedback:"Integra rol, tarea, audiencia y formato."},
  {q:"¿Qué representa la iteración?", options:["Repetir siempre el mismo prompt","Ajustar el prompt después de revisar la respuesta","Eliminar el formato","Escribir sin propósito"], answer:1, feedback:"Iterar es mejorar el prompt con base en resultados previos."},
  {q:"¿Qué práctica fortalece el uso ético de la IA?", options:["Incluir datos sensibles","Pedir información privada","Evitar sesgos y cuidar privacidad","Usar respuestas sin revisar"], answer:2, feedback:"La ética implica proteger datos y revisar sesgos."},
  {q:"Si quieres una actividad aplicable al aula, ¿qué conviene añadir?", options:["Objetivo, tiempo y producto esperado","Una sola palabra clave","Una instrucción ambigua","Nada más"], answer:0, feedback:"Eso vuelve la salida más útil y transferible."},
  {q:"¿Qué función tiene el tono?", options:["Ninguna","Define cómo debe sonar la respuesta","Hace lento al modelo","Sustituye al contexto"], answer:1, feedback:"El tono ayuda a adecuar la respuesta al público."},
  {q:"¿Cuál es un buen prompt educativo?", options:["Haz preguntas","Actúa como asesor metodológico y crea 5 preguntas de investigación para estudiantes de diplomado, con criterios de calidad","Escribe algo interesante","Resume todo"], answer:1, feedback:"Incluye rol, tarea, audiencia y criterio de calidad."},
  {q:"¿Para qué sirven restricciones o criterios?", options:["Para empeorar la respuesta","Para delimitar la salida y mejorar su utilidad","Para quitar claridad","Para impedir creatividad siempre"], answer:1, feedback:"Delimitan la respuesta y elevan su calidad práctica."}
];

function bindQuiz(){
  const root = document.getElementById("quizApp");
  if(!root) return;

  let index = 0;
  let score = 0;
  const progressFill = root.querySelector("[data-quiz-fill]");
  const progressText = root.querySelector("[data-quiz-progress]");
  const title = root.querySelector("[data-quiz-question]");
  const optionsHost = root.querySelector("[data-quiz-options]");
  const feedback = root.querySelector("[data-quiz-feedback]");
  const nextBtn = root.querySelector("[data-quiz-next]");
  const result = root.querySelector("[data-quiz-result]");

  function renderQuestion(){
    const item = quizQuestions[index];
    progressText.textContent = `Pregunta ${index + 1} de ${quizQuestions.length}`;
    progressFill.style.width = `${(index / quizQuestions.length) * 100}%`;
    title.textContent = item.q;
    feedback.textContent = "";
    nextBtn.disabled = true;
    optionsHost.dataset.locked = "false";
    optionsHost.innerHTML = item.options.map((opt, i) => `<button type="button" class="quiz-option" data-index="${i}">${opt}</button>`).join("");

    optionsHost.querySelectorAll(".quiz-option").forEach(btn => {
      btn.addEventListener("click", () => {
        if(optionsHost.dataset.locked === "true") return;
        optionsHost.dataset.locked = "true";
        const selected = Number(btn.dataset.index);
        if(selected === item.answer){
          btn.classList.add("correct");
          score++;
        }else{
          btn.classList.add("wrong");
          optionsHost.querySelectorAll(".quiz-option")[item.answer].classList.add("correct");
        }
        feedback.textContent = item.feedback;
        nextBtn.disabled = false;
      });
    });
  }

  function finishQuiz(){
    progressFill.style.width = "100%";
    reward("quiz-finished-v2", score * 40, "Reto del quiz");
    const state = getState();
    if(score > state.quizBest){
      state.quizBest = score;
      saveState(state);
    }
    root.querySelector("[data-quiz-card]").style.display = "none";
    result.style.display = "block";
    result.innerHTML = `
      <div class="card soft-b">
        <span class="kicker">Resultado final</span>
        <h2>${score} / ${quizQuestions.length}</h2>
        <p>Has completado el quiz. Tu mejor marca guardada es <strong>${getState().quizBest}</strong>.</p>
        <div class="pill-row" style="margin-top:1rem">
          <span class="pill">+${score * 40} pts</span>
          <span class="pill">Progreso guardado</span>
        </div>
        <div class="footer-nav">
          <button class="btn-soft" type="button" onclick="location.reload()">Intentar de nuevo</button>
          <button class="btn-primary" type="button" data-goto="logros.html">Ver mis logros</button>
        </div>
      </div>`;
    bindNav();
    renderChrome();
  }

  nextBtn.addEventListener("click", () => {
    index++;
    if(index >= quizQuestions.length){
      finishQuiz();
    }else{
      renderQuestion();
    }
  });

  renderQuestion();
}

function bindSimulation(){
  const root = document.getElementById("avatarMission");
  if(!root) return;
  const steps = [
    {
      title:"Paso 1 · Detectar un prompt débil",
      prompt:"Haz una actividad sobre pensamiento crítico.",
      reply:"Puedes hacer un debate en clase y pedir conclusiones al final.",
      feedback:"La salida es demasiado general. Falta rol, audiencia, tiempo, producto esperado y criterio de logro."
    },
    {
      title:"Paso 2 · Añadir rol y tarea",
      prompt:"Actúa como facilitador universitario. Diseña una actividad sobre pensamiento crítico.",
      reply:"Propón una actividad grupal de análisis de casos con discusión guiada.",
      feedback:"Ya hay una dirección mejor, pero aún no se define para quién es ni cómo se entregará."
    },
    {
      title:"Paso 3 · Añadir contexto",
      prompt:"Actúa como facilitador universitario. Diseña una actividad de 25 minutos sobre pensamiento crítico para docentes de diplomado con experiencia profesional.",
      reply:"Sugiere analizar un caso real, identificar supuestos y debatir decisiones en equipos.",
      feedback:"La respuesta es más pertinente, aunque todavía conviene pedir formato y criterios."
    },
    {
      title:"Paso 4 · Solicitar formato y criterios",
      prompt:"Actúa como facilitador universitario. Diseña una actividad de 25 minutos sobre pensamiento crítico para docentes de diplomado con experiencia profesional. Presenta la respuesta en formato de secuencia paso a paso e incluye objetivo, instrucciones, producto esperado y criterio de evaluación.",
      reply:"Objetivo: analizar una situación compleja desde varias perspectivas.\n1. Presenta un caso breve.\n2. Forma equipos de 4.\n3. Pide identificar argumentos, evidencia y sesgos.\n4. Socializa conclusiones.\nProducto esperado: mapa de argumentos.\nCriterio: claridad, evidencia, contraste y justificación.",
      feedback:"Este prompt ya produce una respuesta útil, accionable y cercana a una práctica real de aula."
    }
  ];

  let step = 0;
  const title = root.querySelector("[data-step-title]");
  const prompt = root.querySelector("[data-step-prompt]");
  const reply = root.querySelector("[data-step-reply]");
  const feedback = root.querySelector("[data-step-feedback]");
  const progress = root.querySelector("[data-step-progress]");
  const prev = root.querySelector("[data-step-prev]");
  const next = root.querySelector("[data-step-next]");

  function render(){
    const data = steps[step];
    title.textContent = data.title;
    prompt.textContent = data.prompt;
    reply.textContent = data.reply;
    feedback.textContent = data.feedback;
    progress.innerHTML = steps.map((_,i) => `<span class="${i===step?'active':''}"></span>`).join("");
    prev.disabled = step === 0;
    next.textContent = step === steps.length - 1 ? "Completar misión" : "Siguiente mejora";
  }

  prev.addEventListener("click", () => {
    if(step > 0){
      step--;
      render();
    }
  });

  next.addEventListener("click", () => {
    if(step < steps.length - 1){
      step++;
      render();
    }else{
      reward("avatar-mission-v2", 180, "Avatar mentor");
      location.href = "laboratorio.html";
    }
  });

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  renderChrome();
  bindNav();
  bindRewards();
  bindAccordion();
  bindPromptBuilder();
  bindQuiz();
  bindSimulation();
  bindPresentationTools();
  bindKeyboardNavigation();
});


function bindPresentationTools(){
  const presentationBtn = document.querySelector("[data-toggle-presentation]");
  const fullscreenBtn = document.querySelector("[data-fullscreen]");
  const exportBtn = document.querySelector("[data-export-progress]");
  const resetBtn = document.querySelector("[data-reset-progress]");

  if(presentationBtn){
    presentationBtn.addEventListener("click", () => {
      document.body.classList.toggle("presentation-mode");
      localStorage.setItem("promptcraftPresentationMode", document.body.classList.contains("presentation-mode") ? "1" : "0");
    });
  }

  if(localStorage.getItem("promptcraftPresentationMode") === "1"){
    document.body.classList.add("presentation-mode");
  }

  if(fullscreenBtn){
    fullscreenBtn.addEventListener("click", async () => {
      try{
        if(!document.fullscreenElement){
          await document.documentElement.requestFullscreen();
        }else{
          await document.exitFullscreen();
        }
      }catch(e){}
    });
  }

  if(exportBtn){
    exportBtn.addEventListener("click", () => {
      const data = getState();
      const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "promptcraft-progreso.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if(resetBtn){
    resetBtn.addEventListener("click", () => {
      if(confirm("¿Deseas reiniciar el progreso guardado en este navegador?")){
        localStorage.removeItem("promptcraftStateV2");
        localStorage.removeItem("promptcraftPresentationMode");
        location.reload();
      }
    });
  }
}

function bindKeyboardNavigation(){
  const file = location.pathname.split("/").pop() || "index.html";
  const idx = PAGE_ORDER.indexOf(file);
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement && document.activeElement.tagName ? document.activeElement.tagName.toLowerCase() : "";
    if(["input","textarea","select"].includes(tag)) return;
    if(event.key === "ArrowRight" && idx >= 0 && idx < PAGE_ORDER.length - 1){
      location.href = PAGE_ORDER[idx + 1];
    }
    if(event.key === "ArrowLeft" && idx > 0){
      location.href = PAGE_ORDER[idx - 1];
    }
  });
}
