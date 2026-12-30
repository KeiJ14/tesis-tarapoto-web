const whatsappLink = "https://wa.me/51924212705?text=Hola%2C%20estuve%20conversando%20con%20el%20asistente%20de%20Tesis%20Tarapoto%20y%20quisiera%20consultar%20por%20mi%20proyecto.";

const yearLabel = document.querySelector("#year");
if (yearLabel) yearLabel.textContent = String(new Date().getFullYear());

const carousel = document.querySelector("[data-carousel]");
if (carousel) {
  const slides = [...carousel.querySelectorAll(".carousel-slide")];
  const dots = [...carousel.querySelectorAll("[data-carousel-go]")];
  const pauseButton = carousel.querySelector("[data-carousel-pause]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeSlide = 0;
  let isPlaying = !reducedMotion.matches;
  let carouselTimer;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeSlide;
      dot.classList.toggle("is-active", isActive);
      if (isActive) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function updateCarouselTimer() {
    window.clearInterval(carouselTimer);
    if (pauseButton) {
      pauseButton.textContent = isPlaying ? "Ⅱ" : "▶";
      pauseButton.setAttribute("aria-label", isPlaying ? "Pausar carrusel" : "Reanudar carrusel");
    }
    if (isPlaying && !carousel.matches(":hover") && !carousel.contains(document.activeElement) && !document.hidden) {
      carouselTimer = window.setInterval(() => showSlide(activeSlide + 1), 5600);
    }
  }

  carousel.querySelector("[data-carousel-prev]")?.addEventListener("click", () => {
    showSlide(activeSlide - 1);
    updateCarouselTimer();
  });
  carousel.querySelector("[data-carousel-next]")?.addEventListener("click", () => {
    showSlide(activeSlide + 1);
    updateCarouselTimer();
  });
  dots.forEach((dot, index) => dot.addEventListener("click", () => {
    showSlide(index);
    updateCarouselTimer();
  }));
  pauseButton?.addEventListener("click", () => {
    isPlaying = !isPlaying;
    updateCarouselTimer();
  });
  carousel.addEventListener("pointerenter", updateCarouselTimer);
  carousel.addEventListener("pointerleave", updateCarouselTimer);
  carousel.addEventListener("focusin", updateCarouselTimer);
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) updateCarouselTimer();
  });
  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(activeSlide - 1);
      updateCarouselTimer();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(activeSlide + 1);
      updateCarouselTimer();
    }
  });
  document.addEventListener("visibilitychange", updateCarouselTimer);
  reducedMotion.addEventListener?.("change", (event) => {
    if (event.matches) isPlaying = false;
    updateCarouselTimer();
  });
  showSlide(0);
  updateCarouselTimer();
}

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const navSectionLinks = [...(mainNav?.querySelectorAll('a[href^="#"]:not([data-open-chat])') || [])];

function setCurrentNavSection(sectionId) {
  navSectionLinks.forEach((link) => {
    const isCurrent = link.hash === `#${sectionId}`;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

if (navSectionLinks.length) {
  const initialSection = window.location.hash.slice(1);
  setCurrentNavSection(navSectionLinks.some((link) => link.hash === `#${initialSection}`) ? initialSection : "inicio");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visibleSection) setCurrentNavSection(visibleSection.target.id);
    }, { rootMargin: "-18% 0px -62% 0px", threshold: [0, .2, .45] });

    navSectionLinks.forEach((link) => {
      const section = document.querySelector(link.hash);
      if (section) sectionObserver.observe(section);
    });
  }

  window.addEventListener("hashchange", () => {
    const sectionId = window.location.hash.slice(1);
    if (navSectionLinks.some((link) => link.hash === `#${sectionId}`)) setCurrentNavSection(sectionId);
  });
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mainNav.classList.toggle("is-open", !isOpen);
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!link.hasAttribute("data-open-chat") && link.hash) setCurrentNavSection(link.hash.slice(1));
      menuToggle.setAttribute("aria-expanded", "false");
      mainNav.classList.remove("is-open");
    });
  });
}

const chatPanel = document.querySelector("#chat-panel");
const chatLauncher = document.querySelector(".chat-launcher");
const chatClose = document.querySelector(".chat-close");
const chatBody = document.querySelector("#chat-body");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
let awaitingTopicStatus = false;

