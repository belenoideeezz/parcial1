// Variables globales
let allCourses = [];
let currentCategory = "Todos";
let currentSearch = "";

// Elementos del DOM
const coursesGrid = document.getElementById("coursesGrid");
const categoriesContainer = document.getElementById("categoriesContainer");
const searchInput = document.getElementById("searchInput");
const detailPanel = document.getElementById("detailPanel");
const closeDetailBtn = document.getElementById("closeDetailBtn");
const detailTitle = document.getElementById("detailTitle");
const detailContent = document.getElementById("detailContent");
const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

// Categorías fijas
const categories = [
  "Todos",
  "Programación",
  "Diseño",
  "Data",
  "Ofimática",
  "Marketing",
];

// Cargar cursos desde courses.json
async function loadCourses() {
  try {
    const response = await fetch("courses.json");
    if (!response.ok) throw new Error("Error al cargar los cursos");
    allCourses = await response.json();
    renderCategories();
    filterAndRender();
  } catch (error) {
    coursesGrid.innerHTML = `<div class="loading">⚠️ Error al cargar los cursos: ${error.message}</div>`;
  }
}

// Renderizar botones de categorías
function renderCategories() {
  categoriesContainer.innerHTML = categories
    .map(
      (cat) => `
        <button class="cat-btn ${
          currentCategory === cat ? "active" : ""
        }" data-category="${cat}">
            ${cat}
        </button>
    `
    )
    .join("");

  // Eventos a los botones de categoría
  document.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      currentCategory = btn.dataset.category;
      renderCategories(); // actualiza el estilo activo
      filterAndRender();
    });
  });
}

// Filtrar cursos según categoría y búsqueda
function filterCourses() {
  let filtered = [...allCourses];

  // Filtro por categoría
  if (currentCategory !== "Todos") {
    filtered = filtered.filter(
      (course) => course.categoria === currentCategory
    );
  }

  // Búsqueda por nombre (case insensitive)
  if (currentSearch.trim() !== "") {
    const searchLower = currentSearch.toLowerCase();
    filtered = filtered.filter((course) =>
      course.nombre.toLowerCase().includes(searchLower)
    );
  }

  return filtered;
}

// Renderizar tarjetas de cursos
function filterAndRender() {
  const filteredCourses = filterCourses();

  if (filteredCourses.length === 0) {
    coursesGrid.innerHTML = `<div class="loading">📚 No se encontraron cursos con esos filtros.</div>`;
    return;
  }

  coursesGrid.innerHTML = filteredCourses
    .map(
      (course) => `
        <div class="course-card" data-id="${course.id}">
            <div class="card-img" style="background-image: url('${
              course.imagen
            }'); background-size: cover;">
                <span class="badge-status ${
                  course.disponible ? "disponible" : "no-disponible"
                }">
                    ${course.disponible ? "Disponible" : "No disponible"}
                </span>
            </div>
            <div class="card-content">
                <div class="course-title">${escapeHtml(course.nombre)}</div>
                <div class="course-meta">
                    <span><i class="fas fa-chalkboard-user"></i> ${escapeHtml(
                      course.profesor
                    )}</span>
                    <span><i class="fas fa-clock"></i> ${course.duracion}</span>
                </div>
                <div class="category-level">
                    <span><i class="fas fa-tag"></i> ${escapeHtml(
                      course.categoria
                    )}</span>
                    <span><i class="fas fa-signal"></i> ${escapeHtml(
                      course.nivel
                    )}</span>
                </div>
                <div class="price">$${course.precio}</div>
                <button class="btn-more" data-id="${course.id}">Ver más</button>
            </div>
        </div>
    `
    )
    .join("");

  // Agregar eventos a botones "Ver más"
  document.querySelectorAll(".btn-more").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const courseId = parseInt(btn.dataset.id);
      const course = allCourses.find((c) => c.id === courseId);
      if (course) showCourseDetail(course);
    });
  });
}

// Mostrar detalle del curso en el panel
function showCourseDetail(course) {
  detailTitle.innerText = course.nombre;

  const statusText = course.disponible ? "Disponible" : "No disponible";
  const statusClass = course.disponible ? "disponible" : "no-disponible";

  const temarioHtml = course.temario
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  detailContent.innerHTML = `
        <div class="detail-grid">
            <div class="detail-item"><strong>📖 Descripción</strong> ${escapeHtml(
              course.descripcion
            )}</div>
            <div class="detail-item"><strong>👨‍🏫 Profesor</strong> ${escapeHtml(
              course.profesor
            )}</div>
            <div class="detail-item"><strong>⏱️ Duración</strong> ${
              course.duracion
            }</div>
            <div class="detail-item"><strong>📊 Nivel</strong> ${escapeHtml(
              course.nivel
            )}</div>
            <div class="detail-item"><strong>💰 Precio</strong> $${
              course.precio
            }</div>
            <div class="detail-item"><strong>✅ Estado</strong> <span class="badge-status ${statusClass}" style="display: inline-block;">${statusText}</span></div>
        </div>
        <div class="detail-item"><strong>📚 Temario</strong>
            <ul class="temario-list">
                ${temarioHtml}
            </ul>
        </div>
    `;

  detailPanel.style.display = "block";
  detailPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Cerrar panel de detalle
closeDetailBtn.addEventListener("click", () => {
  detailPanel.style.display = "none";
});

// Búsqueda en tiempo real
searchInput.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  filterAndRender();
});

// Formulario de consulta: validación y mensaje
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const correo = document.getElementById("correo").value.trim();
  const cursoInteres = document.getElementById("cursoInteres").value.trim();
  const mensaje = document.getElementById("mensaje").value.trim();

  if (!nombre || !correo || !cursoInteres || !mensaje) {
    formMessage.classList.add("success");
    formMessage.style.display = "block";
    formMessage.innerText =
      "❌ Por favor, completa todos los campos obligatorios.";
    formMessage.style.background = "#fee2e2";
    formMessage.style.color = "#b91c1c";
    formMessage.style.borderLeftColor = "#b91c1c";
    setTimeout(() => {
      formMessage.style.display = "none";
    }, 3000);
    return;
  }

  // Validación simple de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(correo)) {
    formMessage.classList.add("success");
    formMessage.style.display = "block";
    formMessage.innerText = "📧 Ingresa un correo electrónico válido.";
    formMessage.style.background = "#fee2e2";
    formMessage.style.color = "#b91c1c";
    formMessage.style.borderLeftColor = "#b91c1c";
    setTimeout(() => {
      formMessage.style.display = "none";
    }, 3000);
    return;
  }

  // Éxito
  formMessage.classList.add("success");
  formMessage.style.display = "block";
  formMessage.innerText =
    "✅ ¡Consulta enviada correctamente! En breve nos pondremos en contacto.";
  formMessage.style.background = "#dff0e5";
  formMessage.style.color = "#1f6e43";
  formMessage.style.borderLeftColor = "#2b7a3e";

  // Resetear formulario
  contactForm.reset();

  // Ocultar mensaje después de 4 segundos
  setTimeout(() => {
    formMessage.style.display = "none";
  }, 4000);
});

// Helper para evitar XSS
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Inicializar
loadCourses();