function setChatOpen(isOpen) {
  if (!chatPanel || !chatLauncher) return;
  chatPanel.hidden = !isOpen;
  chatLauncher.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) chatInput?.focus();
  else chatLauncher.focus();
}

chatLauncher?.addEventListener("click", () => {
  setChatOpen(chatPanel?.hidden ?? true);
});

chatClose?.addEventListener("click", () => setChatOpen(false));

document.querySelectorAll("[data-open-chat]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setChatOpen(true);
    menuToggle?.setAttribute("aria-expanded", "false");
    mainNav?.classList.remove("is-open");
  });
});

function normalize(text) {
  return text
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getReply(message) {
  const text = normalize(message);

  if (/\b(whatsapp|contacto|contactar|hablar|asesor|asesora|equipo|contratar|cotizar|persona)\b/.test(text)) {
    return {
      handoff: true,
      text: "Claro. Si ya quieres consultar tu caso con el equipo, puedes pedir que te lleve a WhatsApp. El chat no se abrirá hasta que pulses el botón de confirmación."
    };
  }

  if (/\b(precio|precios|costo|costos|cuanto|cobran|tarifa|presupuesto|pago|pagos)\b/.test(text)) {
    return {
      text: "No encontré precios publicados en el perfil de Tesis Tarapoto. Si quieres, puedes contarme en qué etapa está tu proyecto; para pedir una cotización específica, elige hablar con el equipo al final de mi respuesta."
    };
  }

  if (/\b(horario|horarios|atienden|disponibilidad|disponible|cuando|abren|cerrado|tiempo|demora|demoran|plazo|fecha)\b/.test(text)) {
    return {
      text: "El perfil no publica horarios ni disponibilidad actual. Puedes consultarlos directamente antes de coordinar cualquier servicio."
    };
  }

  if (/\b(donde|ubicacion|direccion|tarapoto|san martin|presencial|virtual|modalidad)\b/.test(text)) {
    return {
      text: "El perfil ubica a Tesis Tarapoto en Tarapoto, San Martín. No encontré una dirección ni modalidad de atención publicadas; el equipo puede confirmarlas."
    };
  }

  if (/\b(servicio|servicios|asesoria|consultoria|ayuda|ofrecen|ofrece|hacen|trabajan)\b/.test(text)) {
    return {
      text: "En su perfil público, Tesis Tarapoto menciona consultoría y comparte contenido relacionado con tesis. No aparece un catálogo completo de servicios, así que el alcance depende de lo que confirme el equipo."
    };
  }

  if (/\b(ya tengo|tengo tema|tema definido|mi tema|ya elegi|ya defini)\b/.test(text)) {
    return {
      text: "¡Qué bien! Para consultar por tu tema, prepara tu carrera o área de estudio, el título provisional y el avance que llevas. El perfil menciona consultoría, pero el equipo debe confirmar el alcance para tu caso."
    };
  }

  if (/\b(no tengo tema|sin tema|todavia no tengo|aun no tengo)\b/.test(text)) {
    return {
      text: "Está bien empezar desde cero. Piensa en tu carrera, un área que te interese y una situación o problema que te gustaría investigar. Luego puedes consultar qué orientación está disponible para esta etapa."
    };
  }

  if (/\b(empezando|empezar|comenzar|comienzo|inicio|iniciar|idea|tema|propuesta|avance|avances|capitulo|capitulos|tesis|proyecto)\b/.test(text)) {
    return {
      flow: "topic-status",
      text: "Perfecto, vamos paso a paso. ¿Ya tienes un tema definido? Puedes responder sí o no, o contarme brevemente tu idea."
    };
  }

  if (/\b(carrera|universidad|facultad|investigacion|metodologia|estadistica|encuesta|datos)\b/.test(text)) {
    return {
      text: "No encontré una lista pública de carreras o especialidades atendidas. Cuéntame tu carrera y el tipo de proyecto para orientarte sobre qué información conviene confirmar."
    };
  }

  if (/\b(hola|buenas|buenos dias|buenas tardes|buenas noches)\b/.test(text)) {
    return {
      text: "¡Hola! Puedo contarte lo que aparece en el perfil sobre consultoría, ubicación y cómo preparar tu primera consulta. ¿Qué te gustaría saber?"
    };
  }

  return {
    text: "Puedo ayudarte con lo que aparece en el perfil: consultoría relacionada con tesis, ubicación en Tarapoto y datos que conviene preparar para preguntar por tu proyecto. También puedo revisar dudas sobre precios u horarios publicados."
  };
}

function getTopicStatusReply(message) {
  const text = normalize(message);
  if (/\b(no|todavia no|aun no|sin tema|ninguno|ninguna)\b/.test(text)) {
    return {
      text: "No pasa nada. Para preparar tu consulta, piensa en tu carrera, el área que te interesa y el problema que te gustaría explorar. El equipo podrá confirmar qué orientación está disponible en esta etapa."
    };
  }

  if (text.length > 1) {
    return {
      text: "Gracias por contarme. Para tu primera consulta, ten a mano tu tema provisional, tu carrera o área de estudio y el avance que llevas. ¿Quieres que te responda otra duda?"
    };
  }

  return {
    keepWaiting: true,
    text: "Te sigo. Puedes responder sí, no o describir tu idea en una frase."
  };
}

function appendMessage(text, className) {
  if (!chatBody) return null;
  const message = document.createElement("div");
  message.className = `chat-message ${className}`;
  message.textContent = text;
  chatBody.append(message);
  return message;
}

function scrollChatToBottom() {
  if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
}

function removeOldPrompts() {
  chatBody?.querySelectorAll(".chat-followup, .chat-whatsapp-link").forEach((element) => element.remove());
}

function appendContactPrompt() {
  if (!chatBody) return;
  const row = document.createElement("div");
  row.className = "chat-followup";

  const label = document.createElement("span");
  label.textContent = "¿Quieres confirmar algo con el equipo?";

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.confirmContact = "true";
  button.textContent = "Sí, hablar con el equipo";

  row.append(label, button);
  chatBody.append(row);
}

function appendWhatsAppLink() {
  if (!chatBody) return;
  const row = document.createElement("div");
  row.className = "chat-whatsapp-link";

  const link = document.createElement("a");
  link.href = whatsappLink;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Abrir chat en WhatsApp ↗";

  const note = document.createElement("span");
  note.textContent = "Se abrirá el chat con un mensaje inicial; tú decides si lo envías.";

  row.append(link, note);
  chatBody.append(row);
}

function sendMessage(message) {
  const cleanMessage = message.trim();
  if (!cleanMessage || !chatBody) return;

  chatBody.querySelector(".chat-options")?.remove();
  removeOldPrompts();
  appendMessage(cleanMessage, "user-message");

  const firstReply = getReply(cleanMessage);
  const messageText = normalize(cleanMessage);
  const asksDifferentQuestion = /[¿?]/.test(cleanMessage) || /\b(precio|precios|costo|costos|cuanto|horario|horarios|disponibilidad|ubicacion|direccion|servicio|servicios|asesoria|consultoria|carrera|universidad|metodologia|estadistica)\b/.test(messageText);
  let reply = firstReply;
  if (awaitingTopicStatus && !firstReply.handoff && !asksDifferentQuestion) {
    reply = getTopicStatusReply(cleanMessage);
    if (!reply.keepWaiting) awaitingTopicStatus = false;
  } else {
    awaitingTopicStatus = firstReply.flow === "topic-status";
  }
  appendMessage(reply.text, "bot-message");
  appendContactPrompt();
  scrollChatToBottom();
}

chatForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!chatInput) return;
  const message = chatInput.value.trim();
  if (!message) return;
  chatInput.value = "";
  sendMessage(message);
  chatInput.focus();
});

chatBody?.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const quickPrompt = target.closest("[data-prompt]");
  if (quickPrompt instanceof HTMLButtonElement) {
    sendMessage(quickPrompt.dataset.prompt || quickPrompt.textContent || "");
    return;
  }

  const contactChoice = target.closest("[data-confirm-contact]");
  if (contactChoice instanceof HTMLButtonElement) {
    removeOldPrompts();
    appendMessage("Sí, quiero hablar con el equipo", "user-message");
    appendMessage("Perfecto. Ya puedes abrir WhatsApp cuando estés listo. El mensaje quedará escrito para que tú decidas si enviarlo.", "bot-message");
    appendWhatsAppLink();
    scrollChatToBottom();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && chatPanel && !chatPanel.hidden) setChatOpen(false);
});
